import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { brandSvg } from "../game/brand";

// v5f: as soon as this route runs in the browser, start downloading the game code and start the
// sign-in and first reads (net.bootEarly), in parallel, instead of one after the other.
if (typeof window !== "undefined" && !/[?&]preview=/.test(window.location.search)) {
  void import("../game/Game");
  let ageNo = false;
  try { const t = +(window.localStorage.getItem("db-age-no") || 0); ageNo = t > 0 && Date.now() - t < 864e5; } catch { /* storage blocked */ }
  if (!ageNo) void import("../game/net").then((n) => n.bootEarly()).catch(() => { /* the game boots on its own */ });
}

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
    <ClientOnly fallback={<BootSplash />}>
      <Suspense fallback={<BootSplash />}>
        {preview ? (
          <GameSample key={preview + (theme ?? "")} preview={preview} theme={theme} />
        ) : (
          <Game key={"live" + (theme ?? "") + (vs ?? "")} preview={preview} theme={theme} vs={vs} vsTopic={t} />
        )}
      </Suspense>
    </ClientOnly>
  );
}

// v5f: drawn in the server HTML, so the logo shows at once instead of a blank page while the game
// code loads; it matches the game's own boot screen (.boot in main.css), which takes over seamlessly.
function BootSplash() {
  return (
    <div className="bb-splash" style={{ position: "fixed", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, background: "#0B1130", zIndex: 1 }}>
      <style>{`.bb-splash svg{display:block;height:calc(clamp(44px,9vw,72px) * 1.42);width:auto}.bb-splash-bar{position:relative;width:160px;height:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}.bb-splash-bar i{position:absolute;inset:0;width:40%;border-radius:inherit;background:#FF7A66;animation:bbSplash 1s ease-in-out infinite}@keyframes bbSplash{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}`}</style>
      <span style={{ display: "block", lineHeight: 0 }} aria-label="DUELBOLT" role="img" dangerouslySetInnerHTML={{ __html: brandSvg("splash") }} />
      <span className="bb-splash-bar" aria-hidden="true"><i /></span>
    </div>
  );
}
