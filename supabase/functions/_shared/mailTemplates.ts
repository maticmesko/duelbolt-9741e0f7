// DUELBOLT · email templates (v5d, 17 Dec 2026). In the game's own look: dark navy, light cards, chunky 3D buttons,
// Unbounded headlines (as images, so every client shows the game font), topic colours, player avatars and the Volt mascot.
// Pure functions (no Deno or network calls), so the auth email hook, notify.ts and the preview script can all use them.
// Email-safe HTML: tables, inline styles, PNG images from /email on the site (Gmail and Outlook do not show SVG).
// deno-lint-ignore-file no-explicit-any

export const MAIL_ASSETS = "https://duelbolt.lovable.app/email";
const SITE_FONTS = "https://duelbolt.lovable.app/fonts";
const OPERATOR = "Five Lines Interactive, Matic Meško s.p., Borštnikova ulica 33, 2000 Maribor, Slovenia";
const TOPIC_HEX: Record<string, string> = {"capitals":"#4984FF","geo":"#22A06B","europe":"#7582DD","flags":"#EE5050","rivers":"#1593D1","islands":"#13B5A4","mountains":"#847BED","usstates":"#D56275","landmarks":"#EE9B2F","space":"#8B78DE","body":"#F05A78","science":"#17A2B8","chemistry":"#2DB46E","physics":"#5584E8","dinosaurs":"#7AA63A","weather":"#3FA9F5","math":"#9A70F5","inventions":"#F2B21B","animals":"#D9772B","oceans":"#1D8AE8","birds":"#E8B23A","plants":"#3FA34D","pets":"#EF6F5E","football":"#1FA05A","olympics":"#4F84EE","tennis":"#D9673A","basketball":"#8280D1","f1":"#E75A5A","winter":"#5AB4E8","cycling":"#F2C230","movies":"#ED4D61","tv":"#8F74ED","animated":"#F2A23A","heroes":"#6A81EB","sitcoms":"#F26FA0","pop":"#F25C9A","retro":"#9D70F5","classical":"#BC6EA9","folk":"#D98B3A","rock":"#7886C7","hiphop":"#9076E5","eurovision":"#607FFF","instruments":"#D9733A","history":"#C8913A","egypt":"#E0B03A","rome":"#DA654E","ww2":"#7E9044","explorers":"#2A9696","food":"#F26B4F","coffee":"#B87852","cars":"#3D88E8","fashion":"#E35DA6","desserts":"#F28FB0","art":"#A66CEB","books":"#2F9971","words":"#F2B33A","myth":"#7C80D2","architecture":"#518BCB","games":"#9673EA","boardgames":"#2FA88A","chess":"#7B86C3","internet":"#2F8CF0"};
// avatar background colours of the game (look.bg 0..7), for the initial when no avatar picture is given
const AV_BG = ["#FF7A66", "#34D1BF", "#FFC447", "#AC8FFF", "#6FA8FF", "#FF8FC0", "#7BD88F", "#F2A65A"];

export type Mail = { subject: string; preheader: string; html: string; text: string };
export type Player = { name: string; avatar?: string; bg?: number };
type DayMark = "done" | "freeze" | "miss" | "today";

const BG = "#0B1130", CARD = "#141C4B", INK = "#0E1433", TEXT = "#EEF1FF", MUTED = "#A9B2DB", DIM = "#6F78A8", LIGHT = "#F4F6FF", LIGHT_EDGE = "#C9D0EA";
const CORAL = "#FF7A66", CORAL_D = "#C24A3B", AMBER = "#FFC447", TEAL = "#34D1BF";
const FONT_H = "'Unbounded','Arial Black',Arial,Helvetica,sans-serif";
const FONT = "'Archivo',Arial,Helvetica,sans-serif";

export const esc = (t: unknown) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as any)[c]);
const src = (s: string) => /^(https?:|data:)/.test(s) ? s : `${MAIL_ASSETS}/${s}`;
const img = (s: string, w: number, alt = "", style = "") =>
  `<img src="${esc(src(s))}" width="${w}" alt="${esc(alt)}" style="display:block;border:0;outline:none;width:${w}px;max-width:100%;height:auto;${style}">`;
