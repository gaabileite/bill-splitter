import { describe, expect, it } from "vitest";
import { expandItems, personSubtotals, splitEvenly, subtotalOf, tipCents, unassigned, withTip } from "./split";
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

describe("personSubtotals", () => {
  const items = expandItems([
    { name: "Wings", quantity: 1, lineTotalCents: 1000 },
    { name: "Burger", quantity: 1, lineTotalCents: 1500 },
    { name: "Fries", quantity: 1, lineTotalCents: 301 },
  ]);
  const [wings, burger, fries] = items;
  it("splits shared items among claimants and keeps the sum exact", () => {
    const sel = { a: [wings.id, burger.id], b: [wings.id, fries.id], c: [fries.id] };
    const totals = personSubtotals(items, ["a", "b", "c"], sel);
    expect(totals).toEqual({ a: 500 + 1500, b: 500 + 151, c: 150 });
    expect(Object.values(totals).reduce((x, y) => x + y, 0)).toBe(2801);
  });
  it("reports unassigned items", () => {
    const sel = { a: [wings.id], b: [] as string[] };
    expect(unassigned(items, ["a", "b"], sel).map((i) => i.name)).toEqual(["Burger", "Fries"]);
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
