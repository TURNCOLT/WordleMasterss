import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import { AuthError } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProfile, getArenaState } from "@/lib/server-fns";

export const Route = createFileRoute("/welcome")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  head: () => ({ meta: [{ title: "Choose your nickname — Word Arena" }] }),
  component: WelcomePage,
});

function WelcomePage() {
  const navigate = useNavigate();
  const fetchState = useServerFn(getArenaState);
  const saveProfile = useServerFn(createProfile);
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    fetchState()
      .then((state) => {
        if (state.profile) navigate({ to: "/play" });
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [fetchState, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await saveProfile({ data: { nickname } });
      navigate({ to: "/play" });
    } catch (err) {
      setError(err.message || "We couldn't save that nickname. Try another.");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mb-4 inline-grid grid-cols-3 gap-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-primary" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-primary/30" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-primary/30" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-primary" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-accent/50" />
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Pick your nickname</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This is how other players will see you on the leaderboard.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {checking ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <AuthError>{error}</AuthError>
              <div className="space-y-2">
                <Label htmlFor="nickname">Nickname</Label>
                <Input
                  id="nickname"
                  value={nickname}
                  onChange={(event) => setNickname(event.target.value)}
                  placeholder="WordSmith"
                  maxLength={16}
                  autoFocus
                  required
                  disabled={busy}
                  className="h-12 font-mono text-base tracking-wide"
                />
                <p className="text-xs text-muted-foreground">2 to 16 characters. Letters, numbers, spaces, dots or dashes.</p>
              </div>
              <Button type="submit" className="h-12 w-full gap-1.5 font-medium" disabled={busy || nickname.trim().length < 2}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                {busy ? "Saving…" : "Enter the arena"}
              </Button>
            </form>
          )}
        </div>

        <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Unlimited rounds, any time
          </li>
          <li className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            +10 for a 5-letter word, +20 for six, +30 for seven
          </li>
          <li className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Climb the global leaderboard
          </li>
        </ul>
      </div>
    </div>
  );
}
