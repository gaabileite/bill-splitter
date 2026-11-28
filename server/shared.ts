import { z } from "zod";

export const BillSchema = z.object({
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

export const PROMPT = `You read photos of restaurant bills and receipts.
Extract every ordered line item and return ONLY a JSON object, with no prose and no code fences:
{"currency":"<ISO 4217 code, guess from symbols/language, default USD>","items":[{"name":"<item name as printed>","quantity":<integer>,"lineTotal":<number>}]}
Rules:
- lineTotal is the total for that whole line (quantity x unit price), as a plain number with a dot decimal separator.
- Do NOT include subtotal, total, tax, VAT, service charge, tip, discounts, payment or change lines.
- If a quantity is not shown, use 1. Keep item names in the original language.
- If the image is not a bill or is unreadable, return {"currency":"USD","items":[]}.`;

export class ExtractError extends Error {}

export type MediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";
export const ALLOWED_TYPES: MediaType[] = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function parseBillJson(text: string): ExtractedBill {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new ExtractError("hmm, we couldn't read that one. try a clearer photo?");
  let json: unknown;
  try {
    json = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new ExtractError("hmm, we couldn't read that one. try a clearer photo?");
  }
  const parsed = BillSchema.safeParse(json);
  if (!parsed.success) throw new ExtractError("we couldn't spot any items on that receipt. try a clearer photo?");
  return parsed.data;
}

