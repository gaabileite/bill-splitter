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
      title={`person ${index + 1} of ${count}`}
      subtitle={index === 0 ? "first up! what's their name?" : "next up! what's their name?"}
      onBack={onBack}
      footer={
        <Button size="lg" variant="brand" disabled={!name.trim()} onClick={onNext}>
          continue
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
            name
          </label>
          <input id="person-name" className="field field--block" autoFocus placeholder="e.g. alex" value={name} onChange={(e) => onChange(e.target.value)} />
        </form>
      </Card>
    </Screen>
  );
}
