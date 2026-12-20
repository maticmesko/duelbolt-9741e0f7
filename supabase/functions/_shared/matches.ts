// Match engine on the server: create a match, serve questions without their answers,
// score answers with the server clock, play the computer seats, finish and pay out.
// deno-lint-ignore-file no-explicit-any
import { Db, fail, broadcast } from "./supa.ts";
import {
  Cfg, botAnswer, botFloorAttempt, computeRewards, dayNum, floorOrder, hashStr, levelInfo, loadProgress,
  pickPack, qPts, rng, secondsFor, shuffled, addXp, Ranked,
} from "./rules.ts";

export const GRACE_MS = 1500;           // network allowance on the answer deadline
export const FLOOR_GRACE_MS = 250;      // network allowance per floor answer
export const PAUSE_MS = 10000;
export const FLOOR_SLACK_MS = 2500;     // floor v2: a time the phone reports may be this much shorter than the server saw (network)          // a lost connection stops a player's clock for at most this long per match
export const ORIG = ["right_answer", "wrong1", "wrong2", "wrong3"] as const;

export type Seat = {
  profile_id: string | null;
  is_bot?: boolean;
  shown_as_computer?: boolean;
  bot_skill?: number | null;
  bot_speed?: number | null;
};

// ------------------------------------------------------------------ create
export async function createMatch(db: Db, cfg: Cfg, o: {
  mode: string; topicId: string; seats: Seat[]; ranked?: boolean; createdBy: string;
  code?: string | null; status?: string; questionIds?: string[]; speed?: boolean; botLevel?: string; rounds?: number; extraRules?: any;
}) {
  const { data: topic } = await db.from("topics").select("id, audio, active").eq("id", o.topicId).maybeSingle();
  if (!topic || !topic.active) fail(404, "topic", "That topic is not available.");
  if (o.mode === "floor" && topic.audio) fail(400, "topic", "Floor duel is not available for tune topics.");
  if (cfg.topics?.off?.[o.topicId]) fail(404, "topic", "That topic is not available.");

  let ids = o.questionIds;
  if (!ids && o.mode === "tutorial") {
    // the first (warm-up) duel: the easiest questions of the topic, so a new player starts with a win in sight.
    // Level 1, no picture, most often answered right (new questions count as 70 %), shortest first; 3 of the best 10 at random.
    const { data: qs } = await db.from("questions").select("id, level, plays, rights, question, photo_url")
      .eq("topic_id", o.topicId).eq("active", true).eq("published", true).lte("level", 1).is("photo_url", null).limit(300);
    const rate = (q: any) => ((q.rights || 0) + 7) / ((q.plays || 0) + 10);
    const best = (qs || []).sort((a: any, b: any) => rate(b) - rate(a) || String(a.question).length - String(b.question).length).slice(0, 10);
    for (let i = best.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [best[i], best[j]] = [best[j], best[i]]; }
    if (best.length >= 3) ids = best.slice(0, 3).map((q: any) => q.id);
  }
  if (!ids) {
    // questions none of the players has seen, without today's Daily Duel questions; the mix follows the lower topic level
    const players = o.seats.map((s) => s.profile_id).filter(Boolean);
    const pool = async () => {
      const { data, error } = await db.rpc("question_pool", { _topic: o.topicId, _players: players });
      if (error) throw error;
      return (data || []) as (Ranked & { total: number; topic_level: number; daily_ready: boolean })[];
    };
    let ranked = await pool();
    if (o.mode !== "tutorial" && ranked[0] && !ranked[0].daily_ready) {
      // the first match of the day: today's Daily Duel takes its questions first
      const D = await ensureDaily(db, cfg);
      if (D?.topic_id === o.topicId) ranked = await pool();
    }
    const n = o.rounds || (o.mode === "tutorial" ? 3 : cfg.rules.rounds || 7);
    if (o.mode !== "tutorial" && (ranked.length < (cfg.rules.rounds || 7) || (ranked[0]?.total || 0) < (cfg.rules.minLive || 0))) fail(409, "topic", "This topic needs more questions.");
    const list: Ranked[] = o.mode === "floor" ? floorOrder(ranked).slice(0, 150) : pickPack(ranked, n, ranked[0]?.topic_level || 1);
    ids = list.map((q) => q.id);
  }
  const rules: any = { ...cfg.rules, audio: !!topic.audio, speed: !!o.speed, botLevel: o.botLevel || "normal", skillAdj: cfg.bots?.skillAdj || 0, ...(o.extraRules || {}) };
  const floor = o.mode === "floor"
    ? { turn: 0, clocks: [cfg.rules.floorSec * 1000, cfg.rules.floorSec * 1000], turnAt: Date.now() + 3000, qi: 0, over: false, loser: null }
    : null;
  const { data: m, error: e1 } = await db.from("matches").insert({
    mode: o.mode, topic_id: o.topicId, status: o.status || "live", question_ids: ids, rules, ranked: !!o.ranked,
    code: o.code || null, floor, created_by: o.createdBy, started_at: (o.status || "live") === "live" ? new Date().toISOString() : null,
  }).select("*").single();
  if (e1) throw e1;
  const rows = o.seats.map((s, i) => ({
    match_id: m.id, seat: i, profile_id: s.profile_id, is_bot: !!s.is_bot, shown_as_computer: !!s.shown_as_computer,
    bot_skill: s.bot_skill ?? null, bot_speed: s.bot_speed ?? null,
  }));
  const { error: e2 } = await db.from("match_players").insert(rows);
  if (e2) throw e2;
  return m;
}

