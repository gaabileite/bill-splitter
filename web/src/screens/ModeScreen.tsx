import { Card, Icon } from "../ui";
import { Screen } from "./Layout";

export function ModeScreen({ onBack, onSingle, onGroup }: { onBack: () => void; onSingle: () => void; onGroup: () => void }) {
  return (
    <Screen title="What Do You Need?" subtitle="Choose how to split this bill." onBack={onBack}>
      <button type="button" className="choice" onClick={onSingle}>
        <Card>
          <div className="choice__row">
            <div>
              <h2 className="h3">My Bill</h2>
              <p className="body-sm muted">Tick what you had and see your total.</p>
            </div>
            <Icon name="arrow" />
          </div>
        </Card>
      </button>
      <button type="button" className="choice" onClick={onGroup}>
        <Card>
          <div className="choice__row">
            <div>
              <h2 className="h3">Everyone's Bill</h2>
              <p className="body-sm muted">Go person by person and see who owes what.</p>
            </div>
            <Icon name="arrow" />
          </div>
        </Card>
      </button>
    </Screen>
  );
}
