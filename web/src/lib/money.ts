/** All money is handled as integer cents to avoid floating-point drift. */

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100);
}

/** Parses user input like "12.5", "12,50" or "$1,234.56" into cents. Returns null if invalid. */
export function parsePriceToCents(input: string): number | null {
  let s = input.trim().replace(/[^\d.,-]/g, "");
  if (!s) return null;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  const decimalSep = lastDot > lastComma ? "." : lastComma > -1 ? "," : null;
  if (decimalSep) {
    const idx = s.lastIndexOf(decimalSep);
    const frac = s.slice(idx + 1);
    // A separator followed by exactly 3 digits (and no other separator type) is a thousands mark.
    const isThousands = frac.length === 3 && (lastDot === -1 || lastComma === -1) && s.split(decimalSep).length > 1 && idx === s.indexOf(decimalSep);
    if (isThousands) s = s.replace(/[.,]/g, "");
    else s = s.slice(0, idx).replace(/[.,]/g, "") + "." + frac;
  }
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
