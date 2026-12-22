// DUELBOLT · matchmaking
// Finds opponents and creates matches. The search waits up to 10 s for a real player on the same topic, a similar
// topic level first (±2 at once, ±4 after 2 s, anybody after 4 s); then a world player takes the seat. World players
// look and play like people; only vs Computer and room computer seats carry the BOT tag.
//
// POST { action: "queue",  topic_id, mode: "duel" | "floor", speed?: boolean }
// POST { action: "poll",   queue_id }              -> poll every ~1 s until status "found"
// POST { action: "cancel" }
// POST { action: "rematch", match_id }            -> the same opponent if they also ask within 10 s, otherwise a new one on the same topic
// POST { action: "solo",   topic_id, mode: "cpu" | "tutorial" | "floor", level?: "easy"|"normal"|"hard", persona? }   (floor = Floor duel vs Computer)
// POST { action: "daily" }
// POST { action: "cup",    topic_id? }             -> Saturday Quiz Cup, four at a table, three games
// POST { action: "challenge_create", topic_id, to_id? }   -> to_id empty = share a link
// POST { action: "challenge_open",   code }
// POST { action: "challenges" }                    -> your open and finished challenges
// POST { action: "room_create", topic_id, seats: 2|3|4 }
// POST { action: "room_join",   code }
// POST { action: "room_start",  code, fill?: boolean }     -> host only; fill = computer players in empty seats
// POST { action: "live_invite", topic_id, to_id, mode? }   -> a 2-seat room + an invite on player:<to_id>; status "async" for a computer friend
//        mode "floor" (Dec 2026): the room becomes a Floor duel when the host starts it (same match id)
// POST { action: "live_answer", code, accept }             -> accept = take the seat (the host then starts); decline tells the host
// POST { action: "live_cancel", code, to_id }              -> host gave up waiting: the room closes (unless the seat was just taken) and the invite closes on the other side
// deno-lint-ignore-file no-explicit-any
import { handler, caller, json, fail, broadcast, publicSeats, Db, Caller } from "../_shared/supa.ts";
import { createMatch, pickWorldBots, computerSeat, loadMatch, finishMatch, getRound, botQuizRow, ensureDaily, liveTopics, floorize } from "../_shared/matches.ts";
import { events, hashStr, levelInfo, loadProgress, tLvl } from "../_shared/rules.ts";
import { GAME } from "../_shared/data.ts";
import { mailChallenge } from "../_shared/notify.ts";

const WAIT_MS = 10000;          // how long a search (or a rematch request) waits for a real player
const GRACE_MS = 3000;          // a waiting player counts as present until this long after their seat would be filled

Deno.serve(handler(async (req, body, db) => {
  const me = await caller(req, db);
  switch (body.action) {
    case "queue": return json(await queue(db, me, String(body.topic_id || ""), body.mode === "floor" ? "floor" : "duel", !!body.speed));
    case "poll": return json(await poll(db, me, String(body.queue_id || "")));
    case "cancel": return json(await cancel(db, me));
    case "rematch": return json(await rematch(db, me, String(body.match_id || "")));
    case "solo": return json(await solo(db, me, body));
    case "daily": return json(await daily(db, me));
    case "cup": return json(await cup(db, me, body.topic_id ? String(body.topic_id) : null));
    case "challenge_create": return json(await challengeCreate(db, me, String(body.topic_id || ""), body.to_id ? String(body.to_id) : null));
    case "challenge_open": return json(await challengeOpen(db, me, String(body.code || "")));
    case "challenges": return json(await challenges(db, me));
    case "room_create": return json(await roomCreate(db, me, String(body.topic_id || ""), Number(body.seats) || 2));
    case "room_join": return json(await roomJoin(db, me, String(body.code || "")));
    case "room_start": return json(await roomStart(db, me, String(body.code || ""), body.fill !== false));
    case "live_invite": return json(await liveInvite(db, me, String(body.topic_id || ""), String(body.to_id || ""), body.mode === "floor"));
    case "live_answer": return json(await liveAnswer(db, me, String(body.code || ""), !!body.accept));
    case "live_cancel": return json(await liveCancel(db, me, String(body.code || ""), String(body.to_id || "")));
    default: return fail(400, "action", "Unknown action.");
  }
}));

