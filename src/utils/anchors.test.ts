import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Dossier } from '../types/dossier';
import { extractAnchorIndex } from './anchors';

function loadAllJsonDossiers(): Dossier[] {
  const dir = path.resolve(process.cwd(), 'src/content/essays');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Dossier);
}

const ALL_DOSSIERS = loadAllJsonDossiers();

test('extractAnchorIndex indexes Constitutional Articles and SC cases across all 14 dossiers', () => {
  const index = extractAnchorIndex(ALL_DOSSIERS);
  assert.ok(index.articles.length >= 25);
  assert.ok(index.judgmentsAndCommittees.length >= 25);

  const navtej = index.judgmentsAndCommittees.find((item) =>
    item.label.toLowerCase().includes('navtej')
  );
  assert.ok(navtej, 'Expected Navtej Singh Johar to be indexed');
  assert.ok(navtej.dossiers.length >= 1);

  const art21 = index.articles.find((item) =>
    item.label.toLowerCase().includes('article 21')
  );
  assert.ok(art21, 'Expected Article 21 references to be indexed');
});
