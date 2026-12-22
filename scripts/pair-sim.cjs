// Do two people who look for a duel at the same time meet? Runs the real matchmaking function on the fake backend
// (scripts/fake-backend.cjs), on a fast clock. node scripts/pair-sim.cjs [n=20] [root=<repo>]
// Every case prints how often everybody who could be paired was paired; exit 2 when somebody was missed or seated twice.
const { createBackend } = require('./fake-backend.cjs');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const N = Number(args.n || 20), SCALE = Number(args.scale || 12);
const cases = [
  // name, players: [topic, topic XP, starts after ms], how many real pairs must come out
  ['same moment, same level', [['lyrics', 0, 0], ['lyrics', 0, 0]], 1],
  ['same moment, Mastery 1 and 4', [['lyrics', 0, 0], ['lyrics', 459, 150]], 1],
  ['same moment, Mastery 1 and 12', [['lyrics', 0, 0], ['lyrics', 5000, 40]], 1],
  ['0.5 s apart', [['lyrics', 0, 0], ['lyrics', 0, 500]], 1],
  ['4 s apart', [['lyrics', 0, 0], ['lyrics', 459, 4000]], 1],
  ['8.5 s apart', [['lyrics', 0, 0], ['lyrics', 459, 8500]], 1],
  ['four people at once', [['lyrics', 0, 0], ['lyrics', 459, 30], ['lyrics', 0, 60], ['lyrics', 2000, 90]], 2],
  ['floor, same moment', [['lyrics', 0, 0], ['lyrics', 5000, 20]], 1, 'floor'],
  ['different topics', [['lyrics', 0, 0], ['science', 0, 0]], 0],
];
async function search(B, P, topic, mode, delay) {
  await B.sleep(delay);
  const t0 = B.now(); let r = (await B.call('matchmaking', P.uid, { action: 'queue', topic_id: topic, mode, speed: false })).body;
  while (r.status === 'searching') { await B.sleep(Math.min(1000, r.fill_in_ms || 1000)); r = (await B.call('matchmaking', P.uid, { action: 'poll', queue_id: P.q = r.queue_id || P.q })).body; }
  return { P, r, ms: B.now() - t0 };
}
async function one(c) {
  const B = createBackend({ scale: SCALE, functions: ['matchmaking'], root: args.root });
  const ps = c[1].map((x, i) => B.player('p' + i, { [x[0]]: x[1] }));
  const res = await Promise.all(c[1].map((x, i) => search(B, ps[i], x[0], c[3] || 'duel', x[2])));
  const live = B.table('matches'), seats = (id) => B.table('match_players').filter((s) => s.match_id === id);
  const pairs = live.filter((m) => seats(m.id).filter((s) => !s.is_bot && s.profile_id).length === 2).length;
  const twice = ps.some((p) => B.table('match_players').filter((s) => s.profile_id === p.id).length !== 1) || res.some((x) => x.r.status !== 'found' || !seats(x.r.match_id).some((s) => s.profile_id === x.P.id));
  return { ok: pairs === c[2] && !twice, pairs, twice, errors: B.errors, ms: Math.max(...res.map((x) => x.ms)) };
}
(async () => {
  const out = [];
  for (const c of cases) {
    const rs = await Promise.all(Array.from({ length: N }, () => one(c)));
    out.push({ case: c[0], ok: rs.filter((r) => r.ok).length + '/' + N, twice: rs.filter((r) => r.twice).length, errors: [...new Set(rs.flatMap((r) => r.errors))], longest_s: +(Math.max(...rs.map((r) => r.ms)) / 1000).toFixed(1) });
    if (!args.json) console.log(JSON.stringify(out[out.length - 1]));
  }
  if (args.json) console.log(JSON.stringify(out));
  if (out.some((o) => o.ok !== N + '/' + N || o.errors.length)) process.exitCode = 2;
})();
