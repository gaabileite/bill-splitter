import { ExtractError, PROMPT, parseBillJson, type ExtractedBill, type MediaType } from "../shared.js";

/** Gemini 3 Flash has a free tier per Google's docs. Preview model names change: override with GEMINI_MODEL in .env. */
export const GEMINI_DEFAULT_MODEL = "gemini-3-flash-preview";
const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

export async function extractWithGemini(
  image: Buffer,
  mediaType: MediaType,
  opts: { apiKey: string; model?: string; baseUrl?: string },
): Promise<ExtractedBill> {
  const model = opts.model || GEMINI_DEFAULT_MODEL;
  const base = (opts.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, "");

  const res = await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": opts.apiKey },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ inline_data: { mime_type: mediaType, data: image.toString("base64") } }, { text: PROMPT }],
        },
      ],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
    signal: AbortSignal.timeout(30_000),
  });

  // Free tier is rate limited: tell the user to wait instead of showing a scary error.
  if (res.status === 429) throw new ExtractError("we're getting a lot of receipts right now. give it a minute and try again?");

  const data = (await res.json().catch(() => null)) as GeminiResponse | null;
  // Anything else is a setup problem (bad key, wrong model name…): logged on the server, generic message to the user.
  if (!res.ok) throw new Error(`Gemini API ${res.status} (model ${model}): ${data?.error?.message ?? res.statusText}`);

  if (data?.promptFeedback?.blockReason) throw new ExtractError("that photo couldn't be processed. try a different one?");
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("") ?? "";
  if (!text.trim()) throw new ExtractError("hmm, we couldn't read that one. try a clearer photo?");
  return parseBillJson(text);
}
