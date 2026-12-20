// Backend calls for the game: identity, settings, consent, beta gate, matches, rewards, boards, delete account.
// Game.tsx stays close to the prototype and calls these.
import { FunctionRegion } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type NetError = { code: string; message: string; status: number };
type Dict = Record<string, unknown>;

const CACHE_KEY = "db-state";
const GENERIC = "Something went wrong. Try again.";

// The player only ever reads the game's own short messages: backend error text is never shown.
const SAY: Dict = {
  network: "No connection. Try again.",
  auth: "Could not sign you in. Try again.",
  email_exists: "That email is already used by another account.",
  email_address_invalid: "Enter a valid email address.",
  email_address_not_authorized: "That email cannot be used. Try another one.",
  validation_failed: "Enter a valid email address.",
  over_email_send_rate_limit: "Too many emails sent. Try again later.",
  over_request_rate_limit: "Too many tries. Wait a moment.",
  blocked: "You cannot challenge this player.",
};
export function sayError(code: string, status: number): string {
  const m = SAY[code];
  if (typeof m === "string") return m;
  if (status === 0) return SAY["network"] as string;
  if (status === 401) return SAY["auth"] as string;
  if (status === 429) return SAY["over_request_rate_limit"] as string;
  return GENERIC;
}
// `own` is a message written for players by the game's own functions ({error, message}); anything else is mapped.
function netError(code: string, own: string | undefined, status: number): NetError {
  const c = code || "server";
  return { code: c, message: own || sayError(c, status), status };
}

/* ---------- local cache of the last my_state (Home paints from it, then refreshes) ---------- */
export function cached(): Dict | null {
  try { return JSON.parse(window.localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; }
}
function cacheSet(state: unknown) {
  try { window.localStorage.setItem(CACHE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}
export function cacheClear() {
  try { window.localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
}

/* ---------- session ---------- */
// One promise for getSession -> signInAnonymously -> ensure_profile, shared by every caller (and kept on
// globalThis so a second copy of this module in dev shares it too). A double mount or two quick calls
// can never create two guest users; a browser lock does the same across two tabs opened together.
const SLOT = "__duelboltSession";
const slot = globalThis as unknown as Record<string, Promise<void> | null | undefined>;
function locked(job: () => Promise<void>): Promise<void> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  return locks ? (locks.request("duelbolt-session", job) as Promise<void>) : job();
}
function flight(job: () => Promise<void>): Promise<void> {
  const p: Promise<void> = locked(job).catch((e: unknown) => { if (slot[SLOT] === p) slot[SLOT] = null; throw e; });
  slot[SLOT] = p;
  return p;
}
function ensureSession(): Promise<void> {
  return slot[SLOT] || flight(openSession);
}
async function openSession() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    const r = await supabase.auth.signInAnonymously();
    if (r.error || !r.data.session) throw netError("auth", undefined, r.error?.status || 401);
  }
  const e = await rpcOnce("ensure_profile");
  if (e.error?.status === 401) return renewSession();
  if (e.error) throw e.error;
}
// After a 401: try a token refresh, otherwise start a new anonymous session.
async function renewSession() {
  const r = await supabase.auth.refreshSession();
  if (r.error || !r.data.session) {
    await supabase.auth.signOut({ scope: "local" });
    const a = await supabase.auth.signInAnonymously();
    if (a.error || !a.data.session) throw netError("auth", undefined, a.error?.status || 401);
  }
  const e = await rpcOnce("ensure_profile");
  if (e.error) throw e.error;
}
// Several calls can get a 401 at once: only the first one starts the renewal, the others wait for it.
function reSignIn(stale: Promise<void>): Promise<void> {
  const now = slot[SLOT];
  return now && now !== stale ? now : flight(renewSession);
}

/* ---------- database functions ---------- */
async function rpcOnce(name: string, args?: Dict): Promise<{ data: unknown; error: NetError | null }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = await (supabase.rpc as any)(name, args);
  if (!r.error) return { data: r.data, error: null };
  const unauth = r.status === 401 || r.error.code === "PGRST301" || r.error.code === "PGRST303";
  return { data: null, error: netError(unauth ? "auth" : r.error.code || "server", undefined, unauth ? 401 : r.status || 500) };
}
async function rpc<T>(name: string, args?: Dict): Promise<T> {
  const s = ensureSession(); await s;
  let r = await rpcOnce(name, args);
  if (r.error?.status === 401) { await reSignIn(s); r = await rpcOnce(name, args); }
  if (r.error) throw r.error;
  return r.data as T;
}

