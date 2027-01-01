import { Link, createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import AvatarUploader from "@/components/profile/AvatarUploader";
import { useProfile } from "@/lib/profile-context";
import { POINTS, winRate } from "@/lib/gameRules";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Your profile — Word Arena" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile } = useProfile();

  const stats = [
    { label: "Win rate", value: `${winRate(profile)}%`, highlight: true },
    { label: "Wins", value: profile?.games_won ?? 0 },
    { label: "Rounds played", value: profile?.games_played ?? 0 },
    { label: "Points", value: profile?.total_points ?? 0 },
    { label: "Current streak", value: profile?.current_streak ?? 0 },
    { label: "Best streak", value: profile?.best_streak ?? 0 },
  ];

  const perLength = [
    { length: 5, wins: profile?.five_wins ?? 0 },
    { length: 6, wins: profile?.six_wins ?? 0 },
    { length: 7, wins: profile?.seven_wins ?? 0 },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <AvatarUploader />
        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">{profile?.nickname}</h1>
        <p className="text-sm text-muted-foreground">Click your picture any time to change it.</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={
              stat.highlight
                ? "rounded-xl border border-primary/30 bg-primary/5 p-4 text-center shadow-sm"
                : "rounded-xl border border-border bg-card p-4 text-center shadow-sm"
            }
          >
            <p className="font-mono text-2xl font-bold">{stat.value}</p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-base font-semibold">Wins by word length</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {perLength.map((row) => (
            <li key={row.length} className="flex items-center justify-between border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
              <span className="text-muted-foreground">
                {row.length}-letter words · <span className="font-mono font-bold text-foreground">+{POINTS[row.length]}</span> each
              </span>
              <span className="font-mono font-bold">{row.wins}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        to="/leaderboard"
        className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-primary p-5 text-primary-foreground shadow-sm transition hover:bg-primary/90"
      >
        <Trophy className="h-5 w-5" />
        <span className="flex-1">
          <span className="block font-display text-base font-semibold">Leaderboard</span>
          <span className="block text-xs text-primary-foreground/70">Your win rate against everyone else</span>
        </span>
      </Link>
    </div>
  );
}
