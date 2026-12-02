import { parseAllergens } from './matrix.js';

export const DISCLAIMER =
  'PASS only means no new allergens were found in the matrix. It is not a food-safety guarantee or an official halal status.';

const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

// matrix = { rows: [{ ingredient, allergensRaw, supplierStatus }], sources: [{ title, url }] }
export function checkSwap(matrix, dish, oldIngredient, newIngredient) {
  const find = (name) => matrix.rows.find((r) => norm(r.ingredient) === norm(name));
  const out = (status, message, extra = {}) => ({
    status,
    message,
    dish,
    oldIngredient,
    newIngredient,
    newAllergens: [],
    notes: [],
    sources: matrix.sources || [],
    disclaimer: DISCLAIMER,
    ...extra,
  });

  const newRow = find(newIngredient);
  if (!newRow) return out('NEEDS REVIEW', 'Ingredient not found, chef review required');
  if (!/^verified/.test(norm(newRow.supplierStatus))) {
    return out('NEEDS REVIEW', 'Supplier status unknown, chef review required');
  }
  const newA = parseAllergens(newRow.allergensRaw);
  if (newA.status === 'unreviewed') {
    return out('NEEDS REVIEW', 'Allergens not yet reviewed, chef review required');
  }
  const oldRow = find(oldIngredient);
  if (!oldRow) return out('NEEDS REVIEW', 'Current ingredient not found, chef review required');
  const oldA = parseAllergens(oldRow.allergensRaw);
  if (oldA.status === 'unreviewed') {
    return out('NEEDS REVIEW', 'Current ingredient allergens not reviewed, chef review required');
  }

  const added = newA.allergens.filter((a) => !oldA.allergens.includes(a));
  const notes = newA.note ? [`Matrix note: ${newA.note}`] : [];
  if (added.length) return out('FLAGGED', `Introduces: ${added.join(', ')}`, { newAllergens: added, notes });
  return out('PASS', 'No new allergens found in matrix', { notes });
}
