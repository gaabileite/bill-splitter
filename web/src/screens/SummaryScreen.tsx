import { useState } from "react";
import { formatMoney } from "../lib/money";
import { coverageIssues, personSubtotals, tipCents } from "../lib/split";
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
  const splits = Object.fromEntries(people.map((p) => [p.id, p.splits]));
  const subtotals = personSubtotals(items, ids, selections, splits);
  const rows = people.map((p, i) => {
    const sub = subtotals[p.id];
    const pct = sameTip ? sharedTipPct : p.tipPct;
    return { id: p.id, name: p.name.trim() || `Person ${i + 1}`, amount: sub + tipCents(sub, pct), pct };
  });
  const grand = rows.reduce((s, r) => s + r.amount, 0);
  const issues = coverageIssues(items, ids, selections, splits);
  const nobody = issues.filter((x) => x.covered === 0).map((x) => x.item);
  const partial = issues.filter((x) => x.covered > 0 && x.covered < 1);
  const over = issues.filter((x) => x.covered > 1);
  const leftCents = issues.filter((x) => x.covered < 1).reduce((s, x) => s + Math.round(x.item.priceCents * (1 - x.covered)), 0);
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

      {issues.length > 0 && (
        <div className="notice notice--warning" role="status">
          <Chip tone="warning">heads up</Chip>
          {nobody.length > 0 && (
            <p>
              nobody picked: {nobody.map((i) => i.name).join(", ")}.
            </p>
          )}
          {partial.length > 0 && (
            <p>
              not fully covered: {partial.map((x) => `${x.item.name} (${Math.round(x.covered * 100)}%)`).join(", ")}.
            </p>
          )}
          {over.length > 0 && (
            <p>
              claimed more than once: {over.map((x) => x.item.name).join(", ")}. use the split button so it adds up to one.
            </p>
          )}
          {leftCents > 0 && <p>about {money(leftCents)} isn't assigned yet. go back if someone forgot.</p>}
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
