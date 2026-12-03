import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadMatrix } from '../src/allergen/loadMatrix.js';
import { checkSwap } from '../src/allergen/checkSwap.js';

// pages-response.json: real response from the live site (author IDs redacted).
const pagesResponse = JSON.parse(readFileSync(new URL('./fixtures/pages-response.json', import.meta.url), 'utf8'));
// spaces response: built from the documented shape; the id is the real space ID of KITCHEN.
const spacesResponse = { results: [{ id: '3702788', key: 'KITCHEN', name: 'KITCHEN' }] };

function fakeGetter(calls, { spaces = spacesResponse, pages = pagesResponse } = {}) {
  return async (path) => {
    calls.push(path);
    return path.includes('/spaces?') ? spaces : pages;
  };
}

test('loadMatrix finds the space by key, then the page by exact title', async () => {
  const calls = [];
  const matrix = await loadMatrix(fakeGetter(calls));
  assert.deepEqual(calls, [
    '/wiki/api/v2/spaces?keys=KITCHEN',
    '/wiki/api/v2/pages?space-id=3702788&title=Allergen%20Matrix&body-format=storage',
  ]);
  assert.equal(matrix.rows.length, 10);
  assert.equal(
    matrix.sources[0].url,
    'https://one-atlas-gmgl.atlassian.net/wiki/spaces/KITCHEN/pages/5373953/Allergen+Matrix'
  );
});

test('end to end: loaded matrix drives checkSwap', async () => {
  const matrix = await loadMatrix(fakeGetter([]));
  const r = checkSwap(matrix, 'Chicken Satay', 'Peanut satay sauce', 'Sesame glaze');
  assert.equal(r.status, 'FLAGGED');
  assert.equal(r.sources[0].title, 'Allergen Matrix');
});

test('clear errors when the space or the page is missing', async () => {
  await assert.rejects(() => loadMatrix(fakeGetter([], { spaces: { results: [] } })), /space "KITCHEN" not found/);
  await assert.rejects(() => loadMatrix(fakeGetter([], { pages: { results: [] } })), /Page "Allergen Matrix" not found/);
});

test('a page with a similar title is not accepted', async () => {
  const other = JSON.parse(JSON.stringify(pagesResponse));
  other.results[0].title = 'Allergen Matrix (old)';
  await assert.rejects(() => loadMatrix(fakeGetter([], { pages: other })), /not found/);
});
