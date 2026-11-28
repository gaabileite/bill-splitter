import { Card, Icon } from "../ui";
import { Screen } from "./Layout";

export function ModeScreen({ onBack, onSingle, onGroup }: { onBack: () => void; onSingle: () => void; onGroup: () => void }) {
  return (
    <Screen title="who are we figuring out?" subtitle="pick one. you can always go back." onBack={onBack}>
      <button type="button" className="choice" onClick={onSingle}>
        <Card>
          <div className="choice__row">
            <div>
              <h2 className="h3">just me</h2>
              <p className="body-sm muted">tick what you had and see your total.</p>
            </div>
            <Icon name="arrow" />
          </div>
        </Card>
      </button>
      <button type="button" className="choice" onClick={onGroup}>
        <Card>
          <div className="choice__row">
            <div>
              <h2 className="h3">the whole table</h2>
              <p className="body-sm muted">go person by person and see who owes what.</p>
            </div>
            <Icon name="arrow" />
          </div>
        </Card>
      </button>
    </Screen>
  );
}