const FN_REGION = FunctionRegion.UsWest2; // where this project's database lives
/* ---------- edge functions: errors come as the platform's {code, message} or ours {error, message} ---------- */
async function fnOnce(name: string, body: Dict): Promise<{ data: unknown; error: NetError | null }> {
  // Run the function next to the database, not next to the player: one long hop instead of one per query.
  // A request that hangs counts as no connection after 6 s, so a duel can pause instead of freezing.
  const r = await supabase.functions.invoke(name, { body, region: FN_REGION, timeout: 6000 });
  if (!r.error) return { data: r.data, error: null };
  const res = (r.error as { context?: unknown }).context;
  if (res instanceof Response) {
    let j: Dict = {};
    try { j = await res.clone().json(); } catch { /* not JSON */ }
    const ours = typeof j["error"] === "string";
    const code = ours ? (j["error"] as string) : res.status === 401 ? "auth" : "server";
    return { data: null, error: netError(code, ours && typeof j["message"] === "string" ? (j["message"] as string) : undefined, res.status) };
  }
  return { data: null, error: netError("network", undefined, 0) };
}
async function fn<T>(name: string, body: Dict = {}): Promise<T> {
  const s = ensureSession(); await s;
  let r = await fnOnce(name, body);
  if (r.error?.status === 401) { await reSignIn(s); r = await fnOnce(name, body); }
  if (r.error) throw r.error;
  return r.data as T;
}

/* ---------- boot ---------- */
export type Topics = { rows: Dict[]; counts: Record<string, number> };
export type Boot = { state: Dict; cfg: Dict; account: Account; topics: Topics | null };
let booting: Promise<Boot> | null = null;
let early: { p: Promise<Boot>; at: number } | null = null;
// Started by the route as soon as it runs in the browser, before the game code has downloaded:
// the sign-in and the first reads then run alongside that download. The game takes it over once.
export function bootEarly() {
  if (typeof window === "undefined" || early || booting) return;
  const p = boot();
  early = { p, at: Date.now() };
  p.catch(() => { early = null; });
}
// Shared while in flight, so a remount during start-up reuses the same sign-in and state.
export function boot(): Promise<Boot> {
  if (early) { const e = early; early = null; if (Date.now() - e.at < 20000) return e.p; }
  if (!booting) booting = bootOnce().finally(() => { booting = null; });
  return booting;
}
async function bootOnce(): Promise<Boot> {
  await ensureSession();
  const [state, cfgRow, tp] = await Promise.all([
    rpc<Dict>("my_state"),
    rpc<Dict>("game_config").catch(() => null),
    topics().catch(() => null),
  ]);
  if (!state) throw netError("profile", undefined, 409);
  const priv = state["private"] as Dict | undefined;
  const prefs = (priv?.["prefs"] as Dict | undefined) || {};
  knownPrefs = { ...prefs };
  // Settings changed here and not saved yet win over what the server still has.
  if (priv) priv["prefs"] = { ...prefs, ...sendingPrefs, ...pendingPrefs };
  cacheSet(state);
  return { state, cfg: (cfgRow || {}) as Dict, account: await account(), topics: tp };
}

// Rolls quests, season, week and streak over on the server. Before the invite code and the
// username exist the function answers 403 beta / 409 onboarding, which is expected: null.
export async function sync(): Promise<Dict | null> {
  try { return await fn<Dict>("profile-action", { action: "sync", tz: new Date().getTimezoneOffset() }); }
  catch (e) { const c = (e as NetError).code; if (c === "beta" || c === "onboarding") return null; throw e; }
}

