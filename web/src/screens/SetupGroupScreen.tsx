import { useState } from "react";
import { Button, Card, SegmentedControl } from "../ui";
import { Screen } from "./Layout";

export function SetupGroupScreen({
  initialCount,
  initialSameTip,
  onBack,
  onStart,
}: {
  initialCount: number;
  initialSameTip: boolean;
  onBack: () => void;
  onStart: (count: number, sameTip: boolean) => void;
}) {
  const [count, setCount] = useState(initialCount);
  const [same, setSame] = useState(initialSameTip ? "same" : "different");
  return (
    <Screen
      title="who's at the table?"
      onBack={onBack}
      footer={
        <Button size="lg" variant="brand" onClick={() => onStart(count, same === "same")}>
          let's go
        </Button>
      }
    >
      <Card>
        <p className="body-sm muted">how many people?</p>
        <div className="stepper">
          <Button variant="secondary" iconOnly icon="minus" label="Fewer people" disabled={count <= 2} onClick={() => setCount((c) => c - 1)} />
          <output className="display-lg sp-num" aria-live="polite" data-testid="people-count">
            {count}
          </output>
          <Button variant="secondary" iconOnly icon="plus" label="More people" disabled={count >= 20} onClick={() => setCount((c) => c + 1)} />
        </div>
      </Card>
      <Card>
        <p className="body-sm muted" style={{ marginBottom: 12 }}>
          how do you want to tip?
        </p>
        <SegmentedControl
          label="Tip type"
          value={same}
          onChange={setSame}
          options={[
            { value: "same", label: "one tip for all" },
            { value: "different", label: "tip per person" },
          ]}
        />
      </Card>
    </Screen>
  );
}
