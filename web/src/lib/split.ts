export interface Item {
  id: string;
  name: string;
  priceCents: number;
}

export interface RawItem {
  name: string;
  quantity: number;
  /** Total for the whole line (quantity x unit price), in cents. */
  lineTotalCents: number;
}

/** Splits `total` cents into `parts` shares that sum exactly; earlier shares get the leftover cents. */
export function splitEvenly(total: number, parts: number): number[] {
  if (parts <= 0) return [];
  const base = Math.floor(total / parts);
  const rem = total - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < rem ? 1 : 0));
}

/** Expands "2x Beer" lines into separate checkable rows whose prices sum to the line total. */
export function expandItems(raw: RawItem[]): Item[] {
  const out: Item[] = [];
  raw.forEach((r, i) => {
    const qty = Math.max(1, Math.floor(r.quantity) || 1);
    const prices = splitEvenly(r.lineTotalCents, qty);
    prices.forEach((priceCents, j) => {
      out.push({
        id: `i${i}-${j}`,
        name: qty > 1 ? `${r.name} (${j + 1}/${qty})` : r.name,
        priceCents,
      });
    });
  });
  return out;
}

export function subtotalOf(items: Item[], selectedIds: Iterable<string>): number {
  const sel = new Set(selectedIds);
  return items.reduce((sum, it) => (sel.has(it.id) ? sum + it.priceCents : sum), 0);
}

export function tipCents(subtotalCents: number, pct: number): number {
  if (!Number.isFinite(pct) || pct <= 0) return 0;
  return Math.round((subtotalCents * pct) / 100);
}

export function withTip(subtotalCents: number, pct: number): number {
  return subtotalCents + tipCents(subtotalCents, pct);
}

/**
 * Per-person subtotals. If several people tick the same item its price is shared among them,
 * with leftover cents going to the earliest people so shares always sum to the item price.
 */
export function personSubtotals(
  items: Item[],
  personIds: string[],
  selections: Record<string, string[]>,
): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(personIds.map((p) => [p, 0]));
  for (const item of items) {
    const claimants = personIds.filter((p) => selections[p]?.includes(item.id));
    if (claimants.length === 0) continue;
    splitEvenly(item.priceCents, claimants.length).forEach((share, i) => {
      totals[claimants[i]] += share;
    });
  }
  return totals;
}

export function unassigned(
  items: Item[],
  personIds: string[],
  selections: Record<string, string[]>,
): Item[] {
  return items.filter((it) => !personIds.some((p) => selections[p]?.includes(it.id)));
}
