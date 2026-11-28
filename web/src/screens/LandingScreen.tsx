import type { Item } from "../lib/split";
import { Button, Card, Chip, Icon } from "../ui";
import { ChippLogo, ChippMark } from "../ui/Logo";
import { Uploader } from "./Uploader";

const STEPS = ["snap it", "tick it", "settle it"];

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

      <ol className="steps" aria-label="how it works">
        {STEPS.map((label, i) => (
          <li key={label} className="steps__item sp-enter" style={{ ["--i" as string]: i + 2 }}>
            <span className="steps__n sp-num">{i + 1}</span>
            <span className="h3">{label}</span>
            {i < STEPS.length - 1 && <Icon name="arrow" size={16} />}
          </li>
        ))}
      </ol>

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

