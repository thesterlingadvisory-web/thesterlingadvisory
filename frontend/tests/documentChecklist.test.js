import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { serviceCategories } from '../src/data/services.js';
import { documentVerificationRegister } from '../src/data/regulatory/documentVerificationRegister.js';

test('documentVerificationRegister covers all 43 services with valid statuses and https sources', () => {
  const catalogSlugs = serviceCategories.flatMap(c => c.services).map(s => s.slug).sort();
  const registerSlugs = documentVerificationRegister.map(r => r.slug).sort();

  assert.equal(catalogSlugs.length, 43);
  assert.deepEqual(registerSlugs, catalogSlugs);

  const allowedStatuses = new Set([
    'Verified',
    'Partially Verified',
    'Jurisdiction-Specific',
    'Pending Official Confirmation'
  ]);

  for (const entry of documentVerificationRegister) {
    assert.ok(allowedStatuses.has(entry.status), `Invalid status for ${entry.slug}`);
    assert.ok(entry.officialSource && entry.officialSource.length > 0, `Missing officialSource for ${entry.slug}`);
    assert.equal(new URL(entry.sourceUrl).protocol, 'https:', `Non-https sourceUrl for ${entry.slug}`);
    assert.ok(entry.verifiedOn, `Missing verifiedOn for ${entry.slug}`);
  }
});

test('all 44 service slugs have dedicated entries in ServiceDetail.jsx serviceContent', () => {
  const detailSrc = fs.readFileSync(new URL('../src/pages/public/ServiceDetail.jsx', import.meta.url), 'utf8');
  const catalogSlugs = serviceCategories.flatMap(c => c.services).map(s => s.slug);

  for (const slug of catalogSlugs) {
    assert.ok(detailSrc.includes(`'${slug}': {`), `Missing serviceContent entry for ${slug}`);
  }
  assert.ok(!detailSrc.includes("'patent-registration': {"), 'Obsolete patent-registration key should be replaced with patent-filing');
});

test('DocumentChecklist supports aria-expanded, − Details toggle, and resetKey cleanup', () => {
  const checklistSrc = fs.readFileSync(new URL('../src/components/services/DocumentChecklist.jsx', import.meta.url), 'utf8');
  assert.ok(checklistSrc.includes('aria-expanded={isExpanded}'));
  assert.ok(checklistSrc.includes('− Details'));
  assert.ok(checklistSrc.includes('setExpandedMap({})'));
  assert.ok(checklistSrc.includes('[resetKey]'));
});
