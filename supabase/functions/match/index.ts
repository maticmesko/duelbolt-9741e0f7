// DUELBOLT · match
// Runs a match that matchmaking created. The browser never sees a right answer before it
// has answered, and every time is measured on the server.
//
// POST { action: "state",        match_id }
// POST { action: "next",         match_id, q_index, start_in? } -> the question (no answer), seconds, double?
//        start_in = ms until the clock starts: the client asks during the reveal and the intro, so the question is there on time
// POST { action: "answer",       match_id, q_index, choice }  -> choice = shown position 0..3, -1 = time out
// POST { action: "reveal",       match_id, q_index }          -> the other seats for that question, scores
// POST { action: "floor_next",   match_id, start_in? }        -> floor duel: computer turn events + your question
// POST { action: "floor_answer", match_id, q_index, choice }  -> choice -1 = pass
// Floor v2 (Dec 2026): the phone plays its own clock and answers a tap at once.
// POST { action: "floor_sync",   match_id, from?, since?, start_in? } -> the clocks and whose turn; questions from index `from`
//        (40, with their answer key); the other player's answers from q_index `since`; the computer's turn; the result when over
// POST { action: "floor_answer", match_id, answers: [{ qi, choice, ms }] } -> answers in order, ms = time on the phone's clock
// POST { action: "forfeit",      match_id }                   -> leaving: a loss that costs league points (rules.exitLp, never below zero)
// POST { action: "resume",       match_id, q_index, away_ms } -> back after a lost connection: the clock of the open question
//        moves on by the time away (10 s per match at most); away for longer, the duel ends here
//
// Every action reads what it needs in one database call (match_ctx) and writes in one more step:
// the database is far from most players, so each extra round trip is felt as a pause in the game.
// deno-lint-ignore-file no-explicit-any
import { handler, userIdOf, gate, loadCfg, json, fail, broadcast, publicSeats, Db } from "../_shared/supa.ts";
import {
  seatOf, getRound, questionView, secOf, isLast, botQuizRow, seatTotals,
  finishMatch, rightPos, floorBotTurn, GRACE_MS, FLOOR_GRACE_MS, PAUSE_MS, FLOOR_SLACK_MS, floorOptOrder, floorKey,
} from "../_shared/matches.ts";
import { qPts } from "../_shared/rules.ts";

type Ctx = { me: { profileId: string; cfg: any }; m: any; players: any[]; answers: any[]; round: any; q: any };

Deno.serve(handler(async (req, body, db) => {
  const id = String(body.match_id || "");
  if (!id) fail(400, "match", "match_id is required.");
  const act = body.action, qi = Number(body.q_index);
  const needsQ = act === "next" || act === "answer" || act === "reveal" || act === "floor_answer" || act === "resume";
  const c = await ctx(req, db, id, needsQ && Number.isInteger(qi) ? qi : null);
  switch (act) {
    case "state": return json(await state(db, c));
    case "next": return json(await next(db, c, qi, Number(body.start_in)));
    case "answer": return json(await answer(db, c, qi, Number(body.choice)));
    case "reveal": return json(await reveal(db, c, qi));
    case "floor_next": return json(await floorNext(db, c, Number(body.start_in)));
    case "floor_answer": return json(Array.isArray(body.answers) ? await floorAnswers(db, c, body.answers) : await floorAnswer(db, c, qi, Number(body.choice)));
    case "floor_sync": return json(await floorSync(db, c, body));
    case "forfeit": return json(await forfeit(db, c));
    case "resume": return json(await resume(db, c, qi, Number(body.away_ms)));
    default: return fail(400, "action", "Unknown action.");
  }
}));

// Who is calling, the match, its seats, every answer so far and (for one question) its round and question.
async function ctx(req: Request, db: Db, id: string, qi: number | null): Promise<Ctx> {
  const [uid, cfg] = await Promise.all([userIdOf(req, db), loadCfg(db)]);
  const { data, error } = await db.rpc("match_ctx", { _uid: uid, _match: id, _qi: qi });
  if (error) throw error;
  gate(data?.profile, data?.priv, cfg);
  if (!data.match) fail(404, "match", "Match not found.");
  return { me: { profileId: data.profile.id, cfg }, m: data.match, players: data.players || [], answers: data.answers || [], round: data.round, q: data.question };
}

// Totals per seat from answers that have landed (all = also computer answers still on their way).
function totalsOf(m: any, answers: any[], upTo: number | null, all = false) {
  const now = Date.now();
  const t: Record<number, { score: number; hits: number; rights: number }> = {};
  for (const r of answers) {
    if (upTo != null && r.q_index > upTo) continue;
    if (!r.answered_at || (!all && Date.parse(r.answered_at) > now)) continue;
    const s = (t[r.seat] ||= { score: 0, hits: 0, rights: 0 });
    s.score += r.points || 0;
    if (r.correct) { s.rights++; s.hits += isLast(m, r.q_index) ? 2 : 1; }
  }
  return t;
}