const myLevel = (me: Caller) => levelInfo(me.profile.xp).level;
async function myTopicLevel(db: Db, me: Caller, topicId: string) {
  const { data } = await db.from("player_private").select("progress").eq("profile_id", me.profileId).maybeSingle();
  return tLvl(Number((data?.progress as any)?.tx?.[topicId] || 0));
}
// Real players are paired by their level in the topic (1–15; match_queue.level holds it): within 2 levels at once,
// within 4 after 2 s, anybody after 4 s (the longer wait of the two counts). A real player always beats a world player:
// two people looking for the same topic at the same time must meet. Floor duels never look at the level.
const levelOk = (w: any, row: any) => {
  if (row.mode === "floor" || row.rematch_of) return true;
  const d = Math.abs((w.level || 1) - (row.level || 1)), waited = Date.now() - Math.min(Date.parse(w.created_at), Date.parse(row.created_at));
  return d <= 2 || (d <= 4 && waited >= 2000) || waited >= 4000;
};
const botLevelFor = (me: Caller) => ((GAME.LEAGUES as any[])[me.profile.league || 0] || (GAME.LEAGUES as any[])[0]).lvl;
// players I blocked and players who blocked me: never matched, never challenged
async function blockedIds(db: Db, me: Caller): Promise<string[]> {
  const { data } = await db.from("blocks").select("profile_id, blocked_id").or(`profile_id.eq.${me.profileId},blocked_id.eq.${me.profileId}`).limit(500);
  return (data || []).map((b: any) => (b.profile_id === me.profileId ? b.blocked_id : b.profile_id));
}
const code6 = () => Array.from(crypto.getRandomValues(new Uint8Array(6))).map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");

// ------------------------------------------------------------------ online duel / floor duel
// How two people meet (Dec 2026). Everybody first takes a place in match_queue and only then looks who else is waiting,
// and looks again on every poll (about once a second) until the search ends. Why: the old search looked only once, before
// it queued, so two people who tapped at the same moment both saw an empty queue, waited 10 s next to each other and each
// got a world player; so did two people whose topic levels were too far apart in the first seconds.
// Of two waiting people only the one with the lower queue id makes the match (`lead`), so they never grab each other at
// the same time. They take their own row first and then the other one; both updates count only while the row is still free,
// so nobody can end up in two matches.
type Pair = { matchId: string | null; near: boolean };   // near = somebody fits, and it is their move
async function tryPair(db: Db, me: Caller, row: any): Promise<Pair> {
  let q = db.from("match_queue").select("*")
    .eq("topic_id", row.topic_id).eq("mode", row.mode).eq("speed", !!row.speed).is("match_id", null)
    .neq("profile_id", me.profileId).gt("fill_at", new Date(Date.now() - GRACE_MS).toISOString());
  q = row.rematch_of ? q.eq("rematch_of", row.rematch_of) : q.is("rematch_of", null);
  const { data: waiting } = await q.order("created_at").limit(20);
  if (!waiting?.length) return { matchId: null, near: false };
  const blocked = await blockedIds(db, me);
  const fits = waiting.filter((w: any) => !blocked.includes(w.profile_id) && levelOk(w, row))
    .sort((a: any, b: any) => Math.abs((a.level || 1) - (row.level || 1)) - Math.abs((b.level || 1) - (row.level || 1)));
  const lead = fits.filter((w: any) => row.id < w.id);
  for (const w of lead.slice(0, 3)) {
    const m = await createMatch(db, me.cfg, {
      mode: row.mode, topicId: row.topic_id, ranked: true, createdBy: me.profileId, speed: !!row.speed, botLevel: botLevelFor(me),
      seats: [{ profile_id: w.profile_id }, { profile_id: me.profileId }],
    });
    const { data: mine } = await db.from("match_queue").update({ match_id: m.id }).eq("id", row.id).is("match_id", null).select("id");
    if (!mine?.length) {   // somebody else took us just now (or we stopped searching)
      await db.from("matches").delete().eq("id", m.id);
      const { data: r2 } = await db.from("match_queue").select("match_id").eq("id", row.id).maybeSingle();
      return { matchId: r2?.match_id || null, near: false };
    }
    const { data: theirs } = await db.from("match_queue").update({ match_id: m.id }).eq("id", w.id).is("match_id", null).select("id");
    if (theirs?.length) {
      await broadcast(db, "player:" + w.profile_id, "matched", { match_id: m.id });
      return { matchId: m.id, near: false };
    }
    await db.from("match_queue").update({ match_id: null }).eq("id", row.id).eq("match_id", m.id);   // they are gone: free again
    await db.from("matches").delete().eq("id", m.id);
  }
  return { matchId: null, near: fits.length > lead.length };
}
const found = async (db: Db, matchId: string, more: any = {}) =>
  ({ status: "found", match_id: matchId, ...more, seats: await publicSeats(db, (await loadMatch(db, matchId)).players) });

