import { useState } from "react";
import { centsToInput, parsePriceToCents } from "../lib/money";
import type { Item } from "../lib/split";
import { Button, Card } from "../ui";
import { Screen } from "./Layout";

interface Row {
  id: string;
  name: string;
  price: string;
}

let counter = 0;
const newId = () => `m${Date.now()}-${counter++}`;

export function ReviewItemsScreen({ items, onBack, onConfirm }: { items: Item[]; onBack: () => void; onConfirm: (items: Item[]) => void }) {
  const [rows, setRows] = useState<Row[]>(() =>
    items.length ? items.map((i) => ({ id: i.id, name: i.name, price: centsToInput(i.priceCents) })) : [{ id: newId(), name: "", price: "" }],
  );

  const update = (id: string, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const valid = rows.filter((r) => r.name.trim() && parsePriceToCents(r.price) !== null);
  const total = valid.reduce((s, r) => s + (parsePriceToCents(r.price) ?? 0), 0);

  return (
    <Screen
      title="look right?"
      subtitle="we did our best reading it. fix anything that's off and add anything we missed."
      onBack={onBack}
      footer={
        <Button
          size="lg"
          variant="brand"
          disabled={valid.length === 0}
          onClick={() => onConfirm(valid.map((r) => ({ id: r.id, name: r.name.trim(), priceCents: parsePriceToCents(r.price) ?? 0 })))}
        >
          looks good · {valid.length} {valid.length === 1 ? "item" : "items"} · {(total / 100).toFixed(2)}
        </Button>
      }
    >
      {rows.map((r, i) => (
        <Card key={r.id} className="sp-enter" style={{ ["--i" as string]: Math.min(i, 8) }}>
          <div className="edit-row">
            <input
              className="field field--grow"
              aria-label={`Item ${i + 1} name`}
              placeholder="what was it?"
              value={r.name}
              onChange={(e) => update(r.id, { name: e.target.value })}
            />
            <input
              className="field field--price sp-num"
              aria-label={`Item ${i + 1} price`}
              placeholder="0.00"
              inputMode="decimal"
              value={r.price}
              onChange={(e) => update(r.id, { price: e.target.value })}
            />
            <Button variant="ghost" iconOnly icon="trash" label={`Remove item ${i + 1}`} onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))} />
          </div>
        </Card>
      ))}
      <Button variant="secondary" icon="plus" onClick={() => setRows((r) => [...r, { id: newId(), name: "", price: "" }])}>
        add an item
      </Button>
    </Screen>
  );
}