/* ---------- topics: names, colours and how many questions each has (the questions themselves stay on the server) ---------- */
const TOPICS_KEY = "db-topics";
export function cachedTopics(): Topics | null {
  try { return JSON.parse(window.localStorage.getItem(TOPICS_KEY) || "null"); } catch { return null; }
}
export async function topics(): Promise<Topics> {
  const [t, c] = await Promise.all([
    supabase.from("topics").select("id, name, category, hue, icon, audio, active, sponsor, cover_url, sort").order("sort"),
    rpc<{ topic_id: string; questions: number }[]>("topic_question_counts"),
  ]);
  if (t.error) throw netError(t.error.code || "server", undefined, 500);
  const counts: Record<string, number> = {};
  for (const r of c || []) counts[r.topic_id] = Number(r.questions) || 0;
  const out: Topics = { rows: (t.data || []) as Dict[], counts };
  try { window.localStorage.setItem(TOPICS_KEY, JSON.stringify(out)); } catch { /* storage full or blocked */ }
  return out;
}

/* ---------- matches: every mode runs on the server (edge functions matchmaking and match) ---------- */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// A lost connection or a server hiccup is retried; a refusal from the game ({error, message}) is final.
async function call<T>(name: string, body: Dict, tries: number): Promise<T> {
  const at = Date.now();
  for (let n = 0; ; n++) {
    try { return await fn<T>(name, body); }
    catch (e) {
      const er = e as NetError & { at?: number };
      if (er && typeof er === "object") er.at = at;   // when the first try went out: a duel pauses its clock from there
      if (n >= tries - 1 || !(er.status === 0 || er.status >= 500)) throw e;
      await sleep(600 * (n + 1));
    }
  }
}
// Wakes an edge function before it is needed (a cold start can cost about a second); the answer
// ("Unknown action") is ignored. At most once every 4 minutes per function.
const warmAt: Record<string, number> = {};
export function warm(name: "match" | "matchmaking") {
  const t = Date.now(); if (t - (warmAt[name] || 0) < 240000) return; warmAt[name] = t;
  void fnOnce(name, { action: "warm" }).catch(() => { /* ignore */ });
}
export function mm<T = Dict>(body: Dict, tries = 3) { return call<T>("matchmaking", body, tries); }
export function match<T = Dict>(body: Dict, tries = 2) { return call<T>("match", body, tries); }

// Realtime broadcast hints from the edge functions (match:<id>, player:<profile id>). Returns the unsubscribe,
// with send(event, payload) for messages from this phone to the other players on the same channel (Floor v2).
// One channel per topic, shared by every listener and closed 5 s after the last one leaves. Why: supabase-js hands
// back a channel that is still closing when the same topic is opened again, and that channel never gets a message
// (a lobby or live-invite listener followed at once by the match listener lost every hint).
type Listener = (event: string, payload: Dict) => void;
const chans: Record<string, { ch: ReturnType<typeof supabase.channel>; fns: Set<Listener>; bye: ReturnType<typeof setTimeout> | null; ok: boolean }> = {};
export type Unlisten = (() => void) & { send: (event: string, payload: Dict) => void; live: () => boolean };
export function listen(topic: string, on: Listener): Unlisten {
  let C = chans[topic];
  if (!C) {
    const ch = supabase.channel(topic, { config: { broadcast: { self: false, ack: false } } });
    const c = { ch, fns: new Set<Listener>(), bye: null as ReturnType<typeof setTimeout> | null, ok: false };
    chans[topic] = C = c;
    ch.on("broadcast", { event: "*" }, (m: { event: string; payload?: unknown }) => { c.fns.forEach((f) => { try { f(m.event, (m.payload || {}) as Dict); } catch (e) { console.warn(e); } }); })
      .subscribe((st: string) => { c.ok = st === "SUBSCRIBED"; });
  }
  if (C.bye) { clearTimeout(C.bye); C.bye = null; }
  C.fns.add(on);
  const mine = C;
  const un = (() => {
    mine.fns.delete(on);
    if (mine.fns.size || mine.bye) return;
    mine.bye = setTimeout(() => {
      mine.bye = null;
      if (mine.fns.size || chans[topic] !== mine) return;
      delete chans[topic]; void supabase.removeChannel(mine.ch);
    }, 5000);
  }) as Unlisten;
  un.send = (event: string, payload: Dict) => {
    try {
      const ch = mine.ch as unknown as { state?: string; send: (a: Dict) => Promise<unknown>; httpSend?: (e: string, p: Dict) => Promise<unknown> };
      if (mine.ok && ch.state === "joined") void ch.send({ type: "broadcast", event, payload }).catch(() => { /* the poll covers it */ });
      else if (ch.httpSend) void ch.httpSend(event, payload).catch(() => { /* the poll covers it */ });
    } catch { /* the poll covers it */ }
  };
  un.live = () => mine.ok;
  return un;
}

