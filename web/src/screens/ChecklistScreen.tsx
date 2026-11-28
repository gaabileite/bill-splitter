import { formatMoney } from "../lib/money";
import { shareOf, subtotalOf, tipCents, type Item } from "../lib/split";
import { Button, Icon } from "../ui";
import { Screen } from "./Layout";
import { TipPicker } from "./TipPicker";

interface Props {
  title: string;
  subtitle?: string;
  items: Item[];
  selected: string[];
  /** itemId -> number of people sharing it (missing = 1) */
  splits: Record<string, number>;
  currency: string;
  onToggle: (id: string) => void;
  /** Tap the split button: 1 -> 2 -> 3 ... */
  onCycleSplit: (id: string) => void;
  /** When omitted, no tip is asked on this screen. */
  tip?: { pct: number; onChange: (p: number) => void };
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}

export function ChecklistScreen({ title, subtitle, items, selected, splits, currency, onToggle, onCycleSplit, tip, onBack, onNext, nextLabel }: Props) {
  const subtotal = subtotalOf(items, selected, splits);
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
      <p className="body-sm muted hint">sharing something? tap the number on it to say how many people split it.</p>
      <ul className="list" aria-label="Bill items">
        {items.map((it, i) => {
          const on = selected.includes(it.id);
          const n = splits[it.id] ?? 1;
          return (
            <li key={it.id} className="sp-enter" style={{ ["--i" as string]: Math.min(i, 10) }}>
              <div className={`itemrow${on ? " itemrow--on" : ""}`}>
                <label className="itemrow__main">
                  <input type="checkbox" checked={on} onChange={() => onToggle(it.id)} />
                  <span className="itemrow__box" aria-hidden="true">
                    {on && <Icon name="check" size={16} />}
                  </span>
                  <span className="itemrow__text">
                    <span className="itemrow__name h3">{it.name}</span>
                    {n > 1 && (
                      <span className="itemrow__share caption sp-num">
                        your share {money(shareOf(it, n))}
                      </span>
                    )}
                  </span>
                  <span className="itemrow__price h3 sp-num">{money(it.priceCents)}</span>
                </label>
                <button
                  type="button"
                  className={`splitbtn${n > 1 ? " splitbtn--on" : ""}`}
                  aria-label={`how many people split ${it.name}? now ${n}`}
                  onClick={() => onCycleSplit(it.id)}
                >
                  <Icon name="users" size={14} />
                  <span className="sp-num">{n}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {tip && <TipPicker pct={tip.pct} onChange={tip.onChange} />}
    </Screen>
  );
}
