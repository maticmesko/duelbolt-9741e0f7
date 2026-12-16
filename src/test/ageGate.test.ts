import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// The age gate asks for the birth year only. Under 13 cannot play; 13-14 is the "under 15" band (no ads, no analytics); 15+ is the adult band.
// Game.tsx is a 1:1 port that cannot be imported in a test, so the rule is taken from its source.
const game = readFileSync(join(__dirname, "../game/Game.tsx"), "utf8");
const body = game.match(/\n  ageBand\(year, bday\) \{(.*)\}\n/)?.[1] ?? "";
const ageBand = new Function("year", "bday", body) as (year: string, bday: boolean | null) => { age: string | null; ask: boolean };

describe("age gate", () => {
  beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-16T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });

  it("stops players under 13", () => {
    expect(ageBand("2014", null).age).toBe("no");
    expect(ageBand("2020", null).age).toBe("no");
    expect(ageBand("2013", false).age).toBe("no"); // turns 13 later this year
  });
  it("puts 13 and 14 year olds in the under-15 band", () => {
    expect(ageBand("2013", true).age).toBe("child");
    expect(ageBand("2012", null).age).toBe("child");
    expect(ageBand("2011", false).age).toBe("child"); // turns 15 later this year
  });
  it("lets 15 and older choose", () => {
    expect(ageBand("2011", true).age).toBe("adult");
    expect(ageBand("2010", null).age).toBe("adult");
    expect(ageBand("1960", null).age).toBe("adult");
  });
  it("asks about the birthday only when the year alone cannot tell", () => {
    expect(ageBand("2013", null)).toEqual({ age: null, ask: true });
    expect(ageBand("2011", null)).toEqual({ age: null, ask: true });
    expect(ageBand("2012", null).ask).toBe(false);
  });
  it("needs a real year", () => {
    for (const y of ["", "20", "1899", "2027", "abcd"]) expect(ageBand(y, null).age).toBeNull();
  });
});
