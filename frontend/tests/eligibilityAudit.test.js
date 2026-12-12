import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { serviceCategories } from '../src/data/services.js';
import { ELIGIBILITY_VERIFICATION_REGISTER } from '../src/data/regulatory/eligibilityVerificationRegister.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceDetailPath = path.join(__dirname, '..', 'src', 'pages', 'public', 'ServiceDetail.jsx');

test('ELIGIBILITY_VERIFICATION_REGISTER covers all 44 services cleanly', () => {
  const catalogServices = serviceCategories.flatMap((c) => c.services);
  assert.equal(catalogServices.length, 44);
  assert.equal(ELIGIBILITY_VERIFICATION_REGISTER.length, 44);

  const serviceSlugs = new Set(catalogServices.map((s) => s.slug));
  const registerSlugs = new Set(ELIGIBILITY_VERIFICATION_REGISTER.map((r) => r.slug));
  assert.deepEqual(registerSlugs, serviceSlugs);

  const allowedStatuses = new Set([
    'Fully Verified',
    'Partially Verified',
    'Jurisdiction-Specific',
    'Pending Official Confirmation',
  ]);

  for (const entry of ELIGIBILITY_VERIFICATION_REGISTER) {
    assert.ok(allowedStatuses.has(entry.verificationStatus), `Invalid status on ${entry.slug}`);
    assert.ok(entry.governingLaw && entry.governingLaw.length > 5, `Missing governingLaw on ${entry.slug}`);
    assert.ok(entry.mandatoryVsVoluntary && entry.mandatoryVsVoluntary.length > 5, `Missing mandatoryVsVoluntary on ${entry.slug}`);
    assert.ok(entry.thresholdsAndPrerequisites && entry.thresholdsAndPrerequisites.length > 5, `Missing thresholds on ${entry.slug}`);
  }
});

test('ServiceDetail.jsx replaces generic entity-only eligibility lists with substantive statutory rules', () => {
  const src = fs.readFileSync(serviceDetailPath, 'utf8');

  // Verify updated 2025 MSME composite thresholds on Udyam
  assert.match(src, /₹2\.5 crore/i);
  assert.match(src, /₹125 crore/i);
  assert.match(src, /₹500 crore/i);

  // Verify updated FSSAI State vs Central ₹50 crore threshold & importer rule
  assert.match(src, /₹50 crore/i);
  assert.match(src, /all food importers \(regardless of turnover\)/i);

  // Verify Trademark / Copyright / Design / Patent statutory grounds
  assert.match(src, /Trade Marks Act, 1999/);
  assert.match(src, /Section 9 absolute grounds/);
  assert.match(src, /Section 11 relative grounds/);
  assert.match(src, /Patents Act, 1970/);
  assert.match(src, /Designs Act, 2000/);

  // Ensure no bare generic entity-only eligibility block remains on trademark-registration
  const tmBlock = src.slice(src.indexOf("'trademark-registration':"), src.indexOf("'copyright-registration':"));
  assert.doesNotMatch(tmBlock, /eligibility:\s*\[\s*'Individuals',\s*'Proprietorships'/);
});
