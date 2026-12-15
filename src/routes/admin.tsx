import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The admin reads localStorage and the DOM on start-up, so it renders in the browser only.
const Admin = lazy(() => import("../game/Admin"));

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "DUELBOLT Admin" }, { name: "robots", content: "noindex,nofollow" }],
  }),
  validateSearch: (s: Record<string, unknown>): { preview?: string } => ({
    ...(typeof s["preview"] === "string" ? { preview: s["preview"] } : {}),
  }),
  component: AdminPage,
});

function AdminPage() {
  const { preview } = Route.useSearch();
  return (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}>
        <Admin key={preview ?? "live"} preview={preview} />
      </Suspense>
    </ClientOnly>
  );
}
