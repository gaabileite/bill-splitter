import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

/** Defaults to Haiku (fast and cheap). Set CLAUDE_MODEL in .env to try another model. */
export const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

const BillSchema = z.object({
  currency: z.string().min(3).max(3).default("USD"),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        quantity: z.number().int().min(1).default(1),
        /** Total price of the whole line, in the bill's currency (e.g. 12.5). */
        lineTotal: z.number().min(0),
      }),
    )
    .min(1),
});

export type ExtractedBill = z.infer<typeof BillSchema>;

const PROMPT = `You read photos of restaurant bills and receipts.
Extract every ordered line item and return ONLY a JSON object, with no prose and no code fences:
{"currency":"<ISO 4217 code, guess from symbols/language, default USD>","items":[{"name":"<item name as printed>","quantity":<integer>,"lineTotal":<number>}]}
Rules:
- lineTotal is the total for that whole line (quantity x unit price), as a plain number with a dot decimal separator.
- Do NOT include subtotal, total, tax, VAT, service charge, tip, discounts, payment or change lines.
- If a quantity is not shown, use 1. Keep item names in the original language.
- If the image is not a bill or is unreadable, return {"currency":"USD","items":[]}.`;

export const MOCK_BILL: ExtractedBill = {
  currency: "USD",
  items: [
    { name: "Margherita Pizza", quantity: 1, lineTotal: 14.5 },
    { name: "Caesar Salad", quantity: 1, lineTotal: 9.0 },
    { name: "Craft Beer", quantity: 3, lineTotal: 21.0 },
    { name: "Garlic Bread", quantity: 1, lineTotal: 5.5 },
    { name: "Tiramisu", quantity: 2, lineTotal: 15.0 },
  ],
};

export class ExtractError extends Error {}

type MediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";
export const ALLOWED_TYPES: MediaType[] = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function parseBillJson(text: string): ExtractedBill {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new ExtractError("No JSON found in model response");
  let json: unknown;
  try {
    json = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new ExtractError("Model returned invalid JSON");
  }
  const parsed = BillSchema.safeParse(json);
  if (!parsed.success) throw new ExtractError("we couldn't spot any items on that receipt. try a clearer photo?");
  return parsed.data;
}

export async function extractBill(image: Buffer, mediaType: MediaType): Promise<ExtractedBill> {
  if (process.env.MOCK_EXTRACT) return MOCK_BILL;
  if (!process.env.ANTHROPIC_API_KEY) throw new ExtractError("Server is missing ANTHROPIC_API_KEY");

  const client = new Anthropic();
  const res = await client.messages.create({
    model: MODEL,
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
