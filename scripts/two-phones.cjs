// Two phones play each other from the tap on a topic to the result: two real browsers with the real game, against the
// real edge functions on the fake backend (scripts/fake-backend.cjs). Needs the dev server and Playwright (global):
// npx vite dev --port 8791; NODE_PATH=$(npm root -g) node scripts/two-phones.cjs how=search|invite|both mode=duel|floor [shots=/tmp] [rt=0] [gap=ms] [again=1] [after=invite]
const { chromium } = require('playwright');
const { createBackend } = require('./fake-backend.cjs');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const HOW = args.how || 'search', MODE = args.mode || 'duel', SHOTS = args.shots || '/tmp', BASE = args.base || 'http://127.0.0.1:8791', RT = args.rt !== '0', GAP = Number(args.gap || 0);
const B = createBackend({ dbMs: [10, 60], root: args.root });
const names = ['AnaTest', 'BorTest'], P = [B.player(names[0], { lyrics: 0 }), B.player(names[1], { lyrics: Number(args.xp || 459) })];
P.forEach((p) => { const v = B.table('player_private').find((x) => x.profile_id === p.id); v.consent_at = new Date().toISOString(); v.prefs = { tutDone: true, tourDone: true, favs: ['lyrics', 'science', 'math'] }; });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const session = (p) => { const exp = Math.floor(Date.now() / 1000) + 36000, user = { id: p.uid, aud: 'authenticated', role: 'authenticated', is_anonymous: true, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() }; return { access_token: b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: p.uid, role: 'authenticated', exp, aud: 'authenticated' }) + '.' + Buffer.from('x'.repeat(32)).toString('base64url'), token_type: 'bearer', expires_in: 36000, expires_at: exp, refresh_token: 'r', user }; };
const card = (p) => { const r = B.table('profiles').find((x) => x.id === p.id); return { id: r.id, username: r.username, look: r.look, country: r.country, level: r.level, league: 0, league_points: 0, xp: r.xp, last_seen_at: new Date().toISOString() }; };
const unknown = new Set(), calls = [];
async function phone(browser, i) {
  const me = P[i], other = P[1 - i], log = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { localStorage.setItem('bb-a2hs', '1'); } catch (e) { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => log.push('PAGEERROR ' + e.message));
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': '*' }, body: JSON.stringify(body === undefined ? null : body) });
  await page.route(/lovable\.cloud|supabase\.co/, async (route) => {
    const rq = route.request(), u = new URL(rq.url()), m = u.pathname;
    if (rq.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    let body = {}; try { body = rq.postDataJSON() || {}; } catch (e) { /* */ }
    if (m.startsWith('/auth/v1/signup') || m.startsWith('/auth/v1/token')) return json(route, session(me));
    if (m.startsWith('/auth/v1/user')) return json(route, session(me).user);
    if (m.startsWith('/functions/v1/')) {
      const fn = m.split('/').pop(); if (fn === 'profile-action') return json(route, { error: 'onboarding' }, 409);
      const r = await B.call(fn, me.uid, body); if (body.action !== 'warm') calls.push([i, fn, body.action, r.status, r.body && r.body.status]);
      return json(route, r.body, r.status);
    }
    if (m.includes('/broadcast')) { if (RT) for (const x of body.messages || []) B.emit(x.topic, x.event, x.payload, i); return json(route, {}, 202); }
    if (m.startsWith('/rest/v1/rpc/')) {
      const fn = m.split('/').pop();
      const R = { ensure_profile: () => B.table('profiles').find((x) => x.id === me.id), my_state: () => ({ profile: B.table('profiles').find((x) => x.id === me.id), private: B.table('player_private').find((x) => x.profile_id === me.id), is_staff: false, is_admin: false }), game_config: () => ({}), topic_question_counts: () => B.RPC.topic_question_counts(), my_social: () => ({ following: [Object.assign(card(other), { since: new Date().toISOString() })], followers: [], suggestions: [], blocked: [] }), player_cards: () => [card(other)], search_players: () => [card(other)] };
      if (R[fn]) return json(route, R[fn]()); unknown.add(fn); return json(route, []);
    }
    if (m === '/rest/v1/topics') return json(route, B.table('topics'));
    unknown.add(m); return json(route, []);
  });
  await page.routeWebSocket(/realtime/, (ws) => {
    const offs = {};
    ws.onMessage((raw) => {
      let j; try { j = JSON.parse(raw); } catch (e) { return; }
      const arr = Array.isArray(j), [jr, ref, topic, event, payload] = arr ? j : [j.join_ref, j.ref, j.topic, j.event, j.payload];
      const send = (jr2, ref2, t, ev, pl) => { try { ws.send(JSON.stringify(arr ? [jr2, ref2, t, ev, pl] : { join_ref: jr2, ref: ref2, topic: t, event: ev, payload: pl })); } catch (e) { /* closed */ } };
      const name = String(topic).replace(/^realtime:/, '');
      if (event === 'phx_join') { offs[topic]?.(); offs[topic] = B.on(name, (ev, pl) => send(null, null, topic, 'broadcast', { type: 'broadcast', event: ev, payload: pl }), i); send(jr, ref, topic, 'phx_reply', { status: 'ok', response: { postgres_changes: [] } }); }
      else if (event === 'phx_leave') { offs[topic]?.(); delete offs[topic]; send(jr, ref, topic, 'phx_reply', { status: 'ok', response: {} }); }
      else if (event === 'heartbeat') send(null, ref, 'phoenix', 'phx_reply', { status: 'ok', response: {} });
      else if (event === 'broadcast' && RT) B.emit(name, payload.event, payload.payload, i);
    });
    ws.onClose(() => { Object.values(offs).forEach((f) => f()); });
  });
  await page.goto(BASE + '/'); await page.waitForSelector('nav, .tabbar, .hub-top', { timeout: 20000 }); await page.waitForTimeout(1500);
  return { page, log, i, name: names[i] };
}
const tap = async (ph, re, scope = 'button') => { const l = ph.page.locator(scope).filter({ hasText: re }).filter({ visible: true }).first(); await l.click({ timeout: 6000 }); };
const shot = (ph, n) => ph.page.screenshot({ path: `${SHOTS}/tp_${HOW}_${MODE}_${n}_${ph.i}.jpg`, type: 'jpeg', quality: 65 }).catch(() => { });
module.exports = { phone, tap, shot, B, P, calls, unknown };
if (require.main === module) (async () => {
  const browser = await chromium.launch(), A = await phone(browser, 0), C = await phone(browser, 1), ph = [A, C];
  const topic = async (x) => { await tap(x, /^Topics$/); await x.page.waitForTimeout(500); await x.page.locator('.tcard, .tcell, button').filter({ hasText: /^\s*Lyrics\s*Mastery/ }).filter({ visible: true }).first().click({ timeout: 6000 }); await x.page.waitForTimeout(700); };
  let fail = null;
  try {
    await Promise.all(ph.map(topic)); await shot(A, '1topic');
    if (HOW === 'search') { const go = (x) => x.page.locator(MODE === 'floor' ? '.tp-play.tp-floor' : '.tp-play:not(.tp-floor)').first().click({ timeout: 6000 }); await Promise.all([go(A), (async () => { await C.page.waitForTimeout(GAP); await go(C); })()]); }
    if (HOW === 'invite') { await tap(C, /Topics/); await C.page.waitForTimeout(400); await tap(A, /^Challenge a friend$/); await A.page.waitForTimeout(500); if (MODE === 'floor') await tap(A, /^Floor duel$/, '.sheet button'); await tap(A, /^Challenge$/, '.sheet button'); await A.page.waitForTimeout(1200); await shot(A, '2wait'); await shot(C, '2inv'); await tap(C, /Play|Accept|Join/i, '[aria-labelledby="bb-li-t"] button'); }
    // both tap Challenge at the same moment
    if (HOW === 'both') { for (const x of ph) { await tap(x, /^Challenge a friend$/); await x.page.waitForTimeout(400); if (MODE === 'floor') await tap(x, /^Floor duel$/, '.sheet button'); } await Promise.all(ph.map((x) => tap(x, /^Challenge$/, '.sheet button'))); }
    const play = async (n0) => { const t0 = Date.now(); let last = 0;
    while (Date.now() - t0 < 150000) {
      const st = await Promise.all(ph.map((x) => x.page.evaluate(() => ({ res: !!document.querySelector('.sheet-res'), opts: document.querySelectorAll('.qgame .opts button:not([disabled])').length, game: !!document.querySelector('.qgame'), txt: document.body.innerText.slice(0, 160).replace(/\s+/g, ' ') }))));
      if (Date.now() - last > 6000) { last = Date.now(); console.log(Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(st)); await Promise.all(ph.map((x) => shot(x, '3t' + Math.round((Date.now() - t0) / 1000)))); }
      const m = B.table('matches'); if (m.filter((x) => x.status === 'done').length > n0 && st.every((x) => !x.game || x.res)) break;
      await Promise.all(ph.map(async (x, k) => { if (!st[k].opts || Math.random() < 0.6) return; const o = x.page.locator('.qgame .opts button'); const n = await o.count(); if (!n) return; const good = o.filter({ hasText: 'Right' }); await (Math.random() < 0.8 ? good.first() : o.nth(Math.floor(Math.random() * n))).click({ timeout: 700, force: true }).catch(() => { }); }));
      await A.page.waitForTimeout(250);
    } };
    await play(0);
    // one goes Home and invites the other, who is still looking at the result
    if (args.after === 'invite') {
      await A.page.waitForTimeout(5000); for (const x of ph) await tap(x, /^Nice!$/).catch(() => { });
      await A.page.waitForTimeout(600); await tap(A, /^Home$/, '.sheet-res button'); await A.page.waitForTimeout(1500); await topic(A); await tap(A, /^Challenge a friend$/); await A.page.waitForTimeout(500); await tap(A, /^Challenge$/, '.sheet button'); await A.page.waitForTimeout(1500); await shot(C, '4onresult');
      await tap(C, /^Play now$/, '[aria-labelledby="bb-li-t"] button'); await play(1);
    }
    await A.page.waitForTimeout(2500); await Promise.all(ph.map((x) => shot(x, '9end')));
    if (args.again) { await A.page.waitForTimeout(2500); await Promise.all(ph.map((x) => tap(x, /^Nice!$/).catch(() => { }))); await A.page.waitForTimeout(800); const n0 = B.table('matches').length; await Promise.all(ph.map((x) => tap(x, /^(Rematch|Play again)$/, '.sheet-res button'))); await A.page.waitForTimeout(9000); await Promise.all(ph.map((x) => shot(x, '9again'))); console.log('AGAIN new matches', B.table('matches').length - n0, 'both in it', await Promise.all(ph.map((x) => x.page.evaluate(() => !!document.querySelector('.qgame') && !document.querySelector('.sheet-res'))))); }
  } catch (e) { fail = e.message.split('\n')[0]; await Promise.all(ph.map((x) => shot(x, 'fail'))); }
  const ms = B.table('matches').map((m) => ({ mode: m.mode, status: m.status, floor: m.floor && { clocks: m.floor.clocks, loser: m.floor.loser, qi: m.floor.qi }, seats: B.table('match_players').filter((s) => s.match_id === m.id).map((s) => [B.table('profiles').find((p) => p.id === s.profile_id)?.username, s.is_bot, s.result, s.score]), answers: B.table('match_answers').filter((a) => a.match_id === m.id).length }));
  const sum = {}; calls.forEach((c) => { const k = [c[0], c[2], c[3], c[4] || ''].join(' '); sum[k] = (sum[k] || 0) + 1; });
  console.log('MATCHES', JSON.stringify(ms, null, 1)); console.log('CALLS', JSON.stringify(sum)); console.log('ERR', JSON.stringify(ph.map((x) => x.log)), JSON.stringify(B.errors), 'unknown', [...unknown].join(',')); if (fail) console.log('FAIL', fail);
  await browser.close(); process.exit(fail ? 2 : 0);
})();
