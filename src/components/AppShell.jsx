import { Link, useNavigate } from "@tanstack/react-router";
import { Lightbulb, LogOut, Medal, Play, Trophy, User } from "lucide-react";
import Avatar from "@/components/profile/Avatar";
import Wordmark from "@/components/Wordmark";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/lib/profile-context";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";


const NAV = [
  { to: "/play", label: "Play", icon: Play },
  { to: "/leaderboard", label: "Leaderboard", icon: Medal },
  { to: "/profile", label: "Profile", icon: User },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const name = profile?.nickname || user?.full_name || user?.email?.split("@")[0] || "Player";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Wordmark />

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: true }}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary" }}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
                      <ThemeToggle />

            <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold text-primary">
              <Trophy className="h-3.5 w-3.5" />
              {profile?.total_points ?? 0}
            </div>
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 transition hover:border-primary/40 sm:flex"
            >
              <Avatar src={profile?.avatar_url} name={name} className="h-7 w-7" />
              <span className="max-w-[9rem] truncate text-sm font-medium">{name}</span>
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 border-t border-border/60 px-4 py-2 sm:hidden">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              onClick={() => navigate({ to })}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground",
              )}
              activeProps={{ className: "bg-primary/10 text-primary" }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/60 px-4 py-6 text-center text-xs text-muted-foreground">
        <p>Unlimited words. Six guesses. Every win earns points.</p>
        <Link
          to="/suggestions"
          className="mt-2 inline-flex items-center gap-1.5 font-medium text-foreground transition hover:text-primary"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Send a suggestion
        </Link>
      </footer>
    </div>
  );
}
