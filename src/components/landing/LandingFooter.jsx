import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingFooter() {
  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-primary p-7 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Your first word is waiting.
            </h2>
            <p className="mt-1.5 text-sm text-primary-foreground/80">
              Sign in with Google, pick a nickname and start scoring.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary" className="h-12 gap-2 px-6 text-base">
            <Link to="/play">
              Enter the arena
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 px-4 py-8 sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <p>Word Arena · unlimited word duels.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/suggestions" className="font-medium text-foreground hover:text-primary">
              Send a suggestion
            </Link>
            <a
              href="mailto:esbercagandeniz@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <Mail className="h-3.5 w-3.5" />
              esbercagandeniz@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
