import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const KEY_STATE = {
  correct: "tile-correct",
  present: "tile-present",
  absent: "tile-absent",
};

export default function Keyboard({ states = {}, onKey, disabled }) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-1.5">
      {ROWS.map((row, i) => (
        <div key={row} className="flex justify-center gap-1.5">
          {i === 2 && (
            <button
              type="button"
              onClick={() => onKey("ENTER")}
              disabled={disabled}
              className="h-11 flex-1 rounded-md border border-border bg-secondary px-2 font-mono text-[11px] font-bold uppercase tracking-wide text-secondary-foreground transition hover:bg-secondary/70 disabled:opacity-40"
            >
              Enter
            </button>
          )}
          {row.split("").map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => onKey(letter.toUpperCase())}
              disabled={disabled}
              className={cn(
                "h-11 flex-1 rounded-md border border-border bg-card font-mono text-sm font-bold uppercase text-foreground shadow-sm transition hover:bg-secondary disabled:opacity-40",
                states[letter] && `${KEY_STATE[states[letter]]} border-transparent`,
              )}
            >
              {letter}
            </button>
          ))}
          {i === 2 && (
            <button
              type="button"
              onClick={() => onKey("BACKSPACE")}
              disabled={disabled}
              aria-label="Delete letter"
              className="flex h-11 flex-1 items-center justify-center rounded-md border border-border bg-secondary text-secondary-foreground transition hover:bg-secondary/70 disabled:opacity-40"
            >
              <Delete className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
