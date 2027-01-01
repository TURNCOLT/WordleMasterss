import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Flame, Loader2, Medal, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import Keyboard from "@/components/game/Keyboard";
import LengthPicker from "@/components/game/LengthPicker";
import RoundResult from "@/components/game/RoundResult";
import WordleBoard from "@/components/game/WordleBoard";
import { useArenaGame } from "@/hooks/useArenaGame";
import { POINTS, winRate } from "@/lib/gameRules";

export const Route = createFileRoute("/_authed/play")({
  head: () => ({ meta: [{ title: "Play — Word Arena" }] }),
  component: PlayPage,
});

function PlayPage() {
  const game = useArenaGame();

  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") {
        event.preventDefault();
        game.pressKey("ENTER");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        game.pressKey("BACKSPACE");
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        game.pressKey(event.key.toUpperCase());
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [game.pressKey]);

  const profile = game.profile;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-6 sm:px-6 lg:pt-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Unlimited words.
              </h1>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Six guesses per round. Longer words pay more. Play as many rounds as you like.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={game.busy || !game.ready}
              onClick={() => game.startNew(game.length)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New word
            </Button>
          </div>

          <LengthPicker value={game.length} onChange={game.startNew} disabled={game.busy || !game.ready} />

          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            {game.ready ? (
              <WordleBoard length={game.length} guesses={game.guesses} current={game.current} />
            ) : (
              <div className="flex h-[22rem] flex-col items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <p className="text-sm">Shuffling the words…</p>
              </div>
            )}

            <div className="mt-3 h-5 text-center text-sm font-medium text-muted-foreground">{game.message}</div>

            <RoundResult
              status={game.status}
              answer={game.answer}
              lastPoints={game.lastPoints}
              onNext={() => game.startNew(game.length)}
            />

            <div className="mt-5">
              <Keyboard
                states={game.states}
                onKey={game.pressKey}
                disabled={game.status !== "playing" || game.busy || !game.ready}
              />
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Only real words count — every guess is checked against the arena dictionary.
            </p>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold">Your points</h2>
              <Sparkles className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-3 font-mono text-4xl font-bold leading-none text-primary">
              {profile?.total_points ?? 0}
            </p>
            <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">all-time total</p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-secondary/70 py-2">
                <p className="font-mono text-lg font-bold">{profile?.games_won ?? 0}</p>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">wins</p>
              </div>
              <div className="rounded-lg bg-secondary/70 py-2">
                <p className="font-mono text-lg font-bold">{winRate(profile)}%</p>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">win rate</p>
              </div>
            </div>
            <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
              This session: <span className="font-mono font-bold text-foreground">+{game.session.points}</span> points ·{" "}
              {game.session.wins} won · {game.session.played} played
            </p>
            <Link
              to="/profile"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <Flame className="h-3.5 w-3.5" />
              Best streak {profile?.best_streak ?? 0} · view profile
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="font-display text-base font-semibold">Points per win</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {[5, 6, 7].map((length) => (
                <li key={length} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{length}-letter word</span>
                  <span className="font-mono font-bold text-foreground">+{POINTS[length]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              Only solved rounds score. Everyone's points add up on the leaderboard.
            </p>
          </div>

          <Link
            to="/leaderboard"
            className="flex items-center gap-3 rounded-2xl border border-border bg-primary p-5 text-primary-foreground shadow-sm transition hover:bg-primary/90"
          >
            <Trophy className="h-5 w-5" />
            <span className="flex-1">
              <span className="block font-display text-base font-semibold">Leaderboard</span>
              <span className="block text-xs text-primary-foreground/70">See where you stand</span>
            </span>
            <Medal className="h-4 w-4 opacity-70" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