// A place in the queue. One row per player: asking again replaces the old search.
async function takePlace(db: Db, me: Caller, o: any) {
  const now = Date.now();
  const { data: row, error } = await db.from("match_queue").upsert({
    id: crypto.randomUUID(), profile_id: me.profileId, match_id: null, rematch_of: null,
    created_at: new Date(now).toISOString(), fill_at: new Date(now + WAIT_MS).toISOString(), ...o,
  }, { onConflict: "profile_id" }).select("*").single();
  if (error) throw error;
  return row;
}

async function queue(db: Db, me: Caller, topicId: string, mode: "duel" | "floor", speed: boolean) {
  if (!topicId) fail(400, "topic", "Pick a topic.");
  if (speed && !events(me.cfg, Date.now(), me.tz).chaosLive) speed = false;
  if (mode === "floor") speed = false;   // Speed Weekend has no Floor version: never split the few Floor players by it
  const row = await takePlace(db, me, { topic_id: topicId, mode, speed, level: await myTopicLevel(db, me, topicId) });
  const p = await tryPair(db, me, row);
  if (p.matchId) return found(db, p.matchId);
  return { status: "searching", queue_id: row.id, fill_in_ms: WAIT_MS, speed };
}

// Stops the search. If somebody took us in the meantime the match exists already: the game gives it up (match_id).
async function cancel(db: Db, me: Caller) {
  const { data: row } = await db.from("match_queue").delete().eq("profile_id", me.profileId).select("match_id");
  return { ok: true, match_id: row?.[0]?.match_id || null };
}

