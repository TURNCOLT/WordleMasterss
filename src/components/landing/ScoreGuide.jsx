import { Crown, Medal, Trophy } from "lucide-react";
import { POINTS, TITLES } from "@/lib/gameRules";

const TITLE_ICONS = [Crown, Medal, Trophy];

export default function ScoreGuide() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
      <div className="grid gap-4 sm:grid-cols-3">
        {[5, 6, 7].map((length) => (
          <div key={length} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <p className="font-mono text-3xl font-bold text-primary">+{POINTS[length]}</p>
            <p className="mt-1 text-sm font-medium">points per {length}-letter win</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {length} tiles on the board, six guesses to find the word.
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Titles for the top three</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The leaderboard hands out a title to the players sitting in the first three places.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((rank) => {
            const Icon = TITLE_ICONS[rank - 1];
            return (
              <div key={rank} className="flex items-center gap-3 rounded-xl bg-secondary/60 px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-primary shadow-sm">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold">{TITLES[rank]}</p>
                  <p className="text-xs text-muted-foreground">
                    {rank === 1 ? "1st" : rank === 2 ? "2nd" : "3rd"} place
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
