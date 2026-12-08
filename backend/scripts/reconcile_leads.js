/**
 * Safe & Repeatable Historical Lead Reconciliation Script
 * Usage:
 *   node scripts/reconcile_leads.js          (Dry run - no DB writes)
 *   node scripts/reconcile_leads.js --apply  (Inserts missing leads into Supabase)
 *
 * Preserves backend/data/leads.json untouched.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const leadsFilePath = path.join(__dirname, '../data/leads.json');
const applyMode = process.argv.includes('--apply');

async function reconcile() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
    process.exit(1);
  }

  if (!fs.existsSync(leadsFilePath)) {
    console.log('No local leads.json found. Nothing to reconcile.');
    return;
  }

  const localLeads = JSON.parse(fs.readFileSync(leadsFilePath, 'utf8'));
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const { data: existingLeads, error: fetchError } = await supabase
    .from('leads')
    .select('id, email, created_at, request_id');

  if (fetchError) {
    console.error('Failed to query Supabase leads:', fetchError.message);
    process.exit(1);
  }

  const existingKeys = new Set(
    (existingLeads || []).map((l) => `${(l.email || '').toLowerCase()}::${new Date(l.created_at).toISOString()}`)
  );
  const existingRequestIds = new Set(
    (existingLeads || []).map((l) => l.request_id).filter(Boolean)
  );

  const toInsert = [];
  for (const lead of localLeads) {
    const key = `${(lead.email || '').toLowerCase()}::${new Date(lead.created_at).toISOString()}`;
    const legacyRequestId = lead.request_id || (lead.id ? `legacy-${lead.id}` : null);
    if (existingKeys.has(key) || (legacyRequestId && existingRequestIds.has(legacyRequestId))) {
      continue;
    }

    const interests = Array.isArray(lead.interested_in)
      ? lead.interested_in.join(', ')
      : (lead.interested_in || '');

    toInsert.push({
      name: lead.name,
      email: (lead.email || '').toLowerCase(),
      phone: lead.phone || 'Not Provided',
      company_name: lead.company_name || 'Individual / Setup',
      business_type: lead.business_type || 'General Business',
      interested_in: interests,
      timeline: lead.timeline || 'Exploring',
      message: lead.message || '',
      notes: lead.notes || '',
      request_id: legacyRequestId,
      status: lead.status || 'NEW',
      created_at: lead.created_at || new Date().toISOString()
    });
  }

  console.log(`Local leads: ${localLeads.length} | Already in Supabase: ${localLeads.length - toInsert.length} | Missing: ${toInsert.length}`);

  if (!applyMode) {
    console.log('Dry run complete. Re-run with --apply to insert missing records.');
    return;
  }

  if (toInsert.length === 0) {
    console.log('All historical leads are already reconciled.');
    return;
  }

  const { error: insertError } = await supabase.from('leads').insert(toInsert);
  if (insertError) {
    console.error('Reconciliation insert failed:', insertError.message);
    process.exit(1);
  }

  console.log(`Successfully reconciled ${toInsert.length} historical lead(s) into Supabase.`);
}

reconcile().catch((err) => {
  console.error('Reconciliation error:', err.message);
  process.exit(1);
});
