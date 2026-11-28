import "dotenv/config";
import express from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOWED_TYPES, ExtractError, extractBill } from "./extract";

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

app.post("/api/extract", upload.single("image"), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: "add a photo of the receipt first." });
  const type = file.mimetype as (typeof ALLOWED_TYPES)[number];
  if (!ALLOWED_TYPES.includes(type)) {
    return res.status(415).json({ error: "that file type isn't supported. try a jpeg, png or webp." });
  }
  try {
    res.json(await extractBill(file.buffer, type));
  } catch (err) {
    const msg = err instanceof ExtractError ? err.message : "hmm, we couldn't read that one. try a clearer photo?";
    if (!(err instanceof ExtractError)) console.error(err);
    res.status(422).json({ error: msg });
  }
});

app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(413).json({ error: "that photo is too big (max 8 mb)." });
  }
  next(err);
});

// Serve the built web app when it exists (production).
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../web/dist");
app.use(express.static(dist));
app.get("*", (_req, res, next) => res.sendFile(path.join(dist, "index.html"), (e) => e && next()));

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
