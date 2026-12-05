import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMenuChange } from '../src/request/menuChange.js';

const names = {
  summary: 'Summary', customfield_10100: 'Outlet', customfield_10101: 'Dish',
  customfield_10102: 'Current ingredient', customfield_10103: 'Proposed ingredient', customfield_10104: 'Reason',
};
const fields = {
  summary: 'Outlet 3: swap peanut satay sauce', customfield_10100: 'Outlet 3', customfield_10101: 'Chicken Satay',
  customfield_10102: 'Peanut satay sauce', customfield_10103: 'Sesame glaze', customfield_10104: 'Supplier out of stock',
};

test('reads the five Menu Change fields by display name', () => {
  const r = extractMenuChange({ names, fields });
  assert.equal(r.ok, true);
  assert.deepEqual(r.values, { outlet: 'Outlet 3', dish: 'Chicken Satay', oldIngredient: 'Peanut satay sauce', newIngredient: 'Sesame glaze', reason: 'Supplier out of stock' });
  assert.deepEqual(r.missing, []);
});

test('name matching ignores case and spaces, and other fields are ignored', () => {
  const r = extractMenuChange({ names: { ...names, customfield_10102: '  CURRENT Ingredient ', customfield_99: 'Sprint' }, fields: { ...fields, customfield_99: 'x' } });
  assert.equal(r.values.oldIngredient, 'Peanut satay sauce');
});

test('option objects and rich text values become plain text', () => {
  const adf = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Sesame glaze' }] }] };
  const r = extractMenuChange({ names, fields: { ...fields, customfield_10100: { value: 'Outlet 3' }, customfield_10103: adf } });
  assert.equal(r.values.outlet, 'Outlet 3');
  assert.equal(r.values.newIngredient, 'Sesame glaze');
});

test('a missing required field gives ok false and names what is missing', () => {
  const r = extractMenuChange({ names, fields: { ...fields, customfield_10103: '' } });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['proposed ingredient']);
});

test('an issue without the fields, or bad input, never throws', () => {
  for (const bad of [undefined, null, {}, { names: {}, fields: {} }, { names: 5, fields: 'x' }]) {
    const r = extractMenuChange(bad);
    assert.equal(r.ok, false);
  }
});

test('when two fields share a display name, the one with a value is used', () => {
  const r = extractMenuChange({ names: { ...names, customfield_20000: 'Dish' }, fields: { ...fields, customfield_20000: '', customfield_10101: 'Beef Rendang' } });
  assert.equal(r.values.dish, 'Beef Rendang');
});
