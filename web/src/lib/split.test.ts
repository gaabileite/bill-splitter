import { describe, expect, it } from "vitest";
import { allocateProportionally, coverageIssues, costOf, lineTotal, nextSplit, personSubtotals, splitEvenly, subtotalOf, tipCents, toItems, withTip } from "./split";
import { centsToInput, parsePriceToCents } from "./money";

describe("splitEvenly", () => {
  it("sums exactly and gives leftovers to the first parts", () => {
    expect(splitEvenly(100, 3)).toEqual([34, 33, 33]);
    expect(splitEvenly(1000, 4)).toEqual([250, 250, 250, 250]);
    expect(splitEvenly(1, 3).reduce((a, b) => a + b, 0)).toBe(1);
  });
});

describe("toItems", () => {
  it("keeps one item per bill line with a unit price and quantity", () => {
    const items = toItems([
      { name: "Latte Macchiato", quantity: 2, lineTotalCents: 900 },
      { name: "Salad", quantity: 1, lineTotalCents: 850 },
    ]);
    expect(items).toEqual([
      { id: "i0", name: "Latte Macchiato", quantity: 2, priceCents: 450 },
      { id: "i1", name: "Salad", quantity: 1, priceCents: 850 },
    ]);
    expect(lineTotal(items[0])).toBe(900);
  });
  it("sanitises bad quantities", () => {
    expect(toItems([{ name: "x", quantity: 0, lineTotalCents: 500 }])[0].quantity).toBe(1);
    expect(toItems([{ name: "x", quantity: NaN, lineTotalCents: 500 }])[0].quantity).toBe(1);
  });
});

describe("tips and subtotals", () => {
  const items = toItems([
    { name: "A", quantity: 1, lineTotalCents: 1000 },
    { name: "B", quantity: 3, lineTotalCents: 1650 }, // 5.50 each
  ]);
  const [a, b] = items;
  it("adds the units each person had", () => {
    expect(subtotalOf(items, { [a.id]: 1, [b.id]: 2 })).toBe(1000 + 1100);
    expect(subtotalOf(items, {})).toBe(0);
  });
  it("never charges more units than are on the bill", () => {
    expect(subtotalOf(items, { [b.id]: 9 })).toBe(1650);
    expect(costOf(b, -2)).toBe(0);
  });
  it("applies tip percentage with rounding", () => {
    expect(tipCents(1550, 10)).toBe(155);
    expect(withTip(1550, 12.5)).toBe(1550 + 194);
    expect(tipCents(1000, 0)).toBe(0);
    expect(tipCents(1000, NaN)).toBe(0);
  });
});

describe("sharing what you had between people", () => {
  const items = toItems([
    { name: "Nachos", quantity: 1, lineTotalCents: 2000 },
    { name: "Coke", quantity: 1, lineTotalCents: 200 },
    { name: "Wings", quantity: 1, lineTotalCents: 1000 },
    { name: "Latte", quantity: 2, lineTotalCents: 900 },
  ]);
  const [nachos, coke, wings, latte] = items;

  it("cycles 1 -> 2 -> ... -> 10 -> 1", () => {
    expect(nextSplit(1)).toBe(2);
    expect(nextSplit(2)).toBe(3);
    expect(nextSplit(10)).toBe(1);
  });
  it("gives each person price x units / people, rounded up", () => {
    expect(costOf(nachos, 1, 1)).toBe(2000);
    expect(costOf(nachos, 1, 3)).toBe(667);
    expect(costOf(coke, 1, 2)).toBe(100);
    expect(costOf(latte, 2, 1)).toBe(900);
    expect(costOf(latte, 2, 2)).toBe(450); // two lattes shared by two people
    expect(costOf(nachos, 1, 0)).toBe(2000);
  });
});

