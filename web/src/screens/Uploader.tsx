import { useEffect, useRef, useState } from "react";
import { expandItems, type Item } from "../lib/split";
import { prepareImage } from "../lib/image";
import { Button, Card } from "../ui";

interface ApiBill {
  currency: string;
  items: { name: string; quantity: number; lineTotal: number }[];
}

export function Uploader({ onDone }: { onDone: (items: Item[], currency: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (f?: File) => {
    if (f) {
      setFile(f);
      setError(null);
    }
  };

  async function extract() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await prepareImage(file);
      const body = new FormData();
      body.append("image", blob, "bill.jpg");
      const res = await fetch("/api/extract", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "hmm, we couldn't read that one. try a clearer photo?");
      const bill = data as ApiBill;
      onDone(
        expandItems(bill.items.map((i) => ({ name: i.name, quantity: i.quantity, lineTotalCents: Math.round(i.lineTotal * 100) }))),
        bill.currency,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "something went wrong on our end. give it another go?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="uploader" aria-labelledby="uploader-title">
      <h2 id="uploader-title" className="h1">add your receipt</h2>
      <p className="body-sm muted">snap it or upload it. we'll do the reading.</p>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden data-testid="camera-input" onChange={(e) => pick(e.target.files?.[0])} />
      <input ref={galleryRef} type="file" accept="image/*" hidden data-testid="gallery-input" onChange={(e) => pick(e.target.files?.[0])} />

      <Card className="upload__card">
        {preview ? (
          <img className="upload__preview" src={preview} alt="Selected bill" />
        ) : (
          <div className="upload__empty body muted">your receipt will show up here</div>
        )}
      </Card>

      <div className="row">
        <Button variant="secondary" icon="camera" onClick={() => cameraRef.current?.click()} disabled={busy}>
          take photo
        </Button>
        <Button variant="secondary" icon="image" onClick={() => galleryRef.current?.click()} disabled={busy}>
          upload
        </Button>
      </div>

      {error && (
        <div className="notice notice--danger" role="alert">
          {error}
        </div>
      )}

      <Button size="lg" variant="brand" disabled={!file || busy} onClick={extract}>
        {busy ? "reading your receipt…" : error ? "try again" : "read my receipt"}
      </Button>
      {!busy && !error && <p className="body-sm muted tip">pro tip: lay it flat, use good light and get the whole receipt in frame.</p>}
      {busy && <div className="sp-skeleton" style={{ height: 56 }} aria-hidden="true" />}
      <Button variant="ghost" disabled={busy} onClick={() => onDone([], "USD")}>
        type it in instead
      </Button>
    </section>
  );
}
