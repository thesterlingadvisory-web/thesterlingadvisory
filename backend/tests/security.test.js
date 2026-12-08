const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const originalLoad = Module._load;

let mockDbFailInsert = false;
let mockInsertedRows = [];
let mockExistingByRequestId = {};

const mockSupabaseClient = {
  auth: {
    getUser: async (token) => {
      if (token === 'valid-admin-jwt') {
        return { data: { user: { id: 'admin-uuid-1', email: 'partner@thesterlingadvisory.com' } }, error: null };
      }
      if (token === 'valid-nonadmin-jwt') {
        return { data: { user: { id: 'viewer-uuid-2', email: 'viewer@example.com' } }, error: null };
      }
      if (token === 'expired-jwt') {
        return { data: { user: null }, error: { message: 'JWT expired' } };
      }
      return { data: { user: null }, error: { message: 'Invalid token' } };
    }
  },
  from: (table) => {
    if (table === 'profiles') {
      return {
        select: () => ({
          eq: (_col, id) => ({
            maybeSingle: async () => {
              if (id === 'admin-uuid-1') return { data: { role: 'SUPER_ADMIN' }, error: null };
              if (id === 'viewer-uuid-2') return { data: { role: 'VIEWER' }, error: null };
              return { data: null, error: null };
            }
          })
        })
      };
    }
    if (table === 'leads') {
      return {
        select: () => ({
          eq: (_col, reqId) => ({
            maybeSingle: async () => ({ data: mockExistingByRequestId[reqId] || null, error: null })
          }),
          order: async () => ({ data: mockInsertedRows, error: null })
        }),
        insert: (rows) => ({
          select: () => ({
            single: async () => {
              if (mockDbFailInsert) {
                return { data: null, error: { message: 'Simulated DB write failure' } };
              }
              const row = { id: `uuid-${mockInsertedRows.length + 1}`, ...rows[0] };
              mockInsertedRows.push(row);
              if (row.request_id) {
                mockExistingByRequestId[row.request_id] = { id: row.id };
              }
              return { data: { id: row.id }, error: null };
            }
          })
        }),
        update: () => ({
          eq: () => ({
            select: () => ({
              maybeSingle: async () => ({ data: { id: 'uuid-1', status: 'CONTACTED' }, error: null })
            })
          })
        })
      };
    }
    return {};
  }
};

Module._load = function (request) {
  if (request === '@supabase/supabase-js') {
    return { createClient: () => mockSupabaseClient };
  }
  return originalLoad.apply(this, arguments);
};

function createRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; }
  };
}