async function state(db: Db, c: Ctx) {
  const { m, players } = c;
  const mySeat = seatOf(players, c.me.profileId);
  const mine = players.find((p: any) => p.seat === mySeat);
  return {
    match_id: m.id, mode: m.mode, topic_id: m.topic_id, status: m.status, code: m.code,
    total: m.mode === "floor" ? null : m.question_ids.length, rules: publicRules(m.rules),
    my_seat: mySeat, seats: await publicSeats(db, players), totals: totalsOf(m, c.answers, null),
    floor: m.floor ? { turn: m.floor.turn, clocks: m.floor.clocks, turn_at: m.floor.turnAt, over: m.floor.over } : null,
    my_result: mine?.finished ? { result: mine.result, rewards: mine.rewards } : null,
    server_now: Date.now(),
  };
}
function publicRules(r: any) {
  return { qSec: r.qSec, photoSec: r.photoSec, audioSec: r.audioSec, lastDouble: r.lastDouble, floorSec: r.floorSec, floorPenalty: r.floorPenalty, revealMs: r.revealMs, audio: r.audio, speed: r.speed };
}

// ------------------------------------------------------------------ quiz modes
async function next(db: Db, c: Ctx, qi: number, startIn = 0) {
  const { m, players, answers } = c, id = m.id;
  if (m.mode === "floor") fail(400, "mode", "Use floor_next.");
  if (m.status !== "live") fail(409, "status", "This match is not running.");
  const mySeat = seatOf(players, c.me.profileId);
  const rows = answers.filter((a: any) => a.seat === mySeat).sort((a: any, b: any) => a.q_index - b.q_index);
  if (qi !== rows.length && !(rows[qi] && !rows[qi].answered_at)) fail(409, "order", "Answer the questions in order.");
  if (qi > 0 && rows[qi - 1] && !rows[qi - 1].answered_at) fail(409, "order", "Finish the previous question first.");
  if (!c.round || !c.q) fail(400, "round", "No such question.");
  const round = c.round, q = c.q, sec = secOf(m, q);
  // The clock may start a little later than now (the reveal of the last question and the intro of this one
  // are still on screen). Capped at what the game really shows, so nobody gets long to read ahead.
  const cap = qi === 0 ? 7000 : (m.rules.revealMs || 1000) + 2600 + (m.mode === "tutorial" ? 1700 : 0);
  let sentAt = Date.now() + Math.max(0, Math.min(cap, startIn || 0));
  let others = answers.filter((a: any) => a.q_index === qi && a.seat !== mySeat);
  if (rows[qi]) sentAt = Date.parse(rows[qi].sent_at);   // reconnect: same clock keeps running
  else {
    // computer seats answer this question now (their answers "land" at their time)
    const done = new Set(answers.filter((a: any) => a.q_index === qi).map((a: any) => a.seat));
    const add = players.filter((p: any) => p.is_bot && !done.has(p.seat)).map((p: any) => botQuizRow(m, p, qi, q, round.option_order, sentAt));
    const [, put] = await Promise.all([
      db.from("match_answers").insert({ match_id: id, seat: mySeat, q_index: qi, question_id: q.id, sent_at: new Date(sentAt).toISOString() }),
      add.length ? db.from("match_answers").upsert(add, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true }).select("seat") : null,
    ]);
    if (add.length && (put?.data || []).length < add.length) {
      // another player in the room asked at the same moment and their computer answers were stored: read those
      const { data: now } = await db.from("match_answers").select("seat, sent_at, answered_at").eq("match_id", id).eq("q_index", qi).neq("seat", mySeat);
      others = now || [];
    } else others = others.concat(add);
  }
  // a seat that played this question before I got it (challenges, Daily Duel): its tap lands as long after my question as it took them
  const landsAt = (o: any) => { const at = Date.parse(o.answered_at); return at < sentAt ? sentAt + Math.max(0, at - Date.parse(o.sent_at)) : at; };
  return {
    q_index: qi, total: m.question_ids.length, sec, double: isLast(m, qi),
    question: questionView(q, round.option_order),
    sent_at: sentAt, deadline: sentAt + sec * 1000, server_now: Date.now(),
    // when each other seat's tap lands (for the "opponent answered" tick), no choices
    others: others.map((o: any) => ({ seat: o.seat, lands_at: o.answered_at ? landsAt(o) : null })),
  };
}

async function answer(db: Db, c: Ctx, qi: number, choice: number) {
  const { m, players, answers } = c, id = m.id;
  if (m.mode === "floor") fail(400, "mode", "Use floor_answer.");
  const mySeat = seatOf(players, c.me.profileId);
  const row = answers.find((a: any) => a.seat === mySeat && a.q_index === qi);
  if (!row) fail(409, "order", "Ask for the question first.");
  if (row.answered_at) fail(409, "answered", "Already answered.");
  if (!c.round || !c.q) fail(400, "round", "No such question.");
  const sec = secOf(m, c.q), now = Date.now(), sent = Date.parse(row.sent_at), ms = Math.max(0, now - sent);
  const late = ms > sec * 1000 + GRACE_MS;
  const ch = late || !(choice >= 0 && choice <= 3) ? -1 : choice;
  const right = rightPos(c.round.option_order), correct = ch === right;
  const tSec = Math.min(ms, sec * 1000) / 1000;
  const points = correct ? qPts({ rules: m.rules }, tSec, sec) * (isLast(m, qi) ? 2 : 1) : 0;
  const set = { answered_at: new Date(Math.max(sent, Math.min(now, sent + sec * 1000))).toISOString(), choice: ch, correct, ms: ch === -1 ? null : Math.min(ms, sec * 1000), points };
  const people = players.some((p: any) => p.seat !== mySeat && p.profile_id && !p.is_bot);
  const [{ data: upd }] = await Promise.all([
    db.from("match_answers").update(set).eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).is("answered_at", null).select("seat"),
    people ? broadcast(db, "match:" + id, "answered", { seat: mySeat, q_index: qi }) : null,
  ]);
  if (!upd?.length) fail(409, "answered", "Already answered.");
  Object.assign(row, set);
  const out = await reveal(db, c, qi);
  return { ...out, mine: { choice: ch, correct, points, ms: set.ms }, right };
}

