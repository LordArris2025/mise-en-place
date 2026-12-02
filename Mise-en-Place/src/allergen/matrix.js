// Plain, testable code. No AI, no network. Parses the Allergen Matrix table
// from Confluence storage format and normalises allergen cells.

function stripTags(s) {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseMatrix(html) {
  const table = String(html || '').match(/<table[\s\S]*?<\/table>/i);
  if (!table) throw new Error('No table found in the Allergen Matrix page');
  const rows = [...table[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
    [...m[1].matchAll(/<t[hd](?=[\s>])[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => stripTags(c[1]))
  );
  if (rows.length < 2) throw new Error('Allergen Matrix table has no data rows');
  const header = rows[0].map((h) => h.toLowerCase());
  const iIng = header.indexOf('ingredient');
  const iAll = header.indexOf('allergens declared');
  const iHal = header.indexOf('halal supplier status');
  if (iIng < 0 || iAll < 0 || iHal < 0) {
    throw new Error('Allergen Matrix columns must be: Ingredient, Allergens declared, Halal supplier status');
  }
  return rows
    .slice(1)
    .filter((r) => r.length > Math.max(iIng, iAll, iHal) && r[iIng])
    .map((r) => ({ ingredient: r[iIng], allergensRaw: r[iAll], supplierStatus: r[iHal] }));
}

export function parseAllergens(raw) {
  const text = String(raw || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const note = (text.match(/\(([^)]*)\)/) || [])[1] || null;
  const base = text.replace(/\([^)]*\)/g, '').trim();
  if (base === 'none declared') return { status: 'declared', allergens: [], note };
  if (base === '' || base === 'not yet reviewed') return { status: 'unreviewed', allergens: [], note };
  const allergens = base.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  return { status: 'declared', allergens, note };
}
