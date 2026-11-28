import { Card, Chip } from "../ui";

const QUICK = [0, 10, 12, 15, 20];

export function TipPicker({ pct, onChange, title = "leave a tip?" }: { pct: number; onChange: (p: number) => void; title?: string }) {
  return (
    <Card>
      <h2 className="h3">{title}</h2>
      <p className="body-sm muted">totally optional. pick a quick one or type your own.</p>
      <div className="chips" role="group" aria-label="Quick tip percentages">
        {QUICK.map((q) => (
          <Chip key={q} selected={pct === q} onClick={() => onChange(q)}>
            {q}%
          </Chip>
        ))}
      </div>
      <label className="tip__custom body-sm muted">
        custom %
        <input
          className="field field--price sp-num"
          inputMode="decimal"
          aria-label="Custom tip percentage"
          value={Number.isFinite(pct) ? String(pct) : ""}
          onChange={(e) => {
            const n = parseFloat(e.target.value.replace(",", "."));
            onChange(Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);
          }}
        />
      </label>
    </Card>
  );
}