// Everything known about question qi for this player: who has answered (landed), what, scores.
async function reveal(db: Db, c: Ctx, qi: number) {
  const { m, players, answers } = c, id = m.id;
  const mySeat = seatOf(players, c.me.profileId);
  if (!c.round || !c.q) fail(400, "round", "No such question.");
  const round = c.round, q = c.q, sec = secOf(m, q), now = Date.now();
  const rows = answers.filter((a: any) => a.q_index === qi);
  const async = m.mode === "challenge";   // the other side plays at another time: never wait for them
  // a real player who has gone quiet may have lost the connection: their clock waits for what is left of the pause
  const pauseLeft = (seat: number) => {
    const p = players.find((x: any) => x.seat === seat);
    return !async && p && p.profile_id && !p.is_bot && !p.left_early ? Math.max(0, PAUSE_MS - (p.paused_ms || 0)) : 0;
  };
  const gone: number[] = [];
  // seats that never answered (closed the app, lost signal) are timed out
  const lost = rows.filter((r: any) => !r.answered_at && now > Date.parse(r.sent_at) + sec * 1000 + GRACE_MS + pauseLeft(r.seat));
  for (const r of lost) if (pauseLeft(r.seat) > 0) gone.push(r.seat);
  await Promise.all(lost.map((r: any) => {
    const set = { answered_at: new Date(Date.parse(r.sent_at) + sec * 1000).toISOString(), choice: -1, correct: false, points: 0 };
    Object.assign(r, set);
    return db.from("match_answers").update(set).eq("match_id", id).eq("seat", r.seat).eq("q_index", qi).is("answered_at", null);
  }));
  const bySeat: Record<number, any> = {};
  for (const r of rows) bySeat[r.seat] = r;
  // you may only see the others after your own answer (or your time out)
  if (!bySeat[mySeat]?.answered_at && m.mode !== "floor") fail(409, "early", "Answer first.");
  // a live human who has not even opened the question in time counts as a time out
  const firstSent = Math.min(...rows.map((r: any) => Date.parse(r.sent_at)));
  for (const p of players) {
    if (bySeat[p.seat] || async || !p.profile_id || p.is_bot || p.left_early) continue;
    if (now > firstSent + sec * 1000 + GRACE_MS + 3000 + pauseLeft(p.seat)) {
      if (pauseLeft(p.seat) > 0) gone.push(p.seat);
      const r = { match_id: id, seat: p.seat, q_index: qi, question_id: q.id, sent_at: new Date(firstSent).toISOString(), answered_at: new Date(firstSent + sec * 1000).toISOString(), choice: -1, correct: false, points: 0 };
      await db.from("match_answers").upsert(r, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true });
      bySeat[p.seat] = r; answers.push(r);
    }
  }
  const others = players.filter((p: any) => p.seat !== mySeat && p.profile_id).map((p: any) => {
    const r = bySeat[p.seat];
    if (r && r.answered_at && Date.parse(r.answered_at) <= now) {
      return { seat: p.seat, landed: true, choice: r.choice, correct: r.correct, points: r.points, ms: r.ms };
    }
    if (async && !r) return { seat: p.seat, landed: false, later: true };
    const landsAt = r?.answered_at ? Date.parse(r.answered_at) : r ? Date.parse(r.sent_at) + sec * 1000 : null;
    const wait = { seat: p.seat, landed: false, wait_ms: Math.max(p.is_bot ? 0 : 600, landsAt ? landsAt - now : 1000) };
    // a computer seat's answer is already decided: the player has answered, so it can travel now and the
    // client shows it when it lands, without asking again
    return p.is_bot && r?.answered_at ? { ...wait, soon: { choice: r.choice, correct: r.correct, points: r.points, ms: r.ms } } : wait;
  });
  const everyone = others.every((o: any) => o.landed || o.later);
  const soon = !everyone && others.every((o: any) => o.landed || o.later || o.soon);
  let result: any = null;
  if (gone.length && players.length === 2) {
    // a duel does not go on without the other player: it ends here, with the score as it stands
    const done = await finishMatch(db, c.me.cfg, id, { dropSeat: gone[0] });
    const meRow = done.players.find((p: any) => p.seat === mySeat);
    const [seats, totals] = await Promise.all([publicSeats(db, done.players), seatTotals(db, done.m)]);
    result = { result: meRow?.result ?? null, pending: false, rewards: meRow?.rewards ?? null, seats, totals, dropped: gone[0] };
  } else if (gone.length) {
    // a bigger table plays on; that player's pause is used up
    await db.from("match_players").update({ paused_ms: PAUSE_MS }).eq("match_id", id).in("seat", gone);
  }
  if (!result && everyone && qi === m.question_ids.length - 1) {
    const done = async ? await finishMatch(db, c.me.cfg, id, { asyncSeat: mySeat }) : await finishMatch(db, c.me.cfg, id);
    const meRow = done.players.find((p: any) => p.seat === mySeat);
    const [seats, totals] = await Promise.all([publicSeats(db, done.players), seatTotals(db, done.m)]);
    result = { result: meRow?.result ?? null, pending: async && !meRow?.result, rewards: meRow?.rewards ?? null, seats, totals };
  }
  return {
    q_index: qi, right: rightPos(round.option_order), others, totals: totalsOf(m, answers, qi),
    totals_soon: soon ? totalsOf(m, answers, qi, true) : null, everyone_in: everyone, finished: result, server_now: now,
  };
}

