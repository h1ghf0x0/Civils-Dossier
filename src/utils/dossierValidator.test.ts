import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Dossier } from '../types/dossier';
import {
  createSafeDossierSlug,
  validateDossierJson,
  validateMermaidFlowchart,
} from './dossierValidator';

function loadAllJsonDossiers(): Dossier[] {
  const dir = path.resolve(process.cwd(), 'src/content/essays');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Dossier);
}

const ALL_DOSSIERS = loadAllJsonDossiers();

test('createSafeDossierSlug generates deterministic collision-resistant slugs', () => {
  const s1 = createSafeDossierSlug(
    'GS-2',
    2026,
    'Examine whether the constitutional office of the Lok Sabha Speaker has become vulnerable to partisan politics.'
  );
  const s2 = createSafeDossierSlug(
    'GS-2',
    2026,
    'Examine whether the constitutional office of the Lok Sabha Speaker has become vulnerable to partisan politics in India.'
  );
  assert.ok(s1.startsWith('gs2-2026-'));
  assert.notEqual(s1, s2);
});

test('validateMermaidFlowchart catches invalid parentheses and missing flowchart header', () => {
  assert.ok(validateMermaidFlowchart('graph LR\n A --> B').length > 0);
  assert.ok(
    validateMermaidFlowchart('flowchart TD\n  Root[Test (Broken)] --> B[Safe]').length > 0
  );
  assert.deepEqual(
    validateMermaidFlowchart('flowchart TD\n  Root[Constitutional Ethics] --> A1[Article 14]'),
    []
  );
});

test('validateDossierJson flags duplicate slug/id and passes clean new payload', () => {
  const existingSample = ALL_DOSSIERS[0];
  const duplicateResult = validateDossierJson(
    JSON.stringify(existingSample),
    ALL_DOSSIERS
  );
  assert.equal(duplicateResult.valid, false);
  assert.ok(duplicateResult.errors.some((e) => e.includes('Duplicate slug')));

  const validNewPayload = {
    ...existingSample,
    id: 'PYQ-2026-TEST-99',
    slug: 'gs2-2026-brand-new-test-slug-xyz1',
    title: 'Brand new synthetic test question for unit verification.',
  };
  const okResult = validateDossierJson(
    JSON.stringify(validNewPayload),
    ALL_DOSSIERS
  );
  assert.equal(okResult.valid, true);
  assert.equal(okResult.errors.length, 0);
  assert.equal(okResult.suggestedFilename, 'gs2-2026-brand-new-test-slug-xyz1.json');
});