// A private 2-seat room opened for a Floor duel (live invite with mode "floor") becomes a floor duel when the
// host starts it: same match id, so both phones simply open it. Questions none of the two has seen, easy first.
export async function floorize(db: Db, cfg: Cfg, m: any, players: any[]) {
  const { data: topic } = await db.from("topics").select("id, audio").eq("id", m.topic_id).maybeSingle();
  if (!topic || topic.audio) fail(400, "topic", "Floor duel is not available for this topic.");
  const { data, error } = await db.rpc("question_pool", { _topic: m.topic_id, _players: players.map((p: any) => p.profile_id).filter(Boolean) });
  if (error) throw error;
  const ids = floorOrder((data || []) as Ranked[]).slice(0, 150).map((q) => q.id);
  if (ids.length < (cfg.rules.rounds || 7)) fail(409, "topic", "This topic needs more questions.");
  const floor = { turn: 0, clocks: [cfg.rules.floorSec * 1000, cfg.rules.floorSec * 1000], turnAt: Date.now() + 3000, qi: 0, over: false, loser: null };
  const { error: e } = await db.from("matches").update({ mode: "floor", question_ids: ids, floor }).eq("id", m.id);
  if (e) throw e;
}

// Topics the game shows: switched on and with enough published questions (same rule and order as the client).
export async function liveTopics(db: Db, cfg: Cfg): Promise<any[]> {
  const [{ data: topics }, { data: counts }] = await Promise.all([
    db.from("topics").select("id, audio, sort").eq("active", true).order("sort"),
    db.rpc("topic_question_counts"),
  ]);
  const n: Record<string, number> = {};
  for (const c of counts || []) n[c.topic_id] = Number(c.questions) || 0;
  const need = Math.max(cfg.rules.rounds || 7, cfg.rules.minLive || 0);
  return (topics || []).filter((t: any) => !cfg.topics?.off?.[t.id] && (n[t.id] || 0) >= need);
}

