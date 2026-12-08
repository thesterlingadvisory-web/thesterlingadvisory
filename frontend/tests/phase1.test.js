import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getServiceBySlug, incorporationCategory, serviceCategories } from '../src/data/services.js';
import { contractLabourRegions, centralContractLabour, contractLabourGuide } from '../src/data/regulatory/contractLabour.js';
import { factoryLicenceRegions, centralFactoryLicence, factoryLicenceGuide } from '../src/data/regulatory/factoryLicence.js';
import { indiaJurisdictions } from '../src/data/regulatory/jurisdictions.js';
import { socialSecurityGuides } from '../src/data/regulatory/socialSecurity.js';

test('all 44 service slugs resolve uniquely and preserve their category IDs', () => {
  const services = serviceCategories.flatMap(category => category.services);
  assert.equal(services.length, 44);
  assert.equal(new Set(services.map(service => service.slug)).size, 44);
  for (const category of serviceCategories) {
    for (const service of category.services) {
      assert.equal(getServiceBySlug(service.slug).categoryId, category.id);
    }
  }
  assert.equal(incorporationCategory.id, 'business-registrations');
  assert.equal(getServiceBySlug('private-limited-company').category, 'Business Incorporation Services');
});

test('the four Phase 1 guides resolve under Labour Law Registrations', () => {
  for (const slug of ['epf-registration', 'esic-registration', 'clra-registration', 'factory-licence']) {
    assert.equal(getServiceBySlug(slug).categoryId, 'labour-law');
  }
  assert.equal(getServiceBySlug('clra-registration').title, 'Contract Labour Registration & Licensing');
  assert.ok(getServiceBySlug('clra-registration').aliases.includes('CLRA'));
  assert.equal(getServiceBySlug('factory-licence').title, 'Industrial Factory Licence');
});

test('the separate jurisdiction records cover all 36 locations and do not reuse Central defaults', () => {
  assert.equal(Object.keys(indiaJurisdictions).length, 36);
  for (const regions of [contractLabourRegions, factoryLicenceRegions]) {
    assert.deepEqual(Object.keys(regions).sort(), Object.keys(indiaJurisdictions).sort());
    for (const record of Object.values(regions)) {
      assert.ok(record.verifiedOn);
      assert.ok(record.sources.length > 0);
      assert.ok(record.status.includes('need confirmation'));
      assert.ok(!record.fields.some(([, value]) => /₹1,000|Form XXI|Shram Suvidha/.test(value)));
    }
  }
  assert.ok(centralContractLabour.fields.some(([, value]) => value.includes('Form XXI')));
  assert.ok(centralFactoryLicence.fields.some(([label]) => label === 'Plan approval and licence'));
});

test('current wage ceilings have official sources and effective dates in their own guides', () => {
  const { 'epf-registration': epf, 'esic-registration': esi } = socialSecurityGuides;
  assert.match(epf.applicability[1].value, /25,000.*17 September 2026/);
  assert.match(esi.applicability[1].value, /21,000.*25,000.*21 November 2026/);
  assert.ok(epf.sources.some(record => record.effective === '17 September 2026'));
  assert.ok(esi.sources.some(record => record.effective === '21 November 2026'));
  for (const guide of [epf, esi, contractLabourGuide, factoryLicenceGuide]) {
    assert.ok(guide.faqs.length > 0);
    assert.ok(guide.sources.every(record => new URL(record.url).protocol === 'https:' && record.verifiedOn && record.status));
  }
});