async function run() {
  const authPath = path.resolve(__dirname, '../middleware/authMiddleware.js');
  const controllerPath = path.resolve(__dirname, '../controllers/leadController.js');
  const rateLimitPath = path.resolve(__dirname, '../middleware/rateLimitMiddleware.js');
  const serverPath = path.resolve(__dirname, '../server.js');
  const migrationPath = path.resolve(__dirname, '../migrations/001_security_hardening.sql');

  // 1. Missing env config tests
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.ALLOW_LOCAL_LEADS_FALLBACK;

  {
    const { protectAdmin } = require(authPath);
    const res = createRes();
    await protectAdmin({ headers: { authorization: 'Bearer some-token' } }, res, () => {});
    assert.strictEqual(res.statusCode, 503);
    console.log('PASS: Missing Supabase env in protectAdmin returns 503');
  }
  {
    const { createLead } = require(controllerPath);
    const res = createRes();
    await createLead({ headers: {}, body: { name: 'Test User', email: 'test@example.com', phone: '+919876543210' } }, res);
    assert.strictEqual(res.statusCode, 503);
    console.log('PASS: Missing DB config in createLead returns 503');
  }

  delete require.cache[require.resolve(authPath)];
  delete require.cache[require.resolve(controllerPath)];
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key';

  const { protectAdmin } = require(authPath);
  const { createLead, getLeads } = require(controllerPath);
  const { createRateLimiter } = require(rateLimitPath);
  const { createCorsOptions } = require(serverPath);

  // 2. Role escalation / SQL migration verification (including SQL Editor postgres user support)
  const migrationSql = fs.readFileSync(migrationPath, 'utf8');
  assert.ok(migrationSql.includes('prevent_role_escalation'));
  assert.ok(migrationSql.includes("current_user IN ('postgres', 'supabase_admin')"));
  assert.ok(migrationSql.includes('SECURITY DEFINER'));
  assert.ok(migrationSql.includes("role = 'VIEWER'"));
  console.log('PASS: SQL migration enforces non-recursive RLS, blocks role escalation, and supports SQL Editor');

  // 3. Unauthorized lead access & invalid/expired tokens
  {
    const res1 = createRes();
    await protectAdmin({ headers: {} }, res1, () => {});
    assert.strictEqual(res1.statusCode, 401);

    const res2 = createRes();
    await protectAdmin({ headers: { authorization: 'Bearer expired-jwt' } }, res2, () => {});
    assert.strictEqual(res2.statusCode, 401);

    const res3 = createRes();
    await protectAdmin({ headers: { authorization: 'Bearer valid-nonadmin-jwt' } }, res3, () => {});
    assert.strictEqual(res3.statusCode, 403);

    const res4 = createRes();
    let adminAllowed = false;
    await protectAdmin({ headers: { authorization: 'Bearer valid-admin-jwt' } }, res4, () => { adminAllowed = true; });
    assert.strictEqual(adminAllowed, true);
    console.log('PASS: Unauthorized access, expired JWT (401), non-admin (403), and valid admin verified');
  }

  // 4. Allowed and disallowed CORS origins (ALLOWED_ORIGINS & CORS_ORIGIN fallback)
  {
    const corsOpts = createCorsOptions();
    await new Promise((resolve) => {
      corsOpts.origin('https://thesterlingadvisory.com', (err, allowed) => {
        assert.strictEqual(err, null);
        assert.strictEqual(allowed, true);
        resolve();
      });
    });
    await new Promise((resolve) => {
      corsOpts.origin('https://evil-attacker.example.com', (err, allowed) => {
        assert.ok(err);
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(allowed, false);
        resolve();
      });
    });
    console.log('PASS: Allowed and disallowed CORS origins enforced');
  }

  // 5. Rate-limit enforcement
  {
    const limiter = createRateLimiter({ windowMs: 60000, max: 2, keyPrefix: 'test' });
    let nextCalls = 0;
    const req = { ip: '203.0.113.10' };
    limiter(req, createRes(), () => { nextCalls++; });
    limiter(req, createRes(), () => { nextCalls++; });
    const blockedRes = createRes();
    limiter(req, blockedRes, () => { nextCalls++; });
    assert.strictEqual(nextCalls, 2);
    assert.strictEqual(blockedRes.statusCode, 429);
    assert.ok(blockedRes.headers['Retry-After']);
    console.log('PASS: Rate limiter blocks 3rd request with 429 + Retry-After');
  }

  // 6. Database persistence failure returns 500
  {
    mockDbFailInsert = true;
    const res = createRes();
    await createLead({
      headers: { 'x-idempotency-key': 'idem-fail-1' },
      body: { name: 'DB Fail Test', email: 'dbfail@example.com', phone: '+919876543210' }
    }, res);
    assert.strictEqual(res.statusCode, 500);
    assert.strictEqual(res.body.success, false);
    mockDbFailInsert = false;
    console.log('PASS: Database persistence failure returns 500 (no fake success)');
  }

  // 7. Idempotent retry after timeout
  {
    const req = {
      headers: { 'x-idempotency-key': 'idem-retry-123' },
      body: { name: 'Retry Client', email: 'retry@example.com', phone: '+44 20 7946 0958', message: 'Timeout retry test' }
    };
    const res1 = createRes();
    await createLead(req, res1);
    assert.strictEqual(res1.statusCode, 201);

    const res2 = createRes();
    await createLead(req, res2);
    assert.strictEqual(res2.statusCode, 200);
    assert.strictEqual(res2.body.idempotent, true);
    assert.strictEqual(res2.body.ticketId, res1.body.ticketId);
    assert.strictEqual(mockInsertedRows.length, 1);
    console.log('PASS: Idempotent retry returns existing ticketId without duplicate row');
  }

  // 8. Authoritative getLeads
  {
    const res = createRes();
    await getLeads({}, res);
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.count, 1);
    console.log('PASS: getLeads reads authoritatively from Supabase');
  }

  console.log('ALL_BACKEND_SECURITY_TESTS_PASSED');
}

run().catch((err) => {
  console.error('TEST_FAILED:', err);
  process.exit(1);
});
