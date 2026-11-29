import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

// Local dev and self-hosting: also serve the built web app when it exists.
// (On Vercel the CDN serves the web app and only api/extract.ts runs.)
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../web/dist");
app.use(express.static(dist));
app.get("*", (_req, res, next) => res.sendFile(path.join(dist, "index.html"), (e) => e && next()));

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
