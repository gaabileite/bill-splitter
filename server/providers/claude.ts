import Anthropic from "@anthropic-ai/sdk";
import { PROMPT, parseBillJson, type ExtractedBill, type MediaType } from "../shared.js";

/** Defaults to Haiku (fast and cheap). Set CLAUDE_MODEL in .env to try another model. */
export const CLAUDE_DEFAULT_MODEL = "claude-haiku-5-5";

export async function extractWithClaude(image: Buffer, mediaType: MediaType, apiKey: string, model?: string): Promise<ExtractedBill> {
  const client = new Anthropic({ apiKey });
  const res = await client.messages.create({
    model: model || CLAUDE_DEFAULT_MODEL,
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: image.toString("base64") } },
          { type: "text", text: PROMPT },
        ],
      },
    ],
  });
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  return parseBillJson(text);
}
