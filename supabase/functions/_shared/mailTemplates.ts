// DUELBOLT · email templates (v5c, 17 Dec 2026). Light, Duolingo-like: the Volt mascot, one headline, one button.
// Pure functions (no Deno or network calls), so the auth email hook, notify.ts and the preview script can all use them.
// Email-safe HTML: tables, inline styles, PNG images from /email on the site (Gmail and Outlook do not show SVG).
// deno-lint-ignore-file no-explicit-any

export const MAIL_ASSETS = "https://duelbolt.lovable.app/email";
const OPERATOR = "Five Lines Interactive, Matic Meško s.p., Borštnikova ulica 33, 2000 Maribor, Slovenia";

export type Mail = { subject: string; preheader: string; html: string; text: string };
type DayMark = "done" | "freeze" | "miss" | "today";

const INK = "#0E1433", BODY = "#4A5175", MUTED = "#8A91B4", LINE = "#E6E9F4", CORAL = "#FF7A66", CORAL_D = "#D9584A";
const SITE_FONTS = "https://duelbolt.lovable.app/fonts";
const FONT_H = "'Unbounded','Arial Black',Arial,Helvetica,sans-serif";
const FONT = "'Archivo',Arial,Helvetica,sans-serif";

export const esc = (t: unknown) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as any)[c]);
const img = (src: string, w: number, alt = "", style = "") =>
  `<img src="${MAIL_ASSETS}/${src}" width="${w}" alt="${esc(alt)}" style="display:block;border:0;outline:none;width:${w}px;max-width:100%;height:auto;${style}">`;

