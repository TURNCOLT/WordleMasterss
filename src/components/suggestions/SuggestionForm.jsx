import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "idea", label: "An idea" },
  { value: "bug", label: "Something broke" },
  { value: "word", label: "A missing word" },
  { value: "other", label: "Something else" },
];

export default function SuggestionForm() {
  const [kind, setKind] = useState("idea");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const endpoint = ["https://api.", "web3forms.com", "/submit"].join("");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "301ada44-b23c-447e-ad1c-6abc090ff55e",
          subject: `Word Arena Yeni Öneri: ${kind.toUpperCase()}`,
          from_name: "Word Arena Bildirim",
          category: kind,
          message: message,
          replyto: email || "Belirtilmedi",
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSent(true);
        setMessage("");
        setEmail("");
      } else {
        setError(result.message || "Gönderilemedi. Lütfen tekrar deneyin.");
      }
    } catch (err) {
      setError("Bağlantı hatası oluştu. Lütfen biraz sonra tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-9 w-9 text-primary" />
        <h2 className="mt-3 font-display text-xl font-semibold">Thank you</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          It landed in the inbox. Every note gets read.
        </p>
        <Button variant="outline" size="sm" className="mt-5" onClick={() => setSent(false)}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="space-y-2">
        <Label>What is it about?</Label>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setKind(option.value)}
              className={cn(
                "rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground",
                kind === option.value && "border-primary bg-primary/10 text-primary hover:text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Your suggestion</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell us what would make Word Arena better…"
          rows={5}
          maxLength={1000}
          required
          disabled={busy}
        />
        <p className="text-xs text-muted-foreground">{message.length}/1000</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Your email (optional)</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          maxLength={120}
          disabled={busy}
        />
        <p className="text-xs text-muted-foreground">Only used if we need to reply.</p>
      </div>

      {error && <p className="text-sm font-medium text-destructive">{error}</p>}

      <Button type="submit" className="h-11 w-full gap-2" disabled={busy || message.trim().length < 5}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {busy ? "Sending…" : "Send suggestion"}
      </Button>
    </form>
  );
}
