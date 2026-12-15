import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// A challenge link (duelbolt.app/c/CODE): the game opens, signs the visitor in and starts that challenge.
const Game = lazy(() => import("../game/Game"));

export const Route = createFileRoute("/c/$code")({
  head: () => ({
    meta: [
      { title: "You have been challenged · DUELBOLT" },
      { name: "description", content: "A friend sent you a DUELBOLT challenge: the same 7 questions, play when you like." },
      { property: "og:title", content: "You have been challenged · DUELBOLT" },
      { property: "og:description", content: "A friend sent you a DUELBOLT challenge: the same 7 questions, play when you like." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChallengePage,
});

function ChallengePage() {
  const { code } = Route.useParams();
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <Game key={"c" + code} challenge={code} />
      </Suspense>
    </ClientOnly>
  );
}