async function poll(db: Db, me: Caller, queueId: string): Promise<any> {
  let { data: row } = await db.from("match_queue").select("*").eq("id", queueId).eq("profile_id", me.profileId).maybeSingle();
  if (!row) fail(404, "queue", "Search again.");
  // the row stays until the next search, so a lost answer can be asked for again
  if (row.match_id) return found(db, row.match_id, { rematch: !!row.rematch_of });
  let left = Date.parse(row.fill_at) - Date.now(), skip: string[] = [];
  if (left <= 0 && row.rematch_of) {
    // the rematch was not taken up in time: a new opponent on the same topic (a real player who is waiting, else a world player)
    const { players: old } = await loadMatch(db, row.rematch_of);
    skip = old.map((p: any) => p.profile_id).filter(Boolean);
    const { data: free } = await db.from("match_queue").update({ rematch_of: null }).eq("id", row.id).is("match_id", null).select("*");
    if (!free?.length) return poll(db, me, queueId);
    row = free[0];
  }
  const p = await tryPair(db, me, row);
  if (p.matchId) return found(db, p.matchId, { rematch: !!row.rematch_of });
  left = Date.parse(row.fill_at) - Date.now();
  if (left > 0) return { status: "searching", fill_in_ms: left };
  // a real player fits and is about to take us: give them a moment before a world player gets the seat
  if (p.near && left > -(GRACE_MS - 500)) return { status: "searching", fill_in_ms: 500 };
  // take ourselves out of the queue first, so nobody can pair with us while we fill
  const { data: mine } = await db.from("match_queue").delete().eq("id", row.id).is("match_id", null).select("id");
  if (!mine?.length) return poll(db, me, queueId);   // a real player paired with us just now
  const bots = await pickWorldBots(db, myLevel(me), 1, [me.profileId, ...skip, ...(await blockedIds(db, me))]);
  const m = await createMatch(db, me.cfg, {
    mode: row.mode, topicId: row.topic_id, ranked: true, createdBy: me.profileId, botLevel: botLevelFor(me),
    speed: !!row.speed,
    seats: [{ profile_id: me.profileId }, ...bots],
  });
  return found(db, m.id, { rematch: false });
}

// ------------------------------------------------------------------ rematch after an online duel or floor duel
// Same topic. The same opponent when they ask for it too within 10 s (a world player decides at once);
// otherwise poll() finds a new opponent.
async function rematch(db: Db, me: Caller, matchId: string) {
  if (!matchId) fail(400, "match", "match_id is required.");
  const { m, players } = await loadMatch(db, matchId);
  const mine = players.find((p: any) => p.profile_id === me.profileId && !p.is_bot);
  const opp = mine ? players.find((p: any) => p.seat !== mine.seat && p.profile_id) : null;
  if (!mine || !opp || m.status !== "done" || !["duel", "floor"].includes(m.mode) || m.rules?.solo || players.length !== 2) fail(409, "rematch", "Search again.");
  const speed = !!m.rules?.speed && events(me.cfg, Date.now(), me.tz).chaosLive;
  const base = { mode: m.mode, topicId: m.topic_id, ranked: true, createdBy: me.profileId, speed, botLevel: botLevelFor(me) };
  const blocked = await blockedIds(db, me);
  if (blocked.includes(opp.profile_id)) fail(409, "rematch", "Search again.");
  if (opp.is_bot) {
    await db.from("match_queue").delete().eq("profile_id", me.profileId);
    const yes = Math.random() < 0.75;
    const seat = yes
      ? [{ profile_id: opp.profile_id, is_bot: true, bot_skill: opp.bot_skill, bot_speed: opp.bot_speed }]
      : await pickWorldBots(db, myLevel(me), 1, [me.profileId, opp.profile_id]);
    const nm = await createMatch(db, me.cfg, { ...base, seats: [{ profile_id: me.profileId }, ...seat] });
    return { status: "found", match_id: nm.id, rematch: yes, seats: await publicSeats(db, (await loadMatch(db, nm.id)).players) };
  }
  // ask and wait; when both asked, one of the two makes the match (tryPair), also when they tap at the same moment
  const row = await takePlace(db, me, { topic_id: m.topic_id, mode: m.mode, level: await myTopicLevel(db, me, m.topic_id), speed, rematch_of: matchId });
  const p = await tryPair(db, me, row);
  if (p.matchId) return found(db, p.matchId, { rematch: true });
  await broadcast(db, "player:" + opp.profile_id, "rematch", { match_id: matchId, from: me.profile.username });
  return { status: "searching", queue_id: row.id, fill_in_ms: WAIT_MS, rematch: true };
}