// The match being played, so a reload can pick it up again while it is still live.
const MATCH_KEY = "db-match";
export function matchSaved(): Dict | null {
  try { return JSON.parse(window.localStorage.getItem(MATCH_KEY) || "null"); } catch { return null; }
}
export function matchSave(m: Dict | null) {
  try { if (m) window.localStorage.setItem(MATCH_KEY, JSON.stringify(m)); else window.localStorage.removeItem(MATCH_KEY); } catch { /* ignore */ }
}

export function dailyBoard(day: string) {
  return rpc<Dict[]>("daily_board", { _day: day, _limit: 3 });
}
// Report a question. One open report per player and question: a second one is simply fine.
export async function report(profileId: string, questionId: string, reason: string) {
  await ensureSession();
  const r = await supabase.from("reports").insert({ profile_id: profileId, question_id: questionId, reason });
  if (r.error && r.error.code !== "23505") throw netError(r.error.code || "server", undefined, 500);
}
/* ---------- progress and economy: the server works out and stores every reward ---------- */
// buy, equip, claim_quest, claim_streak, claim_tier, claim_holiday, welcome_gift, reward_ad, double_coins.
// Answers with the new wallet: { toast, level_up, coins, xp, level, league, lp, progress }.
export function act<T = Dict>(action: string, extra: Dict = {}) { return fn<T>("profile-action", { action, ...extra }); }
// Weekly boards (Monday 00:00 UTC). scope: following | country | global; period: week | prev | all.
export function board(topic: string | null, scope: string, period: string) {
  return rpc<Dict[]>("leaderboard", { _topic: topic, _scope: scope, _period: period, _limit: 50 });
}
export function countryBoard(period: string) { return rpc<Dict[]>("country_board", { _period: period, _limit: 50 }); }
// League, tournaments, themed events and last week's results for the signed-in player.
export function weekInfo() { return rpc<Dict | null>("week_info"); }
export function searchPlayers(q: string) { return rpc<Dict[]>("search_players", { _q: q }); }

/* ---------- consent ---------- */
export function consentUpdate(adult: boolean, ads: boolean, analytics: boolean) {
  const g = (v: boolean) => (adult && v ? "granted" : "denied");
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (typeof w.gtag === "function") w.gtag("consent", "update", { ad_storage: g(ads), ad_user_data: g(ads), ad_personalization: g(ads), analytics_storage: g(analytics) });
  } catch { /* ignore */ }
}
export function setConsent(adult: boolean, ads: boolean, analytics: boolean) {
  return rpc<void>("set_consent", { _adult: adult, _ads: ads, _analytics: analytics });
}

/* ---------- closed beta, name and face ---------- */
export function redeemBeta(code: string) { return rpc<boolean>("redeem_beta", { _code: code }); }
export function checkUsername(name: string) { return rpc<string>("check_username", { _name: name }); }
export function saveProfile(username: string, look: Dict, country: string) {
  return rpc<string>("save_profile", { _username: username, _look: look, _country: country });
}

/* ---------- settings: debounced, only the keys that changed ---------- */
let knownPrefs: Dict = {};
let pendingPrefs: Dict = {};
let sendingPrefs: Dict = {};
let prefsTimer: ReturnType<typeof setTimeout> | undefined;
export function savePrefs(patch: Dict, onError?: (e: NetError) => void) {
  for (const k of Object.keys(patch)) {
    if (JSON.stringify(patch[k]) === JSON.stringify(knownPrefs[k])) delete pendingPrefs[k];
    else pendingPrefs[k] = patch[k];
  }
  clearTimeout(prefsTimer);
  if (!Object.keys(pendingPrefs).length) return;
  prefsTimer = setTimeout(() => {
    const send = pendingPrefs; pendingPrefs = {}; sendingPrefs = send;
    rpc<void>("save_prefs", { _prefs: send }).then(
      () => { knownPrefs = { ...knownPrefs, ...send }; if (sendingPrefs === send) sendingPrefs = {}; },
      (e: NetError) => { pendingPrefs = { ...send, ...pendingPrefs }; if (sendingPrefs === send) sendingPrefs = {}; if (onError) onError(e); },
    );
  }, 600);
}

