// DUELBOLT · match
// Runs a match that matchmaking created. The browser never sees a right answer before it
// has answered, and every time is measured on the server.
//
// POST { action: "state",        match_id }
// POST { action: "next",         match_id, q_index }          -> the question (no answer), seconds, double?
// POST { action: "answer",       match_id, q_index, choice }  -> choice = shown position 0..3, -1 = time out
// POST { action: "reveal",       match_id, q_index }          -> the other seats for that question, scores
// POST { action: "floor_next",   match_id }                   -> floor duel: computer turn events + your question
// POST { action: "floor_answer", match_id, q_index, choice }  -> choice -1 = pass
// POST { action: "forfeit",      match_id }
// deno-lint-ignore-file no-explicit-any
import { handler, caller, json, fail, broadcast, publicSeats, Db } from "../_shared/supa.ts";
import {
  loadMatch, seatOf, getRound, questionView, secOf, isLast, botQuizRow, landTimeouts, seatTotals,
  finishMatch, rightPos, floorBotTurn, GRACE_MS, FLOOR_GRACE_MS,
} from "../_shared/matches.ts";
import { qPts } from "../_shared/rules.ts";

Deno.serve(handler(async (req, body, db) => {
  const me = await caller(req, db);
  const id = String(body.match_id || "");
  if (!id) fail(400, "match", "match_id is required.");
  switch (body.action) {
    case "state": return json(await state(db, me, id));
    case "next": return json(await next(db, me, id, Number(body.q_index)));
    case "answer": return json(await answer(db, me, id, Number(body.q_index), Number(body.choice)));
    case "reveal": return json(await reveal(db, me, id, Number(body.q_index)));
    case "floor_next": return json(await floorNext(db, me, id));
    case "floor_answer": return json(await floorAnswer(db, me, id, Number(body.q_index), Number(body.choice)));
    case "forfeit": return json(await forfeit(db, me, id));
    default: return fail(400, "action", "Unknown action.");
  }
}));

async function state(db: Db, me: any, id: string) {
  const { m, players } = await loadMatch(db, id);
  const mySeat = seatOf(players, me.profileId);
  const totals = await seatTotals(db, m);
  const mine = players.find((p: any) => p.seat === mySeat);
  return {
    match_id: m.id, mode: m.mode, topic_id: m.topic_id, status: m.status, code: m.code,
    total: m.mode === "floor" ? null : m.question_ids.length, rules: publicRules(m.rules),
    my_seat: mySeat, seats: await publicSeats(db, players), totals,
    floor: m.floor ? { turn: m.floor.turn, clocks: m.floor.clocks, turn_at: m.floor.turnAt, over: m.floor.over } : null,
    my_result: mine?.finished ? { result: mine.result, rewards: mine.rewards } : null,
    server_now: Date.now(),
  };
}
function publicRules(r: any) {
  return { qSec: r.qSec, photoSec: r.photoSec, audioSec: r.audioSec, lastDouble: r.lastDouble, floorSec: r.floorSec, floorPenalty: r.floorPenalty, revealMs: r.revealMs, audio: r.audio, speed: r.speed };
}

