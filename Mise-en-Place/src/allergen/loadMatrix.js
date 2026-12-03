import { parseMatrix } from './matrix.js';

// Judges install the app on their own site, so we never hardcode page IDs.
// We find the space by key and the page by exact title.
export const SPACE_KEY = 'KITCHEN';
export const MATRIX_TITLE = 'Allergen Matrix';

// getJson(path) must return parsed JSON for a Confluence REST path and throw on HTTP errors.
// This keeps the loader testable and lets the panel (bridge) and Rovo (api) share it.
export async function loadMatrix(getJson, { spaceKey = SPACE_KEY, title = MATRIX_TITLE } = {}) {
  const spaces = await getJson(`/wiki/api/v2/spaces?keys=${encodeURIComponent(spaceKey)}`);
  const space = spaces && spaces.results && spaces.results[0];
  if (!space) throw new Error(`Confluence space "${spaceKey}" not found`);

  const pages = await getJson(
    `/wiki/api/v2/pages?space-id=${encodeURIComponent(space.id)}&title=${encodeURIComponent(title)}&body-format=storage`
  );
  const page = ((pages && pages.results) || []).find((p) => p.title === title);
  if (!page) throw new Error(`Page "${title}" not found in space "${spaceKey}"`);

  const html = page.body && page.body.storage && page.body.storage.value;
  if (!html) throw new Error(`Page "${title}" has no readable body`);

  const base = (pages._links && pages._links.base) || '';
  const webui = (page._links && page._links.webui) || '';
  return { rows: parseMatrix(html), sources: [{ title: page.title, url: base + webui }] };
}