// ------------------------------------------------------------------ floor duel
async function floorNext(db: Db, c: Ctx, startIn = 0) {
  const { m, players } = c, id = m.id;
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, c.me.profileId);
  const F = m.floor, now = Date.now();
  // the first question of the duel may be asked for during the VS countdown: its clock starts when that ends
  const lead = F.qi === 0 ? Math.max(0, Math.min(7000, startIn || 0)) : 0;
  const events: any[] = [];
  let save: Promise<any> | null = null, drop: number | null = null;
  if (!F.over && F.turn !== mySeat) {
    const opp = players.find((p: any) => p.seat === F.turn);
    if (opp?.is_bot) {
      const ids: string[] = Array.from({ length: 14 }, (_, k) => m.question_ids[(F.qi + k) % m.question_ids.length]);
      const { data: lv } = await db.from("questions").select("id, level").in("id", ids);
      const levelOf: Record<string, number> = {};
      for (const r of lv || []) levelOf[r.id] = r.level;
      const turn = floorBotTurn(m, opp, ids.map((x) => levelOf[x] || 2), F.qi, Math.max(now + lead, F.turnAt), F.clocks[F.turn]);
      const rounds = await Promise.all(turn.events.map((ev: any) => getRound(db, m, ev.qi)));
      const put: any[] = [];
      turn.events.forEach((ev: any, k: number) => {
        const r = rounds[k];
        const right = rightPos(r.round.option_order), wrongs = [0, 1, 2, 3].filter((x) => x !== right);
        const choice = ev.ms == null ? -1 : ev.ok ? right : wrongs[Math.floor(Math.random() * 3)];
        put.push({
          match_id: id, seat: opp.seat, q_index: ev.qi, question_id: r.q.id,
          sent_at: new Date(ev.at - (ev.ms || 0)).toISOString(), answered_at: new Date(ev.at).toISOString(),
          choice, correct: ev.ok && ev.ms != null, ms: ev.ms, points: ev.ok && ev.ms != null ? 1 : 0,
        });
        events.push({ q_index: ev.qi, question: questionView(r.q, r.round.option_order), right, choice, ok: ev.ok && ev.ms != null, at: ev.at });
      });
      F.clocks[F.turn] = turn.clock;
      F.qi = turn.qi;
      F.turnAt = turn.at;
      if (turn.clock <= 0) { F.over = true; F.loser = F.turn; }
      else F.turn = mySeat;
      save = Promise.all([
        put.length ? db.from("match_answers").upsert(put, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true }) : null,
        db.from("matches").update({ floor: F }).eq("id", id),
      ]);
    } else if (now - Math.max(F.turnAt, 0) > F.clocks[F.turn] + 1500 + Math.max(0, PAUSE_MS - (opp?.paused_ms || 0))) {
      // the other human stopped playing (a lost connection that did not come back): their clock has run out
      F.clocks[F.turn] = 0; F.over = true; F.loser = F.turn; drop = F.turn;
      save = db.from("matches").update({ floor: F }).eq("id", id);
    }
  }
  if (F.over) {
    await save;
    const done = await finishMatch(db, c.me.cfg, id, drop != null ? { dropSeat: drop } : {});
    return { events, floor: F, finished: myResult(done, mySeat), dropped: drop, server_now: now };
  }
  if (F.turn !== mySeat) { await save; return { events, floor: F, wait: true, server_now: now }; }
  // your turn: the question at F.qi; your clock starts at turnAt
  const [{ round, q }] = await Promise.all([getRound(db, m, F.qi), save]);
  if (!c.answers.some((a: any) => a.seat === mySeat && a.q_index === F.qi)) {
    // First time this question reaches the player: their clock starts no earlier than now. The lobby and the
    // VS countdown take longer than the 3 s head start, which used to cost the first player several seconds.
    const t0 = Date.now() + lead, moved = t0 > F.turnAt;
    if (moved) F.turnAt = t0;
    await Promise.all([
      moved ? db.from("matches").update({ floor: F }).eq("id", id) : null,
      db.from("match_answers").insert({ match_id: id, seat: mySeat, q_index: F.qi, question_id: q.id, sent_at: new Date(Math.max(now, F.turnAt)).toISOString() }),
    ]);
  }
  return { events, floor: F, q_index: F.qi, question: questionView(q, round.option_order), turn_at: F.turnAt, my_clock: F.clocks[mySeat], server_now: Date.now() };
}

