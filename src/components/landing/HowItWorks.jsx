import { Keyboard, Trophy, Type } from "lucide-react";

const STEPS = [
  {
    icon: Type,
    title: "Pick a length",
    body: "Five, six or seven letters. Every round is fresh, and you can play as many as you like.",
  },
  {
    icon: Keyboard,
    title: "Guess in six tries",
    body: "Real words only — the game checks every guess against its dictionary, so typing letters at random gets you nowhere.",
  },
  {
    icon: Trophy,
    title: "Score and climb",
    body: "Every solved word banks points on the global leaderboard, with titles waiting for the top three.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
      <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">How a round works</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }, index) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Step {index + 1}
              </span>
            </div>
            <h3 className="mt-4 font-display text-base font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
