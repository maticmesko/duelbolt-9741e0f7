import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Usernames are checked on the server (SQL function name_blocked); the game repeats the same lists as a first pass.
// The two must not drift apart, and the reserved names the owner listed must be in them.
const words = (src: string, re: RegExp) => [...(src.match(re)?.[1] ?? "").matchAll(/'([a-z]+)'/g)].map((m) => m[1]).sort();
const game = readFileSync(join(__dirname, "../game/Game.tsx"), "utf8");
const dir = join(__dirname, "../../drizzle/migrations");
const sql = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((f) => readFileSync(join(dir, f), "utf8")).filter((t) => t.includes("function public.name_blocked")).pop() ?? "";
const fn = sql.slice(sql.lastIndexOf("function public.name_blocked"));

describe("username filter", () => {
  const strong = words(game, /var NAME_STRONG = \[([\s\S]*?)\];/), short = words(game, /var NAME_SHORT = \[([\s\S]*?)\];/);
  it("the game's lists match the server's", () => {
    expect(new Set(strong)).toEqual(new Set(words(fn, /strong text\[\] := array\[([\s\S]*?)\];/)));
    expect(new Set(short)).toEqual(new Set(words(fn, /short\s+text\[\] := array\[([\s\S]*?)\];/)));
  });
  it("reserves admin, duelbolt, support, moderator, official, info, help and staff", () => {
    for (const w of ["admin", "duelbolt", "support", "moderator", "official", "staff"]) expect(strong).toContain(w);
    for (const w of ["info", "help"]) expect(short).toContain(w);
  });
});