// ------------------------------------------------------------------ quiz modes
async function next(db: Db, me: any, id: string, qi: number) {
  const { m, players } = await loadMatch(db, id);
  if (m.mode === "floor") fail(400, "mode", "Use floor_next.");
  if (m.status !== "live") fail(409, "status", "This match is not running.");
  const mySeat = seatOf(players, me.profileId);
  const { data: mine } = await db.from("match_answers").select("q_index, sent_at, answered_at").eq("match_id", id).eq("seat", mySeat).order("q_index");
  const rows = mine || [];
  if (qi !== rows.length && !(rows[qi] && !rows[qi].answered_at)) fail(409, "order", "Answer the questions in order.");
  if (qi > 0 && rows[qi - 1] && !rows[qi - 1].answered_at) fail(409, "order", "Finish the previous question first.");
  const { round, q } = await getRound(db, m, qi);
  const sec = secOf(m, q);
  let sentAt = Date.now();
  if (rows[qi]) sentAt = Date.parse(rows[qi].sent_at);   // reconnect: same clock keeps running
  else {
    await db.from("match_answers").insert({ match_id: id, seat: mySeat, q_index: qi, question_id: q.id, sent_at: new Date(sentAt).toISOString() });
    // computer seats answer this question now (their answers "land" at their time)
    const bots = players.filter((p: any) => p.is_bot);
    if (bots.length) {
      const { data: have } = await db.from("match_answers").select("seat").eq("match_id", id).eq("q_index", qi);
      const done = new Set((have || []).map((r: any) => r.seat));
      const add = bots.filter((p: any) => !done.has(p.seat)).map((p: any) => botQuizRow(m, p, qi, q, round.option_order, sentAt));
      if (add.length) await db.from("match_answers").upsert(add, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true });
    }
  }
  const { data: others } = await db.from("match_answers").select("seat, sent_at, answered_at").eq("match_id", id).eq("q_index", qi).neq("seat", mySeat);
  // a seat that played this question before I got it (challenges, Daily Duel): its tap lands as long after my question as it took them
  const landsAt = (o: any) => { const at = Date.parse(o.answered_at); return at < sentAt ? sentAt + Math.max(0, at - Date.parse(o.sent_at)) : at; };
  return {
    q_index: qi, total: m.question_ids.length, sec, double: isLast(m, qi),
    question: questionView(q, round.option_order),
    sent_at: sentAt, deadline: sentAt + sec * 1000, server_now: Date.now(),
    // when each other seat's tap lands (for the "opponent answered" tick), no choices
    others: (others || []).map((o: any) => ({ seat: o.seat, lands_at: o.answered_at ? landsAt(o) : null })),
  };
}

async function answer(db: Db, me: any, id: string, qi: number, choice: number) {
  const { m, players } = await loadMatch(db, id);
  if (m.mode === "floor") fail(400, "mode", "Use floor_answer.");
  const mySeat = seatOf(players, me.profileId);
  const { data: row } = await db.from("match_answers").select("*").eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).maybeSingle();
  if (!row) fail(409, "order", "Ask for the question first.");
  if (row.answered_at) fail(409, "answered", "Already answered.");
  const { round, q } = await getRound(db, m, qi);
  const sec = secOf(m, q), now = Date.now(), ms = now - Date.parse(row.sent_at);
  const late = ms > sec * 1000 + GRACE_MS;
  const c = late || !(choice >= 0 && choice <= 3) ? -1 : choice;
  const right = rightPos(round.option_order), correct = c === right;
  const tSec = Math.min(ms, sec * 1000) / 1000;
  const points = correct ? qPts({ rules: m.rules }, tSec, sec) * (isLast(m, qi) ? 2 : 1) : 0;
  const { data: upd } = await db.from("match_answers")
    .update({ answered_at: new Date(Math.min(now, Date.parse(row.sent_at) + sec * 1000)).toISOString(), choice: c, correct, ms: c === -1 ? null : Math.min(ms, sec * 1000), points })
    .eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).is("answered_at", null).select("seat");
  if (!upd?.length) fail(409, "answered", "Already answered.");
  await broadcast(db, "match:" + id, "answered", { seat: mySeat, q_index: qi });
  const out = await reveal(db, me, id, qi);
  return { ...out, mine: { choice: c, correct, points, ms: c === -1 ? null : Math.min(ms, sec * 1000) }, right: right };
}

