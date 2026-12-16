// Backend calls for the admin at /admin (step 6). Admin.tsx stays close to the prototype and calls these.
// Staff sign in with email + password on their own session (separate storage key), so signing in to the
// admin never replaces the anonymous player account the same browser uses for the game.
import { createClient } from "@supabase/supabase-js";
import { brokeredPreviewStorage } from "@/integrations/supabase/previewAuthStorage";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dict = Record<string, any>;
export type Staff = { uid: string; email: string; name: string; role: "admin" | "mod" };
export type StaffState = Staff | "none" | "noaccess";

const BUCKET = "question-photos";
const GENERIC = "Something went wrong. Try again.";

function fail(message?: string): never { throw new Error(message || GENERIC); }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let client: any;
function db() {
  if (client) return client;
  const url = String(import.meta.env["VITE_SUPABASE_URL"] || "");
  const key = String(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || "");
  if (!url || !key) fail("The backend is not connected.");
  const storage = brokeredPreviewStorage();
  client = createClient(url, key, {
    global: {
      // New publishable keys are not bearer tokens: send them as the apikey header only.
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined);
        if (init?.headers) new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        if (key.startsWith("sb_publishable_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { ...(storage ? { storage } : {}), storageKey: "db-admin-auth", persistSession: true, autoRefreshToken: true },
  });
  return client;
}

/* ---------- sign-in and roles ---------- */
async function staffOf(user: { id: string; email?: string | null }): Promise<StaffState> {
  const [st, ad] = await Promise.all([
    db().rpc("is_staff", { _user_id: user.id }),
    db().rpc("has_role", { _user_id: user.id, _role: "admin" }),
  ]);
  if (st.error || ad.error) fail("Could not check your access. Try again.");
  if (!st.data) return "noaccess";
  const email = user.email || "";
  return { uid: user.id, email, name: email.split("@")[0] || "Staff", role: ad.data ? "admin" : "mod" };
}
export async function current(): Promise<StaffState> {
  const { data } = await db().auth.getSession();
  const user = data?.session?.user;
  if (!user) return "none";
  return staffOf(user);
}
export async function signIn(email: string, pass: string): Promise<StaffState> {
  const r = await db().auth.signInWithPassword({ email, password: pass });
  if (r.error || !r.data?.user) {
    const code = r.error?.code || "";
    if (code === "email_not_confirmed") fail("Confirm your email first, then sign in.");
    if (code === "invalid_credentials" || r.error?.status === 400) fail("Wrong email or password.");
    fail(r.error?.status ? r.error.message : "No connection. Try again.");
  }
  return staffOf(r.data.user);
}
export async function signOut() {
  try { await db().auth.signOut({ scope: "local" }); } catch { /* already signed out */ }
}
export async function signedInEmail(): Promise<string> {
  const { data } = await db().auth.getSession();
  return data?.session?.user?.email || "";
}

/* ---------- reading ---------- */
// The Data API caps a response at 1,000 rows: read in pages on a unique order.
async function allRows(table: string, columns: string, order: string): Promise<Dict[]> {
  const out: Dict[] = [];
  for (;;) {
    const r = await db().from(table).select(columns).order(order).range(out.length, out.length + 999);
    if (r.error) fail("Could not load " + table + ".");
    const rows = (r.data || []) as Dict[];
    out.push(...rows);
    if (rows.length < 1000) return out;
  }
}
async function need(p: PromiseLike<{ data: unknown; error: unknown }>, what: string): Promise<Dict[]> {
  const r = await p;
  if (r.error) fail("Could not load " + what + ".");
  return (r.data || []) as Dict[];
}
async function usernames(ids: string[]): Promise<Record<string, Dict>> {
  const out: Record<string, Dict> = {};
  for (let i = 0; i < ids.length; i += 100) {
    const rows = await need(db().from("profiles").select("id, username, country, level").in("id", ids.slice(i, i + 100)), "players");
    rows.forEach((p) => { out[p["id"]] = p; });
  }
  return out;
}

export async function loadPlayers(q: string): Promise<Dict[]> {
  const r = await db().rpc("admin_players", { _q: q || "", _limit: 200 });
  if (r.error) fail("Could not load players.");
  const list = (r.data || []) as Dict[];
  const extra: Record<string, Dict> = {};
  const ids = list.map((p) => p["id"] as string);
  for (let i = 0; i < ids.length; i += 100) {
    const rows = await need(db().from("profiles").select("id, league, league_points, player_private(stats:progress->stats)").in("id", ids.slice(i, i + 100)), "players");
    rows.forEach((p) => { extra[p["id"]] = p; });
  }
  return list.map((p) => {
    const e = extra[p["id"]] || {};
    const pp = Array.isArray(e["player_private"]) ? e["player_private"][0] : e["player_private"];
    return { ...p, league: e["league"] || 0, league_points: e["league_points"] || 0, stats: (pp && pp["stats"]) || {} };
  });
}

export async function loadAll(isAdmin: boolean): Promise<Dict> {
  const since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
  const [topics, questions, cfgRows, audit, reports, adStats, dash, players, bots, beta] = await Promise.all([
    need(db().from("topics").select("*").order("sort").order("id"), "topics"),
    allRows("questions", "id, topic_id, question, right_answer, wrong1, wrong2, wrong3, level, photo_url, photo_type, photo_alt, active, checked_at, plays, rights, created_at, published", "id"),
    need(db().from("app_config").select("cfg").eq("id", 1), "settings"),
    need(db().from("admin_audit").select("id, user_id, action, detail, at").order("at", { ascending: false }).limit(200), "the audit log"),
    need(db().from("reports").select("id, question_id, profile_id, reason, note, status, created_at").order("created_at", { ascending: false }).limit(500), "reports"),
    need(db().from("ad_stats").select("campaign_id, day, imps, clicks").gte("day", since), "ad numbers"),
    db().rpc("admin_dashboard").then((r: { data: unknown; error: unknown }) => { if (r.error) fail("Could not load the dashboard."); return r.data as Dict; }),
    loadPlayers(""),
    isAdmin ? need(db().from("bot_profiles").select("profile_id, kind, persona, skill, speed, activity, fav_topics, active"), "computer players") : Promise.resolve([] as Dict[]),
    isAdmin ? need(db().from("beta_codes").select("code, max_uses, uses, note").order("code"), "invite codes") : Promise.resolve([] as Dict[]),
  ]);
  const who = await usernames([
    ...new Set([...reports.map((r) => r["profile_id"]), ...bots.map((b) => b["profile_id"])].filter(Boolean) as string[]),
  ]);
  return { topics, questions, cfg: (cfgRows[0] && cfgRows[0]["cfg"]) || {}, audit, reports, adStats, dash, players, bots, beta, who };
}

export async function history(qid: string): Promise<Dict[]> {
  return need(db().from("question_history").select("changed_by, changed_at, action, before, after").eq("question_id", qid).order("changed_at", { ascending: false }).limit(12), "the history");
}

/* ---------- writing ---------- */
// A change the access rules refuse comes back as "0 rows", not as an error: treat it as one.
async function changed(p: PromiseLike<{ data: unknown; error: { message?: string } | null }>, what: string) {
  const r = await p;
  if (r.error) fail("Could not save " + what + ". Nothing else was changed after it.");
  if (!Array.isArray(r.data) || !r.data.length) fail("You are not allowed to change " + what + ".");
}

export async function audit(action: string, detail: Dict) {
  const { data } = await db().auth.getSession();
  const uid = data?.session?.user?.id;
  if (!uid) return;
  await db().from("admin_audit").insert({ user_id: uid, action, detail });
}

export function updateQuestion(id: string, patch: Dict) {
  return changed(db().from("questions").update(patch).eq("id", id).select("id"), "that question");
}
export async function setReports(ids: string[], status: string) {
  const { data } = await db().auth.getSession();
  await changed(db().from("reports").update({ status, handled_by: data?.session?.user?.id || null, handled_at: new Date().toISOString() }).in("id", ids).select("id"), "that report");
}
export async function setPlayer(id: string, patch: { banned?: boolean; muted?: boolean; resetName?: boolean; coins?: number }) {
  const r = await db().rpc("admin_set_player", {
    _id: id, _banned: patch.banned ?? null, _muted: patch.muted ?? null, _reset_name: !!patch.resetName, _grant_coins: patch.coins || 0,
  });
  if (r.error) fail(/admin only/.test(r.error.message || "") ? "Admins only." : "Could not update that player.");
}

// Pictures picked in the admin arrive as data: links; they are stored as files and replaced by their public link.
export async function upload(dataUrl: string, folder: string): Promise<string> {
  const m = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(dataUrl);
  if (!m) return dataUrl;
  const type = m[1] || "image/jpeg";
  const raw = m[2] ? atob(m[3] || "") : decodeURIComponent(m[3] || "");
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : type === "image/svg+xml" ? "svg" : "jpg";
  const path = folder + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  const r = await db().storage.from(BUCKET).upload(path, new Blob([bytes], { type }), { contentType: type, cacheControl: "31536000" });
  if (r.error) fail("Could not upload the picture. Nothing was published.");
  return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl as string;
}

export type PublishOps = {
  cfg: Dict | null;
  topicUpserts: Dict[]; topicUpdates: { id: string; patch: Dict }[]; topicDeletes: string[];
  qUpdates: { id: string; patch: Dict }[]; qInserts: Dict[];
  botUpdates: { id: string; patch: Dict }[];
  betaUpserts: Dict[]; betaDeletes: string[];
};
// Applies a publish in a safe order (topics before their questions, settings last). Stops at the first refusal.
export async function publish(ops: PublishOps): Promise<{ inserted: number }> {
  const { data } = await db().auth.getSession();
  const uid = data?.session?.user?.id || null;
  for (const t of ops.topicUpserts) await changed(db().from("topics").upsert(t, { onConflict: "id" }).select("id"), "topic “" + t["name"] + "”");
  for (const t of ops.topicUpdates) await changed(db().from("topics").update(t.patch).eq("id", t.id).select("id"), "topic " + t.id);
  for (const u of ops.qUpdates) await changed(db().from("questions").update(u.patch).eq("id", u.id).select("id"), "question " + u.id);
  let inserted = 0;
  for (let i = 0; i < ops.qInserts.length; i += 200) {
    const batch = ops.qInserts.slice(i, i + 200).map((q) => ({ ...q, created_by: uid }));
    const r = await db().from("questions").insert(batch).select("id");
    if (r.error) fail("Could not add the new questions (" + inserted + " of " + ops.qInserts.length + " were added before it stopped).");
    inserted += (r.data || []).length;
  }
  for (const id of ops.topicDeletes) await changed(db().from("topics").delete().eq("id", id).select("id"), "topic " + id);
  for (const b of ops.botUpdates) await changed(db().from("bot_profiles").update(b.patch).eq("profile_id", b.id).select("profile_id"), "that computer player");
  for (const c of ops.betaUpserts) await changed(db().from("beta_codes").upsert(c, { onConflict: "code" }).select("code"), "invite code " + c["code"]);
  for (const c of ops.betaDeletes) await changed(db().from("beta_codes").delete().eq("code", c).select("code"), "invite code " + c);
  if (ops.cfg) await changed(db().from("app_config").update({ cfg: ops.cfg, updated_at: new Date().toISOString(), updated_by: uid }).eq("id", 1).select("id"), "the settings");
  return { inserted };
}

/* ---------- step 6: launch reports, player reports, support, themed events ---------- */
async function rpcRows(fn: string, args: Dict, what: string): Promise<Dict[]> {
  const r = await db().rpc(fn, args);
  if (r.error) fail("Could not load " + what + ".");
  return (r.data || []) as Dict[];
}
// Everything the Dashboard, Reports and Events screens show beyond loadAll. Staff only (the server returns nothing to others).
export async function loadExtra(isAdmin: boolean): Promise<Dict> {
  const [daily, retention, topics, hardest, preports, support, events] = await Promise.all([
    rpcRows("stats_daily", { _days: 30 }, "daily numbers"),
    rpcRows("stats_retention", { _days: 60 }, "retention"),
    rpcRows("stats_topics", { _days: 30 }, "topic numbers"),
    rpcRows("stats_questions", { _limit: 50, _min_plays: 10 }, "the hardest questions"),
    need(db().from("player_reports").select("id, reporter_id, target_id, reason, place, status, created_at").order("created_at", { ascending: false }).limit(300), "player reports"),
    need(db().from("support_requests").select("id, profile_id, topic, message, email, status, created_at").order("created_at", { ascending: false }).limit(300), "support requests"),
    isAdmin ? need(db().from("game_events").select("id, kind, title, topic_id, mult, starts_at, ends_at, active").order("starts_at", { ascending: false }).limit(100), "events") : Promise.resolve([] as Dict[]),
  ]);
  const who = await usernames([...new Set([
    ...preports.flatMap((r) => [r["reporter_id"], r["target_id"]]),
    ...support.map((r) => r["profile_id"]),
  ].filter(Boolean) as string[])]);
  return { daily, retention, topics, hardest, preports, support, events, who };
}
export async function setPlayerReports(ids: string[], status: string) {
  const { data } = await db().auth.getSession();
  await changed(db().from("player_reports").update({ status, handled_by: data?.session?.user?.id || null, handled_at: new Date().toISOString() }).in("id", ids).select("id"), "that player report");
}
export async function setSupport(id: string, status: "open" | "done") {
  const { data } = await db().auth.getSession();
  await changed(db().from("support_requests").update({ status, handled_by: status === "done" ? data?.session?.user?.id || null : null, handled_at: status === "done" ? new Date().toISOString() : null }).eq("id", id).select("id"), "that support request");
}
export async function addEvent(e: { kind: string; title: string; topic_id: string | null; mult: number; starts_at: string; ends_at: string }) {
  const { data } = await db().auth.getSession();
  await changed(db().from("game_events").insert({ ...e, active: true, created_by: data?.session?.user?.id || null }).select("id"), "the event");
}
export async function setEventActive(id: string, active: boolean) {
  await changed(db().from("game_events").update({ active }).eq("id", id).select("id"), "that event");
}
export async function deleteEvent(id: string) {
  await changed(db().from("game_events").delete().eq("id", id).select("id"), "that event");
}

/* ---------- v5 admin: question table bulk actions ---------- */
export async function setPublished(ids: string[], published: boolean) {
  for (let i = 0; i < ids.length; i += 200) await changed(db().from("questions").update({ published }).in("id", ids.slice(i, i + 200)).select("id"), "those questions");
}
export async function deleteQuestions(ids: string[]) {
  for (let i = 0; i < ids.length; i += 200) await changed(db().from("questions").delete().in("id", ids.slice(i, i + 200)).select("id"), "those questions");
}

// Ad videos (v5): uploaded straight away (too big to wait in the draft); returns the public link.
export async function uploadFile(file: File, folder: string): Promise<string> {
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
  const path = folder + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  const r = await db().storage.from(BUCKET).upload(path, file, { contentType: file.type || "video/mp4", cacheControl: "31536000" });
  if (r.error) fail("Could not upload the video.");
  return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl as string;
}
