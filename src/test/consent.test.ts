import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { consentUpdate } from "@/game/net";

type W = { gtag?: (...a: unknown[]) => void };

describe("consent update sent to Google Consent Mode", () => {
  afterEach(() => { delete (window as W).gtag; });

  it("grants only what a 15+ player said yes to", () => {
    const gtag = vi.fn(); (window as W).gtag = gtag;
    consentUpdate(true, true, false);
    expect(gtag).toHaveBeenCalledWith("consent", "update", {
      ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "denied",
    });
  });

  it("keeps everything denied under 15, whatever was ticked", () => {
    const gtag = vi.fn(); (window as W).gtag = gtag;
    consentUpdate(false, true, true);
    expect(gtag).toHaveBeenCalledWith("consent", "update", {
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied",
    });
  });
});
