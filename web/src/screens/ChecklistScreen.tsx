import { formatMoney } from "../lib/money";
import { subtotalOf, tipCents, type Item } from "../lib/split";
import { Button, Icon } from "../ui";
import { Screen } from "./Layout";
import { TipPicker } from "./TipPicker";

interface Props {
  title: string;
  subtitle?: string;
  items: Item[];
  selected: string[];
  currency: string;
  onToggle: (id: string) => void;
  /** When omitted, no tip is asked on this screen. */
  tip?: { pct: number; onChange: (p: number) => void };
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}

export function ChecklistScreen({ title, subtitle, items, selected, currency, onToggle, tip, onBack, onNext, nextLabel }: Props) {
  const subtotal = subtotalOf(items, selected);
  const tipAmt = tip ? tipCents(subtotal, tip.pct) : 0;
  const total = subtotal + tipAmt;
  const money = (c: number) => formatMoney(c, currency);

  return (
    <Screen
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      footer={
        <>
          <div className="totalbar" aria-live="polite">
            <div>
              <p className="caption muted">{tip ? `items ${money(subtotal)} + tip ${money(tipAmt)}` : `items so far`}</p>
              <p className="display-lg sp-num" data-testid="running-total">
                {money(total)}
              </p>
            </div>
            <Button variant="brand" size="lg" onClick={onNext}>
              {nextLabel}
            </Button>
          </div>
        </>
      }
    >
      <ul className="list" aria-label="Bill items">
        {items.map((it, i) => {
          const on = selected.includes(it.id);
          return (
            <li key={it.id} className="sp-enter" style={{ ["--i" as string]: Math.min(i, 10) }}>
              <label className={`itemrow${on ? " itemrow--on" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => onToggle(it.id)} />
                <span className="itemrow__box" aria-hidden="true">
                  {on && <Icon name="check" size={16} />}
                </span>
                <span className="itemrow__name h3">{it.name}</span>
                <span className="itemrow__price h3 sp-num">{money(it.priceCents)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {tip && <TipPicker pct={tip.pct} onChange={tip.onChange} />}
    </Screen>
  );
}
