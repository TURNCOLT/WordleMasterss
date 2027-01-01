import { ArrowRight, Trophy, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RoundResult({ status, answer, lastPoints, onNext }) {
  if (status === "playing") return null;
  const won = status === "won";

  return (
    <div className="rise-in mt-4 rounded-xl border border-border bg-secondary/50 p-4 text-center" role="status">
      <div className="flex items-center justify-center gap-2">
        {won ? (
          <Trophy className="h-5 w-5 text-primary" />
        ) : (
          <XCircle className="h-5 w-5 text-muted-foreground" />
        )}
        <p className="font-display text-lg font-semibold">
          {won ? `Solved it — +${lastPoints} points` : "Out of guesses"}
        </p>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        The word was <span className="font-mono font-bold uppercase tracking-wide text-foreground">{answer}</span>
      </p>
      <Button onClick={onNext} className="mt-3 gap-1.5">
        Next word
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
