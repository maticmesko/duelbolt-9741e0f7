// DUELBOLT · email notifications (Resend through the connector gateway).
// OFF until cfg.notify.email is switched on and the sending domain exists; nothing is sent, and no secret is needed, before that.
// Only players who added an email to their account get one, and they can turn it off (prefs.mailCh = false).
// deno-lint-ignore-file no-explicit-any
import type { Db } from "./supa.ts";
import { mailChallenge as tplChallenge } from "./mailTemplates.ts";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";
const FROM = "DUELBOLT <play@duelbolt.app>";
const SITE = "https://duelbolt.app";
const esc = (t: string) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as any)[c]);

export function emailOn(cfg: any): boolean {
  return !!(cfg && cfg.notify && cfg.notify.email === true) && !!Deno.env.get("LOVABLE_API_KEY") && !!Deno.env.get("RESEND_API_KEY");
}

// "X challenged you": never throws, a failed email must not fail the challenge.
export async function mailChallenge(db: Db, cfg: any, toProfileId: string, fromName: string, topicName: string, code: string, topicId = "") {
  try {
    if (!emailOn(cfg)) return;
    const { data: p } = await db.from("profiles").select("user_id, username").eq("id", toProfileId).maybeSingle();
    if (!p?.user_id) return;
    const { data: pv } = await db.from("player_private").select("prefs, banned").eq("profile_id", toProfileId).maybeSingle();
    if (pv?.banned || (pv?.prefs && pv.prefs.mailCh === false)) return;
    const { data: u } = await (db as any).auth.admin.getUserById(p.user_id);
    const email = u?.user?.email, confirmed = u?.user?.email_confirmed_at;
    if (!email || !confirmed) return;
    const link = `${SITE}/c/${encodeURIComponent(code)}`;
    const T = tplChallenge({ from: fromName, topicId, topic: topicName, link, settings: SITE });
    const subject = T.subject, html = T.html, text = T.text;
    const res = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": Deno.env.get("RESEND_API_KEY")!,
      },
      body: JSON.stringify({ from: FROM, to: [email], subject, html, text }),
    });
    if (!res.ok) console.error(`challenge email failed [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("challenge email failed", e);
  }
}

// Help & support: a copy of the request to the support inbox. Never throws: the request is already stored for the admin.
const SUPPORT_TO = "info@duelbolt.app";
export async function mailSupport(cfg: any, r: { topic: string; message: string; email: string; username: string }) {
  try {
    if (!emailOn(cfg)) return;
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0E1433">
<p><b>Topic:</b> ${esc(r.topic)}<br><b>Player:</b> ${esc(r.username || "-")}<br><b>Reply to:</b> ${esc(r.email || "no email given")}</p>
<p style="white-space:pre-wrap">${esc(r.message)}</p></div>`;
    const res = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": Deno.env.get("RESEND_API_KEY")!,
      },
      body: JSON.stringify({ from: FROM, to: [SUPPORT_TO], subject: `Support (${r.topic}) from ${r.username || "a player"}`, html, ...(r.email ? { reply_to: r.email } : {}) }),
    });
    if (!res.ok) console.error(`support email failed [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("support email failed", e);
  }
}
