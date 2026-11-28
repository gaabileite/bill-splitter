import { nextSplit, type Item, type Picks } from "../lib/split";

export type Step = "landing" | "review" | "mode" | "single" | "groupSetup" | "person" | "summary";

export interface Person {
  id: string;
  name: string;
  /** itemId -> units this person had */
  picks: Picks;
  /** itemId -> number of people who shared it (missing = 1) */
  splits: Record<string, number>;
  tipPct: number;
}

export interface State {
  step: Step;
  currency: string;
  items: Item[];
  /** Single-person mode */
  mine: Picks;
  mineSplits: Record<string, number>;
  myTipPct: number;
  /** Group mode */
  sameTip: boolean;
  sharedTipPct: number;
  people: Person[];
  personIdx: number;
  personPhase: "name" | "items";
}

export const DEFAULT_TIP = 10;

export const initialState: State = {
  step: "landing",
  currency: "USD",
  items: [],
  mine: {},
  mineSplits: {},
  myTipPct: DEFAULT_TIP,
  sameTip: true,
  sharedTipPct: DEFAULT_TIP,
  people: [],
  personIdx: 0,
  personPhase: "name",
};

export type Action =
  | { type: "itemsLoaded"; items: Item[]; currency: string }
  | { type: "itemsConfirmed"; items: Item[] }
  | { type: "goto"; step: Step }
  | { type: "setMinePick"; id: string; count: number }
  | { type: "cycleMineSplit"; id: string }
  | { type: "cyclePersonSplit"; id: string }
  | { type: "setMyTip"; pct: number }
  | { type: "startGroup"; count: number; sameTip: boolean }
  | { type: "setName"; name: string }
  | { type: "setPersonPick"; id: string; count: number }
  | { type: "setPersonTip"; pct: number }
  | { type: "setSharedTip"; pct: number }
  | { type: "nameDone" }
  | { type: "personDone" }
  | { type: "personBack" }
  | { type: "summaryBack" }
  | { type: "reset" };

/** Keeps picks tidy: a count of 0 removes the entry. */
const withPick = (picks: Picks, id: string, count: number): Picks => {
  const next = { ...picks };
  if (count > 0) next[id] = count;
  else delete next[id];
  return next;
};

function updatePerson(s: State, fn: (p: Person) => Person): State {
  return { ...s, people: s.people.map((p, i) => (i === s.personIdx ? fn(p) : p)) };
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "itemsLoaded":
      return { ...initialState, step: "review", items: a.items, currency: a.currency };
    case "itemsConfirmed":
      return { ...s, items: a.items, mine: {}, mineSplits: {}, people: [], step: "mode" };
    case "goto":
      return { ...s, step: a.step };
    case "setMinePick":
      return { ...s, mine: withPick(s.mine, a.id, a.count) };
    case "cycleMineSplit":
      return {
        ...s,
        mine: s.mine[a.id] ? s.mine : withPick(s.mine, a.id, 1),
        mineSplits: { ...s.mineSplits, [a.id]: nextSplit(s.mineSplits[a.id] ?? 1) },
      };
    case "cyclePersonSplit":
      return updatePerson(s, (p) => ({
        ...p,
        picks: p.picks[a.id] ? p.picks : withPick(p.picks, a.id, 1),
        splits: { ...p.splits, [a.id]: nextSplit(p.splits[a.id] ?? 1) },
      }));
    case "setMyTip":
      return { ...s, myTipPct: a.pct };
    case "startGroup":
      return {
        ...s,
        sameTip: a.sameTip,
        people: Array.from({ length: a.count }, (_, i) => ({
          id: `p${i}`,
          name: s.people[i]?.name ?? "",
          picks: s.people[i]?.picks ?? {},
          splits: s.people[i]?.splits ?? {},
          tipPct: s.people[i]?.tipPct ?? DEFAULT_TIP,
        })),
        personIdx: 0,
        personPhase: "name",
        step: "person",
      };
    case "setName":
      return updatePerson(s, (p) => ({ ...p, name: a.name }));
    case "setPersonPick":
      return updatePerson(s, (p) => ({ ...p, picks: withPick(p.picks, a.id, a.count) }));
    case "setPersonTip":
      return updatePerson(s, (p) => ({ ...p, tipPct: a.pct }));
    case "setSharedTip":
      return { ...s, sharedTipPct: a.pct };
    case "nameDone":
      return { ...s, personPhase: "items" };
    case "personDone":
      return s.personIdx + 1 < s.people.length
        ? { ...s, personIdx: s.personIdx + 1, personPhase: "name" }
        : { ...s, step: "summary" };
    case "personBack":
      if (s.personPhase === "items") return { ...s, personPhase: "name" };
      return s.personIdx > 0
        ? { ...s, personIdx: s.personIdx - 1, personPhase: "items" }
        : { ...s, step: "groupSetup" };
    case "summaryBack":
      return { ...s, step: "person", personIdx: s.people.length - 1, personPhase: "items" };
    case "reset":
      return initialState;
  }
}
