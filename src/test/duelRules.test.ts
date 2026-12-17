// The duel rules the server applies (supabase/functions/_shared/rules.ts). Loaded by path at run time:
// the functions are Deno code and are not part of the app's typecheck.
import { beforeAll, describe, expect, it } from "vitest";
import path from "node:path";

type Q = { id: string; level: number; fresh?: boolean };
type Rules = {
  levelPlan(n: number, topicLevel?: number): number[];
  pickPack(pool: Q[], n: number, topicLevel?: number): Q[];
  tLvl(xp: number): number;
  fullCfg(stored: unknown): Record<string, Record<string, number>>;
  loadProgress(cfg: unknown, stored: unknown): unknown;
  computeRewards(cfg: unknown, P: unknown, W: { xp: number; coins: number; lp?: number }, o: Record<string, unknown>, t: number, tz: number): { lp: number; xp: number; coins: number };
  refreshPeriods(cfg: unknown, P: unknown, xp: number, t: number, tz: number): void;
  levelInfo(xp: number): { level: number };
};
let R: Rules;
beforeAll(async () => {
  const file = path.resolve(process.cwd(), "supabase/functions/_shared/rules.ts");
  R = (await import(/* @vite-ignore */ file)) as Rules;
});

const count = (a: number[]) => [1, 2, 3].map((L) => a.filter((x) => x === L).length);
const pool = (n1: number, n2: number, n3: number, fresh = true): Q[] => [
  ...Array.from({ length: n1 }, (_, i) => ({ id: "a" + i, level: 1, fresh })),
  ...Array.from({ length: n2 }, (_, i) => ({ id: "b" + i, level: 2, fresh })),
  ...Array.from({ length: n3 }, (_, i) => ({ id: "c" + i, level: 3, fresh })),
];

describe("question mix per duel", () => {
  const MIX = [[7, 0, 0], [6, 1, 0], [5, 2, 0], [4, 3, 0], [4, 2, 1], [3, 3, 1], [3, 2, 2], [2, 3, 2], [2, 2, 3], [1, 3, 3], [1, 2, 4], [0, 3, 4], [0, 2, 5], [0, 1, 6], [0, 0, 7]];
  it("each of the 15 topic levels has its own mix, from all easy to all hard", () => {
    MIX.forEach((m, i) => expect(count(R.levelPlan(7, i + 1))).toEqual(m));
  });
  it("each level is exactly one step harder than the one before", () => {
    const score = (m: number[]) => (m[1] ?? 0) + 2 * (m[2] ?? 0);
    for (let i = 1; i < 15; i++) expect(score(count(R.levelPlan(7, i + 1))) - score(count(R.levelPlan(7, i)))).toBe(1);
  });
  it("runs easy to hard and ends on the hardest question", () => {
    const pack = R.pickPack(pool(10, 10, 10), 7, 8).map((q) => q.level);
    expect(pack).toEqual([1, 1, 2, 2, 2, 3, 3]);
  });
  it("takes the nearest level when a level runs out", () => {
    const pack = R.pickPack(pool(0, 10, 10), 7, 1).map((q) => q.level);
    expect(pack).toEqual([2, 2, 2, 2, 2, 2, 2]);
  });
  it("uses questions nobody has seen before any seen one", () => {
    const seen = pool(10, 10, 10, false), unseen = pool(4, 3, 0).map((q) => ({ ...q, id: "new-" + q.id }));
    const pack = R.pickPack([...unseen, ...seen], 7, 1);
    expect(pack.every((q) => q.id.startsWith("new-"))).toBe(true);
  });
  it("falls back to seen questions when the topic has no unseen ones left", () => {
    expect(R.pickPack(pool(10, 10, 10, false), 7, 5).map((q) => q.level)).toEqual([1, 1, 1, 1, 2, 2, 3]);
  });
});

describe("topic levels", () => {
  it("go from 1 to 15", () => {
    expect(R.tLvl(0)).toBe(1);
    expect(R.tLvl(1000000)).toBe(15);
    expect(R.tLvl(40 * 196)).toBe(15);
    expect(R.tLvl(40 * 196 - 1)).toBe(14);
  });
});

