// DUELBOLT game rules on the server. Every function here is a port of the
// prototype (Main.dc.html) with the same numbers, so a match scored here gives
// exactly what the prototype gave on the device.
// deno-lint-ignore-file no-explicit-any
import { GAME } from "./data.ts";

export type Cfg = any;
export type Progress = any;

// ---------------------------------------------------------------- config
export function deepMerge(a: any, b: any): any {
  const o = JSON.parse(JSON.stringify(a));
  if (!b) return o;
  for (const k of Object.keys(b)) {
    if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && o[k] && typeof o[k] === "object") o[k] = deepMerge(o[k], b[k]);
    else o[k] = b[k];
  }
  return o;
}
export function fullCfg(stored: any): Cfg {
  return deepMerge(GAME.CFG_DEFAULTS, stored || {});
}

// ---------------------------------------------------------------- random
export function hashStr(s: string): number {
  let h = 2166136261;
  s = String(s || "");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled<T>(a: T[], r: () => number = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
  return b;
}

// ---------------------------------------------------------------- calendar (player's local day, like the prototype)
// tz = the browser's Date.getTimezoneOffset(), stored in prefs.tz (Ljubljana: -60 in winter, -120 in summer)
export function localMs(t: number, tz: number) { return t - (Math.max(-840, Math.min(840, tz || 0))) * 60000; }
export function dayNum(t: number, tz: number) { return Math.floor(localMs(t, tz) / 864e5); }
export function weekNum(t: number, tz: number) { const dn = dayNum(t, tz), dow = new Date(localMs(t, tz)).getUTCDay(); return dn - ((dow + 6) % 7); }
export function events(cfg: Cfg, t: number, tz: number) {
  const d = new Date(localMs(t, tz)), dow = d.getUTCDay(), h = d.getUTCHours();
  return {
    chaosLive: !!cfg.events.chaos && (dow === 5 || dow === 6 || dow === 0),
    cupLive: !!cfg.events.cup && dow === +cfg.events.cupDay && h >= cfg.events.cupStart && h < cfg.events.cupEnd,
  };
}

// ---------------------------------------------------------------- levels
export function levelInfo(xp: number) {
  let lvl = 1, need = 100, left = xp || 0;
  while (left >= need) { left -= need; lvl++; need = 100 + 25 * (lvl - 1); }
  return { level: lvl, into: left, need, pct: Math.round(100 * left / need) };
}
// topic level, 1–10
export function tLvl(xp: number) { return Math.min(15, Math.floor(Math.sqrt((xp || 0) / 40)) + 1); }
export function leagueOf(lp: number) {
  let l: any = GAME.LEAGUES[0];
  for (const x of GAME.LEAGUES) if (lp >= x.min) l = x;
  return l;
}

// ---------------------------------------------------------------- question picking (pickPack / floorOrder)
export type Ranked = { id: string; level: number; fresh?: boolean };
// How many easy / medium / hard questions a 7-question duel has, by the lower topic level at the table (15 levels, v5d).
// Each level moves one question one step harder: level 1 is all easy, level 15 all hard.
export const MIX15: number[][] = [
  [7, 0, 0], [6, 1, 0], [5, 2, 0], [4, 3, 0], [4, 2, 1], [3, 3, 1], [3, 2, 2], [2, 3, 2],
  [2, 2, 3], [1, 3, 3], [1, 2, 4], [0, 3, 4], [0, 2, 5], [0, 1, 6], [0, 0, 7],
];
export function mixFor(topicLevel: number): number[] {
  return MIX15[Math.min(15, Math.max(1, Math.round(topicLevel || 1))) - 1];
}
export function levelPlan(n: number, topicLevel = 1): number[] {
  const mx = mixFor(topicLevel), out: number[] = [];
  // other lengths than 7 keep the same proportions
  const n3 = Math.round(n * mx[2] / 7), n2 = Math.min(n - n3, Math.round(n * mx[1] / 7)), n1 = n - n2 - n3;
  for (let i = 0; i < n1; i++) out.push(1);
  for (let i = 0; i < n2; i++) out.push(2);
  for (let i = 0; i < n3; i++) out.push(3);
  return out;
}
// ranked = question_pool() output: questions nobody at the table has seen first, then the ones seen longest ago.
// Unseen questions go first; when a level has none left, the nearest level is used (the easier one when both are
// as near). The pack runs easy to hard, so the last (double) question is the hardest.
export function pickPack(ranked: Ranked[], n: number, topicLevel = 1): Ranked[] {
  const plan = levelPlan(Math.min(n, ranked.length), topicLevel), used: Record<string, boolean> = {}, out: Ranked[] = [];
  const lv = (q: Ranked) => Math.min(3, Math.max(1, q.level || 2));
  for (const L of plan) {
    let pick: Ranked | undefined;
    for (const freshOnly of [true, false]) {
      for (let dist = 0; dist <= 2 && !pick; dist++) {
        const c = ranked.filter((q) => !used[q.id] && (!freshOnly || q.fresh !== false) && Math.abs(lv(q) - L) === dist);
        if (c.length) pick = c.find((q) => lv(q) <= L) || c[0];
      }
      if (pick) break;
    }
    if (pick) { used[pick.id] = true; out.push(pick); }
  }
  return out.sort((x, y) => lv(x) - lv(y));
}
export function floorOrder(ranked: Ranked[]): Ranked[] {
  const by: Record<number, Ranked[]> = { 1: [], 2: [], 3: [] };
  for (const q of ranked) by[Math.min(3, Math.max(1, q.level || 2))].push(q);
  const out: Ranked[] = [];
  const take = (L: number, k: number) => { for (let i = 0; i < k && by[L].length; i++) out.push(by[L].shift()!); };
  take(1, 3); take(2, 5);
  while (by[1].length + by[2].length + by[3].length) { take(2, 1); take(3, 2); if (!by[2].length && !by[3].length) take(1, 3); }
  return out;
}

// ---------------------------------------------------------------- scoring
export function qPts(cfg: Cfg, tSec: number, sec: number) {
  const R = cfg.rules;
  return Math.round(R.minPts + (R.maxPts - R.minPts) * Math.max(0, 1 - tSec / sec));
}
export function secondsFor(cfg: Cfg, audioTopic: boolean, hasPhoto: boolean) {
  return (audioTopic ? cfg.rules.audioSec : cfg.rules.qSec) + (hasPhoto ? (cfg.rules.photoSec || 0) : 0);
}

// ---------------------------------------------------------------- computer players (botQ + nextQ + floorBot)
export type BotSeat = { skill: number; speed: number; level?: "easy" | "normal" | "hard"; world?: boolean };
export function botQuality(cfg: Cfg, b: BotSeat, tutorial = false) {
  let sk = b.skill, sp = b.speed;
  if (!b.world) {
    const lv = b.level || "normal";
    sk += (lv === "easy" ? -0.15 : lv === "hard" ? 0.1 : 0) + (cfg.bots.skillAdj || 0) / 100;
    sp += lv === "easy" ? 1.2 : lv === "hard" ? -0.8 : 0;
  }
  if (tutorial) { sk = 0.45; sp = Math.max(sp, 6); }
  return { skill: Math.max(0.15, Math.min(0.96, sk)), speed: Math.max(1.2, sp) };
}
// One quiz answer: seconds taken (or null when the time runs out) and whether it is right.
export function botAnswer(cfg: Cfg, b: BotSeat, qLevel: number, sec: number, audio: boolean, tutorial = false) {
  const q = botQuality(cfg, b, tutorial), sk = q.skill - (qLevel - 2) * 0.08;
  const t = Math.max(0.8, q.speed + (Math.random() + Math.random() - 1) * 1.6 + (audio ? 2 : 0));
  return { t: t < sec ? Math.round(t * 1000) / 1000 : null, ok: Math.random() < sk };
}
// One floor-duel attempt.
export function botFloorAttempt(cfg: Cfg, b: BotSeat, qLevel: number) {
  const q = botQuality(cfg, b), sk = q.skill - (qLevel - 2) * 0.08;
  const t = Math.max(0.9, q.speed * 0.7 + (Math.random() + Math.random() - 1) * 1.2);
  return { ms: Math.round(t * 1000), ok: Math.random() < sk };
}

// ---------------------------------------------------------------- the player's progress (server-owned part of the prototype profile)
export function newProgress(cfg: Cfg) {
  return {
    v: 1,
    owned: { back: ["midnight"], table: ["midnight"], emote: GAME.BASE_EMOTES.slice(), fx: ["confetti"] },
    eq: { back: "midnight", table: "midnight", fx: "confetti" },
    stats: { games: 0, wins: 0, catches: 0, bestChain: 0, jumps: 0, cups: 0, twists: 0 },
    quests: { day: -1, list: [] as any[] }, streak: { count: 0, last: -1, freezeWeek: -1, claimed: [] as number[] },
    season: { n: 0, xp: 0, lp: 0, claimed: [] as number[] }, week: { n: 0, score: 0 },
    ads: { day: -1, n: 0 }, sinceAd: 0, tx: {}, best: {}, played: {}, done: {}, tours: {}, welcomeGift: false,
    startCoins: cfg.econ.startCoins,
  };
}
function fill(base: any, saved: any): any {
  for (const k of Object.keys(saved || {})) {
    const dv = base[k], sv = saved[k];
    if (sv == null) continue;
    if (Array.isArray(dv)) { if (Array.isArray(sv)) base[k] = sv; continue; }
    if (dv && typeof dv === "object") { if (sv && typeof sv === "object" && !Array.isArray(sv)) base[k] = fill(Object.assign({}, dv), sv); continue; }
    if (dv != null && typeof dv !== typeof sv) continue;
    base[k] = sv;
  }
  return base;
}
export function loadProgress(cfg: Cfg, stored: any) { return fill(newProgress(cfg), stored || {}); }

// refreshPeriods(): daily quests, season, week, streak decay
export function questDefs(cfg: Cfg): any[] {
  return (GAME.QUEST_POOL as any[]).map((q) => ({ ...q, r: cfg.quests.rewards[q.id] != null ? cfg.quests.rewards[q.id] : q.r, off: !!cfg.quests.off[q.id] }));
}
export function refreshPeriods(cfg: Cfg, P: Progress, xp: number, t: number, tz: number) {
  const dn = dayNum(t, tz);
  if (P.quests.day !== dn) {
    const beg = levelInfo(xp || 0).level < GAME.BEGINNER_LEVEL, r = rng(dn * 31 + 7);
    const pool = questDefs(cfg).filter((q) => !q.off && (beg ? q.beg || q.id === "win1" : !q.beg));
    const pick = shuffled(pool, r).slice(0, 3);
    if (beg && !pick.some((q) => q.id === "b_play2")) {
      const bp = questDefs(cfg).find((q) => q.id === "b_play2" && !q.off);
      if (bp) pick[2] = bp;
    }
    P.quests = { day: dn, list: pick.map((q) => ({ id: q.id, progress: 0, claimed: false })) };
  }
  const sn = Math.floor((dn - GAME.SEASON_EPOCH) / 28) + 1;
  // a new free season pass every 4 weeks; league points are weekly and live in profiles.league_points
  if (P.season.n !== sn) P.season = { n: sn, xp: 0, lp: 0, claimed: [] };
  const wk = weekNum(t, tz);
  if (P.week.n !== wk) P.week = { n: wk, score: 0 };
  if (P.streak.last >= 0 && dn - P.streak.last > 2) { P.streak.count = 0; P.streak.claimed = []; }
  // one missed day is forgiven once a week; with this week's freeze already used the streak is over
  if (P.streak.last >= 0 && dn - P.streak.last === 2 && P.streak.freezeWeek === wk) { P.streak.count = 0; P.streak.claimed = []; }
}

// Wallet = the columns that live outside progress (profiles.xp, player_private.coins).
// lp = league points of the running week (profiles.league_points)
export type Wallet = { xp: number; coins: number; lp?: number };

export function rewardLabel(r: any): string {
  if (!r) return "";
  if (r.coins) return "+" + r.coins + " coins";
  const it = itemOf(r.kind, r.id);
  return it ? (it.name || it.t || r.id) : r.id;
}
export function itemOf(kind: string, id: string): any {
  const list = (GAME.CATALOG as any)[kind] || [];
  return list.find((x: any) => x.id === id) || null;
}
export function grant(P: Progress, W: Wallet, r: any): string {
  if (!r) return "";
  if (r.coins) W.coins += r.coins;
  else if (r.kind && P.owned[r.kind] && P.owned[r.kind].indexOf(r.id) < 0) P.owned[r.kind].push(r.id);
  return rewardLabel(r);
}
export function addXp(P: Progress, W: Wallet, xp: number) {
  const before = levelInfo(W.xp).level;
  W.xp += xp; P.season.xp += xp; P.week.score += xp;
  const after = levelInfo(W.xp).level;
  const labels: string[] = [];
  for (let L = before + 1; L <= after; L++) labels.push(grant(P, W, (GAME.LEVEL_REWARDS as any)[L] || { coins: 100 }));
  return after > before ? { level: after, reward: labels.join(", ") } : null;
}

// computeRewards(): the result screen numbers, applied to progress + wallet.
export type MatchOutcome = {
  kind: "quiz" | "floor";
  topicId: string;
  ranked: boolean;          // online duel, floor duel, cup
  practice: boolean;        // vs Computer, practice
  win: boolean; draw: boolean; quit: boolean;
  drop?: boolean;           // the connection was lost for too long: the duel ended, the league is left alone
  speed: boolean;           // Speed Weekend lobby (chaos multiplier)
  topicOfDay: string;
  score: number; rights: number; totalQ: number; seats: number; place: number;
  computerSeats: number;    // seats shown with a BOT tag (vs Computer, room computer seats)
  log: { id: string; ok: boolean; t: number | null }[];
  audio: boolean;
  events?: GameEvent[];     // themed events running now (game_events)
};
export type GameEvent = { kind: "xp" | "coins" | "topic"; topic_id?: string | null; mult: number };
// What the running events multiply for a game in this topic.
export function eventMults(evs: GameEvent[] | undefined, topicId: string) {
  let xp = 1, coins = 1;
  for (const e of evs || []) {
    const m = Math.max(1, Math.min(5, Number(e.mult) || 1));
    if (e.kind === "xp") xp *= m;
    else if (e.kind === "coins") coins *= m;
    else if (e.kind === "topic" && e.topic_id === topicId) xp *= m;
  }
  return { xp, coins };
}
export function computeRewards(cfg: Cfg, P: Progress, W: Wallet, o: MatchOutcome, t: number, tz: number) {
  refreshPeriods(cfg, P, W.xp, t, tz);
  const EC = cfg.econ;
  const correct = o.rights, perfect = o.kind === "quiz" && correct === o.totalQ;
  const fast = o.kind === "quiz" ? o.log.filter((l) => l.ok && l.t != null && l.t < 2).length : 0;
  const match = o.kind === "floor" ? o.rights * 15 : o.score, finish = o.quit ? 0 : EC.xpBase, victory = o.win ? EC.xpWin : 0;
  let xp = match + finish + victory + correct * (EC.xpCorrect || 0);
  const EM = eventMults(o.events, o.topicId);
  const mult = (o.speed ? cfg.events.chaosMult : 1) * (o.topicId === o.topicOfDay ? EC.topicDayMult : 1) * EM.xp;
  xp = Math.round(xp * mult);
  let coins = Math.round((EC.coinBase + (o.win ? EC.coinWin : 0) + (perfect ? EC.perfectCoins : 0)) * EM.coins);
  if (o.practice) { xp = Math.round(xp * EC.practicePct / 100); coins = Math.round(coins * EC.practiceCoinPct / 100); }
  let lp = 0, half = false;
  if (o.ranked) {
    lp = Math.max(0, o.win ? cfg.leagues.win : (o.place === 1 && o.seats > 2 ? cfg.leagues.second : cfg.leagues.loss));
    if (o.computerSeats >= 2 && cfg.leagues.botHalf) { lp = Math.round(lp / 2); half = true; }
    // leaving a duel costs league points (never below zero); a lost connection never does
    if (o.quit && !o.drop && !o.win) { lp = -Math.max(0, cfg.rules.exitLp || 0); half = false; }
  }
  const dnp = dayNum(t, tz);
  P.played = P.played || {};
  const newTopic = !(P.played[dnp] || []).some((x: string) => x === o.topicId);
  const metrics: Record<string, number> = {
    games: 1, wins: o.win ? 1 : 0, correct, fast,
    fast5: o.kind === "quiz" ? o.log.filter((l) => l.ok && l.t != null && l.t < 5).length : 0,
    floor: o.kind === "floor" ? 1 : 0, tune: o.audio ? 1 : 0, topics: newTopic ? 1 : 0, perfect: perfect ? 1 : 0,
  };
  const done: { t: string }[] = [];
  W.coins += coins; P.week.score += o.score; P.sinceAd = (P.sinceAd || 0) + 1;
  const levelUp = addXp(P, W, xp);
  const dl: string[] = (P.done[o.topicId] || []); let newQs = 0;
  for (const l of o.log) if (l.ok && l.id && dl.indexOf(l.id) < 0) { dl.push(l.id); newQs++; }
  P.done[o.topicId] = dl;
  const tb = tLvl(P.tx[o.topicId]); P.tx[o.topicId] = (P.tx[o.topicId] || 0) + xp;
  const topicLevelUp = tLvl(P.tx[o.topicId]) > tb ? tLvl(P.tx[o.topicId]) : 0;
  if (!P.best[o.topicId] || o.score > P.best[o.topicId]) P.best[o.topicId] = o.score;
  P.played[dnp] = (P.played[dnp] || []).concat(newTopic ? [o.topicId] : []);
  for (const k of Object.keys(P.played)) if (+k < dnp - 2) delete P.played[k];
  if (o.ranked) { const lp0 = W.lp || 0; W.lp = Math.max(0, lp0 + lp); lp = W.lp - lp0; }
  const S0 = P.stats;
  S0.games++; if (o.win) S0.wins++;
  S0.correct = (S0.correct || 0) + correct;
  S0.answered = (S0.answered || 0) + (o.kind === "quiz" ? o.totalQ : o.log.length);
  if (perfect) S0.perfect = (S0.perfect || 0) + 1;
  if (o.kind === "floor") S0.floor = (S0.floor || 0) + 1;
  if (o.kind === "floor" && o.win) S0.floorWins = (S0.floorWins || 0) + 1;
  S0.bestScore = Math.max(S0.bestScore || 0, o.kind === "quiz" ? o.score : 0);
  for (const q of P.quests.list) {
    const def: any = questDefs(cfg).find((x) => x.id === q.id);
    if (!def || q.progress >= def.goal || !o.ranked) continue;
    q.progress = Math.min(def.goal, q.progress + (metrics[def.m] || 0));
    if (q.progress >= def.goal) done.push({ t: def.t });
  }
  const S = P.streak;
  if (S.last !== dnp) {
    if (S.last === dnp - 1) S.count++;
    else if (S.last === dnp - 2 && S.freezeWeek !== weekNum(t, tz)) { S.count++; S.freezeWeek = weekNum(t, tz); }
    else { S.count = 1; S.claimed = []; }
    S.last = dnp;
  }
  // v5c: something after every finished duel, also a lost one: a chest of coins, the daily goal (3 duels) and topic mastery
  const PX: any = P; let chest = 0, goalBonus = 0;
  if (!o.quit && !o.practice) {
    const h = (Math.floor(t / 1000) * 2654435761 + o.score * 40503) >>> 0;
    chest = Math.round((o.win ? 10 + h % 21 : 5 + h % 16) * EM.coins); W.coins += chest;
  }
  if (!PX.goal || PX.goal.day !== dnp) PX.goal = { day: dnp, n: 0, paid: false };
  if (!o.quit) PX.goal.n++;
  const GOAL_N = 3, GOAL_COINS = 50;
  if (PX.goal.n >= GOAL_N && !PX.goal.paid) { PX.goal.paid = true; goalBonus = GOAL_COINS; W.coins += goalBonus; }
  const MT = [25, 100, 250], mN = dl.length, mTier = MT.filter((x) => mN >= x).length;
  const info = levelInfo(W.xp);
  return {
    chest, goal: { n: Math.min(PX.goal.n, GOAL_N), of: GOAL_N, bonus: goalBonus, done: PX.goal.n >= GOAL_N },
    mastery: { tier: mTier, n: mN, next: MT[mTier] || 0, prev: mTier ? MT[mTier - 1] : 0 },
    xp, coins, lp, half, practice: o.practice, ranked: o.ranked, level: info.level, pct: info.pct, into: info.into, need: info.need,
    quests: done, mult, perfect, correct, match, finish, victory, newQs, practiceMult: o.practice ? EC.practicePct : 100,
    levelUp, topicLevelUp, monthXp: xp,
  };
}