// Everything known about question qi for this player: who has answered (landed), what, scores.
async function reveal(db: Db, me: any, id: string, qi: number) {
  const { m, players } = await loadMatch(db, id);
  const mySeat = seatOf(players, me.profileId);
  const { data: mine } = await db.from("match_answers").select("answered_at").eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).maybeSingle();
  if (!mine?.answered_at && m.mode !== "floor") {
    // you may only see the others after your own answer (or your time out)
    const { q } = await getRound(db, m, qi);
    await landTimeouts(db, m, qi, q);
    const { data: again } = await db.from("match_answers").select("answered_at").eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).maybeSingle();
    if (!again?.answered_at) fail(409, "early", "Answer first.");
  }
  const { round, q } = await getRound(db, m, qi);
  await landTimeouts(db, m, qi, q);
  const sec = secOf(m, q), now = Date.now();
  const { data: rows } = await db.from("match_answers").select("*").eq("match_id", id).eq("q_index", qi);
  const bySeat: Record<number, any> = {};
  for (const r of rows || []) bySeat[r.seat] = r;
  const async = m.mode === "challenge";   // the other side plays at another time: never wait for them
  // a live human who has not even opened the question in time counts as a time out
  const firstSent = Math.min(...(rows || []).map((r: any) => Date.parse(r.sent_at)));
  for (const p of players) {
    if (bySeat[p.seat] || async || !p.profile_id || p.is_bot || p.left_early) continue;
    if (now > firstSent + sec * 1000 + GRACE_MS + 3000) {
      const r = { match_id: id, seat: p.seat, q_index: qi, question_id: q.id, sent_at: new Date(firstSent).toISOString(), answered_at: new Date(firstSent + sec * 1000).toISOString(), choice: -1, correct: false, points: 0 };
      await db.from("match_answers").upsert(r, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true });
      bySeat[p.seat] = r;
    }
  }
  const others = players.filter((p: any) => p.seat !== mySeat && p.profile_id).map((p: any) => {
    const r = bySeat[p.seat];
    if (r && r.answered_at && Date.parse(r.answered_at) <= now) {
      return { seat: p.seat, landed: true, choice: r.choice, correct: r.correct, points: r.points, ms: r.ms };
    }
    if (async && !r) return { seat: p.seat, landed: false, later: true };
    const landsAt = r?.answered_at ? Date.parse(r.answered_at) : r ? Date.parse(r.sent_at) + sec * 1000 : null;
    return { seat: p.seat, landed: false, wait_ms: landsAt ? Math.max(0, landsAt - now) : 1000 };
  });
  const totals = await seatTotals(db, m, qi);
  const everyone = others.every((o: any) => o.landed || o.later);
  let result: any = null;
  if (everyone && qi === m.question_ids.length - 1) {
    const done = async ? await finishMatch(db, me.cfg, id, { asyncSeat: mySeat }) : await finishMatch(db, me.cfg, id);
    const meRow = done.players.find((p: any) => p.seat === mySeat);
    result = { result: meRow?.result ?? null, pending: async && !meRow?.result, rewards: meRow?.rewards ?? null, seats: await publicSeats(db, done.players), totals: await seatTotals(db, done.m) };
  }
  return { q_index: qi, right: rightPos(round.option_order), others, totals, everyone_in: everyone, finished: result, server_now: now };
}

// ------------------------------------------------------------------ floor duel
async function floorNext(db: Db, me: any, id: string) {
  let { m, players } = await loadMatch(db, id);
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, me.profileId);
  const F = m.floor, now = Date.now();
  const events: any[] = [];
  if (!F.over && F.turn !== mySeat) {
    const opp = players.find((p: any) => p.seat === F.turn);
    if (opp?.is_bot) {
      const ids: string[] = Array.from({ length: 14 }, (_, k) => m.question_ids[(F.qi + k) % m.question_ids.length]);
      const { data: lv } = await db.from("questions").select("id, level").in("id", ids);
      const levelOf: Record<string, number> = {};
      for (const r of lv || []) levelOf[r.id] = r.level;
      const turn = floorBotTurn(m, opp, ids.map((x) => levelOf[x] || 2), F.qi, Math.max(now, F.turnAt), F.clocks[F.turn]);
      for (const ev of turn.events) {
        const r = await getRound(db, m, ev.qi);
        const right = rightPos(r.round.option_order), wrongs = [0, 1, 2, 3].filter((x) => x !== right);
        const choice = ev.ms == null ? -1 : ev.ok ? right : wrongs[Math.floor(Math.random() * 3)];
        await db.from("match_answers").upsert({
          match_id: id, seat: opp.seat, q_index: ev.qi, question_id: r.q.id,
          sent_at: new Date(ev.at - (ev.ms || 0)).toISOString(), answered_at: new Date(ev.at).toISOString(),
          choice, correct: ev.ok && ev.ms != null, ms: ev.ms, points: ev.ok && ev.ms != null ? 1 : 0,
        }, { onConflict: "match_id,seat,q_index", ignoreDuplicates: true });
        events.push({ q_index: ev.qi, question: questionView(r.q, r.round.option_order), right, choice, ok: ev.ok && ev.ms != null, at: ev.at });
      }
      F.clocks[F.turn] = turn.clock;
      F.qi = turn.qi;
      F.turnAt = turn.at;
      if (turn.clock <= 0) { F.over = true; F.loser = F.turn; }
      else F.turn = mySeat;
      await db.from("matches").update({ floor: F }).eq("id", id);
    } else if (now - Math.max(F.turnAt, 0) > F.clocks[F.turn] + 5000) {
      // the other human stopped playing: their clock has run out
      F.clocks[F.turn] = 0; F.over = true; F.loser = F.turn;
      await db.from("matches").update({ floor: F }).eq("id", id);
    }
  }
  if (F.over) {
    const done = await finishMatch(db, me.cfg, id);
    return { events, floor: F, finished: myResult(done, mySeat), server_now: now };
  }
  if (F.turn !== mySeat) return { events, floor: F, wait: true, server_now: now };
  // your turn: the question at F.qi; your clock starts at turnAt
  const { round, q } = await getRound(db, m, F.qi);
  const { data: have } = await db.from("match_answers").select("*").eq("match_id", id).eq("seat", mySeat).eq("q_index", F.qi).maybeSingle();
  if (!have) {
    // First time this question reaches the player: their clock starts no earlier than now. The lobby and the
    // VS countdown take longer than the 3 s head start, which used to cost the first player several seconds.
    const t0 = Date.now();
    if (t0 > F.turnAt) { F.turnAt = t0; await db.from("matches").update({ floor: F }).eq("id", id); }
    await db.from("match_answers").insert({ match_id: id, seat: mySeat, q_index: F.qi, question_id: q.id, sent_at: new Date(Math.max(now, F.turnAt)).toISOString() });
  }
  ({ m, players } = await loadMatch(db, id));
  return { events, floor: m.floor, q_index: F.qi, question: questionView(q, round.option_order), turn_at: F.turnAt, my_clock: F.clocks[mySeat], server_now: Date.now() };
}

