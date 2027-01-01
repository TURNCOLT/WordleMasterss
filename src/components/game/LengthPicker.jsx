import { cn } from "@/lib/utils";
import { POINTS } from "@/lib/gameRules";

const LENGTHS = [5, 6, 7];

export default function LengthPicker({ value, onChange, disabled }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {LENGTHS.map((length) => {
        const selected = value === length;
        return (
          <button
            key={length}
            type="button"
            disabled={disabled}
            onClick={() => onChange(length)}
            className={cn(
              "group relative overflow-hidden rounded-xl border bg-card p-3 text-left transition sm:p-4",
              selected
                ? "border-primary/60 shadow-[0_1px_0_0_hsl(var(--primary)/0.25),0_8px_20px_-12px_hsl(var(--primary)/0.5)]"
                : "border-border hover:border-primary/30",
            )}
          >
            <span
              className={cn(
                "absolute inset-x-0 top-0 h-[3px] transition",
                selected ? "bg-primary" : "bg-transparent group-hover:bg-primary/20",
              )}
              aria-hidden="true"
            />
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-2xl font-bold leading-none sm:text-3xl">{length}</span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">letters</span>
            </div>
            <div
              className={cn(
                "mt-2 inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-bold",
                selected ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground",
              )}
            >
              +{POINTS[length]} pts
            </div>
          </button>
        );
      })}
    </div>
  );
}
