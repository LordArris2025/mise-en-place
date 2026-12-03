import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runSwapCheck } from '../src/allergen/swapAction.js';

const pages = JSON.parse(readFileSync(new URL('./fixtures/pages-response.json', import.meta.url), 'utf8'));
const spaces = { results: [{ id: '3702788', key: 'KITCHEN' }] };
const getter = async (path) => (path.includes('/spaces?') ? spaces : pages);
const dish = 'Chicken Satay';

test('action flags sesame using the matrix read from Confluence data', async () => {
  const r = await runSwapCheck(getter, { dish, oldIngredient: 'Peanut satay sauce', newIngredient: 'Sesame glaze' });
  assert.equal(r.status, 'FLAGGED');
  assert.deepEqual(r.newAllergens, ['sesame']);
  assert.equal(r.sources[0].title, 'Allergen Matrix');
});

test('action passes a swap that adds no allergen', async () => {
  const r = await runSwapCheck(getter, { dish, oldIngredient: 'Soy sauce', newIngredient: 'Tamarind paste' });
  assert.equal(r.status, 'PASS');
});

test('unknown ingredient needs chef review', async () => {
  const r = await runSwapCheck(getter, { dish, oldIngredient: 'Soy sauce', newIngredient: 'Dragon fruit foam' });
  assert.equal(r.status, 'NEEDS REVIEW');
});

test('Confluence failure never produces PASS and does not throw', async () => {
  const broken = async () => { throw new Error('Confluence returned HTTP 403'); };
  const r = await runSwapCheck(broken, { dish, oldIngredient: 'Soy sauce', newIngredient: 'Tamarind paste' });
  assert.equal(r.status, 'NEEDS REVIEW');
  assert.match(r.message, /could not be read/);
  assert.ok(r.disclaimer);
});

test('missing input needs chef review', async () => {
  const r = await runSwapCheck(getter, { dish, newIngredient: 'Sesame glaze' });
  assert.equal(r.status, 'NEEDS REVIEW');
});
