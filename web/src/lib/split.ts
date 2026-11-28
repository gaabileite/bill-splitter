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

export const MAX_SPLIT = 10;

/** Next value when tapping the split button: 1 -> 2 -> ... -> MAX_SPLIT -> 1. */
export const nextSplit = (n: number) => (n >= MAX_SPLIT ? 1 : n + 1);

/** One person's share of an item split between `people` people. Rounds up so the bill is always covered. */
export function shareOf(item: Item, people = 1): number {
  return splitEvenly(item.priceCents, Math.max(1, Math.floor(people)))[0] ?? 0;
}

export function subtotalOf(items: Item[], selectedIds: Iterable<string>, splits: Record<string, number> = {}): number {
  const sel = new Set(selectedIds);
  return items.reduce((sum, it) => (sel.has(it.id) ? sum + shareOf(it, splits[it.id] ?? 1) : sum), 0);
}

export function tipCents(subtotalCents: number, pct: number): number {
  if (!Number.isFinite(pct) || pct <= 0) return 0;
  return Math.round((subtotalCents * pct) / 100);
}

export function withTip(subtotalCents: number, pct: number): number {
  return subtotalCents + tipCents(subtotalCents, pct);
}

export type Selections = Record<string, string[]>;
/** personId -> (itemId -> number of people sharing it). Missing means 1. */
export type SplitCounts = Record<string, Record<string, number>>;

/** Per-person subtotals: each person pays their own share (price / people sharing) of the items they ticked. */
export function personSubtotals(
  items: Item[],
  personIds: string[],
  selections: Selections,
  splits: SplitCounts = {},
): Record<string, number> {
  return Object.fromEntries(personIds.map((p) => [p, subtotalOf(items, selections[p] ?? [], splits[p] ?? {})]));
}

export interface CoverageIssue {
  item: Item;
  /** Fraction of the item that people have claimed (1 = exactly covered). */
  covered: number;
}

/** Items whose claimed shares don't add up to exactly 100%: nobody picked, partly covered, or over-claimed. */
export function coverageIssues(
  items: Item[],
  personIds: string[],
  selections: Selections,
  splits: SplitCounts = {},
): CoverageIssue[] {
  const issues: CoverageIssue[] = [];
  for (const item of items) {
    let covered = 0;
    for (const p of personIds) {
      if (selections[p]?.includes(item.id)) covered += 1 / Math.max(1, splits[p]?.[item.id] ?? 1);
    }
    if (Math.abs(covered - 1) > 1e-9) issues.push({ item, covered });
  }
  return issues;
}
