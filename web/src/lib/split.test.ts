import { describe, expect, it } from "vitest";
import { coverageIssues, costOf, lineTotal, nextSplit, personSubtotals, splitEvenly, subtotalOf, tipCents, toItems, withTip } from "./split";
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
  it("charges each person only what they had", () => {
    const picks = { a: { [nachos.id]: 1, [wings.id]: 1 }, b: { [nachos.id]: 1 }, c: { [nachos.id]: 1, [coke.id]: 1 } };
    const splits = { a: { [nachos.id]: 4 }, b: { [nachos.id]: 4 }, c: { [nachos.id]: 4 } };
    expect(personSubtotals(items, ["a", "b", "c"], picks, splits)).toEqual({ a: 500 + 1000, b: 500, c: 500 + 200 });
  });
  it("covers a multi-unit item when the units add up", () => {
    const picks = { a: { [latte.id]: 1 }, b: { [latte.id]: 1 } };
    expect(coverageIssues([latte], ["a", "b"], picks)).toEqual([]);
    expect(personSubtotals([latte], ["a", "b"], picks)).toEqual({ a: 450, b: 450 });
  });
  it("flags partly covered, over-claimed and unpicked items", () => {
    const picks = { a: { [nachos.id]: 1, [coke.id]: 1, [wings.id]: 1, [latte.id]: 1 }, b: { [nachos.id]: 1, [coke.id]: 1 } };
    const splits = { a: { [nachos.id]: 3, [wings.id]: 2 }, b: { [nachos.id]: 3 } };
    const byName = Object.fromEntries(coverageIssues(items, ["a", "b"], picks, splits).map((i) => [i.item.name, i.covered]));
    expect(byName["Nachos"]).toBeCloseTo(2 / 3); // 2 of 3 shares claimed
    expect(byName["Wings"]).toBeCloseTo(0.5); // half claimed
    expect(byName["Coke"]).toBeCloseTo(2); // both paid for the whole coke
    expect(byName["Latte"]).toBeCloseTo(0.5); // 1 of 2 lattes
  });
  it("flags items nobody picked", () => {
    expect(coverageIssues(items, ["a"], { a: { [coke.id]: 1, [latte.id]: 2 } }).map((i) => i.item.name)).toEqual(["Nachos", "Wings"]);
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