function button(label: string, href: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr>
<td align="center" bgcolor="${CORAL}" style="border-radius:16px;border-bottom:4px solid ${CORAL_D};mso-padding-alt:16px 36px">
<a href="${esc(href)}" style="display:inline-block;padding:16px 36px;font-family:${FONT};font-size:15px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${INK};text-decoration:none;border-radius:16px">${esc(label)}</a>
</td></tr></table>`;
}

const h1 = (t: string) => `<h1 style="margin:0 0 10px;font-family:${FONT_H};font-size:26px;line-height:1.2;font-weight:900;color:${INK};text-align:center">${t}</h1>`;
const p = (t: string, extra = "") => `<p style="margin:0 0 6px;font-family:${FONT};font-size:16px;line-height:1.5;color:${BODY};text-align:center;${extra}">${t}</p>`;
const gap = (h: number) => `<tr><td style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</td></tr>`;
const row = (inner: string, pad = "0 40px") => `<tr><td class="px" style="padding:${pad}">${inner}</td></tr>`;
const box = (inner: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:2px solid ${LINE};border-radius:20px"><tr><td style="padding:20px 18px">${inner}</td></tr></table>`;

function weekRow(labels: string[], marks: DayMark[]) {
  const cells = labels.map((l, i) => `<td align="center" style="padding:0 2px">
<div style="font-family:${FONT};font-size:12px;font-weight:800;color:${marks[i] === "today" ? "#FF8A3D" : MUTED};padding-bottom:6px">${esc(l)}</div>
${img("day_" + marks[i] + ".png", 32, marks[i], "margin:0 auto")}</td>`).join("");
  return `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>`;
}

function statRow(icon: string, value: string, label: string, delta?: { pct: number; up: boolean } | null) {
  const d = delta ? `<span style="color:${delta.up ? "#1FA971" : "#E0485A"};font-weight:800">${delta.up ? "up" : "down"} ${Math.abs(Math.round(delta.pct))}%</span> from last week` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${LINE}"><tr>
<td width="44" style="padding:14px 0">${img(icon + ".png", 32, "")}</td>
<td style="padding:14px 0 14px 8px;font-family:${FONT}"><div style="font-size:18px;font-weight:800;color:${INK}">${esc(value)} <span style="font-size:15px;font-weight:600;color:${BODY}">${esc(label)}</span></div>${d ? `<div style="font-size:13px;color:${MUTED};padding-top:2px">${d}</div>` : ""}</td></tr></table>`;
}

function layout(o: { subject: string; preheader: string; scene: string; body: string; footer: string }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>${esc(o.subject)}</title>
<style>@font-face{font-family:Unbounded;font-weight:200 900;src:url(${SITE_FONTS}/unbounded-latin-wght-normal.woff2) format("woff2")}@font-face{font-family:Archivo;font-weight:100 900;src:url(${SITE_FONTS}/archivo-latin-wdth-normal.woff2) format("woff2")}@media (max-width:620px){.card{width:100%!important;border-radius:0!important}.px{padding-left:22px!important;padding-right:22px!important}}a{color:${INK}}</style></head>
<body style="margin:0;padding:0;background:#F3F5FB;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(o.preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F3F5FB"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" class="card" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="width:560px;max-width:560px;background:#FFFFFF;border-radius:28px">
<tr><td align="center" style="padding:30px 40px 6px">${img("logo.png", 150, "DUELBOLT", "margin:0 auto")}</td></tr>
<tr><td align="center" style="padding:14px 40px 8px">${img("scene_" + o.scene + ".png", 240, "", "margin:0 auto")}</td></tr>
${o.body}
${gap(30)}
<tr><td class="px" style="padding:0 40px"><div style="border-top:1px solid ${LINE};font-size:0;line-height:0">&nbsp;</div></td></tr>
<tr><td class="px" style="padding:18px 40px 30px;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};text-align:center">${o.footer}<br>${esc(OPERATOR)}</td></tr>
</table></td></tr></table></body></html>`;
}

const footPlay = (settings: string) =>
  `You get this email because you added it to your DUELBOLT account.<br><a href="${esc(settings)}" style="color:${MUTED};text-decoration:underline">Turn these emails off</a>`;
const footAuth = "You asked for this email in DUELBOLT. If it was not you, ignore it: nothing happens without the button.";

// ------------------------------------------------------------------ sign-in link (magic link)
export function mailSignIn(o: { link: string }): Mail {
  const subject = "Your DUELBOLT sign-in link", preheader = "Tap the button to sign in. The link works once, for 1 hour.";
  const body = row(h1("Tap to sign in") + p("Your level, coins and streak are waiting.<br>The button works once, for the next hour.")) + gap(22) + row(button("Sign in", o.link)) + gap(18) +
    row(p(`Button not working? Copy this link:<br><a href="${esc(o.link)}" style="color:${MUTED};word-break:break-all;font-size:12px">${esc(o.link)}</a>`, "font-size:12px;color:" + MUTED));
  return { subject, preheader, html: layout({ subject, preheader, scene: "signin", body, footer: footAuth }),
    text: `Tap to sign in to DUELBOLT (works once, for 1 hour):\n${o.link}\n\n${footAuth}` };
}

// ------------------------------------------------------------------ confirm email (Keep your progress)
export function mailConfirm(o: { link: string; name?: string }): Mail {
  const subject = "Confirm your email to keep your progress", preheader = "One tap and your level, coins and streak are safe on every device.";
  const hi = o.name ? `Almost there, ${esc(o.name)}!` : "Almost there!";
  const body = row(h1(hi) + p("Confirm this address and your progress is saved: on this phone and on any other one you sign in to.")) + gap(22) + row(button("Confirm email", o.link)) + gap(18) +
    row(p(`Button not working? Copy this link:<br><a href="${esc(o.link)}" style="color:${MUTED};word-break:break-all;font-size:12px">${esc(o.link)}</a>`, "font-size:12px;color:" + MUTED));
  return { subject, preheader, html: layout({ subject, preheader, scene: "confirm", body, footer: footAuth }),
    text: `${hi}\nConfirm your email to keep your DUELBOLT progress:\n${o.link}\n\n${footAuth}` };
}

// ------------------------------------------------------------------ a friend challenged you
export function mailChallenge(o: { from: string; topicId: string; topic: string; link: string; settings: string }): Mail {
  const subject = `${o.from} challenged you in ${o.topic}`, preheader = "Same 7 questions. Play when you like, the higher score wins.";
  const vs = box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="84" valign="middle">${img("topics/" + o.topicId + ".png", 72, o.topic)}</td>
<td valign="middle" style="padding-left:12px;font-family:${FONT}"><div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${CORAL}">Challenge</div>
<div style="font-family:${FONT_H};font-size:20px;font-weight:900;color:${INK};padding:2px 0">${esc(o.topic)}</div>
<div style="font-size:14px;color:${BODY}">from <b style="color:${INK}">${esc(o.from)}</b> · 7 questions</div></td></tr></table>`);
  const body = row(h1(`${esc(o.from)} challenged you!`) + p("Same 7 questions, play whenever you like.<br>The higher score takes the win.")) + gap(20) + row(vs) + gap(24) + row(button("Play the challenge", o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "challenge", body, footer: footPlay(o.settings) }),
    text: `${o.from} challenged you in ${o.topic} on DUELBOLT. Same 7 questions, play when you like.\n${o.link}` };
}

// ------------------------------------------------------------------ your challenge was played
export function mailChallengeResult(o: { from: string; topicId: string; topic: string; me: number; them: number; result: "win" | "loss" | "draw"; link: string; settings: string }): Mail {
  const R = {
    win: { s: `You beat ${o.from} in ${o.topic}! 🏆`, h: "You won!", t: `${esc(o.from)} played your challenge and came up short.`, sc: "win", b: "Play again" },
    loss: { s: `${o.from} beat you in ${o.topic}. Rematch?`, h: `${esc(o.from)} won this one`, t: "Close call. The rematch is one tap away.", sc: "lose", b: "Rematch" },
    draw: { s: `A draw with ${o.from} in ${o.topic}`, h: "It's a draw!", t: "Same score, nobody blinked. Settle it with a rematch.", sc: "draw", b: "Settle it" },
  }[o.result];
  const col = o.result === "win" ? "#1FA971" : o.result === "loss" ? "#E0485A" : "#7A5CE6";
  const score = box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" width="40%" style="font-family:${FONT}"><div style="font-size:13px;font-weight:800;color:${MUTED};text-transform:uppercase;letter-spacing:.06em">You</div><div style="font-family:${FONT_H};font-size:40px;font-weight:900;color:${col}">${o.me}</div></td>
<td align="center" width="20%">${img("topics/" + o.topicId + ".png", 48, o.topic, "margin:0 auto")}</td>
<td align="center" width="40%" style="font-family:${FONT}"><div style="font-size:13px;font-weight:800;color:${MUTED};text-transform:uppercase;letter-spacing:.06em">${esc(o.from)}</div><div style="font-family:${FONT_H};font-size:40px;font-weight:900;color:${INK}">${o.them}</div></td></tr>
<tr><td colspan="3" align="center" style="font-family:${FONT};font-size:13px;color:${MUTED};padding-top:4px">points · ${esc(o.topic)}</td></tr></table>`);
  const body = row(h1(R.h) + p(R.t)) + gap(20) + row(score) + gap(24) + row(button(R.b, o.link));
  return { subject: R.s, preheader: `${o.me} : ${o.them} in ${o.topic}`, html: layout({ subject: R.s, preheader: `${o.me} : ${o.them} in ${o.topic}`, scene: R.sc, body, footer: footPlay(o.settings) }),
    text: `${R.s}\nYou ${o.me} : ${o.them} ${o.from} (${o.topic}).\n${o.link}` };
}