const topicHex = (id: string) => TOPIC_HEX[id] || CORAL;

// chunky game button: coral face, darker 5px base
function button(label: string, href: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr>
<td align="center" bgcolor="${CORAL}" style="border-radius:18px;border-bottom:5px solid ${CORAL_D};mso-padding-alt:17px 40px">
<a href="${esc(href)}" style="display:inline-block;padding:17px 40px;font-family:${FONT_H};font-size:16px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;color:${INK};text-decoration:none;border-radius:18px">${esc(label)}</a>
</td></tr></table>`;
}
// headline: a picture of the Unbounded title (alt = the words, for blocked images and screen readers)
const head = (key: string, alt: string) => `<div style="text-align:center">${img("h_" + key + ".png", 420, alt, "margin:0 auto")}</div>`;
const p = (t: string, extra = "") => `<p style="margin:10px 0 0;font-family:${FONT};font-size:17px;line-height:1.5;color:${MUTED};text-align:center;${extra}">${t}</p>`;
const gap = (h: number) => `<tr><td style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</td></tr>`;
const row = (inner: string, pad = "0 36px") => `<tr><td class="px" style="padding:${pad}">${inner}</td></tr>`;
// light game card with the 3D edge (like the question card and answers)
const card = (inner: string, pad = "20px 18px") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${LIGHT}" style="background:${LIGHT};border-radius:22px;border-bottom:5px solid ${LIGHT_EDGE}"><tr><td style="padding:${pad};color:${INK}">${inner}</td></tr></table>`;

function avatar(pl: Player, size: number, ring = "#FFFFFF") {
  if (pl.avatar) return img(pl.avatar, size, pl.name, `margin:0 auto;border-radius:50%;border:3px solid ${ring}`);
  const bg = AV_BG[(pl.bg ?? [...pl.name].reduce((a, c) => a + c.charCodeAt(0), 0)) % AV_BG.length];
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td align="center" valign="middle" width="${size}" height="${size}" bgcolor="${bg}" style="width:${size}px;height:${size}px;border-radius:50%;border:3px solid ${ring};font-family:${FONT_H};font-size:${Math.round(size * .42)}px;font-weight:900;color:${INK}">${esc((pl.name || "?").charAt(0).toUpperCase())}</td></tr></table>`;
}

// topic panel: the topic colour with its tile, like a topic card in the game
function topicPanel(id: string, name: string, kicker: string, sub: string) {
  const hx = topicHex(id);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${hx}" style="background:${hx};border-radius:22px;border-bottom:5px solid rgba(0,0,0,.25)"><tr>
<td width="96" style="padding:14px 0 14px 14px">${img("topics/" + id + ".png", 84, name, "border-radius:18px")}</td>
<td style="padding:14px 16px;font-family:${FONT}"><div style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${INK};opacity:.7">${esc(kicker)}</div>
<div style="font-family:${FONT_H};font-size:22px;font-weight:900;line-height:1.15;color:${INK};padding:3px 0">${esc(name)}</div>
<div style="font-size:14px;font-weight:600;color:${INK};opacity:.8">${sub}</div></td></tr></table>`;
}

function weekRow(labels: string[], marks: DayMark[]) {
  const cells = labels.map((l, i) => `<td align="center" style="padding:0 2px">
<div style="font-family:${FONT};font-size:12px;font-weight:800;color:${marks[i] === "today" ? "#FF8A3D" : "#6F78A8"};padding-bottom:6px">${esc(l)}</div>
${img("day_" + marks[i] + ".png", 32, marks[i], "margin:0 auto")}</td>`).join("");
  return `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>`;
}

function statRow(icon: string, value: string, label: string, delta?: { pct: number; up: boolean } | null, last = false) {
  const d = delta ? `<span style="color:${delta.up ? "#1FA971" : "#E0485A"};font-weight:800">${delta.up ? "up" : "down"} ${Math.abs(Math.round(delta.pct))}%</span> from last week` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${last ? "" : "border-bottom:1px solid #DDE2F2"}"><tr>
<td width="44" style="padding:12px 0">${img(icon + ".png", 32, "")}</td>
<td style="padding:12px 0 12px 8px;font-family:${FONT}"><div style="font-family:${FONT_H};font-size:20px;font-weight:900;color:${INK}">${esc(value)} <span style="font-family:${FONT};font-size:15px;font-weight:700;color:#4A5175">${esc(label)}</span></div>${d ? `<div style="font-size:13px;color:#6F78A8;padding-top:2px">${d}</div>` : ""}</td></tr></table>`;
}

function layout(o: { subject: string; preheader: string; scene: string; body: string; footer: string; accent?: string }) {
  const accent = o.accent || CORAL;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark only"><meta name="supported-color-schemes" content="dark"><title>${esc(o.subject)}</title>
<style>@font-face{font-family:Unbounded;font-weight:200 900;src:url(${SITE_FONTS}/unbounded-latin-wght-normal.woff2) format("woff2")}@font-face{font-family:Archivo;font-weight:100 900;src:url(${SITE_FONTS}/archivo-latin-wdth-normal.woff2) format("woff2")}
:root{color-scheme:dark}@media (max-width:620px){.card{width:100%!important;border-radius:0!important}.px{padding-left:20px!important;padding-right:20px!important}}a{color:${TEXT}}</style></head>
<body style="margin:0;padding:0;background:${BG};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(o.preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BG}" style="background:${BG}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" class="card" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="${CARD}" style="width:560px;max-width:560px;background-color:${CARD};background-image:linear-gradient(180deg,#1E2766 0%,${CARD} 42%,#0F1640 100%);border-radius:30px;border-top:4px solid ${accent}">
<tr><td align="center" style="padding:28px 36px 4px">${img("logo_dark.png", 150, "DUELBOLT", "margin:0 auto")}</td></tr>
<tr><td align="center" style="padding:12px 36px 6px">${img("scene_" + o.scene + ".png", 230, "", "margin:0 auto")}</td></tr>
${o.body}
${gap(30)}
<tr><td class="px" style="padding:0 36px"><div style="border-top:1px solid rgba(255,255,255,.1);font-size:0;line-height:0">&nbsp;</div></td></tr>
<tr><td class="px" style="padding:18px 36px 30px;font-family:${FONT};font-size:12px;line-height:1.6;color:${DIM};text-align:center">${o.footer}<br>${esc(OPERATOR)}</td></tr>
</table></td></tr></table></body></html>`;
}

const footPlay = (settings: string) =>
  `You get this email because you added it to your DUELBOLT account.<br><a href="${esc(settings)}" style="color:${MUTED};text-decoration:underline">Turn these emails off</a>`;
const footAuth = "You asked for this email in DUELBOLT. If it was not you, ignore it: nothing happens without the button.";
const linkLine = (link: string) => p(`Button not working? Copy this link:<br><a href="${esc(link)}" style="color:${MUTED};word-break:break-all;font-size:12px">${esc(link)}</a>`, `font-size:12px;color:${DIM}`);

// ------------------------------------------------------------------ sign-in link (magic link)
export function mailSignIn(o: { link: string }): Mail {
  const subject = "Your DUELBOLT sign-in link", preheader = "Tap the button to sign in. The link works once, for 1 hour.";
  const body = row(head("signin", "Tap to sign in") + p("Your level, coins and streak are waiting.<br>The button works once, for the next hour.")) + gap(24) + row(button("Sign in", o.link)) + gap(16) + row(linkLine(o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "signin", body, footer: footAuth, accent: TEAL }),
    text: `Tap to sign in to DUELBOLT (works once, for 1 hour):\n${o.link}\n\n${footAuth}` };
}