// Today's Daily Duel: one topic and the same 3 easy / 3 medium / 1 hard questions for everyone.
export async function ensureDaily(db: Db, cfg: Cfg) {
  const day = new Date().toISOString().slice(0, 10);
  let { data: D } = await db.from("daily_duels").select("*").eq("day", day).maybeSingle();
  if (D) return D;
  const live = (await liveTopics(db, cfg)).filter((t: any) => !t.audio);
  if (!live.length) return null;
  const tid = live[hashStr("daily:" + day) % live.length].id;
  const { data: ranked } = await db.rpc("question_pool", { _topic: tid, _players: [] });
  const ids = pickPack(ranked || [], cfg.rules.rounds || 7, 5).map((q) => q.id);
  await db.from("daily_duels").upsert({ day, topic_id: tid, question_ids: ids }, { onConflict: "day", ignoreDuplicates: true });
  ({ data: D } = await db.from("daily_duels").select("*").eq("day", day).single());
  return D;
}

// A world player for an empty seat: near the player's level, a country not already at the table.
export async function pickWorldBots(db: Db, level: number, count: number, exclude: string[] = []): Promise<Seat[]> {
  const { data } = await db.from("bot_profiles")
    .select("profile_id, skill, speed, profiles!inner(level, country)")
    .eq("kind", "world").eq("active", true)
    .gte("profiles.level", Math.max(1, level - 5)).lte("profiles.level", level + 6)
    .limit(80);
  let pool = shuffled<any>((data || []).filter((b: any) => !exclude.includes(b.profile_id)));
  if (pool.length < count) {
    const { data: any2 } = await db.from("bot_profiles").select("profile_id, skill, speed, profiles!inner(level, country)")
      .eq("kind", "world").eq("active", true).limit(150);
    pool = shuffled<any>((any2 || []).filter((b: any) => !exclude.includes(b.profile_id)));
  }
  const used = new Set<string>(), out: Seat[] = [];
  for (const b of pool) {
    if (out.length >= count) break;
    const cc = b.profiles?.country;
    if (cc && used.has(cc) && pool.length > count * 2) continue;
    used.add(cc);
    out.push({ profile_id: b.profile_id, is_bot: true, bot_skill: b.skill, bot_speed: b.speed });
  }
  return out;
}

export async function computerSeat(db: Db, persona?: string | null): Promise<Seat> {
  let q = db.from("bot_profiles").select("profile_id, skill, speed, persona").eq("kind", "computer").eq("active", true);
  if (persona) q = q.eq("persona", persona);
  const { data } = await q.limit(10);
  const b: any = shuffled<any>(data || [])[0];
  if (!b) fail(500, "bots", "No computer players configured.");
  return { profile_id: b.profile_id, is_bot: true, shown_as_computer: true, bot_skill: b.skill, bot_speed: b.speed };
}

// ------------------------------------------------------------------ load
export async function loadMatch(db: Db, matchId: string) {
  const [{ data: m }, { data: players }] = await Promise.all([
    db.from("matches").select("*").eq("id", matchId).maybeSingle(),
    db.from("match_players").select("*").eq("match_id", matchId).order("seat"),
  ]);
  if (!m) fail(404, "match", "Match not found.");
  return { m, players: players || [] };
}
export function seatOf(players: any[], profileId: string) {
  const p = players.find((x) => x.profile_id === profileId && !x.is_bot);
  if (!p) fail(403, "seat", "You are not in this match.");
  return p.seat as number;
}

