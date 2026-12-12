import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceDetailPath = path.join(__dirname, '..', 'src', 'pages', 'public', 'ServiceDetail.jsx');
const componentPath = path.join(__dirname, '..', 'src', 'components', 'services', 'HandledByTeamSection.jsx');

test('HandledByTeamSection defines the four universal items, advisory fallback, and responsive grid', () => {
  const componentSrc = fs.readFileSync(componentPath, 'utf8');

  for (const item of [
    'Eligibility & Documentation Review',
    'Application Preparation & Filing',
    'Compliance & Procedural Assistance',
    'Post-Registration Support & Services',
  ]) {
    assert.ok(componentSrc.includes(`'${item}'`), `Missing universal item: ${item}`);
  }

  assert.match(componentSrc, /ADVISORY_ONLY_HANDLED_BY_TEAM_ITEMS/);
  assert.match(componentSrc, /repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(componentSrc, /subject to the agreed scope of engagement/i);
});

test('ServiceDetail.jsx uses HandledByTeamSection unconditionally and removes agencyDocuments', () => {
  const src = fs.readFileSync(serviceDetailPath, 'utf8');
  assert.doesNotMatch(src, /agencyDocuments/);
  assert.match(src, /<HandledByTeamSection\b/);
  assert.match(src, /\.sd-handled-grid\s*\{\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)\s*!important;/);
});
