// Presentation helpers for the panel. Pure functions, no Forge imports.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = (n) => String(n).padStart(2, '0');

// "2026-12-10T00:21:17.152Z" -> "10 Dec 2026, 00:21 UTC". Anything unreadable is returned as it is.
export function formatTime(iso) {
  const d = new Date(iso);
  if (typeof iso !== 'string' || Number.isNaN(d.getTime())) return String(iso ?? '');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
}

// "Chicken Satay: Peanut satay sauce to Tamarind paste". Older entries have no pair: returns ''.
export function describeChange(check) {
  if (!check || !check.oldIngredient || !check.newIngredient) return '';
  const pair = `${check.oldIngredient} to ${check.newIngredient}`;
  return check.dish ? `${check.dish}: ${pair}` : pair;
}
