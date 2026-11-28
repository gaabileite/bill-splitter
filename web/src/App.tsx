import { useReducer } from "react";
import { initialState, reducer } from "./state/billReducer";
import { LandingScreen } from "./screens/LandingScreen";
import { ChecklistScreen } from "./screens/ChecklistScreen";
import { ModeScreen } from "./screens/ModeScreen";
import { NameScreen } from "./screens/NameScreen";
import { ReviewItemsScreen } from "./screens/ReviewItemsScreen";
import { SetupGroupScreen } from "./screens/SetupGroupScreen";
import { SummaryScreen } from "./screens/SummaryScreen";
import { UploadScreen } from "./screens/UploadScreen";

export default function App() {
  const [s, dispatch] = useReducer(reducer, initialState);

  switch (s.step) {
    case "landing":
      return <LandingScreen onStart={() => dispatch({ type: "goto", step: "upload" })} />;
    case "upload":
      return <UploadScreen onBack={() => dispatch({ type: "goto", step: "landing" })} onDone={(items, currency) => dispatch({ type: "itemsLoaded", items, currency })} />;
    case "review":
      return (
        <ReviewItemsScreen
          items={s.items}
          onBack={() => dispatch({ type: "goto", step: "upload" })}
          onConfirm={(items) => dispatch({ type: "itemsConfirmed", items })}
        />
      );
    case "mode":
      return (
        <ModeScreen
          onBack={() => dispatch({ type: "goto", step: "review" })}
          onSingle={() => dispatch({ type: "goto", step: "single" })}
          onGroup={() => dispatch({ type: "goto", step: "groupSetup" })}
        />
      );
    case "single":
      return (
        <ChecklistScreen
          title="your share"
          subtitle="tick everything you had. your total updates as you go."
          items={s.items}
          selected={s.mine}
          currency={s.currency}
          onToggle={(id) => dispatch({ type: "toggleMine", id })}
          tip={{ pct: s.myTipPct, onChange: (pct) => dispatch({ type: "setMyTip", pct }) }}
          onBack={() => dispatch({ type: "goto", step: "mode" })}
          onNext={() => dispatch({ type: "reset" })}
          nextLabel="all done"
        />
      );
    case "groupSetup":
      return (
        <SetupGroupScreen
          initialCount={Math.max(2, s.people.length || 2)}
          initialSameTip={s.sameTip}
          onBack={() => dispatch({ type: "goto", step: "mode" })}
          onStart={(count, sameTip) => dispatch({ type: "startGroup", count, sameTip })}
        />
      );
    case "person": {
      const p = s.people[s.personIdx];
      const last = s.personIdx === s.people.length - 1;
      if (s.personPhase === "name") {
        return (
          <NameScreen
            index={s.personIdx}
            count={s.people.length}
            name={p.name}
            onChange={(name) => dispatch({ type: "setName", name })}
            onBack={() => dispatch({ type: "personBack" })}
            onNext={() => dispatch({ type: "nameDone" })}
          />
        );
      }
      return (
        <ChecklistScreen
          key={p.id}
          title={p.name.trim() || `Person ${s.personIdx + 1}`}
          subtitle={`person ${s.personIdx + 1} of ${s.people.length} · tick what ${p.name.trim() || "they"} had.`}
          items={s.items}
          selected={p.selected}
          currency={s.currency}
          onToggle={(id) => dispatch({ type: "togglePerson", id })}
          tip={s.sameTip ? undefined : { pct: p.tipPct, onChange: (pct) => dispatch({ type: "setPersonTip", pct }) }}
          onBack={() => dispatch({ type: "personBack" })}
          onNext={() => dispatch({ type: "personDone" })}
          nextLabel={last ? "see who owes what" : "next person"}
        />
      );
    }
    case "summary":
      return (
        <SummaryScreen
          state={s}
          onSharedTip={(pct) => dispatch({ type: "setSharedTip", pct })}
          onBack={() => dispatch({ type: "summaryBack" })}
          onReset={() => dispatch({ type: "reset" })}
        />
      );
  }
}
