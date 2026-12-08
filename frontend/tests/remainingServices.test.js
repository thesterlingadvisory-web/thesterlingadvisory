import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { getServiceBySlug, serviceCategories } from '../src/data/services.js';
import { resolveJurisdictionDetails } from '../src/data/regulatory/jurisdictionSelectorHelper.js';
import { rcmcAuthorities, searchRcmcAuthorities } from '../src/data/rcmcAuthorities.js';

test('new incorporation routes resolve under Business Incorporation Services and appear in nav & home', () => {
  const pub = getServiceBySlug('public-limited-company');
  const fdi = getServiceBySlug('foreign-subsidiary-incorporation');
  assert.equal(pub.categoryId, 'business-registrations');
  assert.equal(fdi.categoryId, 'business-registrations');

  const homeSrc = fs.readFileSync(new URL('../src/pages/public/Home.jsx', import.meta.url), 'utf8');
  const layoutSrc = fs.readFileSync(new URL('../src/components/layout/PublicLayout.jsx', import.meta.url), 'utf8');
  assert.ok(homeSrc.includes('public-limited-company'));
  assert.ok(homeSrc.includes('foreign-subsidiary-incorporation'));
  assert.ok(layoutSrc.includes('/services/public-limited-company'));
  assert.ok(layoutSrc.includes('/services/foreign-subsidiary-incorporation'));
});

test('CLRA and Factory Licence jurisdiction selectors stay separate and do not leak Central fees to states', () => {
  const clraCentral = resolveJurisdictionDetails('clra-registration', 'central', 'DL');
  assert.ok(clraCentral.feeNote.includes('₹1,000'));

  const clraDelhi = resolveJurisdictionDetails('clra-registration', 'state', 'DL');
  assert.equal(clraDelhi.needsConfirmation, true);
  assert.ok(!clraDelhi.feeNote.includes('Central Rule 90'));

  const factoryMh = resolveJurisdictionDetails('factory-licence', 'state', 'MH');
  assert.ok(factoryMh.authorityLabel.includes('Assistant Director'));
  assert.notEqual(factoryMh.authorityLabel, clraDelhi.authorityLabel);
});

test('RCMC finder matches products accurately and does not auto-recommend FIEO on no match', () => {
  assert.equal(rcmcAuthorities.length, 37);
  const pharma = searchRcmcAuthorities('pharmaceuticals');
  assert.ok(pharma.some((a) => a.id === 'pharmexcil'));

  const eng = searchRcmcAuthorities('engineering');
  assert.ok(eng.some((a) => a.id === 'eepc'));

  const noMatch = searchRcmcAuthorities('xyz-nonexistent-export-item');
  assert.equal(noMatch.length, 0);
});

test('EPF and ESIC remain configured in standard template without RegulatoryGuide', () => {
  const detailSrc = fs.readFileSync(new URL('../src/pages/public/ServiceDetail.jsx', import.meta.url), 'utf8');
  assert.ok(!detailSrc.includes('<RegulatoryGuide'));
  assert.ok(detailSrc.includes("'epf-registration': {"));
  assert.ok(detailSrc.includes("'esic-registration': {"));
  assert.equal(serviceCategories.flatMap(c => c.services).length, 44);
});
