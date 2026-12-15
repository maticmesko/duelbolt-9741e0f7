import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The admin reads localStorage and the DOM on start-up, so it renders in the browser only.
const Admin = lazy(() => import("../game/Admin"));
// The sample screens (?preview=) also load a small sample question set; the live admin reads the database.
const AdminSample = lazy(() =>
  Promise.all([import("../game/Admin"), import("../game/previewBank")]).then(([a, b]) => {
    a.setSampleBank(b.default);
    return a;
  }),
);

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
        {preview ? <AdminSample key={preview} preview={preview} /> : <Admin key="live" preview={preview} />}
      </Suspense>
    </ClientOnly>
  );
}
