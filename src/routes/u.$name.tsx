import { ClientOnly, Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { fetchPublicProfile } from "../lib/publicProfile";

// A player's public profile (duelbolt.app/u/NAME). Works signed out: name, avatar, level, league, best topics, and a challenge button.
const PublicFace = lazy(() => import("../game/PublicFace"));
const PublicFlag = lazy(() => import("../game/PublicFace").then((m) => ({ default: m.PublicFlag })));

export const Route = createFileRoute("/u/$name")({
  loader: async ({ params }) => {
    if (!/^[A-Za-z0-9_.]{3,16}$/.test(params.name)) throw notFound();
    const profile = await fetchPublicProfile(params.name);
    if (!profile) throw notFound();
    return { profile };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.profile;
    if (!p) return { meta: [{ title: "Player · DUELBOLT" }, { name: "robots", content: "noindex" }] };
    const title = `${p.username} · DUELBOLT`;
    const best = p.topics[0]?.name;
    const desc = `${p.username} is level ${p.level} in the ${p.league} league on DUELBOLT.${best ? ` Best topic: ${best}.` : ""} Challenge them to a trivia duel.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: PublicProfilePage,
  notFoundComponent: NoPlayer,
  errorComponent: ProfileError,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="tw">
      <div className="scrim" style={{ background: "none", backdropFilter: "none" }}>
        <div className="sheet sheet-exit">
          <div className="logo logo-sm bb-logo" role="img" aria-label="DUELBOLT" style={{ marginBottom: 18 }}>
            <span className="bbw" aria-hidden="true">DUEL</span>
            <span className="bbb" aria-hidden="true"><svg viewBox="-8 -8 80 144"><path d="M44 2 6 72h24l-10 54 40-76H36L52 2z" /></svg></span>
            <span className="bbc" aria-hidden="true">BOLT</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function PublicProfilePage() {
  const { profile: p } = Route.useLoaderData();
  // "Challenge me" plays their best topic that is open; the game picks one when none of the three is.
  const best = p.topics.find((t) => t.live);
  return (
    <Shell>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <ClientOnly fallback={<span className="av av-xl" aria-hidden="true"></span>}>
          <Suspense fallback={<span className="av av-xl" aria-hidden="true"></span>}>
            <PublicFace look={p.look} name={p.username} country={p.country} />
          </Suspense>
        </ClientOnly>
        <div style={{ minWidth: 0 }}>
          <h1 className="sh-t" style={{ display: "flex", alignItems: "center", gap: 8, overflowWrap: "anywhere" }}>
            <ClientOnly fallback={null}><Suspense fallback={null}><PublicFlag country={p.country} /></Suspense></ClientOnly>
            {p.username}
          </h1>
          <p className="sh-p" style={{ marginTop: 4 }}>Level {p.level}, {p.league} league</p>
        </div>
      </div>
      {p.topics.length > 0 ? (
        <>
          <div className="lbl" style={{ margin: "22px 0 8px" }}>Best topics</div>
          <div className="board">
            {p.topics.map((t) => (
              <div className="brow" key={t.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 14px" }}>
                <span className="br-n">{t.name}</span>
                <span className="br-s">Lv {t.level}</span>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <div className="ex-act col">
        <Link className="btn btn-p" to="/" search={best ? { vs: p.username, t: best.id } : { vs: p.username }}>Challenge me</Link>
        <Link className="btn btn-g" to="/">Open DUELBOLT</Link>
      </div>
    </Shell>
  );
}

function NoPlayer() {
  return (
    <Shell>
      <h1 className="sh-t">No player with that name</h1>
      <div className="ex-act col"><Link className="btn btn-p" to="/">Open DUELBOLT</Link></div>
    </Shell>
  );
}

function ProfileError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <h1 className="sh-t">This profile did not load</h1>
      <div className="ex-act col">
        <button className="btn btn-p" onClick={() => { void router.invalidate(); reset(); }}>Try again</button>
        <Link className="btn btn-g" to="/">Open DUELBOLT</Link>
      </div>
    </Shell>
  );
}