async function floorAnswer(db: Db, c: Ctx, qi: number, choice: number) {
  const { m, players } = c, id = m.id;
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, c.me.profileId);
  const F = m.floor, now = Date.now();
  if (F.over) fail(409, "over", "The duel is over.");
  if (F.turn !== mySeat || F.qi !== qi) fail(409, "turn", "Not your question.");
  if (!c.round) fail(400, "round", "No such question.");
  const start = Math.max(F.turnAt, 0);
  const elapsed = Math.max(0, now - start - FLOOR_GRACE_MS);
  const pass = !(choice >= 0 && choice <= 3);
  const right = rightPos(c.round.option_order), ok = !pass && choice === right;
  const opp = players.find((p: any) => p.seat !== mySeat);
  F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - elapsed);
  if (F.clocks[mySeat] > 0) {
    if (ok) { F.turn = opp.seat; F.turnAt = now + 650; F.qi = qi + 1; }
    else { F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - m.rules.floorPenalty * 1000); F.qi = qi + 1; F.turnAt = now + (pass ? 0 : 900); }
  }
  if (F.clocks[mySeat] <= 0) { F.over = true; F.loser = mySeat; }
  await Promise.all([
    db.from("match_answers").update({ answered_at: new Date(now).toISOString(), choice: pass ? -1 : choice, correct: ok, ms: elapsed, points: ok ? 1 : 0 })
      .eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).is("answered_at", null),
    db.from("matches").update({ floor: F }).eq("id", id),
    opp?.profile_id && !opp.is_bot ? broadcast(db, "match:" + id, "floor", { floor: F, seat: mySeat, q_index: qi, choice: pass ? -1 : choice, ok, right }) : null,
  ]);
  let finished = null;
  if (F.over) finished = myResult(await finishMatch(db, c.me.cfg, id), mySeat);
  return { ok, right, pass, floor: F, finished, server_now: Date.now() };
}

// ------------------------------------------------------------------ floor duel v2 (Dec 2026)
// The phone gets the questions ahead with a light answer key, so a tap is answered at once; it runs its own clock
// and sends its answers in order with the time each took. The server keeps the clocks (a reported time is never
// shorter than what the server saw, less FLOOR_SLACK_MS for the network), plays the computer and decides the result.
// Two players' phones also tell each other every step over the match channel, so the other phone follows live.
const FLOOR_PACK = 40;
// what a phone needs of the floor state (the stored one also keeps question levels and the real-people data)
const slimFloor = (F: any) => ({ turn: F.turn, clocks: F.clocks, turnAt: F.turnAt, qi: F.qi, over: F.over, loser: F.loser });

async function floorPack(db: Db, m: any, from: number) {
  const len = m.question_ids.length, idx = Array.from({ length: FLOOR_PACK }, (_, k) => from + k);
  const ids = Array.from(new Set(idx.map((qi) => m.question_ids[qi % len])));
  const { data } = await db.from("questions").select("*").in("id", ids);
  const byId: Record<string, any> = {};
  for (const q of data || []) byId[q.id] = q;
  return idx.filter((qi) => byId[m.question_ids[qi % len]]).map((qi) => {
    const order = floorOptOrder(m.id, qi);
    return { qi, ...questionView(byId[m.question_ids[qi % len]], order), k: floorKey(m.id, qi, rightPos(order)) };
  });
}

// World players (seats that look like people) play a Floor duel the way real players do (Dec 2026, Matic: "it must feel like
// a live player"). F.hp holds answers of real people (time on the clock, right or not), F.rr each question's real
// right-answer rate; both are read by the first floor_sync. A world player answers each question right as often as
// people do, with a time drawn from people's answers that were right (or wrong), a little jitter on top.
// Real data at the time of writing: people answer a floor question in about 2 s and get 36 % right; the old model
// answered in 3 s and got 69 % right, which felt like a machine.
function humanAttempt(F: any, qi: number, len: number, opp: any) {
  const rr = Array.isArray(F.rr) ? F.rr[qi % len] : null;
  const k = typeof F.hk === "number" ? F.hk : 0.8;   // people are less accurate under the floor clock than in a duel
  const skill = (opp.bot_skill ?? 0.65) - 0.65;
  const p = Math.max(0.1, Math.min(0.92, (rr ?? 0.5) * k + skill * 0.4));
  const ok = Math.random() < p;
  const pool = Array.isArray(F.hp) ? F.hp.filter((x: any) => !!x[1] === ok) : [];
  let ms: number;
  if (pool.length >= 5) ms = pool[Math.floor(Math.random() * pool.length)][0] * (0.85 + Math.random() * 0.3);
  else ms = Math.exp(Math.log(ok ? 2400 : 1700) + (Math.random() + Math.random() + Math.random() - 1.5) * (ok ? 0.55 : 0.7));
  const sp = Math.max(0.8, Math.min(1.25, (opp.bot_speed ?? 4) / 4));
  return { ms: Math.round(Math.max(450, Math.min(9000, ms * sp))), ok };
}
function floorHumanTurn(m: any, opp: any, F: any, startQi: number, startAt: number, clockMs: number) {
  const events: any[] = [], len = m.question_ids.length;
  let qi = startQi, at = startAt, clock = clockMs, passed = false;
  while (events.length < 40) {
    const a = humanAttempt(F, qi, len, opp);
    if (a.ms >= clock) { at += clock; clock = 0; events.push({ qi, ms: null, ok: false, at }); break; }
    clock -= a.ms; at += a.ms;
    events.push({ qi, ms: a.ms, ok: a.ok, at });
    if (a.ok) { at += 650; passed = true; qi++; break; }
    clock -= m.rules.floorPenalty * 1000; at += 900; qi++;
    if (clock <= 0) { clock = 0; break; }
  }
  return { events, qi, at, clock, passed };
}