// ------------------------------------------------------------------ vs Computer (Duel or Floor duel), tutorial
async function solo(db: Db, me: Caller, body: any) {
  const floor = body.mode === "floor";
  const mode = body.mode === "tutorial" ? "tutorial" : floor ? "floor" : "cpu";
  const level = ["easy", "normal", "hard"].includes(body.level) ? body.level : "normal";
  const bot = await computerSeat(db, body.persona || null);
  const m = await createMatch(db, me.cfg, {
    mode, topicId: String(body.topic_id || ""), createdBy: me.profileId, botLevel: level,
    ...(floor ? { extraRules: { solo: true } } : {}),
    seats: [{ profile_id: me.profileId }, bot],
  });
  return { status: "found", match_id: m.id, seats: await publicSeats(db, (await loadMatch(db, m.id)).players) };
}

// ------------------------------------------------------------------ Daily Duel: same questions and the same rival for everyone today
async function daily(db: Db, me: Caller) {
  const day = new Date().toISOString().slice(0, 10);
  const { data: done } = await db.from("daily_results").select("day").eq("day", day).eq("profile_id", me.profileId).maybeSingle();
  if (done) fail(409, "daily_done", "Today’s Daily Duel is done. New questions tomorrow.");
  const D = await ensureDaily(db, me.cfg);
  if (!D) fail(409, "topic", "No topics yet.");
  const { data: rivals } = await db.from("bot_profiles").select("profile_id, skill, speed").eq("kind", "world").eq("active", true).order("profile_id").limit(200);
  const rv = (rivals || [])[hashStr("rival:" + day) % Math.max(1, (rivals || []).length)];
  const m = await createMatch(db, me.cfg, {
    mode: "daily", topicId: D.topic_id, createdBy: me.profileId, questionIds: D.question_ids,
    extraRules: { dailyDay: day, dailyKey: day },
    seats: [{ profile_id: me.profileId }, { profile_id: rv.profile_id, is_bot: true, bot_skill: rv.skill, bot_speed: rv.speed }],
  });
  return { status: "found", match_id: m.id, seats: await publicSeats(db, (await loadMatch(db, m.id)).players) };
}

// ------------------------------------------------------------------ Saturday Quiz Cup
async function cup(db: Db, me: Caller, topicId: string | null) {
  const ev = events(me.cfg, Date.now(), me.tz);
  const { data: pp } = await db.from("player_private").select("progress").eq("profile_id", me.profileId).single();
  const P = loadProgress(me.cfg, pp.progress);
  const today = new Date().toISOString().slice(0, 10);
  let C = P.cup && !P.cup.done && P.cup.day === today ? P.cup : null;
  if (!C) {
    const bots = await pickWorldBots(db, myLevel(me), 3, [me.profileId]);
    C = { day: today, live: ev.cupLive, table: bots.map((b) => ({ profile_id: b.profile_id, skill: b.bot_skill, speed: b.bot_speed })), games: [] };
    P.cup = C;
    await db.from("player_private").update({ progress: P }).eq("profile_id", me.profileId);
  }
  let tid = topicId;
  if (!tid) {
    const live = (await liveTopics(db, me.cfg)).filter((t: any) => !t.audio);
    if (!live.length) fail(409, "topic", "No topics yet.");
    tid = live[Math.floor(Math.random() * live.length)].id;
  }
  const m = await createMatch(db, me.cfg, {
    mode: "cup", topicId: tid!, ranked: C.live, createdBy: me.profileId, botLevel: botLevelFor(me),
    seats: [{ profile_id: me.profileId }, ...C.table.map((b: any) => ({ profile_id: b.profile_id, is_bot: true, bot_skill: b.skill, bot_speed: b.speed }))],
  });
  return { status: "found", match_id: m.id, game: (C.games || []).length + 1, of: 3, live: C.live, seats: await publicSeats(db, (await loadMatch(db, m.id)).players) };
}