// ------------------------------------------------------------------ confirm email (Keep your progress)
export function mailConfirm(o: { link: string; name?: string }): Mail {
  const subject = "Confirm your email to keep your progress", preheader = "One tap and your level, coins and streak are safe on every device.";
  const hi = o.name ? `${esc(o.name)}, confirm this address` : "Confirm this address";
  const body = row(head("confirm", "Almost there!") + p(`${hi} and your progress is saved: on this phone and on any other one you sign in to.`)) + gap(24) + row(button("Confirm email", o.link)) + gap(16) + row(linkLine(o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "confirm", body, footer: footAuth, accent: "#6FA8FF" }),
    text: `Almost there! Confirm your email to keep your DUELBOLT progress:\n${o.link}\n\n${footAuth}` };
}

// ------------------------------------------------------------------ a friend challenged you
export function mailChallenge(o: { from: string; fromAvatar?: string; fromBg?: number; topicId: string; topic: string; link: string; settings: string }): Mail {
  const subject = `${o.from} challenged you in ${o.topic}`, preheader = "Same 7 questions. Play when you like, the higher score wins.";
  const who = `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">${avatar({ name: o.from, avatar: o.fromAvatar, bg: o.fromBg }, 72, AMBER)}</td></tr>
<tr><td align="center" style="padding-top:8px;font-family:${FONT_H};font-size:20px;font-weight:900;color:${TEXT}">${esc(o.from)}</td></tr></table>`;
  const body = row(head("challenge", "You're challenged!")) + gap(14) + row(who) + row(p("Same 7 questions, play whenever you like.<br>The higher score takes the win.")) + gap(20) +
    row(topicPanel(o.topicId, o.topic, "Challenge", `7 questions · from <b>${esc(o.from)}</b>`)) + gap(26) + row(button("Play the challenge", o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "challenge", body, footer: footPlay(o.settings), accent: topicHex(o.topicId) }),
    text: `${o.from} challenged you in ${o.topic} on DUELBOLT. Same 7 questions, play when you like.\n${o.link}` };
}

