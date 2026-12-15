import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  const state = { session: null as null | { user: { id: string } }, serverPrefs: {} as Record<string, unknown>, linkError: null as null | { code: string; message: string; status: number } };
  const signInAnonymously = vi.fn(async () => {
    await new Promise((r) => setTimeout(r, 5));
    state.session = { user: { id: "guest" } };
    return { data: { session: state.session }, error: null };
  });
  const rpc = vi.fn(async (name: string) => ({
    data: name === "my_state" ? { profile: {}, private: { prefs: { ...state.serverPrefs } } } : null, error: null, status: 200,
  }));
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: state.session } }),
      signInAnonymously,
      updateUser: async () => ({ data: {}, error: state.linkError }),
    },
    rpc,
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { cfg: {} } }) }) }) }),
  };
  return { state, signInAnonymously, rpc, supabase };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: h.supabase }));
import { boot, linkEmail, mergePrefs } from "@/game/net";

beforeEach(() => {
  h.state.session = null; h.state.serverPrefs = {}; h.state.linkError = null;
  h.signInAnonymously.mockClear(); h.rpc.mockClear();
  (globalThis as unknown as Record<string, unknown>)["__duelboltSession"] = null;
});

describe("guest sign-in at start-up", () => {
  it("creates one guest user when the game starts twice at the same moment", async () => {
    await Promise.all([boot(), boot()]);
    await boot();
    expect(h.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(h.rpc.mock.calls.filter((c) => c[0] === "ensure_profile")).toHaveLength(1);
  });
});

describe("settings changed before the start-up sync finishes", () => {
  it("keeps the player's change and takes the rest from the server", () => {
    const before = { sound: true, music: true, motion: true };
    const now = { sound: true, music: true, motion: false };
    expect(mergePrefs({ sound: false, music: true, motion: true, theme: "light" }, before, now))
      .toEqual({ sound: false, music: true, motion: false, theme: "light" });
  });
});

describe("error messages", () => {
  it("never shows the backend's own error text", async () => {
    h.state.session = { user: { id: "guest" } };
    h.state.linkError = { code: "manual_linking_disabled", message: "Manual linking is disabled", status: 404 };
    await expect(linkEmail("a@b.co")).rejects.toMatchObject({ message: "Something went wrong. Try again." });
    h.state.linkError = { code: "email_exists", message: "A user with this email address has already been registered", status: 422 };
    await expect(linkEmail("a@b.co")).rejects.toMatchObject({ message: "That email is already used by another account." });
  });
});