// The computer's whole turn, from startAt: its answers are stored, the turn comes back (or its clock runs out).
async function floorBotNow(db: Db, m: any, F: any, opp: any, startAt: number) {
  const len = m.question_ids.length;
  const ids: string[] = Array.from({ length: 14 }, (_, k) => m.question_ids[(F.qi + k) % len]);
  // question levels: kept in the floor state since the first floor_sync, so the hot path needs no extra read
  let levels: number[];
  if (Array.isArray(F.lv) && F.lv.length === len) levels = ids.map((_, k) => F.lv[(F.qi + k) % len] || 2);
  else {
    const { data: lv } = await db.from("questions").select("id, level").in("id", ids);
    const levelOf: Record<string, number> = {};
    for (const r of lv || []) levelOf[r.id] = r.level;
    levels = ids.map((x) => levelOf[x] || 2);
  }
  // a world player plays like recorded people; a seat shown as the computer (Practice) keeps its difficulty model
  const turn = !opp.shown_as_computer && Array.isArray(F.rr) ? floorHumanTurn(m, opp, F, F.qi, startAt, F.clocks[F.turn]) : floorBotTurn(m, opp, levels, F.qi, startAt, F.clocks[F.turn]);
  const events: any[] = [], put: any[] = [];
  let clock = F.clocks[F.turn];
  for (const ev of turn.events) {
    const right = rightPos(floorOptOrder(m.id, ev.qi)), wrongs = [0, 1, 2, 3].filter((x) => x !== right);
    const answered = ev.ms != null, ok = ev.ok && answered;
    const choice = !answered ? -1 : ok ? right : wrongs[Math.floor(Math.random() * 3)];
    clock = !answered ? 0 : Math.max(0, clock - ev.ms - (ok ? 0 : m.rules.floorPenalty * 1000));
    put.push({
      match_id: m.id, seat: opp.seat, q_index: ev.qi, question_id: m.question_ids[ev.qi % len],
      sent_at: new Date(ev.at - (ev.ms || 0)).toISOString(), answered_at: new Date(ev.at).toISOString(),
      choice, correct: ok, ms: ev.ms, points: ok ? 1 : 0,
    });
    events.push({ q_index: ev.qi, right, choice, ok, at: ev.at, ms: ev.ms, clock });
  }
  F.clocks[F.turn] = turn.clock;
  F.qi = turn.qi;
  F.turnAt = turn.at;
  if (turn.clock <= 0) { F.over = true; F.loser = F.turn; }
  else F.turn = opp.seat === 0 ? 1 : 0;   // two seats: back to the player
  return { events, put };
}