describe("sharing at the table", () => {
  const items = toItems([
    { name: "Nachos", quantity: 1, lineTotalCents: 2000 },
    { name: "Coke", quantity: 1, lineTotalCents: 200 },
    { name: "Wings", quantity: 1, lineTotalCents: 1000 },
    { name: "Latte", quantity: 2, lineTotalCents: 900 }, // 4.50 each
    { name: "Beer", quantity: 3, lineTotalCents: 2100 }, // 7.00 each
  ]);
  const [nachos, coke, wings, latte, beer] = items;
  const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);

  it("splits an item equally between everyone who picked it", () => {
    const picks = { a: { [nachos.id]: 1 }, b: { [nachos.id]: 1 }, c: { [nachos.id]: 1 }, d: { [nachos.id]: 1 } };
    expect(personSubtotals(items, ["a", "b", "c", "d"], picks)).toEqual({ a: 500, b: 500, c: 500, d: 500 });
  });
  it("keeps shares exact when the price does not divide evenly", () => {
    const picks = { a: { [wings.id]: 1 }, b: { [wings.id]: 1 }, c: { [wings.id]: 1 } };
    const out = personSubtotals(items, ["a", "b", "c"], picks);
    expect(out).toEqual({ a: 334, b: 333, c: 333 });
    expect(sum(out)).toBe(1000);
  });
  it("lets people pick different things without sharing", () => {
    const picks = { a: { [nachos.id]: 1, [coke.id]: 1 }, b: { [wings.id]: 1 }, c: {} };
    expect(personSubtotals(items, ["a", "b", "c"], picks)).toEqual({ a: 2200, b: 1000, c: 0 });
  });
  it("charges units separately when they fit on the bill", () => {
    const picks = { a: { [latte.id]: 1 }, b: { [latte.id]: 1 }, c: { [beer.id]: 3 } };
    expect(personSubtotals(items, ["a", "b", "c"], picks)).toEqual({ a: 450, b: 450, c: 2100 });
  });
  it("shares the whole line in proportion when people pick more units than exist", () => {
    // 2 lattes: a had 2, b had 1 -> 3 claimed, so 9.00 is split 2:1
    const out = personSubtotals(items, ["a", "b"], { a: { [latte.id]: 2 }, b: { [latte.id]: 1 } });
    expect(out).toEqual({ a: 600, b: 300 });
    // 3 beers claimed 1 + 1 + 2: 21.00 split 1:1:2
    const beers = personSubtotals(items, ["a", "b", "c"], { a: { [beer.id]: 1 }, b: { [beer.id]: 1 }, c: { [beer.id]: 2 } });
    expect(beers).toEqual({ a: 525, b: 525, c: 1050 });
    expect(sum(beers)).toBe(2100);
  });
  it("only flags items nobody (or not enough people) picked", () => {
    const picks = { a: { [nachos.id]: 1, [coke.id]: 1, [latte.id]: 1, [beer.id]: 2 }, b: { [nachos.id]: 1, [coke.id]: 1, [beer.id]: 1 } };
    const byName = Object.fromEntries(coverageIssues(items, ["a", "b"], picks).map((i) => [i.item.name, i.covered]));
    expect(Object.keys(byName).sort()).toEqual(["Latte", "Wings"]); // nachos and coke are shared, beer is exactly covered
    expect(byName["Latte"]).toBeCloseTo(0.5);
    expect(byName["Wings"]).toBe(0);
  });
  it("splits cents in proportion without losing any", () => {
    expect(allocateProportionally(1000, [1, 1, 1])).toEqual([334, 333, 333]);
    expect(allocateProportionally(101, [2, 1])).toEqual([67, 34]); // 67.33 and 33.67: the spare cent goes to the bigger remainder
    expect(allocateProportionally(500, [0, 0])).toEqual([0, 0]);
  });
});

describe("price parsing", () => {
  it("handles common formats", () => {
    expect(parsePriceToCents("12.5")).toBe(1250);
    expect(parsePriceToCents("12,50")).toBe(1250);
    expect(parsePriceToCents("$1,234.56")).toBe(123456);
    expect(parsePriceToCents("1.234,56")).toBe(123456);
    expect(parsePriceToCents("1,234")).toBe(123400);
    expect(parsePriceToCents("abc")).toBeNull();
    expect(parsePriceToCents("")).toBeNull();
  });
  it("formats cents for inputs", () => {
    expect(centsToInput(1250)).toBe("12.50");
  });
});
