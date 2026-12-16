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
  computeRewards(cfg: unknown, P: unknown, W: { xp: number; coins: number }, o: Record<string, unknown>, t: number, tz: number): { lp: number };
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
  it("topic level 1–3 plays 4 easy, 2 medium, 1 hard", () => {
    for (const lv of [1, 2, 3]) expect(count(R.levelPlan(7, lv))).toEqual([4, 2, 1]);
  });
  it("topic level 4–6 plays 3 easy, 3 medium, 1 hard", () => {
    for (const lv of [4, 5, 6]) expect(count(R.levelPlan(7, lv))).toEqual([3, 3, 1]);
  });
  it("topic level 7–10 plays 2 easy, 3 medium, 2 hard", () => {
    for (const lv of [7, 8, 9, 10]) expect(count(R.levelPlan(7, lv))).toEqual([2, 3, 2]);
  });
  it("runs easy to hard and ends on the hardest question", () => {
    const pack = R.pickPack(pool(10, 10, 10), 7, 8).map((q) => q.level);
    expect(pack).toEqual([1, 1, 2, 2, 2, 3, 3]);
  });
  it("takes the nearest level when a level runs out", () => {
    const pack = R.pickPack(pool(10, 10, 0), 7, 1).map((q) => q.level);
    expect(pack).toEqual([1, 1, 1, 1, 2, 2, 2]);
  });
  it("uses questions nobody has seen before any seen one", () => {
    const seen = pool(10, 10, 10, false), unseen = pool(4, 3, 0).map((q) => ({ ...q, id: "new-" + q.id }));
    const pack = R.pickPack([...unseen, ...seen], 7, 1);
    expect(pack.every((q) => q.id.startsWith("new-"))).toBe(true);
  });
  it("falls back to seen questions when the topic has no unseen ones left", () => {
    expect(R.pickPack(pool(10, 10, 10, false), 7, 5).map((q) => q.level)).toEqual([1, 1, 1, 2, 2, 2, 3]);
  });
});

describe("topic levels", () => {
  it("go from 1 to 10", () => {
    expect(R.tLvl(0)).toBe(1);
    expect(R.tLvl(1000000)).toBe(10);
  });
});

describe("leaving a duel", () => {
  const outcome = (extra: Record<string, unknown>) => ({
    kind: "quiz", topicId: "t", ranked: true, practice: false, win: false, draw: false, quit: false, speed: false, topicOfDay: "x",
    score: 30, rights: 2, totalQ: 7, seats: 2, place: 1, computerSeats: 0, log: [], audio: false, ...extra,
  });
  it("counts in the league exactly like a normal loss", () => {
    const cfg = R.fullCfg({});
    const lost = R.computeRewards(cfg, R.loadProgress(cfg, {}), { xp: 0, coins: 0 }, outcome({}), Date.now(), 0);
    const left = R.computeRewards(cfg, R.loadProgress(cfg, {}), { xp: 0, coins: 0 }, outcome({ quit: true }), Date.now(), 0);
    expect(left.lp).toBe(lost.lp);
  });
  it("a lost connection never takes league points away", () => {
    const cfg = R.fullCfg({ leagues: { loss: -20 } });
    const P = R.loadProgress(cfg, { season: { lp: 100 } });
    expect(R.computeRewards(cfg, P, { xp: 0, coins: 0 }, outcome({ drop: true }), Date.now(), 0).lp).toBeGreaterThanOrEqual(0);
  });
});