describe("leaving a duel", () => {
  const outcome = (extra: Record<string, unknown>) => ({
    kind: "quiz", topicId: "t", ranked: true, practice: false, win: false, draw: false, quit: false, speed: false, topicOfDay: "x",
    score: 30, rights: 2, totalQ: 7, seats: 2, place: 1, computerSeats: 0, log: [], audio: false, ...extra,
  });
  const play = (lp: number, extra: Record<string, unknown>, stored: unknown = {}) => {
    const cfg = R.fullCfg(stored), W = { xp: 0, coins: 0, lp };
    const rw = R.computeRewards(cfg, R.loadProgress(cfg, {}), W, outcome(extra), Date.now(), 0);
    return { rw, W };
  };
  it("a normal loss gives +5 league points", () => {
    const { rw, W } = play(40, {});
    expect(rw.lp).toBe(5);
    expect(W.lp).toBe(45);
  });
  it("leaving costs 10 league points", () => {
    const { rw, W } = play(40, { quit: true });
    expect(rw.lp).toBe(-10);
    expect(W.lp).toBe(30);
  });
  it("league points never go below 0", () => {
    const { rw, W } = play(4, { quit: true });
    expect(W.lp).toBe(0);
    expect(rw.lp).toBe(-4);
  });
  it("a lost connection never takes league points away", () => {
    expect(play(100, { drop: true }, { leagues: { loss: -20 } }).rw.lp).toBeGreaterThanOrEqual(0);
    expect(play(100, { drop: true, quit: true }).rw.lp).toBeGreaterThanOrEqual(0);
  });
});

describe("progress and economy", () => {
  const DAY = 864e5, t0 = Date.UTC(2026, 11, 14, 12); // a Monday
  const outcome = (extra: Record<string, unknown> = {}) => ({
    kind: "quiz", topicId: "t", ranked: true, practice: false, win: true, draw: false, quit: false, speed: false, topicOfDay: "x",
    score: 100, rights: 5, totalQ: 7, seats: 2, place: 0, computerSeats: 0, log: [], audio: false, ...extra,
  });
  it("gives every player 3 daily quests and new ones on the next local day", () => {
    const cfg = R.fullCfg({}), P = R.loadProgress(cfg, {}) as { quests: { day: number; list: { id: string }[] } };
    R.refreshPeriods(cfg, P, 5000, t0, 0);
    expect(P.quests.list).toHaveLength(3);
    const day = P.quests.day;
    R.refreshPeriods(cfg, P, 5000, t0 + 11 * 3600e3, 0);          // 23:00 the same day
    expect(P.quests.day).toBe(day);
    R.refreshPeriods(cfg, P, 5000, t0 + 11 * 3600e3, -120);       // already past midnight two hours east
    expect(P.quests.day).toBe(day + 1);
  });
  it("forgives one missed day a week and no more", () => {
    const cfg = R.fullCfg({}), P = R.loadProgress(cfg, {}) as { streak: { count: number } };
    const day = (n: number) => R.computeRewards(cfg, P, { xp: 0, coins: 0, lp: 0 }, outcome(), t0 + n * DAY, 0);
    day(0); day(1);
    expect(P.streak.count).toBe(2);
    day(3);                       // Wednesday missed: the weekly freeze saves the streak
    expect(P.streak.count).toBe(3);
    day(5);                       // Friday missed in the same week: no second freeze
    expect(P.streak.count).toBe(1);
  });
  it("starts a new season pass every 4 weeks", () => {
    const cfg = R.fullCfg({}), P = R.loadProgress(cfg, {}) as { season: { n: number; xp: number; claimed: number[] } };
    R.refreshPeriods(cfg, P, 0, t0, 0);
    const n = P.season.n; P.season.xp = 900; P.season.claimed = [0, 1];
    R.refreshPeriods(cfg, P, 0, t0 + 27 * DAY, 0);
    expect(P.season.n === n || P.season.n === n + 1).toBe(true);
    R.refreshPeriods(cfg, P, 0, t0 + 28 * DAY, 0);
    expect(P.season.n).toBe(n + 1);
    expect(P.season.xp).toBe(0);
    expect(P.season.claimed).toEqual([]);
  });
  it("a themed event multiplies XP or coins, a topic event only in its topic", () => {
    const cfg = R.fullCfg({});
    const run = (events: unknown[], topicId = "t") => R.computeRewards(cfg, R.loadProgress(cfg, {}), { xp: 0, coins: 0, lp: 0 }, outcome({ events, topicId }), t0, 0);
    const plain = run([]);
    expect(run([{ kind: "xp", mult: 2 }]).xp).toBe(plain.xp * 2);
    expect(run([{ kind: "coins", mult: 2 }]).coins).toBe(plain.coins * 2);
    expect(run([{ kind: "topic", topic_id: "t", mult: 2 }]).xp).toBe(plain.xp * 2);
    expect(run([{ kind: "topic", topic_id: "other", mult: 2 }]).xp).toBe(plain.xp);
  });
  it("has no level cap", () => {
    expect(R.levelInfo(5_000_000).level).toBeGreaterThan(500);
  });
});
