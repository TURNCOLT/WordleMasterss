import { Link } from "@tanstack/react-router";
import { ArrowRight, Medal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const ROWS = [
  [
    ["C", "tile-absent"],
    ["R", "tile-present"],
    ["A", "tile-correct"],
    ["N", "tile-absent"],
    ["E", "tile-present"],
  ],
  [
    ["A", "tile-correct"],
    ["R", "tile-correct"],
    ["E", "tile-correct"],
    ["N", "tile-correct"],
    ["A", "tile-correct"],
  ],
];

export default function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-20 lg:pt-20">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          Unlimited rounds
        </span>

        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          Guess the word.
          <br />
          Take the crown.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Word Arena is unlimited Wordle with a leaderboard. Solve 5, 6 and 7 letter words, earn 10, 20 or 30
          points for every win, and climb past every other player in the arena.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="h-12 gap-2 px-6 text-base">
            <Link to="/play">
              Play free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 gap-2 px-6 text-base">
            <Link to="/leaderboard">
              <Medal className="h-4 w-4" />
              Leaderboard
            </Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Free to play. Sign in with Google in one tap, pick a nickname and you are in.
        </p>
      </div>

      <div className="relative">
        <div className="paper-grid absolute inset-0 rounded-3xl opacity-70" aria-hidden="true" />
        <div className="relative rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="space-y-2.5">
            {ROWS.map((row, rowIndex) => (
              <div key={rowIndex} className="flex justify-center gap-2.5">
                {row.map(([letter, tone], index) => (
                  <span
                    key={`${rowIndex}-${index}`}
                    className={`grid h-11 w-11 place-items-center rounded-lg border border-border font-mono text-lg font-bold uppercase sm:h-14 sm:w-14 sm:text-2xl ${tone}`}
                  >
                    {letter}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-sm font-medium text-muted-foreground">
            Six guesses. Green means right letter, right spot.
          </p>
        </div>
      </div>
    </section>
  );
}
