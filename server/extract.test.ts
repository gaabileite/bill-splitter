import { describe, expect, it } from "vitest";
import { ExtractError, parseBillJson } from "./extract";

describe("parseBillJson", () => {
  it("parses JSON wrapped in prose or fences", () => {
    const bill = parseBillJson('```json\n{"currency":"BRL","items":[{"name":"Chopp","quantity":2,"lineTotal":18}]}\n```');
    expect(bill.currency).toBe("BRL");
    expect(bill.items[0]).toEqual({ name: "Chopp", quantity: 2, lineTotal: 18 });
  });
  it("rejects empty or garbage output", () => {
    expect(() => parseBillJson("sorry")).toThrow(ExtractError);
    expect(() => parseBillJson('{"currency":"USD","items":[]}')).toThrow(ExtractError);
  });
});
