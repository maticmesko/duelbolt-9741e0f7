import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The game reads localStorage and the DOM on start-up, so it renders in the browser only.
const Game = lazy(() => import("../game/Game"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BRAINBOLT · quiz duels" },
      { name: "description", content: "Play fast trivia duels on BRAINBOLT: pick a topic, beat a rival, level up." },
      { property: "og:title", content: "BRAINBOLT · quiz duels" },
      { property: "og:description", content: "Play fast trivia duels on BRAINBOLT: pick a topic, beat a rival, level up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // ?preview=<screen> renders the prototype's built-in sample states (home, topics, game, ...) for visual checks.
  validateSearch: (s: Record<string, unknown>): { preview?: string; theme?: string } => ({
    ...(typeof s["preview"] === "string" ? { preview: s["preview"] } : {}),
    ...(s["theme"] === "light" || s["theme"] === "dark" ? { theme: s["theme"] } : {}),
  }),
  component: Index,
});

function Index() {
  const { preview, theme } = Route.useSearch();
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <Game key={(preview ?? "live") + (theme ?? "")} preview={preview} theme={theme} />
      </Suspense>
    </ClientOnly>
  );
}
