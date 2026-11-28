import { Button, Card } from "../ui";
import { Screen } from "./Layout";

export function NameScreen({
  index,
  count,
  name,
  onChange,
  onBack,
  onNext,
}: {
  index: number;
  count: number;
  name: string;
  onChange: (n: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <Screen
      title={`Person ${index + 1} of ${count}`}
      subtitle="Who is this?"
      onBack={onBack}
      footer={
        <Button size="lg" variant="brand" disabled={!name.trim()} onClick={onNext}>
          Continue
        </Button>
      }
    >
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) onNext();
          }}
        >
          <label className="body-sm muted" htmlFor="person-name">
            Name
          </label>
          <input id="person-name" className="field field--block" autoFocus placeholder="e.g. Alex" value={name} onChange={(e) => onChange(e.target.value)} />
        </form>
      </Card>
    </Screen>
  );
}
