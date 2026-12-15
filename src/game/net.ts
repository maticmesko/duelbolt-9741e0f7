// Backend calls for the game (step 3: identity, settings, consent, beta gate, delete account).
// Game.tsx stays close to the prototype and calls these; nothing here touches XP, coins or matches.
import { supabase } from "@/integrations/supabase/client";

export type NetError = { code: string; message: string; status: number };
type Dict = Record<string, unknown>;

const CACHE_KEY = "db-state";
const GENERIC = "Something went wrong. Try again.";

function netError(code: string, message: string | undefined, status: number): NetError {
  return { code: code || "server", message: message || GENERIC, status };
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
// One sign-in at a time: two callers at start-up must not create two anonymous accounts.
let signingIn: Promise<void> | null = null;
async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  if (!signingIn) {
    signingIn = supabase.auth.signInAnonymously().then((r) => {
      if (r.error || !r.data.session) throw netError("auth", r.error?.message, r.error?.status || 401);
    }).finally(() => { signingIn = null; });
  }
  await signingIn;
}

// After a 401: try a token refresh, otherwise start a new anonymous session.
async function reSignIn() {
  const r = await supabase.auth.refreshSession();
  if (!r.error && r.data.session) return;
  await supabase.auth.signOut({ scope: "local" });
  const a = await supabase.auth.signInAnonymously();
  if (a.error) throw netError("auth", a.error.message, a.error.status || 401);
  const e = await rpcOnce("ensure_profile");
  if (e.error) throw e.error;
}

/* ---------- database functions ---------- */
async function rpcOnce(name: string, args?: Dict): Promise<{ data: unknown; error: NetError | null }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = await (supabase.rpc as any)(name, args);
  if (!r.error) return { data: r.data, error: null };
  const unauth = r.status === 401 || r.error.code === "PGRST301" || r.error.code === "PGRST303";
  return { data: null, error: netError(unauth ? "auth" : r.error.code || "server", unauth ? "Sign in first." : undefined, unauth ? 401 : r.status || 500) };
}
async function rpc<T>(name: string, args?: Dict): Promise<T> {
  await ensureSession();
  let r = await rpcOnce(name, args);
  if (r.error?.status === 401) { await reSignIn(); r = await rpcOnce(name, args); }
  if (r.error) throw r.error;
  return r.data as T;
}

/* ---------- edge functions: errors come as the platform's {code, message} or ours {error, message} ---------- */
async function fnOnce(name: string, body: Dict): Promise<{ data: unknown; error: NetError | null }> {
  const r = await supabase.functions.invoke(name, { body });
  if (!r.error) return { data: r.data, error: null };
  const res = (r.error as { context?: unknown }).context;
  if (res instanceof Response) {
    let j: Dict = {};
    try { j = await res.clone().json(); } catch { /* not JSON */ }
    const code = String(j["error"] || j["code"] || (res.status === 401 ? "auth" : "server"));
    return { data: null, error: netError(code, typeof j["message"] === "string" ? (j["message"] as string) : undefined, res.status) };
  }
  return { data: null, error: netError("network", "No connection. Try again.", 0) };
}
async function fn<T>(name: string, body: Dict = {}): Promise<T> {
  await ensureSession();
  let r = await fnOnce(name, body);
  if (r.error?.status === 401) { await reSignIn(); r = await fnOnce(name, body); }
  if (r.error) throw r.error;
  return r.data as T;
}

/* ---------- boot ---------- */
export type Boot = { state: Dict; cfg: Dict; account: Account };
let booting: Promise<Boot> | null = null;
// Shared while in flight, so a remount during start-up reuses the same sign-in and state.
export function boot(): Promise<Boot> {
  if (!booting) booting = bootOnce().finally(() => { booting = null; });
  return booting;
}
async function bootOnce(): Promise<Boot> {
  await ensureSession();
  await rpc("ensure_profile");
  const [state, cfgRow] = await Promise.all([
    rpc<Dict>("my_state"),
    supabase.from("app_config").select("cfg").eq("id", 1).maybeSingle(),
  ]);
  if (!state) throw netError("profile", undefined, 409);
  cacheSet(state);
  const prefs = ((state["private"] as Dict | undefined)?.["prefs"] as Dict | undefined) || {};
  knownPrefs = { ...prefs };
  return { state, cfg: ((cfgRow.data?.cfg as Dict | null) || {}) as Dict, account: await account() };
}

// Rolls quests, season, week and streak over on the server. Before the invite code and the
// username exist the function answers 403 beta / 409 onboarding, which is expected: null.
export async function sync(): Promise<Dict | null> {
  try { return await fn<Dict>("profile-action", { action: "sync", tz: new Date().getTimezoneOffset() }); }
  catch (e) { const c = (e as NetError).code; if (c === "beta" || c === "onboarding") return null; throw e; }
}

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
let prefsTimer: ReturnType<typeof setTimeout> | undefined;
export function savePrefs(patch: Dict, onError?: (e: NetError) => void) {
  for (const k of Object.keys(patch)) {
    if (JSON.stringify(patch[k]) === JSON.stringify(knownPrefs[k])) delete pendingPrefs[k];
    else pendingPrefs[k] = patch[k];
  }
  clearTimeout(prefsTimer);
  if (!Object.keys(pendingPrefs).length) return;
  prefsTimer = setTimeout(() => {
    const send = pendingPrefs; pendingPrefs = {};
    rpc<void>("save_prefs", { _prefs: send }).then(
      () => { knownPrefs = { ...knownPrefs, ...send }; },
      (e: NetError) => { pendingPrefs = { ...send, ...pendingPrefs }; if (onError) onError(e); },
    );
  }, 600);
}

/* ---------- keep your progress: link Google or email to the anonymous account ---------- */
export type Account = { anon: boolean; email: string; pendingEmail: string; google: boolean };
export async function account(): Promise<Account> {
  const { data } = await supabase.auth.getSession();
  const u = data.session?.user;
  return {
    anon: !!u?.is_anonymous,
    email: u?.email || "",
    pendingEmail: u?.new_email || "",
    google: !!u?.identities?.some((i) => i.provider === "google"),
  };
}
export async function linkGoogle() {
  await ensureSession();
  const r = await supabase.auth.linkIdentity({ provider: "google", options: { redirectTo: window.location.origin } });
  if (r.error) throw netError(r.error.code || "auth", r.error.message, r.error.status || 400);
}
export async function linkEmail(email: string) {
  await ensureSession();
  const r = await supabase.auth.updateUser({ email }, { emailRedirectTo: window.location.origin });
  if (r.error) throw netError(r.error.code || "auth", r.error.message, r.error.status || 400);
  return account();
}

/* ---------- delete account ---------- */
export async function deleteAccount() {
  await fn("delete-account", {});
  clearTimeout(prefsTimer); pendingPrefs = {}; knownPrefs = {};
  await supabase.auth.signOut({ scope: "local" });
  cacheClear();
}
