# chipp

chipp: split the bill, not the friendship.

Take or upload a photo of a restaurant bill, and the app reads the items and prices for you. Then split it two ways:

- **My Bill**: tick the items you had; the total updates as you go, with a tip percentage added at the end.
- **Everyone's Bill**: choose the number of people and whether the tip is the same for everyone. Go person by person (name, then items). The last page shows what each person owes.

Sharing a plate? Tap the number on an item (1, 2, 3 …) to say how many people split it; everyone pays their part. The summary flags items nobody picked, items only partly covered, and items claimed more than once.

## Stack

React + Vite + TypeScript (mobile-first, styled with the Subpilot design system tokens), and a small Express server that sends the photo to the Claude vision API so the API key stays off the client.

## Setup

```bash
npm install
cp .env.example .env   # add ANTHROPIC_API_KEY
npm run dev            # web on :5173, API on :8787
```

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
- `server/extract.ts`: Claude vision call and response validation
