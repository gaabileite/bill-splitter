export interface Item {
  id: string;
  name: string;
  /** Price of ONE unit, in cents. */
  priceCents: number;
  /** How many units are on the bill (e.g. 2 for "2x latte"). */
  quantity: number;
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

/** One item per bill line: "2x Latte 9.00" becomes quantity 2 at 4.50 each. */
export function toItems(raw: RawItem[]): Item[] {
  return raw.map((r, i) => {
    const quantity = Math.max(1, Math.floor(r.quantity) || 1);
    return { id: `i${i}`, name: r.name, quantity, priceCents: Math.round(r.lineTotalCents / quantity) };
  });
}

export const lineTotal = (item: Item) => item.priceCents * item.quantity;

export const MAX_SPLIT = 10;

/** Next value when tapping the split button: 1 -> 2 -> ... -> MAX_SPLIT -> 1. */
export const nextSplit = (n: number) => (n >= MAX_SPLIT ? 1 : n + 1);

/** units consumed per item id; missing means 0 */
export type Picks = Record<string, number>;
export type PersonPicks = Record<string, Picks>;

/**
 * What one person pays for an item: `units` of it, shared with `people` people.
 * Rounds up so the bill is always covered.
 */
export function costOf(item: Item, units: number, people = 1): number {
  const u = Math.max(0, Math.min(item.quantity, Math.floor(units) || 0));
  return splitEvenly(item.priceCents * u, Math.max(1, Math.floor(people)))[0] ?? 0;
}

export function subtotalOf(items: Item[], picks: Picks, splits: Record<string, number> = {}): number {
  return items.reduce((sum, it) => sum + costOf(it, picks[it.id] ?? 0, splits[it.id] ?? 1), 0);
}

export function tipCents(subtotalCents: number, pct: number): number {
  if (!Number.isFinite(pct) || pct <= 0) return 0;
  return Math.round((subtotalCents * pct) / 100);
}

export function withTip(subtotalCents: number, pct: number): number {
  return subtotalCents + tipCents(subtotalCents, pct);
}

/** Splits `total` cents in proportion to `weights`, summing exactly (largest remainder; ties go to earlier entries). */
export function allocateProportionally(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  exact
    .map((x, idx) => ({ idx, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx)
    .forEach(({ idx }) => {
      if (left > 0 && weights[idx] > 0) {
        out[idx] += 1;
        left -= 1;
      }
    });
  return out;
}

const unitsOf = (item: Item, picks: PersonPicks, personId: string) => Math.max(0, Math.min(item.quantity, Math.floor(picks[personId]?.[item.id] ?? 0)));

/**
 * Per-person subtotals at the table. Each person pays for the units they picked, but when people pick
 * more units than the bill has (e.g. everyone ticks the same nachos), the whole line is shared between
 * them in proportion to the units they picked.
 */
export function personSubtotals(items: Item[], personIds: string[], picks: PersonPicks): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(personIds.map((p) => [p, 0]));
  for (const item of items) {
    const claims = personIds.map((p) => unitsOf(item, picks, p));
    const claimed = claims.reduce((a, b) => a + b, 0);
    if (claimed === 0) continue;
    if (claimed <= item.quantity) {
      personIds.forEach((p, i) => (totals[p] += item.priceCents * claims[i]));
    } else {
      allocateProportionally(lineTotal(item), claims).forEach((cents, i) => (totals[personIds[i]] += cents));
    }
  }
  return totals;
}

export interface CoverageIssue {
  item: Item;
  /** Fraction of the item that people have claimed (always below 1 here). */
  covered: number;
}

/** Items that nobody (or not enough people) picked. Picking an item more than once is fine: it gets shared. */
export function coverageIssues(items: Item[], personIds: string[], picks: PersonPicks): CoverageIssue[] {
  const issues: CoverageIssue[] = [];
  for (const item of items) {
    const claimed = personIds.reduce((sum, p) => sum + unitsOf(item, picks, p), 0);
    if (claimed < item.quantity) issues.push({ item, covered: claimed / item.quantity });
  }
  return issues;
}
