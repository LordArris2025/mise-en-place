import { loadMatrix } from './loadMatrix.js';
import { checkSwap, DISCLAIMER } from './checkSwap.js';

const clean = (v) => String(v ?? '').trim();

// Logic behind the Rovo action. Always returns a plain object and never throws.
// If the matrix cannot be read, the result is NEEDS REVIEW, never PASS.
export async function runSwapCheck(getJson, input = {}) {
  const dish = clean(input.dish);
  const oldIngredient = clean(input.oldIngredient);
  const newIngredient = clean(input.newIngredient);
  const base = { dish, oldIngredient, newIngredient, newAllergens: [], notes: [], sources: [], disclaimer: DISCLAIMER };

  if (!oldIngredient || !newIngredient) {
    return { ...base, status: 'NEEDS REVIEW', message: 'Both the current and the proposed ingredient are required, chef review required' };
  }
  let matrix;
  try {
    matrix = await loadMatrix(getJson);
  } catch (err) {
    return { ...base, status: 'NEEDS REVIEW', message: `Allergen Matrix could not be read (${err.message}), chef review required` };
  }
  return checkSwap(matrix, dish, oldIngredient, newIngredient);
}