// ------------------------------------------------------------------ challenges (async: you play now, they play later)
async function challengeCreate(db: Db, me: Caller, topicId: string, toId: string | null) {
  if (toId === me.profileId) fail(400, "self", "Pick someone else.");
  let toBot: any = null;
  if (toId && (await blockedIds(db, me)).includes(toId)) fail(403, "blocked", "You cannot challenge this player.");
  if (toId) {
    const { data: b } = await db.from("bot_profiles").select("profile_id, skill, speed").eq("profile_id", toId).maybeSingle();
    toBot = b;
  }
  const code = code6();
  const m = await createMatch(db, me.cfg, {
    mode: "challenge", topicId, createdBy: me.profileId,
    seats: [{ profile_id: me.profileId }, toBot
      ? { profile_id: toBot.profile_id, is_bot: true, bot_skill: toBot.skill, bot_speed: toBot.speed }
      : { profile_id: toId }],
  });
  // prototype behaviour: a link nobody opens, or a computer friend, answers after 40–100 s
  const ghostAt = !toId || toBot ? new Date(Date.now() + (40 + Math.random() * 60) * 1000).toISOString() : null;
  await db.from("challenges").insert({ code, match_id: m.id, from_id: me.profileId, to_id: toId, ghost_at: ghostAt });
  if (toId && !toBot) {
    await broadcast(db, "player:" + toId, "challenged", { code, from: me.profile.username });
    // email: only with cfg.notify.email on (off until the sending domain exists) and only for players who added an email
    const { data: tp } = await db.from("topics").select("name").eq("id", topicId).maybeSingle();
    await mailChallenge(db, me.cfg, toId, me.profile.username || "A player", tp?.name || "DUELBOLT", code, topicId);
  }
  return { status: "found", match_id: m.id, code, seats: await publicSeats(db, (await loadMatch(db, m.id)).players) };
}

async function challengeOpen(db: Db, me: Caller, code: string) {
  const { data: c } = await db.from("challenges").select("*").eq("code", code.toUpperCase()).maybeSingle();
  if (!c || c.status === "expired" || Date.parse(c.expires_at) < Date.now()) fail(404, "challenge", "This challenge has expired.");
  if (c.from_id === me.profileId) return { status: "found", match_id: c.match_id, own: true };
  if (c.from_id && (await blockedIds(db, me)).includes(c.from_id)) fail(404, "challenge", "This challenge has expired.");
  const { players } = await loadMatch(db, c.match_id);
  const seat1 = players.find((p: any) => p.seat === 1);
  if (seat1.profile_id && seat1.profile_id !== me.profileId) {
    if (c.to_id) fail(403, "challenge", "This challenge is for someone else.");
    fail(409, "challenge", "Somebody already took this challenge.");
  }
  if (!seat1.profile_id) {
    const { data: took } = await db.from("match_players").update({ profile_id: me.profileId }).eq("match_id", c.match_id).eq("seat", 1).is("profile_id", null).select("seat");
    if (!took?.length) fail(409, "challenge", "Somebody already took this challenge.");
    await db.from("challenges").update({ status: "accepted", to_id: me.profileId, ghost_at: null }).eq("id", c.id);
  }
  return { status: "found", match_id: c.match_id, seats: await publicSeats(db, (await loadMatch(db, c.match_id)).players) };
}

