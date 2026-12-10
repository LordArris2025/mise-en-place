// Pure decision logic. The store is injected ({ get, set }); in the app it is @forge/kvs.
// Only the history is stored. The current decision is always derived from it.
export const DECISIONS = ['APPROVED', 'REJECTED'];
const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;
const MAX_HISTORY = 50;

export const decisionKey = (issueKey) => `decision:${issueKey}`;

// Plain text only, trimmed and capped, so a stored entry stays small and predictable.
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 200) : '');

// The request (dish and ingredient pair) is the fallback when the check object lacks them.
const snapshot = (c, request = {}) => (c ? {
  status: c.status,
  message: c.message,
  dish: text(c.dish ?? request.dish),
  oldIngredient: text(c.oldIngredient ?? request.oldIngredient),
  newIngredient: text(c.newIngredient ?? request.newIngredient),
  newAllergens: c.newAllergens ?? [],
  sources: (c.sources ?? []).map((s) => ({ title: s.title, url: s.url })),
} : null);

// Corrupt or missing stored data counts as "no decision", never as approved.
function normalise(value, issueKey) {
  const list = value && Array.isArray(value.history) ? value.history : [];
  const history = list.filter((e) => e && DECISIONS.includes(e.decision));
  return { issueKey, current: history.length ? history[history.length - 1] : null, history };
}

export async function getRecord(store, issueKey) {
  if (!ISSUE_KEY.test(String(issueKey))) return { ok: false, error: 'Invalid issue key' };
  return { ok: true, ...normalise(await store.get(decisionKey(issueKey)), issueKey) };
}

export async function recordDecision(store, input = {}, now = () => new Date().toISOString()) {
  const { issueKey, decision, accountId, check, request } = input;
  if (!ISSUE_KEY.test(String(issueKey))) return { ok: false, error: 'Invalid issue key' };
  if (!DECISIONS.includes(decision)) return { ok: false, error: 'Decision must be APPROVED or REJECTED' };
  if (!accountId) return { ok: false, error: 'No signed-in user' };
  const { history } = normalise(await store.get(decisionKey(issueKey)), issueKey);
  const entry = { decision, accountId, at: now(), check: snapshot(check, request) };
  const next = [...history, entry].slice(-MAX_HISTORY);
  await store.set(decisionKey(issueKey), { history: next });
  return { ok: true, issueKey, current: entry, history: next };
}
