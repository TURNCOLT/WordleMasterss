import { cn } from "@/lib/utils";
import { MAX_GUESSES } from "@/lib/gameRules";

const TILE_SIZE = {
  5: "h-14 w-14 text-2xl sm:h-16 sm:w-16 sm:text-3xl",
  6: "h-12 w-12 text-xl sm:h-14 sm:w-14 sm:text-2xl",
  7: "h-10 w-10 text-base sm:h-12 sm:w-12 sm:text-xl",
};

function Tile({ letter, mark, size, active }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg border font-mono font-bold uppercase leading-none transition-colors duration-150",
        size,
        mark === "correct" && "tile-correct",
        mark === "present" && "tile-present",
        mark === "absent" && "tile-absent",
        !mark && letter && "border-foreground/25 bg-card text-foreground shadow-sm",
        !mark && !letter && "border-border bg-card/40 text-foreground",
        !mark && letter && "tile-pop",
        active && "border-primary/60 ring-2 ring-primary/15",
      )}
    >
      {letter}
    </div>
  );
}

export default function WordleBoard({ length, guesses, current }) {
  const size = TILE_SIZE[length] ?? TILE_SIZE[5];

  return (
    <div className="flex flex-col items-center gap-2" aria-label="Guess board">
      {Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
        const row = guesses[rowIndex];
        const isActive = !row && rowIndex === guesses.length;
        return (
          <div key={rowIndex} className="flex gap-2">
            {Array.from({ length }, (_, colIndex) => {
              const letter = row ? row.word[colIndex] : isActive ? current[colIndex] ?? "" : "";
              const mark = row ? row.marks[colIndex] : null;
              return (
                <Tile
                  key={colIndex}
                  letter={letter}
                  mark={mark}
                  size={size}
                  active={isActive && current.length === colIndex}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