// ------------------------------------------------------------------ rounds
export async function getRound(db: Db, m: any, qi: number) {
  const len = m.question_ids.length;
  // floor duels run until a clock is empty: the bank starts over, like floorNext() in the prototype
  if (qi < 0 || (m.mode !== "floor" && qi >= len)) fail(400, "round", "No such question.");
  const qid = m.question_ids[qi % len];
  let [{ data: r }, { data: q }] = await Promise.all([
    db.from("match_rounds").select("*").eq("match_id", m.id).eq("q_index", qi).maybeSingle(),
    db.from("questions").select("*").eq("id", qid).maybeSingle(),
  ]);
  if (!r) {
    await db.from("match_rounds").upsert(
      { match_id: m.id, q_index: qi, question_id: m.question_ids[qi % len], option_order: m.mode === "floor" ? floorOptOrder(m.id, qi) : shuffled([0, 1, 2, 3]) },
      { onConflict: "match_id,q_index", ignoreDuplicates: true },
    );
    ({ data: r } = await db.from("match_rounds").select("*").eq("match_id", m.id).eq("q_index", qi).single());
  }
  if (!q || q.id !== r.question_id) ({ data: q } = await db.from("questions").select("*").eq("id", r.question_id).single());
  return { round: r, q };
}
export function rightPos(order: number[]) { return order.indexOf(0); }
// Floor duels (v2, Dec 2026): the answer order of question qi comes from the match id, so the whole pack can be
// sent ahead without a match_rounds row per question. The key k lets the phone answer a tap at once.
export function floorOptOrder(matchId: string, qi: number) { return shuffled([0, 1, 2, 3], rng(hashStr(matchId + ":" + qi) % 99991 + 1)); }
export function floorKey(matchId: string, qi: number, right: number) { return (right + hashStr(matchId + "#" + qi)) % 4; }
export function questionView(q: any, order: number[]) {
  return {
    id: q.id,
    text: q.question,
    options: order.map((k) => q[ORIG[k]]),
    level: q.level,
    photo_url: q.photo_url,
    photo_type: q.photo_url ? (q.photo_type || "photo_text") : "text",
    photo_alt: q.photo_alt,
    tune: q.tune,
  };
}
export function secOf(m: any, q: any) {
  return secondsFor({ rules: m.rules }, !!m.rules.audio, !!q.photo_url);
}
export function isLast(m: any, qi: number) { return m.mode !== "floor" && qi === m.question_ids.length - 1 && !!m.rules.lastDouble; }

// A computer seat answers question qi (quiz modes). Daily Duel rivals use a seeded run so
// everyone meets the same rival performance that day.
export function botQuizRow(m: any, p: any, qi: number, q: any, order: number[], sentAt: number) {
  const sec = secOf(m, q);
  const seat = { skill: p.bot_skill ?? 0.65, speed: p.bot_speed ?? 4, level: m.rules.botLevel, world: !p.shown_as_computer };
  let ans = botAnswer({ rules: m.rules, bots: { skillAdj: m.rules.skillAdj || 0 } }, seat, q.level, sec, !!m.rules.audio, m.mode === "tutorial");
  if (m.mode === "daily") {
    const r = rng(hashStr(m.rules.dailyKey + ":" + qi) % 99991 + 1), sk = 0.5 + Math.min(0.35, 5 * 0.02), t = 2 + r() * 5;
    ans = { ok: r() < sk, t: t < sec ? Math.round(t * 10) / 10 : null };
  }
  const right = rightPos(order);
  const wrongs = [0, 1, 2, 3].filter((x) => x !== right);
  const choice = ans.t == null ? -1 : ans.ok ? right : wrongs[Math.floor(Math.random() * 3)];
  const ms = ans.t == null ? sec * 1000 : Math.round(ans.t * 1000);
  const correct = choice === right;
  const pts = correct ? qPts({ rules: m.rules }, ms / 1000, sec) * (isLast(m, qi) ? 2 : 1) : 0;
  return {
    match_id: m.id, seat: p.seat, q_index: qi, question_id: q.id,
    sent_at: new Date(sentAt).toISOString(), answered_at: new Date(sentAt + ms).toISOString(),
    choice, correct, ms: ans.t == null ? null : ms, points: pts,
  };
}

// Mark seats that never answered (closed the app, lost signal) as timed out.
export async function landTimeouts(db: Db, m: any, qi: number, q: any) {
  const sec = secOf(m, q), now = Date.now();
  const { data: rows } = await db.from("match_answers").select("*").eq("match_id", m.id).eq("q_index", qi);
  for (const r of rows || []) {
    if (!r.answered_at && now > Date.parse(r.sent_at) + sec * 1000 + GRACE_MS) {
      await db.from("match_answers").update({ answered_at: new Date(Date.parse(r.sent_at) + sec * 1000).toISOString(), choice: -1, correct: false, points: 0 })
        .eq("match_id", m.id).eq("seat", r.seat).eq("q_index", qi).is("answered_at", null);
    }
  }
}

