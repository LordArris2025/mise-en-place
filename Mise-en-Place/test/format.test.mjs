import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, describeChange } from '../src/decisions/format.js';

test('formatTime gives a readable UTC time', () => {
  assert.equal(formatTime('2026-12-10T00:21:17.152Z'), '10 Dec 2026, 00:21 UTC');
  assert.equal(formatTime('2026-01-05T14:05:00.000Z'), '5 Jan 2026, 14:05 UTC');
});

test('formatTime returns unreadable input as text and never throws', () => {
  assert.equal(formatTime('not a date'), 'not a date');
  assert.equal(formatTime(undefined), '');
  assert.equal(formatTime(null), '');
});

test('describeChange shows the pair, with the dish when there is one, and nothing for old entries', () => {
  assert.equal(describeChange({ dish: 'Chicken Satay', oldIngredient: 'Peanut satay sauce', newIngredient: 'Tamarind paste' }), 'Chicken Satay: Peanut satay sauce to Tamarind paste');
  assert.equal(describeChange({ oldIngredient: 'a', newIngredient: 'b' }), 'a to b');
  assert.equal(describeChange({ status: 'PASS' }), '');
  assert.equal(describeChange(null), '');
});
