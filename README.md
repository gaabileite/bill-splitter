# chipp

chipp: split the bill, not the friendship.

Take or upload a photo of a restaurant bill, and the app reads the items and prices for you. Then split it two ways:

- **My Bill**: tick the items you had; the total updates as you go, with a tip percentage added at the end.
- **Everyone's Bill**: choose the number of people and whether the tip is the same for everyone. Go person by person (name, then items). The last page shows what each person owes.

Got several of the same thing (2x latte)? It stays one row with a counter: tap + for each one you had.

Sharing a plate? In **the whole table** mode, everyone who picks the same item splits it equally (several units of one thing are shared in proportion to how many each person had). In **just me** mode, tap the number on an item (1, 2, 3 …) to say how many people split it. The summary flags items nobody picked or that are only partly covered.

## Stack

React + Vite + TypeScript (mobile-first, styled with the Subpilot design system tokens), and a small Express server that sends the photo to a vision model (Gemini or Claude) so the API key stays off the client.

## Setup

```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY (free tier) or ANTHROPIC_API_KEY
npm run dev            # web on :5173, API on :8787
```

### Reading receipts: pick a provider

| Provider | Key | Default model | Notes |
| --- | --- | --- | --- |
| Gemini | `GEMINI_API_KEY` (from [Google AI Studio](https://aistudio.google.com/apikey)) | `gemini-3-flash-preview` | Has a free tier; rate limited. Check Google's current limits and data terms. |
| Claude | `ANTHROPIC_API_KEY` | `claude-haiku-5-5` | Paid; needs credit in the Anthropic console. |

If both keys are set, Gemini is used. Force one with `EXTRACT_PROVIDER=gemini|claude`, and change models with `GEMINI_MODEL` / `CLAUDE_MODEL`. Preview model names change over time: if you see a model-not-found error in the server log, set `GEMINI_MODEL` to a current one.

No API key yet? `npm run dev:mock` returns a canned bill so you can try the whole flow.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Web app and API with hot reload |
| `npm run dev:mock` | Same, with a canned bill instead of calling Claude |
| `npm test` | Unit tests (split maths, price parsing, response parsing) |
| `npm run build` | Typecheck and build the web app |
| `npm start` | Run the API and serve the built web app |

## Layout

- `web/src/lib/split.ts`: pure split maths in integer cents (tested)
- `web/src/state/billReducer.ts`: the whole flow as one reducer
- `web/src/screens/`: one file per screen
- `web/src/design/`: Subpilot tokens and component CSS; `web/src/ui/`: typed React wrappers
- `server/extract.ts`: picks the provider; `server/providers/`: Gemini and Claude calls; `server/shared.ts`: prompt and response validation
