import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export default function Avatar({ src, name, className }) {
  const initial = (name || "?").trim().slice(0, 1).toUpperCase();

  return (
    <span
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-mono text-xs font-bold uppercase text-primary-foreground",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt={name || "Player"} className="absolute inset-0 h-full w-full" />
      ) : (
        initial
      )}
    </span>
  );
}
