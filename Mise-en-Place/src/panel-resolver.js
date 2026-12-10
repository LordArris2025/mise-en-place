import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { runSwapCheck } from './allergen/swapAction.js';
import { getRecord, recordDecision } from './decisions/decisions.js';
import { extractMenuChange } from './request/menuChange.js';
import { getJson } from './rovo-actions.js';

const store = { get: (k) => kvs.get(k), set: (k, v) => kvs.set(k, v) };
const resolver = new Resolver();
const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-\d+$/;
const noRequest = (error) => ({ ok: false, values: {}, missing: [], error });

// The check is re-run here, so a stored decision never depends on what the browser sends.
resolver.define('runCheck', ({ payload = {} }) => runSwapCheck(getJson, payload));

resolver.define('getDecision', ({ payload = {} }) => getRecord(store, payload.issueKey));

// Reads the Menu Change fields of the issue by display name, as the signed-in user.
resolver.define('getRequest', async ({ payload = {} }) => {
  const key = String(payload.issueKey || '');
  if (!ISSUE_KEY.test(key)) return noRequest('Invalid issue key');
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?expand=names`);
  if (!res.ok) return noRequest(`Jira returned HTTP ${res.status}`);
  return extractMenuChange(await res.json());
});

resolver.define('saveDecision', async ({ payload = {}, context }) => {
  const check = await runSwapCheck(getJson, payload);
  return recordDecision(store, {
    issueKey: payload.issueKey,
    decision: payload.decision,
    accountId: context.accountId,
    check,
    request: { dish: payload.dish, oldIngredient: payload.oldIngredient, newIngredient: payload.newIngredient },
  });
});

export const handler = resolver.getDefinitions();
