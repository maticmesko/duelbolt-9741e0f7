// Floor v2 simulation (Dec 2026): two phones (or one vs the computer) run the game's own floor code (read from Game.tsx)
// against a JS copy of the server's floor_sync / floor_answer (match/index.ts), on a virtual clock, with network latency,
// jitter and lost realtime messages. Run: node scripts/floor-sim.cjs seed=1 mode=pvp drop=0.2 lat=250 jit=120 bdelay=700 rt=1
// (mode=bot for a duel against the computer, rt=0 for no realtime at all). Prints one JSON line; exit code 2 when the
// duel did not end the same way on the server and on both phones. Keep the mock server in step with match/index.ts.
const fs = require('fs');
const GAME = require('path').resolve(__dirname, '../src/game/Game.tsx');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const SEED = +(args.seed || 1), MODE = args.mode || 'pvp', DROP = +(args.drop || 0.1), LAT = +(args.lat || 120), JIT = +(args.jit || 80), RT = args.rt !== '0';
let rs = SEED * 9301 + 49297; const rnd = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };
// ---------- virtual time
let NOW = 1_700_000_000_000; const Q = []; let seq = 0;
const realNow = Date.now; Date.now = () => NOW;
function vt(fn, ms) { const t = { at: NOW + Math.max(0, ms || 0), fn, s: seq++, dead: false }; Q.push(t); return t; }
function clearVt(t) { if (t) t.dead = true; }
async function run(limitMs) {
  const end = NOW + limitMs;
  while (Q.length) {
    Q.sort((a, b) => a.at - b.at || a.s - b.s); const t = Q.shift(); if (t.dead) continue;
    if (t.at > end) break; NOW = Math.max(NOW, t.at);
    try { t.fn(); } catch (e) { console.log('EXC', e.stack); process.exitCode = 1; }
    for (let i = 0; i < 5; i++) await null;   // let promise callbacks run at this instant
  }
}
// ---------- shared helpers copied from the server
function hashStr(s) { let h = 2166136261; s = String(s || ''); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffled(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
const floorOptOrder = (mid, qi) => shuffled([0, 1, 2, 3], rng(hashStr(mid + ':' + qi) % 99991 + 1));
const floorKey = (mid, qi, right) => (right + hashStr(mid + '#' + qi)) % 4;
const rightPos = (o) => o.indexOf(0);
// ---------- mock server (same rules as match/index.ts floor v2)
const RULES = { floorSec: 30, floorPenalty: 3 };
const M = { id: 'm-' + SEED, question_ids: Array.from({ length: 150 }, (_, i) => 'q' + i), floor: { turn: 0, clocks: [30000, 30000], turnAt: NOW + 3000, qi: 0, over: false, loser: null }, status: 'live', answers: [], players: [{ seat: 0, profile_id: 'A' }, { seat: 1, profile_id: MODE === 'bot' ? 'BOT' : 'B', is_bot: MODE === 'bot', bot_skill: 0.65, bot_speed: 4 }], result: null };
const QDB = {}; M.question_ids.forEach((id, i) => { QDB[id] = { id, question: 'Question ' + i, right_answer: 'R' + i, wrong1: 'W1', wrong2: 'W2', wrong3: 'W3', level: 1 + (i % 3) }; });
const ORIG = ['right_answer', 'wrong1', 'wrong2', 'wrong3'];
const qView = (q, order) => ({ id: q.id, text: q.question, options: order.map(k => q[ORIG[k]]), level: q.level, photo_url: null, photo_type: 'text' });
function floorPack(from) { const out = []; for (let k = 0; k < 40; k++) { const qi = from + k, o = floorOptOrder(M.id, qi); out.push({ qi, ...qView(QDB[M.question_ids[qi % 150]], o), k: floorKey(M.id, qi, rightPos(o)) }); } return out; }
function botTurn(F, opp, startAt) {
  const events = []; let qi = F.qi, at = startAt, clock = F.clocks[F.turn];
  while (events.length < 40) {
    const ms = Math.round(Math.max(0.9, 4 * 0.7 + (rnd() + rnd() - 1) * 1.2) * 1000), ok = rnd() < 0.6;
    if (ms >= clock) { at += clock; clock = 0; events.push({ qi, ms: null, ok: false, at }); break; }
    clock -= ms; at += ms; events.push({ qi, ms, ok, at });
    if (ok) { at += 650; qi++; break; }
    clock -= RULES.floorPenalty * 1000; at += 900; qi++;
    if (clock <= 0) { clock = 0; break; }
  }
  return { events, qi, at, clock };
}
function botNow(F, opp, startAt) {
  const t = botTurn(F, opp, startAt), ev = []; let clock = F.clocks[F.turn];
  for (const e of t.events) { const right = rightPos(floorOptOrder(M.id, e.qi)); const answered = e.ms != null, ok = e.ok && answered; const choice = !answered ? -1 : ok ? right : (right + 1) % 4; clock = !answered ? 0 : Math.max(0, clock - e.ms - (ok ? 0 : RULES.floorPenalty * 1000)); M.answers.push({ seat: opp.seat, q_index: e.qi, choice, correct: ok, answered_at: e.at }); ev.push({ q_index: e.qi, right, choice, ok, at: e.at, ms: e.ms, clock }); }
  F.clocks[F.turn] = t.clock; F.qi = t.qi; F.turnAt = t.at; if (t.clock <= 0) { F.over = true; F.loser = F.turn; } else F.turn = opp.seat === 0 ? 1 : 0;
  return ev;
}
function finish() { if (M.status !== 'done') { M.status = 'done'; M.result = { loser: M.floor.loser }; LOG.push(['finish', NOW - T0, JSON.stringify(M.floor.clocks), 'loser', M.floor.loser]); } }
const myRes = (seat) => ({ result: M.floor.loser == null ? 'draw' : M.floor.loser === seat ? 'loss' : 'win', rewards: { xp: 1 } });
const clone = (x) => JSON.parse(JSON.stringify(x));
const SRV = {
  floor_sync(seat, body) {
    const F = M.floor, now = NOW; const lead = Math.max(0, Math.min(7000, +body.start_in || 0)); let events = [], botFrom = null, drop = null;
    if (!F.over && F.qi === 0 && F.turn === seat && !M.answers.length && lead && now + lead > F.turnAt) F.turnAt = now + lead;
    if (!F.over && F.turn !== seat) { const opp = M.players[F.turn]; if (opp.is_bot) { const at = Math.max(now + lead, F.turnAt); botFrom = at; events = botNow(F, opp, at); } else if (now - Math.max(F.turnAt, 0) > F.clocks[F.turn] + 3000 + 10000) { F.clocks[F.turn] = 0; F.over = true; F.loser = F.turn; drop = F.turn; } }
    const from = +body.from < 0 ? F.qi : +body.from, since = +body.since < 0 ? F.qi : +body.since;
    const pack = Number.isInteger(from) && from >= 0 ? floorPack(from) : undefined;
    const theirs = Number.isInteger(since) ? M.answers.filter(a => a.seat !== seat && a.q_index >= since).map(a => ({ q_index: a.q_index, choice: a.choice, ok: a.correct })) : undefined;
    if (F.over) finish();
    return { v: 2, floor: clone(F), my_seat: seat, peer: !M.players[1 - seat].is_bot, questions: pack, theirs, events, bot_from: botFrom, finished: F.over ? myRes(seat) : null, server_now: now };
  },
  floor_answer(seat, body) {
    const F = M.floor, now = NOW, opp = M.players[1 - seat], done = []; let waitTurn = false;
    for (const a of body.answers.slice(0, 30)) {
      const qi = a.qi, choice = a.choice; if (F.over) break; if (qi < F.qi) continue; if (F.turn !== seat) { waitTurn = true; break; }
      if (qi > F.qi) { const e = new Error('sync'); e.code = 'sync'; throw e; }
      const first = !done.length && !M.answers.some(x => x.seat === seat); const seen = Math.max(0, now - F.turnAt), told = Math.max(0, a.ms), elapsed = Math.round(Math.max(told, seen - 2500 - (first ? 8000 : 0)));
      if (elapsed > told + 5) LOG.push(['clamp', seat, qi, told, elapsed]);
      const pass = !(choice >= 0 && choice <= 3), right = rightPos(floorOptOrder(M.id, qi)), ok = !pass && choice === right;
      F.clocks[seat] = Math.max(0, F.clocks[seat] - elapsed); const inTime = F.clocks[seat] > 0;
      if (inTime) { if (ok) { F.turn = opp.seat; F.turnAt = now + 650; F.qi = qi + 1; } else { F.clocks[seat] = Math.max(0, F.clocks[seat] - 3000); F.qi = qi + 1; F.turnAt = now + (pass ? 0 : 900); } }
      if (F.clocks[seat] <= 0) { F.over = true; F.loser = seat; }
      M.answers.push({ seat, q_index: qi, choice: pass ? -1 : choice, correct: ok && inTime, answered_at: now }); done.push({ qi, choice: pass ? -1 : choice, ok: ok && inTime, clock: F.clocks[seat] });
    }
    let events = [], botFrom = null; if (!F.over && F.turn !== seat && opp.is_bot) { botFrom = F.turnAt; events = botNow(F, opp, F.turnAt); }
    if (!opp.is_bot && done.length) broadcastSrv(1 - seat, { v: 2, floor: clone(F), seat, answers: done });
    if (F.over) finish();
    return { v: 2, done: done.length, wait_turn: waitTurn, floor: clone(F), events, bot_from: botFrom, finished: F.over ? myRes(seat) : null, server_now: now };
  },
};
const LOG = []; const T0 = NOW;
const net = (seat) => ({ match(body) { return new Promise((res, rej) => { const up = LAT / 2 + rnd() * JIT, down = LAT / 2 + rnd() * JIT; vt(() => { let r; try { r = SRV[body.action](seat, body); } catch (e) { vt(() => rej(e), down); return; } vt(() => res(clone(r)), down); }, up); }); } });
const players = [];
function broadcastSrv(toSeat, p) { if (!RT) return; const P = players.find(x => x.seat === toSeat); if (!P || rnd() < DROP) return; vt(() => P.hint('floor', clone(p)), LAT + rnd() * JIT); }
// ---------- the game's floor code, as written
const src = fs.readFileSync(GAME, 'utf8'); const a = src.indexOf('  /* floor duel v2'), b = src.indexOf('\n  /* music', a);   // the floor methods, up to the music ones
if (a < 0 || b < 0) throw new Error('block not found');
function makePlayer(seat) {
  const CFG = { rules: { floorPenalty: 3, floorSec: 30 } };
  const Cls = new Function('net', 'CFG', 'hashStr', 'document', 'return class F {\n' + src.slice(a, b) + '\n}')(net(seat), CFG, hashStr, undefined);
  const P = Object.create(Cls.prototype);
  P.seat = seat; P.preview = false; P.state = { exit: false, sound: false, music: false }; P.gid = 1; P.ended = null; P.log = [];
  P.sfx = P.snd = P.haptic = P.bump = P.preImg = P.clkStart = P.clkStop = P.fmTick = () => { }; P.clk = null;
  P.later = function (fn, ms) { const gid = this.gid; return vt(() => { if (gid === this.gid) fn(); }, ms); };
  P.srvQ = function (q) { q = q || {}; return { id: q.id, q: q.text, txt: q.text, img: '', qt: 'text', alt: '', a: '', opts: (q.options || []).slice(), right: -1, d: q.level || 2 }; };
  P.netMatchFail = function (e, hard, again) { LOG.push(['fail', seat, e && (e.code || e.message)]); if (again) vt(again, 500); };
  P.floorOver = function (loser) { this.g.phase = 'over'; this.ended = { at: NOW - T0, loser, fin: this.g.fin }; };
  const other = 1 - seat;
  P.srv = { id: M.id, order: [seat, other], pOf: { [seat]: 0, [other]: 1 }, off: 0, un: { send: (ev, p) => { if (!RT) return; const O = players.find(x => x.seat === other); if (!O || rnd() < DROP) return; vt(() => O.hint(ev, clone(p)), LAT * 0.6 + rnd() * JIT); } } };
  P.g = { kind: 'floor', mode: 'extreme', n: 2, pack: {}, packTo: 0, qi: 0, out: [], inbox: [], peer: false, clocks: [30, 30], turn: 0, q: null, phase: 'vs', log: [], lastT: NOW, flash: null, rights: [0, 0], winner: -1, scores: [0, 0] };
  P.hint = function (ev, p) { const g = this.g; if (!g || g.phase === 'over') return; if (ev === 'floor') { if (p.v === 2) this.floorSrvHint(p); } else if (ev === 'fx') this.floorPeer(p); };
  return P;
}
// a player answers after 0.8–3.5 s, right 60% of the time, passes now and then
function drive(P, skill) {
  const tick = () => {
    const g = P.g; if (!g || g.phase === 'over') return;
    if (g.turn === 0 && g.phase === 'q' && g.picked == null && g.q && g.q.right >= 0 && P.plannedQi !== g.qi) {
      P.plannedQi = g.qi; const qi = g.qi, think = 800 + rnd() * 2700, r = rnd();
      vt(() => { if (P.g.qi !== qi || P.g.turn !== 0 || P.g.phase !== 'q' || P.g.picked != null) return; if (r < 0.08) P.floorPass(); else P.floorAnswer(r < skill ? P.g.q.right : (P.g.q.right + 1) % 4); }, think);
    }
    vt(tick, 50);
  };
  tick();
}
// ---------- run
(async () => {
  const A = makePlayer(0); players.push(A); A.floorBoot(5600); vt(() => A.floorBegin(), 5600); drive(A, 0.6);
  let B = null;
  if (MODE !== 'bot') { B = makePlayer(1); players.push(B); vt(() => { B.floorBoot(5600); vt(() => B.floorBegin(), 5600); drive(B, 0.6); }, +(args.bdelay || 700)); }
  // the truth: sample how far each phone's picture of the other's clock is from the other phone's own clock
  const errs = [];
  const sample = () => { if (B && A.g.phase === 'q' && B.g.phase === 'q' && A.g.turn === 0 && B.g.turn === 1 && A.g.qi === B.g.qi) errs.push(Math.abs(A.g.clocks[0] - B.g.clocks[1])); if (B && B.g.phase === 'q' && A.g.phase === 'q' && B.g.turn === 0 && A.g.turn === 1 && A.g.qi === B.g.qi) errs.push(Math.abs(B.g.clocks[0] - A.g.clocks[1])); vt(sample, 100); };
  sample();
  await run(240000);
  const out = { seed: SEED, mode: MODE, drop: DROP, lat: LAT, serverDone: M.status === 'done', loser: M.floor.loser, srvClocks: M.floor.clocks, qi: M.floor.qi, answers: M.answers.length,
    A: A.ended, B: B && B.ended, aLocal: A.g.clocks.map(x => +x.toFixed(2)), bLocal: B && B.g.clocks.map(x => +x.toFixed(2)),
    clockErrAvg: errs.length ? +(errs.reduce((s, x) => s + x, 0) / errs.length).toFixed(3) : null, clockErrMax: errs.length ? +Math.max(...errs).toFixed(2) : null, clamps: LOG.filter(l => l[0] === 'clamp').length, fails: LOG.filter(l => l[0] === 'fail').map(l => l[2]) };
  const okEnd = out.serverDone && out.A && (!B || out.B) && out.A.loser === (M.floor.loser === 0 ? 0 : 1) && (!B || out.B.loser === (M.floor.loser === 1 ? 0 : 1));
  out.OK = !!okEnd;
  console.log(JSON.stringify(out));
  if (!okEnd) process.exitCode = 2;
})();
