// A small stand-in for the backend (Dec 2026): it runs the real edge functions (supabase/functions/match and
// matchmaking, bundled with esbuild) against tables in memory, with made-up topics and questions, network latency
// between every database call, and realtime broadcasts. For tests that need two real players at once.
// createBackend({ scale, dbMs, root, functions }): scale = how much faster than real time the clock runs.
// Only the query builder features these functions use are here; anything else throws, so a gap is never silent.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const esbuild = require('esbuild');

const uuid = () => crypto.randomUUID();
const copy = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const cmp = (a, b) => { const x = norm(a), y = norm(b); return x < y ? -1 : x > y ? 1 : 0; };
const norm = (v) => (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) ? Date.parse(v) : v);

const KEYS = {   // primary / unique keys that matter here
  match_queue: [['id'], ['profile_id']], matches: [['id'], ['code']], match_players: [['match_id', 'seat']],
  match_answers: [['match_id', 'seat', 'q_index']], match_rounds: [['match_id', 'q_index']], profiles: [['id'], ['user_id'], ['username']],
  player_private: [['profile_id']], question_seen: [['profile_id', 'question_id']], daily_duels: [['day']], app_config: [['id']],
  daily_results: [['day', 'profile_id']], challenges: [['id'], ['code']], friends: [['profile_id', 'friend_id']],
};
const DEFAULTS = (now) => ({
  match_queue: () => ({ id: uuid(), level: 1, speed: false, match_id: null, created_at: now(), rematch_of: null }),
  matches: () => ({ id: uuid(), status: 'live', ranked: false, code: null, floor: null, created_by: null, created_at: now(), started_at: null, finished_at: null }),
  match_players: () => ({ profile_id: null, is_bot: false, shown_as_computer: false, bot_skill: null, bot_speed: null, score: 0, hits: 0, rights: 0, finished: false, left_early: false, result: null, rewards: null, paused_ms: 0, dropped: false }),
  match_answers: () => ({ sent_at: now(), answered_at: null, choice: null, correct: null, ms: null, points: 0 }),
  profiles: () => ({ id: uuid(), user_id: null, username: null, look: {}, country: 'SI', xp: 0, level: 1, league_points: 0, renamed_at: null, last_seen_at: now(), created_at: now(), updated_at: now(), league: 0 }),
  player_private: () => ({ coins: 200, progress: {}, prefs: {}, under15: false, consent_ads: false, consent_analytics: false, consent_at: null, beta_ok: true, no_ads: false, banned: false, muted: false, updated_at: now() }),
  challenges: () => ({ id: uuid(), status: 'open', ghost_at: null, created_at: now(), expires_at: new Date(Date.now() + 7 * 864e5).toISOString() }),
});

function bundle(root, name) {
  const out = esbuild.buildSync({
    entryPoints: [path.join(root, 'supabase/functions', name, 'index.ts')], bundle: true, write: false, format: 'iife', platform: 'neutral', logLevel: 'error',
    external: [], alias: { 'npm:@supabase/supabase-js@2': path.join(__dirname, 'fake-supabase.cjs') },
  });
  return out.outputFiles[0].text;
}