async function floorAnswer(db: Db, me: any, id: string, qi: number, choice: number) {
  const { m, players } = await loadMatch(db, id);
  if (m.mode !== "floor") fail(400, "mode", "Not a floor duel.");
  const mySeat = seatOf(players, me.profileId);
  const F = m.floor, now = Date.now();
  if (F.over) fail(409, "over", "The duel is over.");
  if (F.turn !== mySeat || F.qi !== qi) fail(409, "turn", "Not your question.");
  const { round } = await getRound(db, m, qi);
  const start = Math.max(F.turnAt, 0);
  const elapsed = Math.max(0, now - start - FLOOR_GRACE_MS);
  const pass = !(choice >= 0 && choice <= 3);
  const right = rightPos(round.option_order), ok = !pass && choice === right;
  F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - elapsed);
  if (F.clocks[mySeat] > 0) {
    if (ok) { F.turn = players.find((p: any) => p.seat !== mySeat).seat; F.turnAt = now + 650; F.qi = qi + 1; }
    else { F.clocks[mySeat] = Math.max(0, F.clocks[mySeat] - m.rules.floorPenalty * 1000); F.qi = qi + 1; F.turnAt = now + (pass ? 0 : 900); }
  }
  if (F.clocks[mySeat] <= 0) { F.over = true; F.loser = mySeat; }
  await db.from("match_answers").update({ answered_at: new Date(now).toISOString(), choice: pass ? -1 : choice, correct: ok, ms: elapsed, points: ok ? 1 : 0 })
    .eq("match_id", id).eq("seat", mySeat).eq("q_index", qi).is("answered_at", null);
  await db.from("matches").update({ floor: F }).eq("id", id);
  await broadcast(db, "match:" + id, "floor", { floor: F, seat: mySeat, q_index: qi, choice: pass ? -1 : choice, ok, right });
  let finished = null;
  if (F.over) finished = myResult(await finishMatch(db, me.cfg, id), mySeat);
  return { ok, right, pass, floor: F, finished, server_now: Date.now() };
}

function myResult(done: any, seat: number) {
  const r = done.players.find((p: any) => p.seat === seat);
  return { result: r?.result ?? null, rewards: r?.rewards ?? null };
}

// ------------------------------------------------------------------ leaving
async function forfeit(db: Db, me: any, id: string) {
  const { m, players } = await loadMatch(db, id);
  const mySeat = seatOf(players, me.profileId);
  if (m.status === "done") return { ok: true };
  await db.from("match_players").update({ left_early: true }).eq("match_id", id).eq("seat", mySeat);
  if (m.mode === "challenge") {
    // the rest of your questions count as time outs; the challenge stays open for the other side
    const done = await finishMatch(db, me.cfg, id, { asyncSeat: mySeat, quitSeat: mySeat });
    return { ok: true, finished: myResult(done, mySeat) };
  }
  const done = await finishMatch(db, me.cfg, id, { quitSeat: mySeat });
  await broadcast(db, "match:" + id, "left", { seat: mySeat });
  return { ok: true, finished: myResult(done, mySeat) };
}
