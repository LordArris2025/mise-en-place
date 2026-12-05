// Reads the Menu Change fields of an issue by display name (field IDs differ on every site).
// Input is the JSON of GET /rest/api/3/issue/{key}?expand=names. Pure function, never throws.
const WANTED = {
  outlet: 'outlet',
  dish: 'dish',
  oldIngredient: 'current ingredient',
  newIngredient: 'proposed ingredient',
  reason: 'reason',
};
const REQUIRED = ['oldIngredient', 'newIngredient'];

// Plain strings, option objects ({ value }) and Atlassian Document Format all become text.
function text(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return String(value);
  if (typeof value.text === 'string') return value.text.trim();
  if (typeof value.value === 'string') return value.value.trim();
  if (Array.isArray(value.content)) return value.content.map(text).filter(Boolean).join(' ').trim();
  return '';
}

export function extractMenuChange(issue) {
  const names = (issue && issue.names) || {};
  const fields = (issue && issue.fields) || {};
  const idsByName = {};
  for (const [id, label] of Object.entries(names)) {
    const key = String(label).trim().toLowerCase();
    (idsByName[key] = idsByName[key] || []).push(id);
  }
  const values = {};
  const missing = [];
  for (const [prop, label] of Object.entries(WANTED)) {
    const found = (idsByName[label] || []).map((id) => text(fields[id])).find(Boolean);
    if (found) values[prop] = found; else missing.push(label);
  }
  return { ok: REQUIRED.every((p) => values[p]), values, missing };
}