function createBackend(opt = {}) {
  const root = opt.root || path.resolve(__dirname, '..'), scale = opt.scale || 1, dbMs = opt.dbMs || [5, 45];
  const t0 = Date.now(), nowMs = () => Math.round(t0 + (Date.now() - t0) * scale);
  class VDate extends Date { constructor(...a) { if (a.length) super(...a); else super(nowMs()); } static now() { return nowMs(); } }
  const vTimeout = (fn, ms, ...a) => setTimeout(fn, (ms || 0) / scale, ...a);
  const sleep = (ms) => new Promise((r) => vTimeout(r, ms));
  const iso = () => new Date(nowMs()).toISOString();
  const T = {}, table = (n) => (T[n] ||= []), defs = DEFAULTS(iso), subs = new Set(), errors = [];
  const wait = () => sleep(dbMs[0] + Math.random() * (dbMs[1] - dbMs[0]));
  const same = (keys) => (a, b) => keys.every((k) => a[k] != null && a[k] === b[k]);
  const onDelete = (n, row) => {
    if (n !== 'matches') return;
    for (const c of ['match_players', 'match_answers', 'match_rounds']) T[c] = table(c).filter((r) => r.match_id !== row.id);
    for (const r of table('match_queue')) if (r.match_id === row.id) r.match_id = null;
    T.match_queue = table('match_queue').filter((r) => r.rematch_of !== row.id);
  };
  function add(n, row) {
    const r = Object.assign(defs[n] ? defs[n]() : {}, copy(row));
    for (const k of KEYS[n] || []) if (table(n).some((x) => same(k)(x, r))) return { error: { code: '23505', message: 'duplicate key ' + n + ' ' + k } };
    table(n).push(r); return { row: r };
  }
  function cond(col, op, val) {
    if (col.includes('.')) return () => true;   // filters on an embedded table (only the "recorded people" read uses them)
    if (op === 'is') return (r) => (r[col] ?? null) === val;
    const f = { eq: (a) => a != null && cmp(a, val) === 0, neq: (a) => a != null && cmp(a, val) !== 0, gt: (a) => a != null && cmp(a, val) > 0, gte: (a) => a != null && cmp(a, val) >= 0, lt: (a) => a != null && cmp(a, val) < 0, lte: (a) => a != null && cmp(a, val) <= 0, in: (a) => val.includes(a) }[op];
    return (r) => f(r[col]);
  }
  class Q {
    constructor(n) { this.n = n; this.w = []; this.op = 'select'; this.ord = []; }
    select(c) { this.cols = c || '*'; this.ret = true; return this; }
    insert(v) { this.op = 'insert'; this.v = v; return this; }
    upsert(v, o) { this.op = 'upsert'; this.v = v; this.o = o || {}; return this; }
    update(v) { this.op = 'update'; this.v = v; return this; }
    delete() { this.op = 'delete'; return this; }
    not(c, op, v) { const f = cond(c, op, v); this.w.push(c.includes('.') ? f : (r) => !f(r)); return this; }
    or(s) { const ps = s.split(',').map((x) => { const [c, op, ...v] = x.split('.'); return cond(c, op, v.join('.')); }); this.w.push((r) => ps.some((p) => p(r))); return this; }
    order(c, o) { this.ord.push([c, !o || o.ascending !== false]); return this; }
    limit(n) { this.lim = n; return this; }
    single() { this.one = 'single'; return this; }
    maybeSingle() { this.one = 'maybe'; return this; }
    then(ok, bad) { return this.run().then(ok, bad); }
    async run() { await wait(); const r = this.exec(); await wait(); return r; }   // exec is one atomic step, like one SQL statement
    exec() {
      const n = this.n; let rows;
      const hit = () => table(n).filter((r) => this.w.every((f) => f(r)));
      if (this.op === 'insert' || this.op === 'upsert') {
        rows = [];
        for (const v of [].concat(this.v)) {
          if (this.op === 'upsert') {
            const keys = (this.o.onConflict || KEYS[n][0].join(',')).split(','), old = table(n).find((x) => same(keys)(x, v));
            if (old) { if (!this.o.ignoreDuplicates) { Object.assign(old, copy(v)); rows.push(old); } continue; }
          }
          const a = add(n, v); if (a.error) { errors.push(a.error.message); return { data: null, error: a.error }; } rows.push(a.row);
        }
      } else if (this.op === 'update') { rows = hit(); rows.forEach((r) => Object.assign(r, copy(this.v))); }
      else if (this.op === 'delete') { rows = hit(); T[n] = table(n).filter((r) => !rows.includes(r)); rows.forEach((r) => onDelete(n, r)); }
      else rows = hit();
      for (const [c, asc] of this.ord.slice().reverse()) rows = rows.slice().sort((a, b) => cmp(a[c], b[c]) * (asc ? 1 : -1));
      if (this.lim != null) rows = rows.slice(0, this.lim);
      let out = copy(rows);
      if (this.cols && /player_private\(/.test(this.cols)) out.forEach((r) => { r.player_private = copy(table('player_private').find((x) => x.profile_id === r.id)) || null; });
      if (this.cols && /match_players!inner/.test(this.cols)) out = [];
      if (this.op !== 'select' && !this.ret) return { data: null, error: null };
      if (this.one) { if (out.length > 1 || (!out.length && this.one === 'single')) return { data: null, error: { code: 'PGRST116', message: n + ': ' + out.length + ' rows' } }; return { data: out[0] || null, error: null }; }
      return { data: out, error: null };
    }
  }
  for (const op of ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'is', 'in']) Q.prototype[op] = function (c, v) { this.w.push(cond(c, op, v)); return this; };
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const RPC = {
    question_pool({ _topic, _players }) {
      const lv = Math.min(...table('player_private').filter((p) => _players.includes(p.profile_id) && !table('bot_profiles').some((b) => b.profile_id === p.profile_id)).map((p) => Math.min(15, Math.floor(Math.sqrt((p.progress.tx?.[_topic] || 0) / 40)) + 1)), 15);
      const live = table('questions').filter((q) => q.topic_id === _topic), seen = new Set(table('question_seen').filter((s) => _players.includes(s.profile_id)).map((s) => s.question_id));
      return shuffle(live).map((q) => ({ id: q.id, level: q.level, fresh: !seen.has(q.id), total: live.length, topic_level: lv, daily_ready: true })).sort((a, b) => Number(b.fresh) - Number(a.fresh));
    },
    match_ctx({ _uid, _match, _qi }) {
      const p = table('profiles').find((x) => x.user_id === _uid); if (!p) return { profile: null };
      const m = table('matches').find((x) => x.id === _match); let r = null;
      if (m && _qi != null && _qi >= 0) { const len = m.question_ids.length; if (len && (m.mode === 'floor' || _qi < len)) { r = table('match_rounds').find((x) => x.match_id === m.id && x.q_index === _qi); if (!r) r = add('match_rounds', { match_id: m.id, q_index: _qi, question_id: m.question_ids[_qi % len], option_order: shuffle([0, 1, 2, 3]) }).row; } }
      const of = (n) => table(n).filter((x) => m && x.match_id === m.id);
      return { profile: p, priv: table('player_private').find((x) => x.profile_id === p.id), match: m || null, players: of('match_players').sort((a, b) => a.seat - b.seat), answers: of('match_answers').sort((a, b) => a.q_index - b.q_index || a.seat - b.seat), round: r, question: r ? table('questions').find((q) => q.id === r.question_id) : null };
    },
    topic_question_counts() { const c = {}; table('questions').forEach((q) => { c[q.topic_id] = (c[q.topic_id] || 0) + 1; }); return Object.entries(c).map(([topic_id, questions]) => ({ topic_id, questions })); },
    add_score() { return null; }, question_stats_add() { return null; }, close_week_if_due() { return null; },
  };
  const emit = (topic, event, payload, from) => { for (const s of subs) if (s.topic === topic && s.who !== from) vTimeout(() => s.fn(event, copy(payload)), 30 + Math.random() * 60); };
  const db = {
    from: (n) => new Q(n),
    rpc: async (n, a) => { await wait(); if (!RPC[n]) throw new Error('fake backend: no rpc ' + n); const data = copy(RPC[n](a || {})); await wait(); return { data, error: null }; },
    channel: (topic) => ({ httpSend: async (event, payload) => { await wait(); emit(topic, event, payload); } }),
    removeChannel: async () => { },
    auth: { getClaims: async (token) => ({ data: { claims: { sub: token, role: 'authenticated' } }, error: null }) },
  };
  const FN = {};
  for (const name of opt.functions || ['matchmaking', 'match']) {
    const Deno = { env: { get: (k) => 'x-' + k }, serve: (h) => { FN[name] = h; } };
    new Function('Deno', 'Date', 'setTimeout', '__fakeDb', bundle(root, name))(Deno, VDate, vTimeout, db);
  }
  // made-up content
  for (const [i, t] of ['lyrics', 'science', 'math'].entries()) {
    table('topics').push({ id: t, name: t[0].toUpperCase() + t.slice(1), category: 'Test', hue: 'mint', icon: 'star', audio: false, active: true, sponsor: null, cover_url: null, sort: i });
    for (let k = 0; k < 200; k++) table('questions').push({ id: t + k, topic_id: t, question: 'Question ' + k + ' about ' + t + '?', right_answer: 'Right ' + k, wrong1: 'Wrong A', wrong2: 'Wrong B', wrong3: 'Wrong C', level: 1 + (k % 3), photo_url: null, photo_type: null, photo_alt: null, tune: null, active: true, published: true, plays: 0, rights: 0 });
  }
  table('app_config').push({ id: 1, cfg: opt.cfg || {} });
  for (let i = 0; i < 12; i++) { const p = add('profiles', { username: 'world' + i, country: 'AT', level: 1 + i }).row; table('bot_profiles').push({ profile_id: p.id, kind: i < 10 ? 'world' : 'computer', persona: i < 10 ? null : 'calc', skill: 0.6, speed: 4, activity: 1, fav_topics: [], active: true }); }
  return {
    T, table, db, RPC, sleep, now: nowMs, errors, emit,
    player(username, tx) { const uid = uuid(), p = add('profiles', { user_id: uid, username }).row; add('player_private', { profile_id: p.id, progress: { tx: tx || {} } }); return { uid, id: p.id, username }; },
    on(topic, fn, who) { const s = { topic, fn, who }; subs.add(s); return () => subs.delete(s); },
    async call(name, uid, body) {
      const res = await FN[name](new Request('http://fake/' + name, { method: 'POST', headers: { Authorization: 'Bearer ' + uid, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
      const j = await res.json(); if (res.status >= 500) errors.push(name + ' ' + body.action + ' 500'); return { status: res.status, body: j };
    },
  };
}
module.exports = { createBackend };
