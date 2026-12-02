import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseMatrix, parseAllergens } from '../src/allergen/matrix.js';
import { checkSwap } from '../src/allergen/checkSwap.js';

// Real Confluence storage-format HTML, copied from the live Allergen Matrix page.
const html = readFileSync(new URL('./fixtures/real-storage.html', import.meta.url), 'utf8');
const matrix = {
  rows: parseMatrix(html),
  sources: [{ title: 'Allergen Matrix', url: 'https://example.atlassian.net/wiki/spaces/KITCHEN/pages/5373953/Allergen+Matrix' }],
};
const swap = (o, n) => checkSwap(matrix, 'Chicken Satay', o, n);

test('parser reads 10 data rows from real storage format', () => {
  assert.equal(matrix.rows.length, 10);
  assert.equal(matrix.rows[0].ingredient, 'Peanut satay sauce');
  assert.equal(matrix.rows[9].supplierStatus, 'Unknown');
});

test('parser rejects a page without the expected columns', () => {
  assert.throws(() => parseMatrix('<table><tbody><tr><th>A</th></tr><tr><td>x</td></tr></tbody></table>'));
  assert.throws(() => parseMatrix('<p>no table</p>'));
});

test('case 1: peanut satay sauce to sesame glaze is FLAGGED (sesame)', () => {
  const r = swap('Peanut satay sauce', 'Sesame glaze');
  assert.equal(r.status, 'FLAGGED');
  assert.deepEqual(r.newAllergens, ['sesame']);
  assert.equal(r.message, 'Introduces: sesame');
  assert.equal(r.sources[0].title, 'Allergen Matrix');
});

test('case 2: soy sauce to tamarind paste is PASS', () => {
  const r = swap('Soy sauce', 'Tamarind paste');
  assert.equal(r.status, 'PASS');
  assert.deepEqual(r.newAllergens, []);
  assert.match(r.disclaimer, /not a food-safety guarantee/);
});

test('case 3: ingredient not in the matrix is NEEDS REVIEW (not found)', () => {
  const r = swap('Peanut satay sauce', 'Mango chutney');
  assert.equal(r.status, 'NEEDS REVIEW');
  assert.match(r.message, /not found/);
});

test('case 4: supplier status Unknown is NEEDS REVIEW (supplier unknown)', () => {
  const r = swap('Peanut satay sauce', 'New supplier chilli paste');
  assert.equal(r.status, 'NEEDS REVIEW');
  assert.match(r.message, /Supplier status unknown/);
});

test('extra: matching ignores case and extra spaces', () => {
  assert.equal(swap('  peanut   SATAY sauce ', 'sesame GLAZE').status, 'FLAGGED');
});

test('extra: unknown current ingredient is NEEDS REVIEW, never PASS', () => {
  const r = swap('Mystery paste', 'Tamarind paste');
  assert.equal(r.status, 'NEEDS REVIEW');
  assert.match(r.message, /Current ingredient not found/);
});

test('extra: matrix note is carried through on PASS', () => {
  const r = swap('Soy sauce', 'Coconut milk');
  assert.equal(r.status, 'PASS');
  assert.deepEqual(r.notes, ['Matrix note: check local rule']);
});

test('extra: allergen parsing', () => {
  assert.deepEqual(parseAllergens('gluten, egg').allergens, ['gluten', 'egg']);
  assert.equal(parseAllergens('none declared').allergens.length, 0);
  assert.equal(parseAllergens('not yet reviewed').status, 'unreviewed');
});