async function floorSync(db: Db, c: Ctx, body: any) {
  const { m, players, answers } = c, id = m.id;
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, c.me.profileId);
  const F = m.floor, now = Date.now();
  const lead = Math.max(0, Math.min(7000, Number(body.start_in) || 0));
  let dirty = false, drop: number | null = null, events: any[] = [], put: any[] = [], botFrom: number | null = null;
  // the first question waits for the VS countdown of the player who starts
  if (!F.over && F.qi === 0 && F.turn === mySeat && !answers.some((a: any) => a.answered_at) && lead && now + lead > F.turnAt) { F.turnAt = now + lead; dirty = true; }
  if (!F.over && F.turn !== mySeat) {
    const opp = players.find((p: any) => p.seat === F.turn);
    if (opp?.is_bot) {
      const at = Math.max(now + lead, F.turnAt); botFrom = at;
      ({ events, put } = await floorBotNow(db, m, F, opp, at));
      dirty = true;
    } else if (now - Math.max(F.turnAt, 0) > F.clocks[F.turn] + 3000 + Math.max(0, PAUSE_MS - (opp?.paused_ms || 0))) {
      // the other player stopped playing (a lost connection that did not come back): their clock has run out
      F.clocks[F.turn] = 0; F.over = true; F.loser = F.turn; drop = F.turn; dirty = true;
    }
  }
  // from / since below 0 = from the question the duel is on now (a phone that picks the duel up again)
  const from = Number(body.from) < 0 ? F.qi : Number(body.from), since = Number(body.since) < 0 ? F.qi : Number(body.since);
  // only the phone whose turn it is (or that plays the computer) writes the floor state: the other one only reads,
  // so it can never put back an older state over a move that is being saved
  const writer = F.turn === mySeat || !!players.find((p: any) => p.seat !== mySeat)?.is_bot;
  const needLv = writer && (!Array.isArray(F.lv) || F.lv.length !== m.question_ids.length);
  const oppSeat = players.find((p: any) => p.seat !== mySeat), needHp = needLv && !!oppSeat?.is_bot && !oppSeat?.shown_as_computer;
  const [pack, lvRows, hpRows] = await Promise.all([
    Number.isInteger(from) && from >= 0 ? floorPack(db, m, from) : null,
    needLv ? db.from("questions").select("id, level, plays, rights").in("id", m.question_ids).then((r: any) => r.data || []) : null,
    // the latest answers of real people (never a world player's or the computer's), with the mode of their match
    needHp ? db.from("match_answers").select("ms, correct, match_players!inner(is_bot, matches!inner(mode))")
      .eq("match_players.is_bot", false).not("ms", "is", null).gt("ms", 0)
      .order("answered_at", { ascending: false }).limit(600).then((r: any) => r.data || [], () => []) : null,
  ]);
  if (lvRows) {
    const byId: Record<string, any> = {};
    for (const r of lvRows) byId[r.id] = r;
    F.lv = m.question_ids.map((x: string) => byId[x]?.level || 2);
    // each question's right-answer rate among real people (question_stats_add counts people only), 10 answers of prior
    F.rr = m.question_ids.map((x: string) => { const q = byId[x]; return Math.round(1000 * (((q?.rights || 0) + 4.5) / ((q?.plays || 0) + 10))) / 1000; });
    dirty = true;
  }
  if (hpRows) {
    // floor answers as they are; other modes start the clock after a reading second, so a floor answer takes ~0.7 s longer
    const fl: number[][] = [], other: number[][] = [];
    for (const r of hpRows) {
      const mode = r.match_players?.matches?.mode, ms = Number(r.ms);
      if (!(ms > 0) || ms > 15000 || mode === "tutorial") continue;
      if (mode === "floor") fl.push([ms, r.correct ? 1 : 0]); else other.push([ms + 700, r.correct ? 1 : 0]);
    }
    const hp = fl.slice(0, 160).concat(other.slice(0, Math.max(0, 160 - fl.length)));
    if (hp.length >= 10) F.hp = hp;
    const acc = (L: number[][]) => L.length ? L.reduce((s2, x) => s2 + x[1], 0) / L.length : null;
    const af = fl.length >= 30 ? acc(fl) : null, ao = other.length >= 30 ? acc(other) : null;
    F.hk = af != null && ao ? Math.max(0.55, Math.min(1.1, af / ao)) : 0.8;
  }
  await Promise.all([
    put.length ? db.from("match_answers").upsert(put, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true }) : null,
    dirty ? db.from("matches").update({ floor: F }).eq("id", id) : null,
  ]);
  const theirs = Number.isInteger(since)
    ? answers.filter((a: any) => a.seat !== mySeat && a.answered_at && a.q_index >= since).map((a: any) => ({ q_index: a.q_index, choice: a.choice, ok: !!a.correct }))
    : undefined;
  let finished = null;
  if (F.over) finished = myResult(await finishMatch(db, c.me.cfg, id, drop != null ? { dropSeat: drop } : {}), mySeat);
  else if (m.status === "done") { const me = players.find((p: any) => p.seat === mySeat); finished = me?.finished ? { result: me.result, rewards: me.rewards } : null; }
  const other = players.find((p: any) => p.seat !== mySeat);
  // peer: the other seat is a person whose phone sends its steps over the match channel
  return { v: 2, floor: slimFloor(F), my_seat: mySeat, peer: !!other?.profile_id && !other?.is_bot, questions: pack || undefined, theirs, events, bot_from: botFrom, finished, dropped: drop, server_now: Date.now() };
}

async function floorAnswers(db: Db, c: Ctx, list: any[]) {
  const { m, players } = c, id = m.id;
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, c.me.profileId);
  const F = m.floor, now = Date.now(), len = m.question_ids.length;
  const opp = players.find((p: any) => p.seat !== mySeat);
  const rows: any[] = [], done: any[] = [];
  let waitTurn = false;
  for (const a of list.slice(0, 30)) {
    const qi = Number(a?.qi), choice = Number(a?.choice);
    if (!Number.isInteger(qi)) continue;
    if (F.over) break;
    if (qi < F.qi) continue;                                   // already counted (the same list sent again)
    if (F.turn !== mySeat) { waitTurn = true; break; }          // the turn has not reached us on the server yet: send again
    if (qi > F.qi) fail(409, "sync", "Out of step.");
    const seen = Math.max(0, now - F.turnAt);
    const told = Number.isFinite(Number(a?.ms)) ? Math.max(0, Math.min(600000, Number(a.ms))) : Math.max(0, seen - FLOOR_GRACE_MS);
    // a player's very first answer may come up to 8 s later than the server expects: their VS countdown can end after the
    // other player's right answer handed them the turn, and their clock starts only when they see the question
    const first = !rows.length && !c.answers.some((x: any) => x.seat === mySeat && x.answered_at);
    const elapsed = Math.round(Math.max(told, seen - FLOOR_SLACK_MS - (first ? 8000 : 0)));
    const pass = !(choice >= 0 && choice <= 3);
    const right = rightPos(floorOptOrder(id, qi)), ok = !pass && choice === right;
    F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - elapsed);
    const inTime = F.clocks[mySeat] > 0;
    if (inTime) {
      if (ok) { F.turn = opp.seat; F.turnAt = now + 650; F.qi = qi + 1; }
      else { F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - m.rules.floorPenalty * 1000); F.qi = qi + 1; F.turnAt = now + (pass ? 0 : 900); }
    }
    if (F.clocks[mySeat] <= 0) { F.over = true; F.loser = mySeat; }
    rows.push({
      match_id: id, seat: mySeat, q_index: qi, question_id: m.question_ids[qi % len],
      sent_at: new Date(now - elapsed).toISOString(), answered_at: new Date(now).toISOString(),
      choice: pass ? -1 : choice, correct: ok && inTime, ms: elapsed, points: ok && inTime ? 1 : 0,
    });
    done.push({ qi, choice: pass ? -1 : choice, ok: ok && inTime, clock: F.clocks[mySeat] });
  }
  // the turn went to the computer: it plays it right away (from the end of the right-answer flash)
  let events: any[] = [], put: any[] = [], botFrom: number | null = null;
  if (!F.over && F.turn !== mySeat && opp?.is_bot) { botFrom = F.turnAt; ({ events, put } = await floorBotNow(db, m, F, opp, F.turnAt)); }
  if (rows.length || put.length) {
    await Promise.all([
      db.from("match_answers").upsert(rows.concat(put), { onConflict: "match_id,seat,q_index" }),
      db.from("matches").update({ floor: F }).eq("id", id),
      opp?.profile_id && !opp.is_bot && done.length ? broadcast(db, "match:" + id, "floor", { v: 2, floor: slimFloor(F), seat: mySeat, answers: done }) : null,
    ]);
  }
  let finished = null;
  if (F.over) finished = myResult(await finishMatch(db, c.me.cfg, id), mySeat);
  return { v: 2, done: done.length, wait_turn: waitTurn, floor: slimFloor(F), events, bot_from: botFrom, finished, server_now: Date.now() };
}

