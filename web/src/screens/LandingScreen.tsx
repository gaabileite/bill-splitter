import type { Item } from "../lib/split";
import { Button, Card, Chip } from "../ui";
import { ChippLogo, ChippMark } from "../ui/Logo";
import { Uploader } from "./Uploader";

const STEPS = [
  { n: "1", title: "snap it", text: "take a pic of the receipt or upload one from your gallery." },
  { n: "2", title: "tick it", text: "chipp reads every item. you just tick what you had." },
  { n: "3", title: "settle up", text: "tips, shared plates, everyone's share. all sorted, no math." },
];

export function LandingScreen({ onDone }: { onDone: (items: Item[], currency: string) => void }) {
  return (
    <main className="screen landing">
      <header className="landing__top">
        <ChippLogo />
      </header>

      <section className="landing__hero sp-enter">
        <div className="landing__badge" aria-hidden="true">
          <ChippMark size={72} inverse />
        </div>
        <h1 className="landing__title">
          split the bill,
          <br />
          not the friendship.
        </h1>
        <p className="body landing__lead">
          snap a photo of the receipt and chipp does the reading. tick what you had, add a tip, and see exactly what everyone owes. no spreadsheets, no
          awkward maths, no sign-up.
        </p>
        <div className="chips landing__chips">
          <Chip tone="brand">free</Chip>
          <Chip tone="success">no sign-up</Chip>
          <Chip>works on your phone</Chip>
        </div>
      </section>

      <Uploader onDone={onDone} />

      <section className="landing__steps" aria-label="how it works">
        <h2 className="h2">how it works</h2>
        <StepList />
      </section>

      <section className="landing__features">
        <Card flat>
          <p className="h3">shared the nachos?</p>
          <p className="body-sm muted">tick the same item as someone else and the price is split fairly between you.</p>
        </Card>
        <Card flat>
          <p className="h3">tip your way</p>
          <p className="body-sm muted">one tip for the whole table, or a different one for each person. up to you.</p>
        </Card>
      </section>

      <footer className="landing__cta">
        <p className="h2">ready when you are.</p>
        <Button size="lg" variant="primary" icon="arrow" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          let's split it
        </Button>
        <p className="caption muted">made for dinners, trips and group chats.</p>
      </footer>
    </main>
  );
}

function StepList() {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.n} className="sp-enter" style={{ ["--i" as string]: i + 2 }}>
          <Card className="step">
            <span className="step__n sp-num">{s.n}</span>
            <div>
              <p className="h3">{s.title}</p>
              <p className="body-sm muted">{s.text}</p>
            </div>
          </Card>
        </li>
      ))}
    </ol>
  );
}
