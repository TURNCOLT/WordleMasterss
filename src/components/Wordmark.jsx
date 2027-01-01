import { Link } from "@tanstack/react-router";

export default function Wordmark({ to = "/play" }) {
  return (
    <Link to={to} className="group flex items-center gap-2.5">
      <span className="grid grid-cols-3 gap-[3px]" aria-hidden="true">
        <span className="h-2 w-2 rounded-[2px] bg-primary" />
        <span className="h-2 w-2 rounded-[2px] bg-accent" />
        <span className="h-2 w-2 rounded-[2px] bg-primary/30" />
        <span className="h-2 w-2 rounded-[2px] bg-primary/30" />
        <span className="h-2 w-2 rounded-[2px] bg-primary" />
        <span className="h-2 w-2 rounded-[2px] bg-accent/50" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight">
        Word <span className="text-primary">Arena</span>
      </span>
    </Link>
  );
}
