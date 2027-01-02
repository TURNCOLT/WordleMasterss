import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Flame, Loader2, Trophy } from "lucide-react";
import PlayerRow from "@/components/leaderboard/PlayerRow";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/lib/profile-context";
import { winRate } from "@/lib/gameRules";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/leaderboard")({
  head: () => ({ meta: [{ title: "Leaderboard — Wordle Arena" }] }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .order("total_points", { ascending: false })
          .limit(100);
        if (active && data) {
          setPlayers(data.map((p) => ({ ...p, user_id: p.id })));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const myIndex = players.findIndex((player) => player.user_id === user?.id);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Trophy className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Leaderboard</h1>
          <p className="text-sm text-muted-foreground">Every solved round moves you up. Top three earn a title.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Your rank" value={myRank ? `#${myRank}` : "—"} highlight />
        <Stat label="Points" value={profile?.total_points ?? 0} />
        <Stat label="Win rate" value={`${winRate(profile)}%`} />
        <Stat label="Streak" value={profile?.current_streak ?? 0} icon />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border bg-secondary/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="w-8">#</span>
          <span className="flex-1">Player</span>
          <span className="w-14 text-right">Win %</span>
          <span className="hidden w-12 text-right sm:block">Wins</span>
          <span className="w-16 text-right">Points</span>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}

        {!loading && players.length === 0 && (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">
            No scores yet. Win a round to take the top spot.
          </p>
        )}

        {players.map((player, index) => (
          <PlayerRow key={player.id} player={player} index={index} isMe={player.user_id === user?.id} />
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        1st place is Wordle Legend · 2nd Wordle Master · 3rd Wordle Monster
      </p>
    </div>
  );
}

function Stat({ label, value, highlight, icon }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-3 text-center shadow-sm",
        highlight && "border-primary/30 bg-primary/5",
      )}
    >
      <p className="flex items-center justify-center gap-1 font-mono text-xl font-bold">
        {icon && <Flame className="h-3.5 w-3.5 text-accent" />}
        {value}
      </p>
      <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  );
}