// Totals per seat from the answers that have landed so far.
// all = also the computer seats' answers that have not landed yet (for a player who has already answered).
export async function seatTotals(db: Db, m: any, upTo?: number, all = false) {
  const now = Date.now();
  let q = db.from("match_answers").select("seat, q_index, correct, points, answered_at").eq("match_id", m.id);
  if (upTo != null) q = q.lte("q_index", upTo);
  const { data: rows } = await q;
  const t: Record<number, { score: number; hits: number; rights: number }> = {};
  for (const r of rows || []) {
    if (!r.answered_at || (!all && Date.parse(r.answered_at) > now)) continue;
    const s = (t[r.seat] ||= { score: 0, hits: 0, rights: 0 });
    s.score += r.points || 0;
    if (r.correct) { s.rights++; s.hits += isLast(m, r.q_index) ? 2 : 1; }
  }
  return t;
}

// ------------------------------------------------------------------ finish
// Called when every seat has a landed answer for the last question (quiz modes), when a floor
// clock runs out, or when a player leaves. Safe to call more than once.
// dropSeat = a player whose connection was lost for longer than the pause allows: the duel ends here with the
// scores as they are (a floor duel goes to the player who stayed) and costs that player no league points.
export async function finishMatch(db: Db, cfg: Cfg, matchId: string, opts: { quitSeat?: number; asyncSeat?: number; dropSeat?: number } = {}) {
  const { m, players } = await loadMatch(db, matchId);
  if (m.status === "done" && opts.asyncSeat == null) return { m, players };
  const totals = await seatTotals(db, m);
  const seats = players.map((p: any) => ({ ...p, ...(totals[p.seat] || { score: 0, hits: 0, rights: 0 }) }));
  if (m.mode === "floor") for (const s of seats) { s.score = s.rights; s.hits = s.rights; }

  // winner: hits, then score (quizOver); floor: whoever still has time; a player who leaves loses
  const present = seats.filter((s: any) => s.profile_id && !s.left_early && s.seat !== opts.quitSeat);
  let best = present[0] || seats[0];
  for (const s of present) if (s.hits > best.hits || (s.hits === best.hits && s.score > best.score)) best = s;
  let draw = present.filter((s: any) => s.hits === best.hits && s.score === best.score).length > 1;
  if (m.mode === "floor" && m.floor?.loser != null) { best = seats.find((s: any) => s.seat !== m.floor.loser); draw = false; }
  if (opts.quitSeat != null && present.length === 1) { best = present[0]; draw = false; }
  if (opts.dropSeat != null) {
    await db.from("match_players").update({ dropped: true }).eq("match_id", m.id).eq("seat", opts.dropSeat);
    if (m.mode === "floor") { best = seats.find((s: any) => s.seat !== opts.dropSeat) || best; draw = false; }
  }

  const order = seats.slice().sort((a: any, b: any) => b.score - a.score);
  const computerSeats = seats.filter((s: any) => s.shown_as_computer).length;
  const now = Date.now();
  // a new week starts on the first request after Monday 00:00 UTC, before any points of it are written
  await db.rpc("close_week_if_due");
  const [live, evq] = await Promise.all([
    liveTopics(db, cfg),
    db.from("game_events").select("kind, topic_id, mult").eq("active", true).lte("starts_at", new Date(now).toISOString()).gt("ends_at", new Date(now).toISOString()),
  ]);
  const gameEvents = (evq.data || []) as any[];

  // the seats whose result is decided now
  const decided = opts.asyncSeat != null ? seats.filter((s: any) => s.seat === opts.asyncSeat) : seats;
  for (const s of decided) {
    if (s.finished) continue;
    const pending = opts.asyncSeat != null && !seats.every((x: any) => x.finished || x.seat === s.seat);
    const result = pending ? null : draw ? "draw" : s.seat === best.seat ? "win" : "loss";
    let rewards: any = null;
    if (s.profile_id && !s.is_bot) {
      const { data: log } = await db.from("match_answers").select("question_id, correct, ms, answered_at").eq("match_id", m.id).eq("seat", s.seat).order("q_index");
      const { data: pp } = await db.from("player_private").select("*").eq("profile_id", s.profile_id).single();
      const { data: pr } = await db.from("profiles").select("xp, level, league_points").eq("id", s.profile_id).single();
      const tz = Number(pp.prefs?.tz) || 0;
      const P = loadProgress(cfg, pp.progress), W = { xp: pr.xp, coins: pp.coins, lp: pr.league_points || 0 };
      const tod = cfg.topics.ofDay || (live.length ? live[dayNum(now, tz) % live.length].id : m.topic_id);
      rewards = computeRewards(cfg, P, W, {
        kind: m.mode === "floor" ? "floor" : "quiz", topicId: m.topic_id,
        ranked: ["duel", "floor", "cup"].includes(m.mode) && m.ranked,
        practice: m.mode === "cpu" || m.mode === "practice" || !!m.rules.solo,
        win: result === "win", draw: result === "draw", quit: s.seat === opts.quitSeat || s.left_early, drop: s.seat === opts.dropSeat || s.dropped,
        speed: !!m.rules.speed, topicOfDay: tod,
        score: s.score, rights: s.rights, totalQ: m.mode === "floor" ? (log || []).length : m.question_ids.length,
        seats: seats.length, place: order.findIndex((x: any) => x.seat === s.seat), computerSeats,
        log: (log || []).map((l: any) => ({ id: l.question_id, ok: !!l.correct, t: l.ms == null ? null : l.ms / 1000 })),
        audio: !!m.rules.audio, events: gameEvents,
      }, now, tz);
      if (m.mode === "cup" && result) rewards.cup = await cupStep(db, cfg, m, seats, s, P, W);
      if (m.mode === "daily") {
        await db.from("daily_results").upsert({ day: m.rules.dailyDay, profile_id: s.profile_id, score: s.score, hits: s.hits }, { onConflict: "day,profile_id", ignoreDuplicates: true });
        const { count: total } = await db.from("daily_results").select("*", { count: "exact", head: true }).eq("day", m.rules.dailyDay);
        const { count: better } = await db.from("daily_results").select("*", { count: "exact", head: true }).eq("day", m.rules.dailyDay).gt("hits", s.hits);
        P.daily = { key: m.rules.dailyKey, done: true, rank: (better || 0) + 1, total: total || 1 };
        rewards.daily = P.daily;
      }
      await db.from("player_private").update({ progress: P, coins: W.coins }).eq("profile_id", s.profile_id);
      await db.from("profiles").update({ xp: W.xp, level: levelInfo(W.xp).level, league_points: W.lp || 0 }).eq("id", s.profile_id);
      // seen history, freshest-first picking uses it
      // floor duels can show a question twice (the bank starts over): one row per question
      const seenIds = [...new Set((log || []).map((l: any) => l.question_id as string))];
      const seen = seenIds.map((qid) => ({ profile_id: s.profile_id, question_id: qid, seen_at: new Date().toISOString() }));
      if (seen.length) await db.from("question_seen").upsert(seen, { onConflict: "profile_id,question_id" });
      // how often each question is answered right; after about 30 answers its level follows that
      if (m.mode !== "tutorial") await db.rpc("question_stats_add", { _match: m.id, _seat: s.seat });
    }
    // weekly and all-time boards; a weekly tournament counts the best score of a real duel
    if (s.profile_id) await db.rpc("add_score", {
      _profile: s.profile_id, _topic: m.topic_id, _xp: Math.max(0, Math.round(rewards?.monthXp ?? (s.is_bot ? 60 + s.score : 0))),
      _score: s.score, _best: m.mode === "duel" && m.ranked ? s.score : 0, _win: result === "win",
    });
    await db.from("match_players").update({ finished: true, result, score: s.score, hits: s.hits, rights: s.rights, rewards })
      .eq("match_id", m.id).eq("seat", s.seat);
  }
  const allDone = opts.asyncSeat == null || seats.every((x: any) => x.finished || x.seat === opts.asyncSeat);
  if (allDone) {
    if (opts.asyncSeat != null) {
      // challenges: the first player's result was "sent"; now it is known
      for (const s of seats) if (s.finished && !s.result && s.seat !== opts.asyncSeat) {
        await db.from("match_players").update({ result: draw ? "draw" : s.seat === best.seat ? "win" : "loss" }).eq("match_id", m.id).eq("seat", s.seat);
      }
    }
    await db.from("matches").update({ status: "done", finished_at: new Date().toISOString() }).eq("id", m.id);
    if (m.mode === "challenge") await db.from("challenges").update({ status: "done" }).eq("match_id", m.id);
    await broadcast(db, "match:" + m.id, "finished", { match_id: m.id });
  }
  return loadMatch(db, matchId);
}