// Server prefs for the game to apply at boot: a setting the player changed while the boot was still
// running (`now` differs from `before`, the values when the boot started) wins over the server value.
export function mergePrefs(server: Dict, before: Dict, now: Dict): Dict {
  const out: Dict = { ...server };
  for (const k of Object.keys(now)) if (JSON.stringify(now[k]) !== JSON.stringify(before[k])) out[k] = now[k];
  return out;
}

/* ---------- keep your progress: link an email to the anonymous account (Google linking is off on the backend for now) ---------- */
export type Account = { anon: boolean; email: string; pendingEmail: string };
export async function account(): Promise<Account> {
  const { data } = await supabase.auth.getSession();
  const u = data.session?.user;
  return {
    anon: !!u?.is_anonymous,
    email: u?.email || "",
    pendingEmail: u?.new_email || "",
  };
}
// Where links in emails and shared challenges point. Inside an app wrapper the page address is not a web address.
export function siteOrigin(): string {
  try { if (/^https?:$/.test(window.location.protocol)) return window.location.origin; } catch { /* no window */ }
  return "https://duelbolt.app";
}
export async function linkEmail(email: string) {
  await ensureSession();
  const r = await supabase.auth.updateUser({ email }, { emailRedirectTo: siteOrigin() });
  if (r.error) throw netError(r.error.code || "server", undefined, r.error.status || 400);
  return account();
}

// Sign in on this device with the email of an account that already exists (a link by email; no new account is made).
// An address nobody uses answers the same way as one that is in use.
export async function signInEmail(email: string) {
  const r = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: siteOrigin() } });
  if (r.error && r.error.code !== "otp_disabled" && r.error.code !== "user_not_found") throw netError(r.error.code || "server", undefined, r.error.status || 400);
}

/* ---------- data rights and usage events ---------- */
// Everything the server holds about the signed-in player.
export function myData() { return rpc<Dict>("my_data"); }
// app_open, share, a2hs_shown, a2hs_accepted, a2hs_dismissed. The server keeps them only for players who are 15+ and allowed analytics; a lost event is fine.
export function track(name: string, props: Dict = {}) { rpc<void>("track", { _name: name, _props: props }).catch(() => { /* ignore */ }); }

/* ---------- delete account ---------- */
export async function deleteAccount() {
  await fn("delete-account", {});
  clearTimeout(prefsTimer); pendingPrefs = {}; sendingPrefs = {}; knownPrefs = {};
  await supabase.auth.signOut({ scope: "local" });
  slot[SLOT] = null; booting = null; // a boot still in flight belongs to the deleted player
  cacheClear(); matchSave(null);
}

/* ---------- social: follows, blocks, reports, who is playing, cup champions ---------- */
// { following, followers_new, blocked, suggest } for the signed-in player.
export function social() { return rpc<Dict | null>("my_social"); }
export function follow(id: string) { return rpc<void>("follow", { _id: id }); }
export function unfollow(id: string) { return rpc<void>("unfollow", { _id: id }); }
export function blockPlayer(id: string) { return rpc<void>("block_player", { _id: id }); }
export function unblockPlayer(id: string) { return rpc<void>("unblock_player", { _id: id }); }
// reason: name | cheat | abuse | other; place: where it was reported from (profile, result, challenge, home).
export function reportPlayer(id: string, reason: string, place: string) { return rpc<void>("report_player", { _id: id, _reason: reason, _place: place }); }
export async function playerCard(id: string) { const rows = await rpc<Dict[]>("player_cards", { _ids: [id] }); return (rows || [])[0] || null; }
export function playingNow() { return rpc<Dict[]>("playing_now", { _limit: 10 }); }
export function cupHall() { return rpc<Dict[]>("cup_hall", { _limit: 5 }); }

// Own ad campaigns (v5): count a view or a click on the server (rpc ad_hit). Fire and forget.
export function adHit(campaign: string, kind: "imp" | "click") { void rpcOnce("ad_hit", { _campaign: campaign, _kind: kind }); }