function myResult(done: any, seat: number) {
  const r = done.players.find((p: any) => p.seat === seat);
  return { result: r?.result ?? null, rewards: r?.rewards ?? null };
}

// ------------------------------------------------------------------ leaving
async function forfeit(db: Db, c: Ctx) {
  const { m, players } = c, id = m.id;
  const mySeat = seatOf(players, c.me.profileId);
  if (m.status === "done") return { ok: true };
  await db.from("match_players").update({ left_early: true }).eq("match_id", id).eq("seat", mySeat);
  if (m.mode === "challenge") {
    // the rest of your questions count as time outs; the challenge stays open for the other side
    const done = await finishMatch(db, c.me.cfg, id, { asyncSeat: mySeat, quitSeat: mySeat });
    return { ok: true, finished: myResult(done, mySeat) };
  }
  const done = await finishMatch(db, c.me.cfg, id, { quitSeat: mySeat });
  await broadcast(db, "match:" + id, "left", { seat: mySeat });
  return { ok: true, finished: myResult(done, mySeat) };
}

// ------------------------------------------------------------------ back after a lost connection
// The player's clock stood still while they were away: the open question (or floor turn) starts that much later.
// Each player has 10 s of this per match. Away for longer, the duel ends here: the score as it stands decides
// (a floor duel goes to the player who stayed) and the league is left alone for the player who dropped.
async function resume(db: Db, c: Ctx, qi: number, away: number) {
  const { m, players, answers } = c, id = m.id;
  const mySeat = seatOf(players, c.me.profileId);
  const me = players.find((p: any) => p.seat === mySeat);
  if (m.status !== "live") return { ended: true, finished: me?.finished ? { result: me.result, rewards: me.rewards } : null, server_now: Date.now() };
  const left = Math.max(0, PAUSE_MS - (me.paused_ms || 0));
  away = Number.isFinite(away) ? Math.max(0, away) : 0;
  if (away > left + 1500) {
    if (m.mode === "floor" && !m.floor.over) { m.floor.over = true; m.floor.loser = mySeat; await db.from("matches").update({ floor: m.floor }).eq("id", id); }
    const done = await finishMatch(db, c.me.cfg, id, { dropSeat: mySeat });
    if (players.some((p: any) => p.seat !== mySeat && p.profile_id && !p.is_bot)) await broadcast(db, "match:" + id, "left", { seat: mySeat, dropped: true });
    return { ended: true, dropped: true, finished: myResult(done, mySeat), server_now: Date.now() };
  }
  const now = Date.now();
  if (m.mode === "floor") {
    const F = m.floor;
    const shift = !F.over && F.turn === mySeat ? Math.round(Math.min(away, left, Math.max(0, now - F.turnAt))) : 0;
    if (shift > 0) {
      F.turnAt += shift;
      await Promise.all([
        db.from("matches").update({ floor: F }).eq("id", id),
        db.from("match_players").update({ paused_ms: (me.paused_ms || 0) + shift }).eq("match_id", id).eq("seat", mySeat),
      ]);
    }
    return { ok: true, floor: F, paused_ms: (me.paused_ms || 0) + shift, server_now: Date.now() };
  }
  const row = answers.find((a: any) => a.seat === mySeat && a.q_index === qi && !a.answered_at);
  if (!row || !c.q) return { ok: true, paused_ms: me.paused_ms || 0, server_now: Date.now() };
  const sent = Date.parse(row.sent_at), shift = Math.round(Math.min(away, left, Math.max(0, now - sent)));
  if (shift > 0) {
    await Promise.all([
      db.from("match_answers").update({ sent_at: new Date(sent + shift).toISOString() }).eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).is("answered_at", null),
      db.from("match_players").update({ paused_ms: (me.paused_ms || 0) + shift }).eq("match_id", id).eq("seat", mySeat),
    ]);
  }
  return { ok: true, q_index: qi, sent_at: sent + shift, deadline: sent + shift + secOf(m, c.q) * 1000, paused_ms: (me.paused_ms || 0) + shift, server_now: Date.now() };
}
