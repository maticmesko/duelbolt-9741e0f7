import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The game reads localStorage and the DOM on start-up, so it renders in the browser only.
const Game = lazy(() => import("../game/Game"));
// The sample screens (?preview=) also load a small sample question set; live play gets its questions from the server.
const GameSample = lazy(() =>
  Promise.all([import("../game/Game"), import("../game/previewBank")]).then(([g, b]) => {
    g.setSampleBank(b.default);
    return g;
  }),
);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DUELBOLT · Fast trivia duels" },
      { name: "description", content: "Fast trivia duels: pick a topic, beat a rival in 7 questions, climb the ranks. Free on the web." },
      { property: "og:title", content: "DUELBOLT · Fast trivia duels" },
      { property: "og:description", content: "Fast trivia duels: pick a topic, beat a rival in 7 questions, climb the ranks. Free on the web." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://duelbolt.app/og-image.jpg" },
      { property: "og:url", content: "https://duelbolt.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://duelbolt.app/og-image.jpg" },
    ],
  }),
  // ?preview=<screen> renders the prototype's built-in sample states (home, topics, game, ...) for visual checks.
  // ?vs=<name>&t=<topic> comes from a public profile page ("Challenge me"): the game starts that challenge once the visitor is in.
  validateSearch: (s: Record<string, unknown>): { preview?: string; theme?: string; vs?: string; t?: string } => ({
    ...(typeof s["preview"] === "string" ? { preview: s["preview"] } : {}),
    ...(s["theme"] === "light" || s["theme"] === "dark" ? { theme: s["theme"] } : {}),
    ...(typeof s["vs"] === "string" && /^[A-Za-z0-9_.]{3,16}$/.test(s["vs"]) ? { vs: s["vs"] } : {}),
    ...(typeof s["t"] === "string" && /^[a-z0-9_-]{1,40}$/.test(s["t"]) ? { t: s["t"] } : {}),
  }),
  component: Index,
});

function Index() {
  const { preview, theme, vs, t } = Route.useSearch();
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        {preview ? (
          <GameSample key={preview + (theme ?? "")} preview={preview} theme={theme} />
        ) : (
          <Game key={"live" + (theme ?? "") + (vs ?? "")} preview={preview} theme={theme} vs={vs} vsTopic={t} />
        )}
      </Suspense>
    </ClientOnly>
  );
}
