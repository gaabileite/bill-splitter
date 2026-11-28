import { afterEach, describe, expect, it, vi } from "vitest";
import { ExtractError } from "../shared";
import { extractWithGemini } from "./gemini";

const geminiReply = (text: string) => ({
  candidates: [{ content: { parts: [{ text }] } }],
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const BILL = '{"currency":"USD","items":[{"name":"Pizza","quantity":2,"lineTotal":24}]}';

afterEach(() => vi.unstubAllGlobals());

describe("extractWithGemini", () => {
  it("sends the image as inline_data with the key in a header and parses the reply", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(geminiReply(BILL)));
    vi.stubGlobal("fetch", fetchMock);

    const bill = await extractWithGemini(Buffer.from("img"), "image/jpeg", { apiKey: "secret", model: "m-1", baseUrl: "http://x/v1beta/" });

    expect(bill.items).toEqual([{ name: "Pizza", quantity: 2, lineTotal: 24 }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://x/v1beta/models/m-1:generateContent");
    expect(init.headers["x-goog-api-key"]).toBe("secret");
    expect(url).not.toContain("secret"); // key never goes in the URL
    const body = JSON.parse(init.body);
    expect(body.contents[0].parts[0].inline_data).toEqual({ mime_type: "image/jpeg", data: Buffer.from("img").toString("base64") });
    expect(body.generationConfig.responseMimeType).toBe("application/json");
  });

  it("ignores thought parts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(json({ candidates: [{ content: { parts: [{ text: "thinking…", thought: true }, { text: BILL }] } }] })),
    );
    expect((await extractWithGemini(Buffer.from("i"), "image/png", { apiKey: "k" })).items).toHaveLength(1);
  });

  it("turns a 429 into a friendly wait message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: { message: "quota" } }, 429)));
    await expect(extractWithGemini(Buffer.from("i"), "image/png", { apiKey: "k" })).rejects.toThrow(/give it a minute/);
  });

  it("reports setup errors (bad key, wrong model) with details for the server log", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: { message: "API key not valid" } }, 400)));
    const err = await extractWithGemini(Buffer.from("i"), "image/png", { apiKey: "k", model: "nope" }).catch((e) => e);
    expect(err).not.toBeInstanceOf(ExtractError); // so the server logs it and shows a generic message
    expect(err.message).toContain("400");
    expect(err.message).toContain("API key not valid");
    expect(err.message).toContain("nope");
  });

  it("handles blocked or empty replies", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json({ promptFeedback: { blockReason: "SAFETY" } })));
    await expect(extractWithGemini(Buffer.from("i"), "image/png", { apiKey: "k" })).rejects.toBeInstanceOf(ExtractError);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json({ candidates: [] })));
    await expect(extractWithGemini(Buffer.from("i"), "image/png", { apiKey: "k" })).rejects.toBeInstanceOf(ExtractError);
  });
});
