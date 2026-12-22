// Two people who look for a duel at the same time must meet: the real matchmaking function on the fake backend
// (scripts/pair-sim.cjs, scripts/fake-backend.cjs), with database latency, on a fast clock.
import { expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

it("pairs everybody who looks for the same topic at the same time, never twice", () => {
  const out = execFileSync(process.execPath, [path.resolve(process.cwd(), "scripts/pair-sim.cjs"), "n=4", "json=1"], { encoding: "utf8" });
  for (const r of JSON.parse(out.trim().split("\n").pop() || "[]")) {
    expect(r.ok, JSON.stringify(r)).toBe("4/4");
    expect(r.errors, JSON.stringify(r)).toEqual([]);
  }
}, 90000);