// ------------------------------------------------------------------ streak reminder (sent in the evening if no duel today)
export function mailStreak(o: { name: string; streak: number; labels: string[]; marks: DayMark[]; link: string; settings: string }): Mail {
  const subject = `Don't lose your ${o.streak}-day streak, ${o.name}!`, preheader = "One duel today keeps it alive.";
  const card = box(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-family:${FONT};font-size:16px;font-weight:800;color:${MUTED}">Current streak: <span style="color:#FF8A3D">${o.streak}</span></td>
<td align="right" width="32">${img("flame.png", 28, "")}</td></tr>
<tr><td colspan="2" style="padding-top:14px">${weekRow(o.labels, o.marks)}</td></tr></table>`);
  const body = row(h1(`hello??? it's me, Volt`) + p(`Did you forget about our streak, ${esc(o.name)}?<br>One duel today keeps it alive.`)) + gap(20) + row(card) + gap(24) + row(button("Save my streak", o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "streak", body, footer: footPlay(o.settings) }),
    text: `${subject}\nOne duel today keeps your ${o.streak}-day streak alive.\n${o.link}` };
}

// ------------------------------------------------------------------ weekly summary + league (Monday, after the week closes)
export function mailWeekly(o: {
  name: string; xp: number; xpPct?: number | null; duels: number; duelsPct?: number | null; wins: number; streak: number;
  labels: string[]; marks: DayMark[]; league: { name: string; next?: string; place: number; outcome: "up" | "stay" | "down" }; link: string; settings: string;
}): Mail {
  const L = o.league;
  const S = {
    up: { s: `You're moving up to ${L.next || L.name} League! 🚀`, h: `Hello, ${esc(L.next || L.name)} League!`, t: `You finished #${L.place} in ${esc(L.name)} and climbed a league. Proud of you, ${esc(o.name)}.`, sc: "up" },
    stay: { s: `Your week in DUELBOLT: ${o.xp} XP`, h: "What a week!", t: `You finished #${L.place} and stay in ${esc(L.name)} League. A few more wins and you're up.`, sc: "stay" },
    down: { s: `Your week in DUELBOLT: win back ${L.name} League`, h: "New week, new chance", t: `You finished #${L.place} and dropped to ${esc(L.next || L.name)} League. A couple of duels and you're back.`, sc: "down" },
  }[L.outcome];
  const d = (v?: number | null) => v == null || !isFinite(v) ? null : { pct: v, up: v >= 0 };
  const stats = statRow("xp", String(o.xp), "XP", d(o.xpPct)) + statRow("duel", String(o.duels), o.duels === 1 ? "duel" : "duels", d(o.duelsPct)) + statRow("trophy", String(o.wins), o.wins === 1 ? "win" : "wins");
  const week = `<div style="font-family:${FONT};font-size:16px;font-weight:800;color:${INK};text-align:center;padding:4px 0 12px">Your week</div>${weekRow(o.labels, o.marks)}
<div style="font-family:${FONT};font-size:14px;color:${BODY};text-align:center;padding-top:12px"><b style="color:#FF8A3D">${o.streak} day streak!</b> Can you keep it going next week?</div>`;
  const body = row(h1(S.h) + p(S.t)) + gap(20) + row(box(week)) + gap(14) + row(stats) + gap(26) + row(button("Play now", o.link));
  return { subject: S.s, preheader: `${o.xp} XP, ${o.duels} duels, ${o.wins} wins this week`, html: layout({ subject: S.s, preheader: `${o.xp} XP, ${o.duels} duels, ${o.wins} wins this week`, scene: S.sc, body, footer: footPlay(o.settings) }),
    text: `${S.s}\n${o.xp} XP, ${o.duels} duels, ${o.wins} wins. Streak: ${o.streak}.\n${o.link}` };
}
