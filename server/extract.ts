import { extractWithClaude } from "./providers/claude.js";
import { extractWithGemini } from "./providers/gemini.js";
import { ExtractError, type ExtractedBill, type MediaType } from "./shared.js";

export { ALLOWED_TYPES, ExtractError, parseBillJson } from "./shared.js";
export type { ExtractedBill, MediaType } from "./shared.js";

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

export type Provider = "gemini" | "claude";

/**
 * EXTRACT_PROVIDER forces a provider. Otherwise the first key found wins:
 * GEMINI_API_KEY (free tier available), then ANTHROPIC_API_KEY.
 */
export function pickProvider(env: NodeJS.ProcessEnv = process.env): Provider | null {
  const forced = env.EXTRACT_PROVIDER?.trim().toLowerCase();
  if (forced === "gemini" || forced === "claude") return forced;
  if (forced) throw new Error(`Unknown EXTRACT_PROVIDER "${forced}" (use "gemini" or "claude")`);
  if (env.GEMINI_API_KEY) return "gemini";
  if (env.ANTHROPIC_API_KEY) return "claude";
  return null;
}

export async function extractBill(image: Buffer, mediaType: MediaType): Promise<ExtractedBill> {
  const env = process.env;
  if (env.MOCK_EXTRACT) return MOCK_BILL;

  const provider = pickProvider(env);
  if (provider === "gemini") {
    if (!env.GEMINI_API_KEY) throw new ExtractError("the server has no gemini key yet. add GEMINI_API_KEY to .env and restart.");
    return extractWithGemini(image, mediaType, { apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL, baseUrl: env.GEMINI_API_BASE });
  }
  if (provider === "claude") {
    if (!env.ANTHROPIC_API_KEY) throw new ExtractError("the server has no claude key yet. add ANTHROPIC_API_KEY to .env and restart.");
    return extractWithClaude(image, mediaType, env.ANTHROPIC_API_KEY, env.CLAUDE_MODEL);
  }
  throw new ExtractError("the server has no api key yet. add GEMINI_API_KEY to .env and restart.");
}