// ------------------------------------------------------------------ your challenge was played
export function mailChallengeResult(o: { me: Player; them: Player; topicId: string; topic: string; myScore: number; theirScore: number; result: "win" | "loss" | "draw"; link: string; settings: string }): Mail {
  const R = {
    win: { s: `You beat ${o.them.name} in ${o.topic}! 🏆`, k: "win", a: "You win!", t: `${esc(o.them.name)} played your challenge and came up short.`, sc: "win", b: "Play again", c: TEAL },
    loss: { s: `${o.them.name} beat you in ${o.topic}. Rematch?`, k: "lose", a: "You lose", t: "Close call. The rematch is one tap away.", sc: "lose", b: "Rematch", c: CORAL },
    draw: { s: `A draw with ${o.them.name} in ${o.topic}`, k: "draw", a: "Draw!", t: "Same score, nobody blinked. Settle it with a rematch.", sc: "draw", b: "Settle it", c: AMBER },
  }[o.result];
  const meWon = o.result === "win", themWon = o.result === "loss";
  const side = (pl: Player, sc: number, won: boolean) => `<td align="center" width="42%" valign="top" style="font-family:${FONT}">
<div style="font-family:${FONT_H};font-size:44px;font-weight:900;line-height:1;color:${won ? R.c : "#4A5175"};padding-bottom:8px">${sc}</div>
${avatar(pl, 64, won ? R.c : LIGHT_EDGE)}
<div style="font-size:14px;font-weight:800;color:${INK};padding-top:6px">${esc(pl.name)}</div><div style="font-size:12px;color:#6F78A8">points</div></td>`;
  const score = card(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${side(o.me, o.myScore, meWon)}
<td align="center" valign="middle" width="16%">${img("duel.png", 28, "vs", "margin:0 auto")}</td>${side(o.them, o.theirScore, themWon)}</tr></table>`);
  const body = row(head(R.k, R.a) + p(R.t)) + gap(20) + row(score) + gap(14) + row(topicPanel(o.topicId, o.topic, "Challenge", "7 questions")) + gap(26) + row(button(R.b, o.link));
  const pre = `${o.myScore} : ${o.theirScore} in ${o.topic}`;
  return { subject: R.s, preheader: pre, html: layout({ subject: R.s, preheader: pre, scene: R.sc, body, footer: footPlay(o.settings), accent: R.c }),
    text: `${R.s}\nYou ${o.myScore} : ${o.theirScore} ${o.them.name} (${o.topic}).\n${o.link}` };
}

// ------------------------------------------------------------------ streak reminder (sent in the evening if no duel today)
export function mailStreak(o: { name: string; streak: number; labels: string[]; marks: DayMark[]; link: string; settings: string }): Mail {
  const subject = `Don't lose your ${o.streak}-day streak, ${o.name}!`, preheader = "One duel today keeps it alive.";
  const c = card(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-family:${FONT};font-size:16px;font-weight:800;color:#4A5175">Current streak</td>
<td align="right" style="font-family:${FONT_H};font-size:28px;font-weight:900;color:#FF8A3D;white-space:nowrap">${img("flame.png", 26, "", "display:inline-block;vertical-align:-4px")} ${o.streak}</td></tr>
<tr><td colspan="2" style="padding-top:14px">${weekRow(o.labels, o.marks)}</td></tr></table>`);
  const body = row(head("streak", "Save your streak!") + p(`hello??? it's me, Volt. Did you forget about our streak, ${esc(o.name)}?<br>One duel today keeps it alive.`)) + gap(20) + row(c) + gap(26) + row(button("Play a duel", o.link));
  return { subject, preheader, html: layout({ subject, preheader, scene: "streak", body, footer: footPlay(o.settings), accent: "#FF8A3D" }),
    text: `${subject}\nOne duel today keeps your ${o.streak}-day streak alive.\n${o.link}` };
}

// ------------------------------------------------------------------ weekly summary + league (Monday, after the week closes)
export function mailWeekly(o: {
  name: string; xp: number; xpPct?: number | null; duels: number; duelsPct?: number | null; wins: number; streak: number;
  labels: string[]; marks: DayMark[]; league: { name: string; next?: string; place: number; outcome: "up" | "stay" | "down" }; link: string; settings: string;
}): Mail {
  const L = o.league;
  const S = {
    up: { s: `You're moving up to ${L.next || L.name} League! 🚀`, k: "up", a: "Promoted!", t: `You finished <b style="color:${TEXT}">#${L.place}</b> in ${esc(L.name)} and climbed to <b style="color:${TEAL}">${esc(L.next || L.name)} League</b>. Proud of you, ${esc(o.name)}.`, sc: "up", c: TEAL },
    stay: { s: `Your week in DUELBOLT: ${o.xp} XP`, k: "stay", a: "What a week!", t: `You finished <b style="color:${TEXT}">#${L.place}</b> and stay in ${esc(L.name)} League. A few more wins and you're up.`, sc: "stay", c: AMBER },
    down: { s: `Your week in DUELBOLT: win back ${L.name} League`, k: "down", a: "New week, new chance", t: `You finished <b style="color:${TEXT}">#${L.place}</b> and dropped to ${esc(L.next || L.name)} League. A couple of duels and you're back.`, sc: "down", c: "#6FA8FF" },
  }[L.outcome];
  const d = (v?: number | null) => v == null || !isFinite(v) ? null : { pct: v, up: v >= 0 };
  const week = card(`<div style="font-family:${FONT_H};font-size:16px;font-weight:900;color:${INK};text-align:center;padding:2px 0 12px">Your week</div>${weekRow(o.labels, o.marks)}
<div style="font-family:${FONT};font-size:14px;color:#4A5175;text-align:center;padding-top:12px"><b style="color:#FF8A3D">${o.streak} day streak!</b> Can you keep it going next week?</div>`);
  const stats = card(statRow("xp", String(o.xp), "XP", d(o.xpPct)) + statRow("duel", String(o.duels), o.duels === 1 ? "duel" : "duels", d(o.duelsPct)) + statRow("trophy", String(o.wins), o.wins === 1 ? "win" : "wins", null, true), "6px 18px");
  const body = row(head(S.k, S.a) + p(S.t)) + gap(20) + row(week) + gap(14) + row(stats) + gap(26) + row(button("Play now", o.link));
  const pre = `${o.xp} XP, ${o.duels} duels, ${o.wins} wins this week`;
  return { subject: S.s, preheader: pre, html: layout({ subject: S.s, preheader: pre, scene: S.sc, body, footer: footPlay(o.settings), accent: S.c }),
    text: `${S.s}\n${o.xp} XP, ${o.duels} duels, ${o.wins} wins. Streak: ${o.streak}.\n${o.link}` };
}
