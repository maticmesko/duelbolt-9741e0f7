// Floor duel v2: the game's floor code against a copy of the server rules, on a virtual clock (scripts/floor-sim.cjs).
// Every duel must end, with the same loser on the server and on both phones, also with slow networks, lost realtime
// messages, no realtime at all, and one phone starting several seconds later.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

const SIM = path.resolve(process.cwd(), "scripts/floor-sim.cjs");
function sim(args: string[]) {
  const out = execFileSync(process.execPath, [SIM, ...args], { encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").pop() || "{}");
}

describe("floor duel v2 (simulated)", () => {
  const cases = [
    ["mode=pvp", "drop=0", "lat=80"], ["mode=pvp", "drop=0.3", "lat=300", "jit=150"], ["mode=pvp", "drop=0.2", "lat=700", "jit=400"],
    ["mode=pvp", "rt=0", "lat=200"], ["mode=pvp", "drop=0.1", "lat=200", "bdelay=6000"],
    ["mode=bot", "lat=80"], ["mode=bot", "lat=700", "jit=400"],
  ];
  for (const c of cases) {
    it(c.join(" "), () => {
      for (const seed of [1, 2, 3, 4]) {
        const r = sim(["seed=" + seed, ...c]);
        expect(r.OK, JSON.stringify(r)).toBe(true);
        expect(r.fails, JSON.stringify(r)).toEqual([]);
        expect(r.clamps).toBe(0);
        // the phones end with the server's clocks
        expect(Math.abs(r.aLocal[0] - r.srvClocks[0] / 1000)).toBeLessThan(0.05);
        if (r.bLocal) expect(Math.abs(r.bLocal[0] - r.srvClocks[1] / 1000)).toBeLessThan(0.05);
      }
    });
  }
});
