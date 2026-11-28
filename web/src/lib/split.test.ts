import { describe, expect, it } from "vitest";
import { coverageIssues, expandItems, nextSplit, personSubtotals, shareOf, splitEvenly, subtotalOf, tipCents, withTip } from "./split";
import { centsToInput, parsePriceToCents } from "./money";

describe("splitEvenly", () => {
  it("sums exactly and gives leftovers to the first parts", () => {
    expect(splitEvenly(100, 3)).toEqual([34, 33, 33]);
    expect(splitEvenly(1000, 4)).toEqual([250, 250, 250, 250]);
    expect(splitEvenly(1, 3).reduce((a, b) => a + b, 0)).toBe(1);
  });
});

describe("expandItems", () => {
  it("expands quantities into rows summing to the line total", () => {
    const items = expandItems([
      { name: "Beer", quantity: 3, lineTotalCents: 1000 },
      { name: "Salad", quantity: 1, lineTotalCents: 850 },
    ]);
    expect(items).toHaveLength(4);
    expect(items.slice(0, 3).reduce((s, i) => s + i.priceCents, 0)).toBe(1000);
    expect(new Set(items.map((i) => i.id)).size).toBe(4);
    expect(items[3].name).toBe("Salad");
  });
});

describe("tips and subtotals", () => {
  const items = expandItems([
    { name: "A", quantity: 1, lineTotalCents: 1000 },
    { name: "B", quantity: 1, lineTotalCents: 550 },
  ]);
  it("adds selected items", () => {
    expect(subtotalOf(items, [items[0].id, items[1].id])).toBe(1550);
    expect(subtotalOf(items, [])).toBe(0);
  });
  it("applies tip percentage with rounding", () => {
    expect(tipCents(1550, 10)).toBe(155);
    expect(withTip(1550, 12.5)).toBe(1550 + 194);
    expect(tipCents(1000, 0)).toBe(0);
    expect(tipCents(1000, NaN)).toBe(0);
  });
});

describe("splitting an item between people", () => {
  const items = expandItems([
    { name: "Nachos", quantity: 1, lineTotalCents: 2000 },
    { name: "Coke", quantity: 1, lineTotalCents: 200 },
    { name: "Wings", quantity: 1, lineTotalCents: 1000 },
  ]);
  const [nachos, coke, wings] = items;

  it("cycles 1 -> 2 -> ... -> 10 -> 1", () => {
    expect(nextSplit(1)).toBe(2);
    expect(nextSplit(2)).toBe(3);
    expect(nextSplit(10)).toBe(1);
  });
  it("gives each person price / people, rounded up", () => {
    expect(shareOf(nachos, 1)).toBe(2000);
    expect(shareOf(nachos, 3)).toBe(667);
    expect(shareOf(coke, 2)).toBe(100);
    expect(shareOf(nachos, 0)).toBe(2000);
  });
  it("applies shares in subtotals", () => {
    expect(subtotalOf(items, [nachos.id, coke.id], { [nachos.id]: 4 })).toBe(500 + 200);
  });
  it("charges each person only their own share", () => {
    const sel = { a: [nachos.id, wings.id], b: [nachos.id], c: [nachos.id, coke.id] };
    const splits = { a: { [nachos.id]: 4 }, b: { [nachos.id]: 4 }, c: { [nachos.id]: 4 } };
    expect(personSubtotals(items, ["a", "b", "c"], sel, splits)).toEqual({ a: 500 + 1000, b: 500, c: 500 + 200 });
  });
  it("flags items that are not exactly covered", () => {
    const sel = { a: [nachos.id, coke.id, wings.id], b: [nachos.id, coke.id] };
    const splits = { a: { [nachos.id]: 3, [wings.id]: 2 }, b: { [nachos.id]: 3 } };
    const issues = coverageIssues(items, ["a", "b"], sel, splits);
    const byName = Object.fromEntries(issues.map((i) => [i.item.name, i.covered]));
    expect(byName["Nachos"]).toBeCloseTo(2 / 3); // 2 of 3 shares claimed
    expect(byName["Wings"]).toBeCloseTo(0.5); // half claimed
    expect(byName["Coke"]).toBeCloseTo(2); // both paid for the whole coke
  });
  it("flags items nobody picked", () => {
    expect(coverageIssues(items, ["a"], { a: [coke.id] }).map((i) => i.item.name)).toEqual(["Nachos", "Wings"]);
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
