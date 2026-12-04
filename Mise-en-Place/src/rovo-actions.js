import api, { assumeTrustedRoute } from '@forge/api';
import { runSwapCheck } from './allergen/swapAction.js';

// Paths come from constants and IDs returned by Confluence, so they are trusted.
export async function getJson(path) {
  const res = await api.asApp().requestConfluence(assumeTrustedRoute(path), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Confluence returned HTTP ${res.status}`);
  return res.json();
}

// Rovo action handler. Must return an object, never a string.
export async function checkIngredientSwap(payload) {
  return runSwapCheck(getJson, payload);
}