async function challenges(db: Db, me: Caller) {
  const { data: list } = await db.from("challenges").select("*")
    .or(`from_id.eq.${me.profileId},to_id.eq.${me.profileId}`).order("created_at", { ascending: false }).limit(30);
  for (const c of list || []) {
    if (c.status !== "open" || !c.ghost_at || Date.parse(c.ghost_at) > Date.now()) continue;
    // nobody opened the link: a world player plays it now, like the prototype
    const { m, players } = await loadMatch(db, c.match_id);
    let seat1 = players.find((p: any) => p.seat === 1);
    if (!seat1.profile_id) {
      const [b] = await pickWorldBots(db, myLevel(me), 1, [me.profileId, ...(await blockedIds(db, me))]);
      await db.from("match_players").update({ profile_id: b.profile_id, is_bot: true, bot_skill: b.bot_skill, bot_speed: b.bot_speed }).eq("match_id", m.id).eq("seat", 1);
      seat1 = { ...seat1, profile_id: b.profile_id, is_bot: true, bot_skill: b.bot_skill, bot_speed: b.bot_speed };
      await db.from("challenges").update({ to_id: b.profile_id }).eq("id", c.id);
    }
    const rows: any[] = [];
    for (let qi = 0; qi < m.question_ids.length; qi++) {
      const { round, q } = await getRound(db, m, qi);
      rows.push(botQuizRow(m, seat1, qi, q, round.option_order, Date.now() - 60000));
    }
    await db.from("match_answers").upsert(rows, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true });
    await db.from("challenges").update({ status: "accepted", ghost_at: null }).eq("id", c.id);
    await finishMatch(db, me.cfg, m.id, { asyncSeat: 1 });   // sets "done" once both sides are in
  }
  const { data: fresh } = await db.from("challenges").select("*")
    .or(`from_id.eq.${me.profileId},to_id.eq.${me.profileId}`).order("created_at", { ascending: false }).limit(30);
  const out = [];
  for (const c of fresh || []) {
    const { m, players } = await loadMatch(db, c.match_id);
    const meSeat = players.find((p: any) => p.profile_id === me.profileId && !p.is_bot);
    out.push({
      code: c.code, match_id: c.match_id, topic_id: m.topic_id, status: c.status, created_at: c.created_at,
      dir: c.from_id === me.profileId ? "out" : "in",
      my: meSeat ? { finished: meSeat.finished, result: meSeat.result, score: meSeat.score, hits: meSeat.hits } : null,
      seats: await publicSeats(db, players),
      them: players.filter((p: any) => p.seat !== meSeat?.seat).map((p: any) => ({ finished: p.finished, score: p.score, hits: p.hits })),
    });
  }
  return { challenges: out };
}

// ------------------------------------------------------------------ private room (2–4 players)
async function roomCreate(db: Db, me: Caller, topicId: string, seats: number, floor = false) {
  const n = floor ? 2 : Math.max(2, Math.min(4, seats));
  const code = code6();
  const m = await createMatch(db, me.cfg, {
    mode: "room", topicId, createdBy: me.profileId, status: "waiting", code, ...(floor ? { extraRules: { roomMode: "floor" } } : {}),
    seats: Array.from({ length: n }, (_, i) => ({ profile_id: i === 0 ? me.profileId : null })),
  });
  return { status: "waiting", match_id: m.id, code, seats: await publicSeats(db, (await loadMatch(db, m.id)).players) };
}

async function roomJoin(db: Db, me: Caller, code: string) {
  const { data: m } = await db.from("matches").select("*").eq("code", code.toUpperCase()).eq("mode", "room").maybeSingle();
  if (!m || m.status !== "waiting") fail(404, "room", "That room is closed.");
  const { players } = await loadMatch(db, m.id);
  if (players.some((p: any) => p.profile_id === me.profileId)) return { status: "waiting", match_id: m.id, code: m.code };
  for (const p of players.filter((x: any) => !x.profile_id)) {
    const { data: took } = await db.from("match_players").update({ profile_id: me.profileId }).eq("match_id", m.id).eq("seat", p.seat).is("profile_id", null).select("seat");
    if (took?.length) {
      const seatsNow = await publicSeats(db, (await loadMatch(db, m.id)).players);
      await broadcast(db, "match:" + m.id, "room", { seats: seatsNow });
      return { status: "waiting", match_id: m.id, code: m.code, seats: seatsNow };
    }
  }
  fail(409, "room", "That room is full.");
}

