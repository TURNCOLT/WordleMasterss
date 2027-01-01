import { Link } from "@tanstack/react-router";
import Wordmark from "@/components/Wordmark";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";

export default function LandingHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Wordmark to="/" />
        <div className="flex items-center gap-1.5">
                  <ThemeToggle />

          <Link
            to="/login"
            search={{ returnTo: "/play" }}
            className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            Sign in
          </Link>
          <Button asChild size="sm" className="rounded-full px-4">
            <Link to="/play">Play free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
