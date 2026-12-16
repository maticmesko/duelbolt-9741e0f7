// Shared plumbing for DUELBOLT edge functions: CORS, errors, the service-role
// client, who is calling, live-ops config, Realtime broadcast, player cards.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { fullCfg } from "./rules.ts";

export type Db = any;

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-region",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export class HttpError extends Error {
  constructor(public status: number, public code: string, message?: string) { super(message || code); }
}
export const fail = (status: number, code: string, message?: string): never => { throw new HttpError(status, code, message); };

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

// One client per running instance: a new one per request would also throw away the cached signing keys.
let svc: Db = null;
export function serviceClient(): Db {
  return svc ||= createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Wraps a handler: CORS preflight, JSON body, errors as {error, message}.
export function handler(fn: (req: Request, body: any, db: Db) => Promise<Response>) {
  return async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json({ error: "method" }, 405);
    try {
      const body = await req.json().catch(() => ({}));
      return await fn(req, body || {}, serviceClient());
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, message: e.message }, e.status);
      console.error(e);
      return json({ error: "server", message: "Something went wrong. Try again." }, 500);
    }
  };
}

export type Caller = { userId: string; profileId: string; profile: any; priv: any; cfg: any; tz: number };

// Verifies the JWT, loads the player and the live-ops config. Blocks banned players and,
// during the closed beta, players without a beta code.
export async function caller(req: Request, db: Db, opts: { allowNoBeta?: boolean } = {}): Promise<Caller> {
  // The player comes in one query: the database is far from most players, so every round trip counts.
  const [uid, cfg] = await Promise.all([userIdOf(req, db), loadCfg(db)]);
  const { data: row } = await db.from("profiles").select("*, player_private(*)").eq("user_id", uid).maybeSingle();
  const { player_private: pp, ...profile } = row || {};
  const priv = Array.isArray(pp) ? pp[0] : pp;
  gate(row ? profile : null, priv, cfg, opts);
  const tz = Number(priv.prefs?.tz) || 0;
  return { userId: uid, profileId: profile.id, profile, priv, cfg, tz };
}

// The user id from the request's token, checked against the cached signing keys (no call to the auth server per request).
export async function userIdOf(req: Request, db: Db): Promise<string> {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) fail(401, "auth", "Sign in first.");
  const { data: cl, error } = await db.auth.getClaims(token);
  const uid = cl?.claims?.sub;
  if (error || !uid || cl.claims.role !== "authenticated") fail(401, "auth", "Sign in first.");
  return uid as string;
}

// Who may play: a profile with a username, not banned, and with a beta code while the beta is closed.
export function gate(profile: any, priv: any, cfg: any, opts: { allowNoBeta?: boolean } = {}) {
  if (!profile || !priv) fail(409, "profile", "Call ensure_profile first.");
  if (priv.banned) fail(403, "banned", "This account is blocked.");
  if (!opts.allowNoBeta && cfg.beta?.inviteOnly && !priv.beta_ok) fail(403, "beta", "DUELBOLT is in closed beta. Enter your invite code.");
  if (!profile.username) fail(409, "onboarding", "Pick a username first.");
}

let cfgCache: { at: number; cfg: any } | null = null;
export async function loadCfg(db: Db) {
  if (cfgCache && Date.now() - cfgCache.at < 30000) return cfgCache.cfg;
  const { data } = await db.from("app_config").select("cfg").eq("id", 1).maybeSingle();
  const cfg = fullCfg(data?.cfg);
  cfgCache = { at: Date.now(), cfg };
  return cfg;
}

// Realtime broadcast without subscribing (REST). Best effort: a lost message only
// delays the other client until its next poll.
export async function broadcast(db: Db, topic: string, event: string, payload: unknown) {
  try {
    const ch: any = db.channel(topic);
    if (typeof ch.httpSend === "function") await ch.httpSend(event, payload);
    else await ch.send({ type: "broadcast", event, payload });
    await db.removeChannel(ch);
  } catch (e) {
    console.warn("broadcast failed", topic, event, e);
  }
}

// Public seats for the client. Never includes is_bot: world players look like people.
export async function publicSeats(db: Db, players: any[]) {
  const ids = players.map((p) => p.profile_id).filter(Boolean);
  const { data: cards } = ids.length
    ? await db.from("profiles").select("id, username, look, country, level, league, league_points").in("id", ids)
    : { data: [] };
  const byId: Record<string, any> = {};
  for (const c of cards || []) byId[c.id] = c;
  return players
    .slice()
    .sort((a, b) => a.seat - b.seat)
    .map((p) => {
      const c = byId[p.profile_id] || null;
      return {
        seat: p.seat,
        empty: !p.profile_id,
        computer: !!p.shown_as_computer,        // only true for vs Computer / room computer seats (BOT tag)
        profile_id: p.profile_id,
        username: c?.username || null,
        look: c?.look || null,
        country: c?.country || null,
        level: c?.level || 1,
        league: c?.league || 0,
        league_points: c?.league_points || 0,
      };
    });
}
