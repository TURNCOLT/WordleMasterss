import { createFileRoute } from "@tanstack/react-router";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingHeader from "@/components/landing/LandingHeader";
import SuggestionForm from "@/components/suggestions/SuggestionForm";

export const Route = createFileRoute("/suggestions")({
  head: () => ({
    meta: [
      { title: "Suggestions — Word Arena" },
      { name: "description", content: "Send a word, an idea or a bug report straight to the Word Arena team." },
    ],
  }),
  component: SuggestionsPage,
});

function SuggestionsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-10 sm:px-6 lg:pt-14">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Suggestions</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Missing word, a rule that feels unfair, an idea for a new mode: write it here and it goes straight to the
          Word Arena inbox.
        </p>
        <div className="mt-7">
          <SuggestionForm />
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
