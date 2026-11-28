import { formatMoney } from "../lib/money";
import { costOf, subtotalOf, tipCents, type Item, type Picks } from "../lib/split";
import { Button, Icon } from "../ui";
import { Screen } from "./Layout";
import { TipPicker } from "./TipPicker";

interface Props {
  title: string;
  subtitle?: string;
  items: Item[];
  /** itemId -> units this person had */
  picks: Picks;
  /** itemId -> number of people sharing what they had (missing = 1). Only used with onCycleSplit. */
  splits?: Record<string, number>;
  currency: string;
  /** Set how many units of an item this person had (0 = none). */
  onPick: (id: string, count: number) => void;
  /** Tap the split button: 1 -> 2 -> 3 ... Omit at the table, where everyone who picks an item shares it. */
  onCycleSplit?: (id: string) => void;
  /** When omitted, no tip is asked on this screen. */
  tip?: { pct: number; onChange: (p: number) => void };
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}

export function ChecklistScreen({ title, subtitle, items, picks, splits = {}, currency, onPick, onCycleSplit, tip, onBack, onNext, nextLabel }: Props) {
  const subtotal = subtotalOf(items, picks, splits);
  const tipAmt = tip ? tipCents(subtotal, tip.pct) : 0;
  const total = subtotal + tipAmt;
  const money = (c: number) => formatMoney(c, currency);

  return (
    <Screen
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      footer={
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
      }
    >
      <p className="body-sm muted hint">
        {onCycleSplit
          ? "got more than one of something? use + to count yours. sharing it? tap the number to say how many people split it."
          : "got more than one of something? use + to count yours. if someone else picks the same item, you'll split it equally."}
      </p>
      <ul className="list" aria-label="Bill items">
        {items.map((it, i) => {
          const k = Math.min(it.quantity, picks[it.id] ?? 0);
          const n = splits[it.id] ?? 1;
          const on = k > 0;
          const multi = it.quantity > 1;
          const mine = costOf(it, k, n);
          return (
            <li key={it.id} className="sp-enter" style={{ ["--i" as string]: Math.min(i, 10) }}>
              <div className={`itemrow${on ? " itemrow--on" : ""}`}>
                {multi ? (
                  <>
                    <div className="itemrow__main itemrow__main--static">
                      <span className="itemrow__text">
                        <span className="itemrow__name h3">{it.name}</span>
                        <span className="itemrow__share caption sp-num">
                          {money(it.priceCents)} each · {it.quantity} on the bill{on ? ` · you ${money(mine)}` : ""}
                        </span>
                      </span>
                    </div>
                    <div className="counter" role="group" aria-label={`how many ${it.name} did you have?`}>
                      <button type="button" aria-label={`remove one ${it.name}`} disabled={k <= 0} onClick={() => onPick(it.id, k - 1)}>
                        <Icon name="minus" size={16} />
                      </button>
                      <output className="sp-num" aria-live="polite">
                        {k}
                      </output>
                      <button type="button" className="counter__add" aria-label={`add one ${it.name}`} disabled={k >= it.quantity} onClick={() => onPick(it.id, k + 1)}>
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                  </>
                ) : (
                  <label className="itemrow__main">
                    <input type="checkbox" checked={on} onChange={() => onPick(it.id, on ? 0 : 1)} />
                    <span className="itemrow__box" aria-hidden="true">
                      {on && <Icon name="check" size={16} />}
                    </span>
                    <span className="itemrow__text">
                      <span className="itemrow__name h3">{it.name}</span>
                      {n > 1 && <span className="itemrow__share caption sp-num">your share {money(mine)}</span>}
                    </span>
                    <span className="itemrow__price h3 sp-num">{money(it.priceCents)}</span>
                  </label>
                )}
                {onCycleSplit && (
                  <button
                    type="button"
                    className={`splitbtn${n > 1 ? " splitbtn--on" : ""}`}
                    aria-label={`how many people split ${it.name}? now ${n}`}
                    onClick={() => onCycleSplit(it.id)}
                  >
                    <Icon name="users" size={14} />
                    <span className="sp-num">{n}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {tip && <TipPicker pct={tip.pct} onChange={tip.onChange} />}
    </Screen>
  );
}