async function roomStart(db: Db, me: Caller, code: string, fill: boolean) {
  const { data: m } = await db.from("matches").select("*").eq("code", code.toUpperCase()).eq("mode", "room").maybeSingle();
  if (!m || m.status !== "waiting") fail(404, "room", "That room is closed.");
  if (m.created_by !== me.profileId) fail(403, "room", "Only the host can start.");
  const { players } = await loadMatch(db, m.id);
  for (const p of players.filter((x: any) => !x.profile_id)) {
    if (fill) {
      const b = await computerSeat(db);
      await db.from("match_players").update({ profile_id: b.profile_id, is_bot: true, shown_as_computer: true, bot_skill: b.bot_skill, bot_speed: b.bot_speed }).eq("match_id", m.id).eq("seat", p.seat);
    } else {
      await db.from("match_players").delete().eq("match_id", m.id).eq("seat", p.seat);
    }
  }
  const { players: now } = await loadMatch(db, m.id);
  if (now.filter((p: any) => p.profile_id).length < 2) fail(409, "room", "Wait for at least one more player.");
  if (m.rules?.roomMode === "floor") await floorize(db, me.cfg, m, now);
  await db.from("matches").update({ status: "live", started_at: new Date().toISOString() }).eq("id", m.id);
  const seats = await publicSeats(db, now);
  await broadcast(db, "match:" + m.id, "start", { match_id: m.id, seats });
  return { status: "found", match_id: m.id, seats };
}

// ------------------------------------------------------------------ live invite (a friend plays with you right now)
// A private 2-seat room plus a hint on the friend's player channel. The friend has 25 s to accept;
// the inviter's game starts the room as soon as the seat is taken, otherwise it falls back to an async challenge.
const LIVE_MS = 25000;
async function liveInvite(db: Db, me: Caller, topicId: string, toId: string, floor = false) {
  if (!toId || toId === me.profileId) fail(400, "self", "Pick someone else.");
  if ((await blockedIds(db, me)).includes(toId)) fail(403, "blocked", "You cannot challenge this player.");
  const { data: b } = await db.from("bot_profiles").select("profile_id").eq("profile_id", toId).maybeSingle();
  if (b) return { status: "async" };
  const { data: tp } = await db.from("topics").select("name, audio").eq("id", topicId).maybeSingle();
  if (floor && tp?.audio) fail(400, "topic", "Floor duel is not available for tune topics.");
  const r = await roomCreate(db, me, topicId, 2, floor);
  await broadcast(db, "player:" + toId, "live_invite", {
    code: r.code, match_id: r.match_id, from: me.profile.username || "A player", from_id: me.profileId,
    topic_id: topicId, topic: tp?.name || "", expires_at: Date.now() + LIVE_MS, mode: floor ? "floor" : "duel",
  });
  return { ...r, expires_in_ms: LIVE_MS, mode: floor ? "floor" : "duel" };
}

async function liveRoom(db: Db, code: string) {
  const { data: m } = await db.from("matches").select("*").eq("code", code.toUpperCase()).eq("mode", "room").maybeSingle();
  if (!m) fail(404, "room", "That invite has expired.");
  return m;
}

async function liveAnswer(db: Db, me: Caller, code: string, accept: boolean) {
  const m = await liveRoom(db, code);
  if (m.status !== "waiting") fail(404, "room", "That invite has expired.");
  if (!accept) { await broadcast(db, "match:" + m.id, "declined", { by: me.profile.username || "Player" }); return { ok: true }; }
  return await roomJoin(db, me, code);
}

async function liveCancel(db: Db, me: Caller, code: string, toId: string) {
  const m = await liveRoom(db, code);
  if (m.created_by !== me.profileId) fail(403, "room", "Only the host can cancel.");
  // only a room nobody has joined is closed; once the seat is taken the host starts it
  if (m.status === "waiting") {
    const { players } = await loadMatch(db, m.id);
    if (!players.some((p: any) => p.profile_id && p.profile_id !== me.profileId)) {
      await db.from("matches").update({ status: "abandoned" }).eq("id", m.id).eq("status", "waiting");
      if (toId) await broadcast(db, "player:" + toId, "live_cancel", { code: m.code });
      return { ok: true, closed: true };
    }
  }
  return { ok: true, closed: false };
}
