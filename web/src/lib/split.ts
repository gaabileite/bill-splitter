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
/** personId -> (itemId -> number of people sharing what they had). Missing means 1. */
export type SplitCounts = Record<string, Record<string, number>>;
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

/** Per-person subtotals: each person pays for the units they had, divided by the people sharing them. */
export function personSubtotals(
  items: Item[],
  personIds: string[],
  picks: PersonPicks,
  splits: SplitCounts = {},
): Record<string, number> {
  return Object.fromEntries(personIds.map((p) => [p, subtotalOf(items, picks[p] ?? {}, splits[p] ?? {})]));
}

export interface CoverageIssue {
  item: Item;
  /** Fraction of the item that people have claimed (1 = exactly covered). */
  covered: number;
}

/** Items whose claimed units don't add up to exactly 100%: nobody had it, partly covered, or over-claimed. */
export function coverageIssues(
  items: Item[],
  personIds: string[],
  picks: PersonPicks,
  splits: SplitCounts = {},
): CoverageIssue[] {
  const issues: CoverageIssue[] = [];
  for (const item of items) {
    let units = 0;
    for (const p of personIds) {
      const k = Math.min(item.quantity, picks[p]?.[item.id] ?? 0);
      if (k > 0) units += k / Math.max(1, splits[p]?.[item.id] ?? 1);
    }
    const covered = units / item.quantity;
    if (Math.abs(covered - 1) > 1e-9) issues.push({ item, covered });
  }
  return issues;
}
