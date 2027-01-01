import Avatar from "@/components/profile/Avatar";
import { titleFor, winRate } from "@/lib/gameRules";
import { cn } from "@/lib/utils";

const MEDALS = ["bg-accent text-accent-foreground", "bg-secondary text-foreground", "bg-secondary/60 text-foreground"];

export default function PlayerRow({ player, index, isMe }) {
  const rank = index + 1;
  const title = titleFor(rank);

  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b border-border/70 px-4 py-3 last:border-b-0",
        isMe && "bg-primary/5",
      )}
    >
      <span className="w-8">
        {title ? (
          <span
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold",
              MEDALS[index],
            )}
          >
            {rank}
          </span>
        ) : (
          <span className="font-mono text-sm font-bold text-muted-foreground">{rank}</span>
        )}
      </span>

      <span className="flex min-w-0 flex-1 items-center gap-2">
        <Avatar src={player.avatar_url} name={player.nickname} className="h-8 w-8" />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate font-medium">{player.nickname}</span>
            {isMe && (
              <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                You
              </span>
            )}
          </span>
          {title && (
            <span className="mt-0.5 block truncate text-[11px] font-semibold uppercase tracking-wide text-accent">
              {title}
            </span>
          )}
        </span>
      </span>

      <span className="w-14 text-right font-mono text-sm font-bold text-foreground">{winRate(player)}%</span>
      <span className="hidden w-12 text-right font-mono text-sm text-muted-foreground sm:block">
        {player.games_won ?? 0}
      </span>
      <span className="w-16 text-right font-mono text-sm font-bold text-foreground">{player.total_points ?? 0}</span>
    </div>
  );
}