// Saturday Quiz Cup: three games at the same table of four; best total wins the cup.
async function cupStep(db: Db, cfg: Cfg, m: any, seats: any[], me: any, P: any, W: any) {
  const cup = P.cup || {};
  cup.games = (cup.games || []).concat([{ match_id: m.id, totals: Object.fromEntries(seats.map((s: any) => [s.profile_id, s.score])) }]);
  P.cup = cup;
  if (cup.games.length < 3) return { game: cup.games.length, of: 3 };
  const sum: Record<string, number> = {};
  for (const g of cup.games) for (const [pid, sc] of Object.entries(g.totals)) sum[pid] = (sum[pid] || 0) + (sc as number);
  const champ = Object.entries(sum).sort((a, b) => b[1] - a[1])[0][0];
  const won = champ === me.profile_id && !!cup.live;
  if (won) { P.stats.cups = (P.stats.cups || 0) + 1; W.coins += cfg.econ.cupCoins; addXp(P, W, cfg.econ.cupXp); }
  // the champions list (Ranks) reads this table
  const { error: hallErr } = await db.from("cup_champions").insert({ day: new Date().toISOString().slice(0, 10), profile_id: champ, table_of: me.profile_id, total: sum[champ] || 0, live: !!cup.live });
  if (hallErr) console.warn("cup champion not stored", hallErr.message);
  P.cup = { done: true, champion: champ, live: cup.live, at: Date.now() };
  return { game: 3, of: 3, champion: champ, won, totals: sum };
}

// ------------------------------------------------------------------ floor duel helpers
export function floorBotTurn(m: any, p: any, qLevels: number[], startQi: number, startAt: number, clockMs: number) {
  // the computer answers until it is right (turn passes) or its clock runs out
  const events: any[] = [];
  let qi = startQi, at = startAt, clock = clockMs, passed = false;
  const seat = { skill: p.bot_skill ?? 0.65, speed: p.bot_speed ?? 4, level: m.rules.botLevel, world: !p.shown_as_computer };
  while (events.length < 40) {
    const a = botFloorAttempt({ rules: m.rules, bots: { skillAdj: m.rules.skillAdj || 0 } }, seat, qLevels[qi - startQi] || 2);
    if (a.ms >= clock) { at += clock; clock = 0; events.push({ qi, ms: null, ok: false, at }); break; }
    clock -= a.ms; at += a.ms;
    events.push({ qi, ms: a.ms, ok: a.ok, at });
    if (a.ok) { at += 650; passed = true; qi++; break; }
    clock -= m.rules.floorPenalty * 1000; at += 900; qi++;
    if (clock <= 0) { clock = 0; break; }
  }
  return { events, qi, at, clock, passed };
}
