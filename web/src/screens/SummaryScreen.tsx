import { useState } from "react";
import { formatMoney } from "../lib/money";
import { personSubtotals, tipCents, unassigned, type Item } from "../lib/split";
import type { State } from "../state/billReducer";
import { Button, Card, Chip, SectionHeader } from "../ui";
import { Screen } from "./Layout";
import { TipPicker } from "./TipPicker";

export function SummaryScreen({
  state,
  onSharedTip,
  onBack,
  onReset,
}: {
  state: State;
  onSharedTip: (p: number) => void;
  onBack: () => void;
  onReset: () => void;
}) {
  const { items, people, currency, sameTip, sharedTipPct } = state;
  const [copied, setCopied] = useState(false);
  const ids = people.map((p) => p.id);
  const selections = Object.fromEntries(people.map((p) => [p.id, p.selected]));
  const subtotals = personSubtotals(items, ids, selections);
  const rows = people.map((p, i) => {
    const sub = subtotals[p.id];
    const pct = sameTip ? sharedTipPct : p.tipPct;
    return { id: p.id, name: p.name.trim() || `Person ${i + 1}`, amount: sub + tipCents(sub, pct), pct };
  });
  const grand = rows.reduce((s, r) => s + r.amount, 0);
  const left: Item[] = unassigned(items, ids, selections);
  const leftCents = left.reduce((s, i) => s + i.priceCents, 0);
  const money = (c: number) => formatMoney(c, currency);

  async function copy() {
    const text = [...rows.map((r) => `${r.name}: ${money(r.amount)}`), `Total: ${money(grand)}`].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <Screen
      title="who owes what"
      subtitle="here's the split. no awkward maths needed."
      onBack={onBack}
      footer={
        <div className="row">
          <Button variant="secondary" icon="copy" onClick={copy}>
            {copied ? "copied!" : "copy summary"}
          </Button>
          <Button variant="primary" icon="repeat" onClick={onReset}>
            start over
          </Button>
        </div>
      }
    >
      {sameTip && <TipPicker title="tip for everyone" pct={sharedTipPct} onChange={onSharedTip} />}

      <Card xl className="grand">
        <p className="body-sm muted">everyone's total, tip included</p>
        <p className="display-xl sp-num" data-testid="grand-total">
          {money(grand)}
        </p>
      </Card>

      {leftCents > 0 && (
        <div className="notice notice--warning" role="status">
          <Chip tone="warning">heads up</Chip>{" "}
          {left.length} {left.length === 1 ? "item" : "items"} ({money(leftCents)}) {left.length === 1 ? "hasn't" : "haven't"} been picked by anyone: {left.map((i) => i.name).join(", ")}. go back if someone forgot.
        </div>
      )}

      <SectionHeader title="the squad" />
      <ul className="list" aria-label="Amounts owed">
        {rows.map((r, i) => (
          <li key={r.id} className="sp-enter" style={{ ["--i" as string]: Math.min(i, 10) }}>
            <Card className="owe">
              <div>
                <p className="h3">{r.name}</p>
                <p className="body-sm muted">tip {r.pct}%</p>
              </div>
              <p className="h2 sp-num" data-testid={`owe-${i}`}>
                {money(r.amount)}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
