import test from 'node:test';
import assert from 'node:assert/strict';
import { getRecord, recordDecision, decisionKey } from '../src/decisions/decisions.js';

const memory = () => { const m = new Map(); return { m, get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); } }; };
const check = { status: 'FLAGGED', message: 'Introduces: sesame', newAllergens: ['sesame'], sources: [{ title: 'Allergen Matrix', url: 'https://x/wiki/p', extra: 'dropped' }], secret: 'x' };
const base = { issueKey: 'MEP-1', accountId: 'acc-1', check };

test('a new issue has no decision and empty history', async () => {
  const r = await getRecord(memory(), 'MEP-1');
  assert.equal(r.ok, true);
  assert.equal(r.current, null);
  assert.deepEqual(r.history, []);
});

test('reject then approve keeps both entries in order', async () => {
  const s = memory();
  let t = 0;
  const now = () => `2026-12-04T10:0${t++}:00.000Z`;
  await recordDecision(s, { ...base, decision: 'REJECTED' }, now);
  const r = await recordDecision(s, { ...base, accountId: 'acc-2', decision: 'APPROVED' }, now);
  assert.equal(r.current.decision, 'APPROVED');
  assert.deepEqual(r.history.map((e) => e.decision), ['REJECTED', 'APPROVED']);
  const again = await getRecord(s, 'MEP-1');
  assert.equal(again.current.accountId, 'acc-2');
  assert.equal(again.history[0].at, '2026-12-04T10:00:00.000Z');
});

test('invalid decision, issue key or user is rejected and nothing is written', async () => {
  const s = memory();
  for (const bad of [{ decision: 'MAYBE' }, { decision: 'APPROVED', issueKey: 'bad key' }, { decision: 'APPROVED', accountId: '' }]) {
    const r = await recordDecision(s, { ...base, ...bad });
    assert.equal(r.ok, false);
  }
  assert.equal(s.m.size, 0);
});

test('corrupt stored data is treated as no decision, never approved', async () => {
  const s = memory();
  s.m.set(decisionKey('MEP-1'), { history: [{ decision: 'APPROVED-ish' }, null], current: 'APPROVED' });
  const r = await getRecord(s, 'MEP-1');
  assert.equal(r.current, null);
  assert.equal(r.history.length, 0);
});

test('the stored snapshot keeps only the expected fields', async () => {
  const s = memory();
  const r = await recordDecision(s, { ...base, decision: 'REJECTED' });
  assert.deepEqual(r.current.check.sources, [{ title: 'Allergen Matrix', url: 'https://x/wiki/p' }]);
  assert.equal('secret' in r.current.check, false);
  assert.equal('current' in s.m.get(decisionKey('MEP-1')), false);
});

test('history is capped at 50 entries', async () => {
  const s = memory();
  for (let i = 0; i < 55; i++) await recordDecision(s, { ...base, decision: i % 2 ? 'APPROVED' : 'REJECTED' });
  assert.equal((await getRecord(s, 'MEP-1')).history.length, 50);
});

test('the snapshot stores the dish and ingredient pair, trimmed and capped', async () => {
  const s = memory();
  const withPair = { ...check, dish: ' Chicken Satay ', oldIngredient: 'Peanut satay sauce', newIngredient: 'x'.repeat(300) };
  const r = await recordDecision(s, { ...base, check: withPair, decision: 'APPROVED' });
  assert.equal(r.current.check.dish, 'Chicken Satay');
  assert.equal(r.current.check.oldIngredient, 'Peanut satay sauce');
  assert.equal(r.current.check.newIngredient.length, 200);
});

test('the request fills the pair when the check lacks it; bad values become empty text', async () => {
  const s = memory();
  const request = { dish: 'Chicken Satay', oldIngredient: 'Peanut satay sauce', newIngredient: 'Tamarind paste' };
  const r = await recordDecision(s, { ...base, decision: 'APPROVED', request });
  assert.equal(r.current.check.newIngredient, 'Tamarind paste');
  const bad = await recordDecision(s, { ...base, check: { ...check, dish: 42, oldIngredient: null }, decision: 'REJECTED' });
  assert.equal(bad.current.check.dish, '');
  assert.equal(bad.current.check.oldIngredient, '');
});
