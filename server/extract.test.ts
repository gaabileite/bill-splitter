import { describe, expect, it } from "vitest";
import { ExtractError, parseBillJson, pickProvider } from "./extract";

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

describe("pickProvider", () => {
  it("prefers gemini when its key is set, then claude, else null", () => {
    expect(pickProvider({ GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a" } as NodeJS.ProcessEnv)).toBe("gemini");
    expect(pickProvider({ ANTHROPIC_API_KEY: "a" } as NodeJS.ProcessEnv)).toBe("claude");
    expect(pickProvider({} as NodeJS.ProcessEnv)).toBeNull();
  });
  it("honours EXTRACT_PROVIDER and rejects unknown values", () => {
    expect(pickProvider({ EXTRACT_PROVIDER: "Claude", GEMINI_API_KEY: "g" } as NodeJS.ProcessEnv)).toBe("claude");
    expect(() => pickProvider({ EXTRACT_PROVIDER: "gpt" } as NodeJS.ProcessEnv)).toThrow(/Unknown EXTRACT_PROVIDER/);
  });
});
