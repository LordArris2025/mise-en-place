import Resolver from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { runSwapCheck } from './allergen/swapAction.js';
import { getRecord, recordDecision } from './decisions/decisions.js';
import { getJson } from './rovo-actions.js';

const store = { get: (k) => kvs.get(k), set: (k, v) => kvs.set(k, v) };
const resolver = new Resolver();

// The check is re-run here, so a stored decision never depends on what the browser sends.
resolver.define('runCheck', ({ payload = {} }) => runSwapCheck(getJson, payload));

resolver.define('getDecision', ({ payload = {} }) => getRecord(store, payload.issueKey));

resolver.define('saveDecision', async ({ payload = {}, context }) => {
  const check = await runSwapCheck(getJson, payload);
  return recordDecision(store, {
    issueKey: payload.issueKey,
    decision: payload.decision,
    accountId: context.accountId,
    check,
  });
});

export const handler = resolver.getDefinitions();
