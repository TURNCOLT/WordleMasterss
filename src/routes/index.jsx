import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingHeader from "@/components/landing/LandingHeader";
import ScoreGuide from "@/components/landing/ScoreGuide";

const TITLE = "Word Arena — unlimited Wordle with a leaderboard";
const DESCRIPTION =
  "Play unlimited Wordle free. Solve 5, 6 and 7 letter words, earn 10, 20 or 30 points for every win, and climb the global leaderboard for a shot at the Wordle Legend title.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingHeader />
      <main className="flex-1">
        <Hero />
        <ScoreGuide />
        <HowItWorks />
      </main>
      <LandingFooter />
    </div>
  );
}
