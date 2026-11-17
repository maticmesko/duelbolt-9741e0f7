// @ts-nocheck
/* eslint-disable */
// Ported 1:1 from the BRAINBOLT prototype. Same rules and numbers; do not "clean up".
var TW = (function () {
  var COLORS = ['coral', 'teal', 'amber', 'violet'];

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDeck() {
    var d = [], id = 0, i, v;
    COLORS.forEach(function (c) {
      d.push({ id: id++, color: c, kind: 'num', value: 0 });
      for (v = 1; v <= 9; v++) {
        d.push({ id: id++, color: c, kind: 'num', value: v });
        d.push({ id: id++, color: c, kind: 'num', value: v });
      }
      ['skip', 'rev', 'd2'].forEach(function (k) {
        d.push({ id: id++, color: c, kind: k });
        d.push({ id: id++, color: c, kind: k });
      });
    });
    for (i = 0; i < 4; i++) d.push({ id: id++, color: null, kind: 'wild' });
    for (i = 0; i < 4; i++) d.push({ id: id++, color: null, kind: 'w4' });
    return d;
  }

  function shuffle(a, r) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function newGame(n, opts) {
    opts = opts || {};
    if (n < 2 || n > 4) throw new Error('2–4 igralci');
    var r = opts.rand || Math.random;
    var deck = shuffle(makeDeck(), r);
    var players = [], i, k;
    for (i = 0; i < n; i++) players.push({ hand: [] });
    var hs = Math.max(3, Math.min(10, opts.hand || 7));
    for (k = 0; k < hs; k++) for (i = 0; i < n; i++) players[i].hand.push(deck.pop());
    var idx = -1;
    for (var j = deck.length - 1; j >= 0; j--) { if (deck[j].kind === 'num') { idx = j; break; } }
    var start = deck.splice(idx, 1)[0];
    var armed = []; for (i = 0; i < n; i++) armed.push(-1);
    return {
      n: n, mode: opts.mode === 'extreme' ? 'extreme' : 'classic', players: players, deck: deck, discard: [start], color: start.color,
      dir: 1, turn: (opts.first || 0) % n, winner: -1, pending: null, chain: null, dues: [], armed: armed,
      rand: r, reshuffles: 0, stall: 0, stalemate: false, moves: 0, pen: { caught: opts.catchPen || 2, falseTwist: opts.falsePen || 2 }
    };
  }

  function top(s) { return s.discard[s.discard.length - 1]; }
  function step(s, from, k) { return (((from + s.dir * k) % s.n) + s.n) % s.n; }
  function findIn(h, id) { for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i]; return null; }
  function identical(a, b) { return !!a && !!b && a.kind === b.kind && a.color === b.color && (a.kind !== 'num' || a.value === b.value); }
  function isWild(c) { return c.kind === 'wild' || c.kind === 'w4'; }

  function canPlay(s, p, card) {
    if (s.chain) return card.kind === s.chain.kind;
    var t = top(s);
    if (card.kind === 'wild') return true;
    if (card.kind === 'w4') return !s.players[p].hand.some(function (c) { return c.color === s.color; });
    if (card.color === s.color) return true;
    if (card.kind === 'num') return t.kind === 'num' && t.value === card.value;
    return t.kind === card.kind;
  }

  function legalIds(s, p) {
    if (s.winner >= 0 || s.turn !== p) return [];
    var h = s.players[p].hand;
    if (s.pending) {
      if (s.pending.p !== p) return [];
      var c = findIn(h, s.pending.cardId);
      return c && canPlay(s, p, c) ? [c.id] : [];
    }
    return h.filter(function (c) { return canPlay(s, p, c); }).map(function (c) { return c.id; });
  }

  // EXTREME: cards a player may throw in out of turn (identical to the top card)
  function jumpIds(s, p) {
    if (s.mode !== 'extreme' || s.winner >= 0 || s.turn === p) return [];
    var t = top(s);
    return s.players[p].hand.filter(function (c) { return identical(c, t); }).map(function (c) { return c.id; });
  }

  // identical cards in hand that go together with `id` (EXTREME multi-play)
  function groupOf(s, p, id) {
    var h = s.players[p].hand, c = findIn(h, id);
    if (!c) return [];
    if (s.mode !== 'extreme') return [id];
    var g = [id];
    h.forEach(function (x) { if (x.id !== id && identical(x, c)) g.push(x.id); });
    return g;
  }

  function refill(s) {
    if (s.deck.length) return 0;
    if (s.discard.length <= 1) return -1;
    var t = s.discard.pop();
    var rest = s.discard;
    s.discard = [t];
    s.deck = shuffle(rest, s.rand);
    s.reshuffles++;
    return 1;
  }

  function drawN(s, p, k) {
    var got = [], refilled = false;
    for (var i = 0; i < k; i++) {
      var r = refill(s);
      if (r < 0) break;
      if (r > 0) refilled = true;
      var c = s.deck.pop();
      s.players[p].hand.push(c);
      got.push(c);
    }
    if (got.length) clearDue(s, p);
    if (got.length) s.armed[p] = -1;
    return { cards: got, refilled: refilled };
  }

  function checkStall(s) {
    if (s.deck.length === 0 && s.discard.length <= 1) s.stall++; else s.stall = 0;
    if (s.stall >= s.n * 2 && s.winner < 0) {
      var best = 0;
      for (var i = 1; i < s.n; i++) if (s.players[i].hand.length < s.players[best].hand.length) best = i;
      s.winner = best; s.stalemate = true; s.chain = null;
    }
  }

  // several players can be vulnerable at once (forgot TWIST!); each until their own next turn
  function clearDue(s, p) { s.dues = s.dues.filter(function (d) { return d.p !== p; }); }
  function dueOf(s, p) { for (var i = 0; i < s.dues.length; i++) if (s.dues[i].p === p) return s.dues[i]; return null; }
  function settle(s) { clearDue(s, s.turn); }

  function falseTwist(s, p) {
    if (s.mode !== 'extreme' || s.armed[p] !== s.moves) return null;
    s.armed[p] = -1;
    var fp = drawN(s, p, (s.pen && s.pen.falseTwist) || 2);
    return { p: p, cards: fp.cards };
  }
  function accept(s, p) {
    if (!s.chain || s.turn !== p) throw new Error('Ni verige');
    var total = s.chain.total, kind = s.chain.kind, ft = falseTwist(s, p);
    var d = drawN(s, p, total);
    s.chain = null;
    s.moves++;
    s.turn = step(s, p, 1);
    if (!d.cards.length) checkStall(s); else s.stall = 0;
    settle(s);
    return { type: 'accept', p: p, cards: d.cards, total: total, kind: kind, refilled: d.refilled, falseTwist: ft };
  }

  function draw(s, p) {
    if (s.winner >= 0) throw new Error('Partija je končana');
    if (s.turn !== p) throw new Error('Ni tvoja poteza');
    if (s.chain) return accept(s, p);
    if (s.pending) throw new Error('Karto si že vlekel');
    var ft = falseTwist(s, p);
    var d = drawN(s, p, 1);
    var ev = { type: 'draw', p: p, cards: d.cards, refilled: d.refilled, playable: false, passed: false, falseTwist: ft };
    s.moves++;
    if (!d.cards.length) { s.turn = step(s, p, 1); ev.passed = true; checkStall(s); settle(s); return ev; }
    s.stall = 0;
    if (canPlay(s, p, d.cards[0])) { s.pending = { p: p, cardId: d.cards[0].id }; ev.playable = true; }
    else { s.turn = step(s, p, 1); ev.passed = true; }
    settle(s);
    return ev;
  }

  function pass(s, p) {
    if (!s.pending || s.pending.p !== p || s.turn !== p) throw new Error('Ni mogoče predati');
    s.pending = null;
    s.moves++;
    s.turn = step(s, p, 1);
    settle(s);
    return { type: 'pass', p: p };
  }

  function play(s, p, ids, color) {
    if (!Array.isArray(ids)) ids = [ids];
    if (s.winner >= 0) throw new Error('Partija je končana');
    if (!ids.length) throw new Error('Ni karte');
    if (ids.length > 1 && s.mode !== 'extreme') throw new Error('Več kart naenkrat le v načinu EXTREME');
    var h = s.players[p].hand;
    var cards = ids.map(function (id) { return findIn(h, id); });
    if (cards.some(function (c) { return !c; })) throw new Error('Karte ni v roki');
    if (new Set(ids).size !== ids.length) throw new Error('Podvojena karta');
    for (var i = 1; i < cards.length; i++) if (!identical(cards[i], cards[0])) throw new Error('Karte niso enake');
    var jump = s.turn !== p;
    if (jump) {
      if (s.mode !== 'extreme') throw new Error('Ni tvoja poteza');
      if (!identical(cards[0], top(s))) throw new Error('Prehitevaš lahko le s popolnoma enako karto');
    } else if (legalIds(s, p).indexOf(ids[0]) < 0) throw new Error('Neveljavna poteza');
    var card = cards[0], wild = isWild(card), k = cards.length;
    if (wild && COLORS.indexOf(color) < 0 && h.length > k) throw new Error('Izberi barvo');
    cards.forEach(function (c) { h.splice(h.indexOf(c), 1); s.discard.push(c); });
    var skippedByJump = [];
    if (jump) { var q = step(s, s.turn, 0); while (q !== p) { skippedByJump.push(q); q = step(s, q, 1); } }
    s.pending = null; s.stall = 0; s.moves++;
    clearDue(s, p);
    var prevColor = s.color;
    s.color = wild ? (COLORS.indexOf(color) >= 0 ? color : prevColor) : card.color;
    var ev = { type: 'play', p: p, card: card, cards: cards, count: k, jump: jump, jumpedOver: skippedByJump, color: s.color, colorChanged: s.color !== prevColor };
    if (h.length === 0) { s.winner = p; s.chain = null; ev.win = true; return ev; }
    if (h.length === 1) {
      var called = s.armed[p] === s.moves - 1;
      if (!called) s.dues.push({ p: p, at: s.moves });
      ev.twistCalled = called; ev.twistDue = !called;
    } else if (s.mode === 'extreme' && s.armed[p] === s.moves - 1) {
      var fp = drawN(s, p, (s.pen && s.pen.falseTwist) || 2); ev.falseTwist = { p: p, cards: fp.cards };
    }
    s.armed[p] = -1;
    var nx = step(s, p, 1), j;
    if (s.mode === 'extreme') {
      switch (card.kind) {
        case 'skip':
          ev.skippedList = []; for (j = 1; j <= k; j++) ev.skippedList.push(step(s, p, j)); ev.skipped = nx; s.turn = step(s, p, k + 1);
          break;
        case 'rev':
          if (s.n === 2) { if (k % 2) { ev.reverseAsSkip = true; ev.skipped = nx; } else ev.reverseCancel = true; s.turn = step(s, p, k + 1); }
          else { if (k % 2) s.dir *= -1; ev.reversed = k % 2 === 1; ev.revCount = k; s.turn = step(s, p, 1); }
          break;
        case 'd2':
        case 'w4':
          var add = (card.kind === 'd2' ? 2 : 4) * k;
          s.chain = { kind: card.kind, total: (s.chain ? s.chain.total : 0) + add };
          ev.chainTotal = s.chain.total; ev.chainKind = card.kind; ev.chainAdd = add;
          s.turn = nx;
          break;
        default:
          s.turn = nx;
      }
      settle(s);
      return ev;
    }
    switch (card.kind) {
      case 'skip': ev.skipped = nx; s.turn = step(s, p, 2); break;
      case 'rev':
        if (s.n === 2) { ev.skipped = nx; ev.reverseAsSkip = true; s.turn = step(s, p, 2); }
        else { s.dir *= -1; ev.reversed = true; s.turn = step(s, p, 1); }
        break;
      case 'd2':
      case 'w4':
        var dd = drawN(s, nx, card.kind === 'd2' ? 2 : 4);
        ev.penalty = { p: nx, cards: dd.cards, refilled: dd.refilled };
        ev.skipped = nx;
        s.turn = step(s, p, 2);
        break;
      default:
        s.turn = nx;
    }
    settle(s);
    return ev;
  }

  // manual TWIST!: press it in the move that takes you to one card — on your turn holding two cards,
  // or (EXTREME) holding three with a playable identical pair, or before a jump-in that leaves you with one.
  // No late calls: forget it and you can be caught until your next turn.
  function canTwist(s, p) {
    if (s.winner >= 0 || isArmed(s, p)) return false;
    var h = s.players[p].hand.length;
    if (s.turn === p) {
      if (h === 2) return s.mode !== 'extreme' || legalIds(s, p).length > 0;
      if (h === 3 && s.mode === 'extreme' && !s.pending) return legalIds(s, p).some(function (id) { return groupOf(s, p, id).length === 2; });
      return false;
    }
    var j = jumpIds(s, p);
    return j.length > 0 && j.length === h - 1;
  }
  function isArmed(s, p) { return s.armed[p] === s.moves; }
  function callTwist(s, p) {
    if (!canTwist(s, p)) return { ok: false };
    s.armed[p] = s.moves;
    return { ok: true, armed: true };
  }
  function catchTwist(s, target) {
    if (!dueOf(s, target) || s.winner >= 0) return null;
    clearDue(s, target);
    var d = drawN(s, target, (s.pen && s.pen.caught) || 2);
    return { type: 'caught', p: target, cards: d.cards, refilled: d.refilled };
  }

  function points(card) {
    if (card.kind === 'num') return card.value;
    if (isWild(card)) return 50;
    return 20;
  }

  function score(s) {
    var rows = s.players.map(function (pl, i) {
      return { p: i, cards: pl.hand.length, pts: pl.hand.reduce(function (a, c) { return a + points(c); }, 0) };
    });
    var total = rows.reduce(function (a, r) { return r.p === s.winner ? a : a + r.pts; }, 0);
    return { winner: s.winner, total: total, rows: rows };
  }

  function bestColor(hand, r) {
    var cnt = { coral: 0, teal: 0, amber: 0, violet: 0 };
    hand.forEach(function (c) { if (c.color) cnt[c.color] += 1 + (c.kind !== 'num' ? 0.5 : 0); });
    var max = -1, opts = [];
    COLORS.forEach(function (c) {
      if (cnt[c] > max) { max = cnt[c]; opts = [c]; } else if (cnt[c] === max) opts.push(c);
    });
    return opts[Math.floor((r || Math.random)() * opts.length)];
  }

  // level: 'easy' plays a random legal card about half the time, 'hard' plays sharper with less noise
  function aiMove(s, p, level) {
    var ids = legalIds(s, p);
    if (!ids.length) return { action: s.pending ? 'pass' : 'draw' };
    var h = s.players[p].hand, r = s.rand || Math.random;
    if (level === 'easy' && r() < 0.45) {
      var pick = findIn(h, ids[Math.floor(r() * ids.length)]);
      var g0 = s.pending ? [pick.id] : groupOf(s, p, pick.id);
      return { action: 'play', cardId: pick.id, ids: g0, color: isWild(pick) ? COLORS[Math.floor(r() * 4)] : null };
    }
    var noise = level === 'hard' ? 0.8 : 2.5;
    var nx = step(s, p, 1);
    var danger = s.players[nx].hand.length <= 2;
    var best = null, bestScore = -1e9;
    ids.forEach(function (id) {
      var c = findIn(h, id), sc = 0;
      var rest = h.filter(function (x) { return x !== c; });
      var sameColorLeft = c.color ? rest.filter(function (x) { return x.color === c.color; }).length : 0;
      if (s.chain) sc = c.kind === s.chain.kind ? 30 : 20;
      else switch (c.kind) {
        case 'num': sc = 10 + c.value * 0.4; break;
        case 'skip': case 'rev': sc = danger ? 30 : 11; break;
        case 'd2': sc = danger ? 36 : (s.mode === 'extreme' ? 13 : 12); break;
        case 'wild': sc = danger ? 6 : 2; break;
        case 'w4': sc = danger ? 40 : 1; break;
      }
      sc += sameColorLeft * 1.5;
      if (s.mode === 'extreme') sc += (groupOf(s, p, id).length - 1) * 4;
      if (rest.length <= 2 && isWild(c)) sc += 4;
      sc += r() * noise;
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    var group = s.pending ? [best.id] : groupOf(s, p, best.id);
    var color = null;
    if (isWild(best)) color = bestColor(h.filter(function (x) { return group.indexOf(x.id) < 0; }), r);
    return { action: 'play', cardId: best.id, ids: group, color: color };
  }

  function aiJump(s, p) {
    var ids = jumpIds(s, p);
    if (!ids.length) return null;
    var h = s.players[p].hand;
    var c = findIn(h, ids[0]);
    var color = isWild(c) ? bestColor(h.filter(function (x) { return ids.indexOf(x.id) < 0; }), s.rand) : null;
    return { ids: ids, color: color };
  }

  function total(s) {
    return s.deck.length + s.discard.length + s.players.reduce(function (a, pl) { return a + pl.hand.length; }, 0);
  }

  function sortHand(h) {
    var order = { coral: 0, teal: 1, amber: 2, violet: 3 };
    var kindOrder = { num: 0, skip: 1, rev: 2, d2: 3, wild: 4, w4: 5 };
    return h.slice().sort(function (a, b) {
      var ca = a.color ? order[a.color] : 4, cb = b.color ? order[b.color] : 4;
      if (ca !== cb) return ca - cb;
      var ka = kindOrder[a.kind], kb = kindOrder[b.kind];
      if (ka !== kb) return ka - kb;
      if (a.kind === 'num') return a.value - b.value;
      return a.id - b.id;
    });
  }

  return {
    COLORS: COLORS, rng: rng, makeDeck: makeDeck, shuffle: shuffle, newGame: newGame,
    top: top, step: step, canPlay: canPlay, legalIds: legalIds, jumpIds: jumpIds, groupOf: groupOf, identical: identical, isWild: isWild,
    draw: draw, accept: accept, pass: pass, play: play, callTwist: callTwist, canTwist: canTwist, isArmed: isArmed, dueOf: dueOf, catchTwist: catchTwist,
    points: points, score: score, bestColor: bestColor, aiMove: aiMove, aiJump: aiJump,
    total: total, sortHand: sortHand, findIn: findIn
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TW;

export { TW };
