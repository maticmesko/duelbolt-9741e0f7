// @ts-nocheck
/* eslint-disable */
// Ported 1:1 from the BRAINBOLT prototype. Same rules and numbers; do not "clean up".
import * as React from "react";
import { TOPICS, TUNES } from "./questions";
import { ILLU } from "./illus";
import { cpath, epath, rrpath } from "./paths";
import { TW } from "./engine";
import { AppView } from "./view/AppView";
var SHAPES = {"circle": "M50 8a42 42 0 1 1 0 84a42 42 0 1 1 0-84z", "tri": "M50 7 L95 88 L5 88 Z", "square": "M24 11h52a13 13 0 0 1 13 13v52a13 13 0 0 1-13 13H24a13 13 0 0 1-13-13V24a13 13 0 0 1 13-13z", "star": "M50.0 7.0 L61.5 37.2 L93.7 38.8 L68.5 59.0 L77.0 90.2 L50.0 72.5 L23.0 90.2 L31.5 59.0 L6.3 38.8 L38.5 37.2Z"};
var IC = {
  soundOn: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  soundOff: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM16 9.5l5 5M21 9.5l-5 5',
  skip: 'M4 6l6 6-6 6M11 6l6 6-6 6M20.5 5v14',
  rev: 'M5 10a7 7 0 0 1 12.2-3.6L19 8.2M19 3.5v4.7h-4.7M19 14a7 7 0 0 1-12.2 3.6L5 15.8M5 20.5v-4.7h4.7',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  check: 'M5 12.5l4.5 4.5L19 7',
  play: 'M8 5.5v13l10.5-6.5z',
  quests: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  ranks: 'M5 20V11M12 20V5M19 20v-6',
  shop: 'M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0'
};
var COLOR_NAME = { coral: 'Coral', teal: 'Teal', amber: 'Amber', violet: 'Violet' };
var SHAPE_OF = { coral: 'circle', teal: 'tri', amber: 'square', violet: 'star' };
var SHAPE_NAME = { coral: 'circle', teal: 'triangle', amber: 'square', violet: 'star' };
var KIND_NAME = { skip: 'Skip', rev: 'Reverse', d2: 'Plus two', wild: 'Wild', w4: 'Wild plus four' };
var AVS = ['av-coral', 'av-teal', 'av-violet', 'av-amber', 'av-rose', 'av-sky', 'av-lime', 'av-sand'];
var AV_NAMES = ['Coral', 'Teal', 'Violet', 'Amber', 'Rose', 'Sky', 'Lime', 'Sand'];
var BOT_NAMES = [{ name: 'Ada', f: true }, { name: 'Max', f: false }, { name: 'Ivy', f: true }];
var SEATS = { 2: ['top'], 3: ['left', 'right'], 4: ['left', 'top', 'right'] };
var LEVEL_WORD = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
var FLAGS = {
  SI: 'radial-gradient(circle at 31% 46%, #0F47AF 0 13%, #FFFFFF 14% 17%, rgba(0,0,0,0) 18%), linear-gradient(#FFFFFF 0 33.4%, #0F47AF 33.4% 66.7%, #E8112D 66.7%)',
  HR: 'radial-gradient(circle at 50% 50%, #FF0000 0 12%, #FFFFFF 13% 17%, rgba(0,0,0,0) 18%), linear-gradient(#FF0000 0 33.4%, #FFFFFF 33.4% 66.7%, #171796 66.7%)',
  RS: 'linear-gradient(#C6363C 0 33.4%, #0C4076 33.4% 66.7%, #FFFFFF 66.7%)',
  DE: 'linear-gradient(#1A1A1A 0 33.4%, #DD0000 33.4% 66.7%, #FFCE00 66.7%)',
  FR: 'linear-gradient(90deg, #0055A4 0 33.4%, #FFFFFF 33.4% 66.7%, #EF4135 66.7%)',
  IT: 'linear-gradient(90deg, #009246 0 33.4%, #FFFFFF 33.4% 66.7%, #CE2B37 66.7%)',
  IE: 'linear-gradient(90deg, #169B62 0 33.4%, #FFFFFF 33.4% 66.7%, #FF883E 66.7%)',
  NL: 'linear-gradient(#AE1C28 0 33.4%, #FFFFFF 33.4% 66.7%, #21468B 66.7%)',
  AT: 'linear-gradient(#ED2939 0 33.4%, #FFFFFF 33.4% 66.7%, #ED2939 66.7%)',
  PL: 'linear-gradient(#FFFFFF 0 50%, #DC143C 50%)',
  HU: 'linear-gradient(#CD2A3E 0 33.4%, #FFFFFF 33.4% 66.7%, #436F4D 66.7%)',
  BE: 'linear-gradient(90deg, #1A1A1A 0 33.4%, #FAE042 33.4% 66.7%, #ED2939 66.7%)',
  UA: 'linear-gradient(#0057B7 0 50%, #FFD700 50%)',
  ID: 'linear-gradient(#CE1126 0 50%, #FFFFFF 50%)',
  JP: 'radial-gradient(circle closest-side, #BC002D 0 58%, #FFFFFF 62%)',
  LT: 'linear-gradient(#FDB913 0 33.4%, #006A44 33.4% 66.7%, #C1272D 66.7%)',
  PE: 'linear-gradient(90deg, #D91023 0 33.4%, #FFFFFF 33.4% 66.7%, #D91023 66.7%)',
  RO: 'linear-gradient(90deg, #002B7F 0 33.4%, #FCD116 33.4% 66.7%, #CE1126 66.7%)',
  NG: 'linear-gradient(90deg, #008751 0 33.4%, #FFFFFF 33.4% 66.7%, #008751 66.7%)',
  CO: 'linear-gradient(#FCD116 0 50%, #003893 50% 75%, #CE1126 75%)',
  EE: 'linear-gradient(#0072CE 0 33.4%, #1A1A1A 33.4% 66.7%, #FFFFFF 66.7%)',
  BG: 'linear-gradient(#FFFFFF 0 33.4%, #00966E 33.4% 66.7%, #D62612 66.7%)',
  ES: 'linear-gradient(#AA151B 0 25%, #F1BF00 25% 75%, #AA151B 75%)',
  SE: 'linear-gradient(90deg, rgba(0,0,0,0) 30%, #FECC00 30% 44%, rgba(0,0,0,0) 44%), linear-gradient(rgba(0,0,0,0) 40%, #FECC00 40% 60%, rgba(0,0,0,0) 60%), #006AA7',
  XX: 'linear-gradient(135deg, #3A4170, #6B74A8)'
};
var COUNTRIES = [
  { cc: 'SI', name: 'Slovenia' }, { cc: 'HR', name: 'Croatia' }, { cc: 'RS', name: 'Serbia' }, { cc: 'AT', name: 'Austria' },
  { cc: 'DE', name: 'Germany' }, { cc: 'IT', name: 'Italy' }, { cc: 'FR', name: 'France' }, { cc: 'ES', name: 'Spain' },
  { cc: 'NL', name: 'Netherlands' }, { cc: 'PL', name: 'Poland' }, { cc: 'SE', name: 'Sweden' }, { cc: 'XX', name: 'Other' }
];
var CC_NAME = {}; COUNTRIES.forEach(function (c) { CC_NAME[c.cc] = c.name; });
var WORLD = [
  { name: 'Aiko', f: true, cc: 'JP', country: 'Japan', x: 86, y: 36 }, { name: 'Haruto', f: false, cc: 'JP', country: 'Japan', x: 84, y: 40 },
  { name: 'Jonas', f: false, cc: 'DE', country: 'Germany', x: 51, y: 27 }, { name: 'Lena', f: true, cc: 'DE', country: 'Germany', x: 52, y: 29 },
  { name: 'Hugo', f: false, cc: 'FR', country: 'France', x: 47, y: 31 }, { name: 'Chloé', f: true, cc: 'FR', country: 'France', x: 46, y: 32 },
  { name: 'Matteo', f: false, cc: 'IT', country: 'Italy', x: 52, y: 35 }, { name: 'Giulia', f: true, cc: 'IT', country: 'Italy', x: 53, y: 36 },
  { name: 'Aoife', f: true, cc: 'IE', country: 'Ireland', x: 42, y: 26 }, { name: 'Daan', f: false, cc: 'NL', country: 'Netherlands', x: 49, y: 26 },
  { name: 'Lukas', f: false, cc: 'AT', country: 'Austria', x: 53, y: 31 }, { name: 'Zosia', f: true, cc: 'PL', country: 'Poland', x: 56, y: 26 },
  { name: 'Réka', f: true, cc: 'HU', country: 'Hungary', x: 56, y: 32 }, { name: 'Arthur', f: false, cc: 'BE', country: 'Belgium', x: 48, y: 28 },
  { name: 'Oksana', f: true, cc: 'UA', country: 'Ukraine', x: 60, y: 28 }, { name: 'Bayu', f: false, cc: 'ID', country: 'Indonesia', x: 80, y: 62 },
  { name: 'Putri', f: true, cc: 'ID', country: 'Indonesia', x: 78, y: 64 }, { name: 'Rūta', f: true, cc: 'LT', country: 'Lithuania', x: 57, y: 23 },
  { name: 'Mateo', f: false, cc: 'PE', country: 'Peru', x: 24, y: 64 }, { name: 'Ioana', f: true, cc: 'RO', country: 'Romania', x: 59, y: 33 },
  { name: 'Chidi', f: false, cc: 'NG', country: 'Nigeria', x: 50, y: 55 }, { name: 'Amara', f: true, cc: 'NG', country: 'Nigeria', x: 51, y: 57 },
  { name: 'Valentina', f: true, cc: 'CO', country: 'Colombia', x: 25, y: 55 }, { name: 'Santiago', f: false, cc: 'CO', country: 'Colombia', x: 26, y: 57 },
  { name: 'Kristjan', f: false, cc: 'EE', country: 'Estonia', x: 58, y: 20 }, { name: 'Elena', f: true, cc: 'BG', country: 'Bulgaria', x: 59, y: 35 },
  { name: 'Luka', f: false, cc: 'SI', country: 'Slovenia', x: 54, y: 32 }, { name: 'Zala', f: true, cc: 'SI', country: 'Slovenia', x: 54, y: 33 },
  { name: 'Ivan', f: false, cc: 'HR', country: 'Croatia', x: 55, y: 34 }, { name: 'Marta', f: true, cc: 'ES', country: 'Spain', x: 45, y: 37 },
  { name: 'Erik', f: false, cc: 'SE', country: 'Sweden', x: 54, y: 18 }, { name: 'Milica', f: true, cc: 'RS', country: 'Serbia', x: 57, y: 35 }
];
var SCAN = ['Brazil', 'Canada', 'Australia', 'India', 'South Korea', 'Mexico', 'Spain', 'Sweden', 'Turkey', 'Egypt', 'Chile', 'Vietnam', 'Norway', 'Kenya', 'Argentina', 'Portugal', 'Greece', 'Thailand', 'Morocco', 'Finland', 'Japan', 'Germany', 'Nigeria', 'Slovenia'];
var NICK_A = ['Swift', 'Lucky', 'Wild', 'Clever', 'Sneaky', 'Bold', 'Cosmic', 'Rapid', 'Silent', 'Mighty', 'Sunny', 'Turbo'];
var NICK_B = ['Fox', 'Owl', 'Tiger', 'Comet', 'Falcon', 'Panda', 'Wolf', 'Otter', 'Raven', 'Lynx', 'Shark', 'Moose'];
var SLO_NAMES = ['luka_kranj', 'nikaa.lj', 'zan_x9', 'eva.mb', 'timbo_17', 'lanaa_k', 'jan_ce', 'zala.bled', 'maks_nm', 'ana_kp', 'galgal', 'ema.slo', 'nejc_vrh', 'pia_77', 'rok_ptuj', 'sara.lu', 'jaka_kr', 'tara.mb', 'miha_dol', 'lea_novo', 'urban_x', 'kaja.lj', 'domen_99', 'spela_m'];
var FRIEND_NAMES = ['tina_k', 'marko.p', 'petrica', 'blaz_rok', 'ursa.n', 'klemen_88'];
var USERNAMES = { 'Aiko': 'aiko_rmx', 'Haruto': 'haru.dev', 'Jonas': 'jonas_kln', 'Lena': 'lena.lmn', 'Hugo': 'hugo404', 'Chloé': 'chloe_mtp', 'Matteo': 'matte0_rm', 'Giulia': 'giuliaa.v', 'Aoife': 'aoife_dub', 'Daan': 'daanplays', 'Lukas': 'lukas_wien', 'Zosia': 'zosia.k', 'Réka': 'reka_bp', 'Arthur': 'arthur_gnt', 'Oksana': 'oks_lviv', 'Bayu': 'bayu.jkt', 'Putri': 'putri_ayu', 'Rūta': 'ruta_vln', 'Mateo': 'mateo_lima', 'Ioana': 'ioana.cj', 'Chidi': 'chidi_lagos', 'Amara': 'amara.o', 'Valentina': 'vale_bog', 'Santiago': 'santi_med', 'Kristjan': 'kris_tln', 'Elena': 'elena_sf', 'Luka': 'lukaa_lj', 'Zala': 'zala.mb', 'Ivan': 'ivan_st', 'Marta': 'marta.bcn', 'Erik': 'erik_got', 'Milica': 'mici_ns' };
WORLD.forEach(function (w) { w.user = USERNAMES[w.name] || w.name.toLowerCase(); });

var BACKS = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'sunset', name: 'Sunset', price: 300, lvl: 3 }, { id: 'mint', name: 'Mint Wave', price: 300 },
  { id: 'neon', name: 'Neon Grid', price: 450, lvl: 7 }, { id: 'gold', name: 'Gold Rush', price: 600, lvl: 12 }, { id: 'ember', name: 'Ember', special: 'Day-7 streak reward' },
  { id: 'friend', name: 'Friendship', special: 'Invite reward' }, { id: 's1', name: 'Season 1', special: 'Season pass · tier 5', anim: true },
  { id: 'flow', name: 'Aurora Flow', price: 900, anim: true }, { id: 'blaze', name: 'Blaze', price: 1100, anim: true }, { id: 'shine', name: 'Gold Shine', price: 1200, anim: true }, { id: 'holo', name: 'Hologram', special: 'Premium pass preview', locked: true }
];
var TABLES = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'forest', name: 'Forest Felt', price: 400, lvl: 5 }, { id: 'ocean', name: 'Deep Ocean', price: 500, lvl: 10 },
  { id: 'crimson', name: 'Crimson Club', price: 400, lvl: 15 }, { id: 'inferno', name: 'Inferno', special: 'Day-30 streak reward', anim: true }, { id: 'aurora', name: 'Aurora', special: 'Season pass · tier 10', anim: true },
  { id: 'snowfall', name: 'Snowfall', price: 1000, anim: true }, { id: 'galaxy', name: 'Galaxy', price: 1400, anim: true },
  { id: 'winter', name: 'Winter Lodge', special: 'Free in December' }, { id: 'summer', name: 'Summer Deck', special: 'Free in June' }, { id: 'royal', name: 'Royal', special: 'Premium pass preview', locked: true }
];
var EMOTES = [
  { id: 'caught', t: 'Caught!' }, { id: 'haha', t: 'Haha' }, { id: 'oops', t: 'Oops' }, { id: 'gg', t: 'GG' }, { id: 'revenge', t: 'Revenge!' }, { id: 'rematch', t: 'Rematch?' },
  { id: 'nice', t: 'Nice one', price: 150, lvl: 4 }, { id: 'wow', t: 'Wow', price: 150, lvl: 8 }, { id: 'unlucky', t: 'Unlucky', price: 150 }, { id: 'gotcha', t: 'Gotcha', price: 150 },
  { id: 'close', t: 'So close', special: 'Season pass · tier 2' }, { id: 'boss', t: 'Boss move', special: 'Premium pass preview', locked: true }
];
var BASE_EMOTES = ['caught', 'haha', 'oops', 'gg', 'revenge', 'rematch'];
var FXS = [{ id: 'confetti', name: 'Confetti', price: 0 }, { id: 'fireworks', name: 'Fireworks', price: 800, anim: true }, { id: 'goldrain', name: 'Gold Rain', price: 1000, anim: true }, { id: 'stars', name: 'Star Burst', special: 'Season pass · tier 8', anim: true }];
var CATALOG = { back: BACKS, table: TABLES, emote: EMOTES, fx: FXS };
var KIND_WORD = { back: 'card back', table: 'table', emote: 'reaction', fx: 'win effect' };
var TABLE_PARTS = { winter: 'p-snow', snowfall: 'p-snow', inferno: 'p-ember', galaxy: 'p-star' };
var LEVEL_REWARDS = { 3: { kind: 'back', id: 'sunset' }, 4: { kind: 'emote', id: 'nice' }, 5: { kind: 'table', id: 'forest' }, 7: { kind: 'back', id: 'neon' }, 8: { kind: 'emote', id: 'wow' }, 10: { kind: 'table', id: 'ocean' }, 12: { kind: 'back', id: 'gold' }, 15: { kind: 'table', id: 'crimson' } };
var PASS_FREE = [{ coins: 100 }, { kind: 'emote', id: 'close' }, { coins: 150 }, { coins: 150 }, { kind: 'back', id: 's1' }, { coins: 200 }, { coins: 200 }, { kind: 'fx', id: 'stars' }, { coins: 250 }, { kind: 'table', id: 'aurora' }];
var PASS_PREM = [{ kind: 'back', id: 'holo' }, { coins: 300 }, { kind: 'emote', id: 'boss' }, { coins: 300 }, { kind: 'table', id: 'royal' }, { coins: 400 }, { coins: 400 }, { coins: 500 }, { coins: 500 }, { coins: 800 }];
var PASS_STEP = 150;
var STREAK_MILES = [{ day: 3, r: { coins: 150 } }, { day: 7, r: { kind: 'back', id: 'ember' } }, { day: 30, r: { kind: 'table', id: 'inferno' } }];
var LEAGUES = [{ n: 'Bronze', min: 0, cls: 'lg-bronze', lvl: 'easy' }, { n: 'Silver', min: 100, cls: 'lg-silver', lvl: 'normal' }, { n: 'Gold', min: 250, cls: 'lg-gold', lvl: 'normal' }, { n: 'Diamond', min: 450, cls: 'lg-diamond', lvl: 'hard' }, { n: 'Genius', min: 700, cls: 'lg-twist', lvl: 'hard' }];
var QUEST_POOL = [
  { id: 'play3', t: 'Play 3 games', goal: 3, m: 'games', r: 60 }, { id: 'win1', t: 'Win a game', goal: 1, m: 'wins', r: 80 },
  { id: 'right15', t: 'Answer 15 questions right', goal: 15, m: 'correct', r: 70 }, { id: 'fast5', t: 'Answer 5 right in under 2 seconds', goal: 5, m: 'fast', r: 90 },
  { id: 'floor1', t: 'Play a Floor duel', goal: 1, m: 'floor', r: 80 }, { id: 'tune1', t: 'Play a Name That Tune game', goal: 1, m: 'tune', r: 80 },
  { id: 'topics2', t: 'Play 2 different topics', goal: 2, m: 'topics', r: 60 }, { id: 'perfect', t: 'Get every question right in a game', goal: 1, m: 'perfect', r: 150 }
];
var SEASON_EPOCH = Date.UTC(2026, 9, 5) / 864e5;
var GLOBE_DOTS = (function () {
  var r = TW.rng(7), out = [], cls = ['gdot', 'gdot a', 'gdot c'];
  while (out.length < 22) {
    var x = 8 + r() * 84, y = 10 + r() * 80, dx = x - 50, dy = y - 50;
    if (dx * dx + dy * dy > 40 * 40) continue;
    out.push({ x: Math.round(x), y: Math.round(y), dl: Math.round(r() * 2600), cls: cls[out.length % 3] });
  }
  return out;
})();
var CONF_SH = ['circle', 'tri', 'square', 'star'], CONF_CL = ['co', 'te', 'am', 'vi'];
var CONFETTI = (function () {
  var r = TW.rng(99), out = [];
  for (var i = 0; i < 28; i++) out.push({ x: Math.round(r() * 100), d: Math.round(r() * 900), t: 1800 + Math.round(r() * 1500), cls: CONF_CL[i % 4], p: SHAPES[CONF_SH[i % 4]] });
  return out;
})();
var SNOW = (function () {
  var r = TW.rng(5), out = [];
  for (var i = 0; i < 26; i++) out.push({ x: Math.round(r() * 100), y: Math.round(r() * 100), d: -Math.round(r() * 9000), t: 7000 + Math.round(r() * 6000), s: 3 + Math.round(r() * 4) });
  return out;
})();
var TILE_CC = ['c-coral', 'c-teal', 'c-amber', 'c-violet'];

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayNum(t) { var d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function weekNum(t) { var dn = dayNum(t), dow = new Date(t).getDay(); return dn - ((dow + 6) % 7); }
function fmtLeft(ms) { var m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60; return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + mm + 'm' : mm + 'm'; }
function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function fmtAgo(ms) { var m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; }
function plCards(n) { return n + (n === 1 ? ' card' : ' cards'); }
function rotOf(id) { return ((id * 37) % 15) - 7; }
function shuffled(a, r) { var b = a.slice(), rr = r || Math.random; for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(rr() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function levelInfo(xp) { var lvl = 1, need = 100, left = xp; while (left >= need) { left -= need; lvl++; need = 100 + 25 * (lvl - 1); } return { level: lvl, into: left, need: need, pct: Math.round(100 * left / need) }; }
function leagueOf(lp) { var l = LEAGUES[0]; LEAGUES.forEach(function (x) { if (lp >= x.min) l = x; }); return l; }
function itemOf(kind, id) { var list = CATALOG[kind] || []; for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
function rewardLabel(r) {
  if (!r) return '';
  if (r.coins) return '+' + r.coins + ' coins';
  var it = itemOf(r.kind, r.id);
  return (it ? (r.kind === 'emote' ? '“' + it.t + '”' : it.name) : r.id) + ' ' + KIND_WORD[r.kind];
}
function cardView(c) {
  if (!c) return null;
  var wildish = c.kind === 'wild' || c.kind === 'w4';
  var big = c.kind === 'num' ? String(c.value) : c.kind === 'd2' ? '+2' : c.kind === 'w4' ? '+4' : '';
  var icon = c.kind === 'skip' ? IC.skip : c.kind === 'rev' ? IC.rev : '';
  var col = c.color ? COLOR_NAME[c.color].toLowerCase() : '';
  var aria = c.kind === 'num' ? col + ' ' + c.value : wildish ? KIND_NAME[c.kind] : col + ' ' + KIND_NAME[c.kind].toLowerCase();
  return {
    id: c.id, cls: 'card c-' + (c.color || 'wild') + ' k-' + c.kind + ((c.kind === 'num' && (c.value === 6 || c.value === 9)) ? ' ul' : ''),
    big: big, hasBig: !!big, isIcon: !!icon, iconD: icon, isWildish: wildish, isWild: c.kind === 'wild',
    shapeD: c.color ? SHAPES[SHAPE_OF[c.color]] : '', aria: aria
  };
}
function fakeCard(color, kind, value) { return cardView({ id: 0, color: color, kind: kind, value: value }); }
var BOT_SHIFT = 0;
function botProfile(i, slot, lvl) { var act = PERSONAS.filter(function (x) { return !x.off; }); if (!act.length) act = PERSONAS; var per = act[(i + BOT_SHIFT) % act.length], look = PERSONA_LOOK[per.id]; return { name: per.name, f: true, initial: per.name.charAt(0), av: AVS[look.bg], look: look, persona: per, kind: 'bot', flag: '', country: '', lvl: lvl || 'normal' }; }
function worldProfile(w, slot, lvlBase) { var lk = lookFromSeed(w.user); return { name: w.user, f: w.f, initial: w.user.charAt(0).toUpperCase(), av: AVS[lk.bg], look: lk, kind: 'human', flag: FLAGS[w.cc], country: w.country, gx: w.x, gy: w.y, level: Math.max(1, (lvlBase || 5) + Math.round(Math.random() * 6 - 3)) }; }
function newProfile() {
  return { v: 1, created: false, name: '', av: 1, look: { head: 0, skin: 1, eyes: 0, mouth: 0, hair: 1, hc: 1, acc: 0, bg: 1 }, cc: 'SI', xp: 0, coins: 200, noAds: false, ads: { day: -1, n: 0 }, sinceAd: 0, botRel: {},
    owned: { back: ['midnight'], table: ['midnight'], emote: BASE_EMOTES.slice(), fx: ['confetti'] }, eq: { back: 'midnight', table: 'midnight', fx: 'confetti' }, friends: [], recent: [], tutDone: false,
    stats: { games: 0, wins: 0, catches: 0, bestChain: 0, jumps: 0, cups: 0, twists: 0 },
    quests: { day: -1, list: [] }, streak: { count: 0, last: -1, freezeWeek: -1, claimed: [] },
    season: { n: 0, xp: 0, lp: 0, claimed: [] }, week: { n: 0, score: 0 }, invite: { code: '', joined: false }, hof: [] };
}
function randomNick() { return NICK_A[Math.floor(Math.random() * NICK_A.length)] + NICK_B[Math.floor(Math.random() * NICK_B.length)] + Math.floor(10 + Math.random() * 89); }

/* ---------- avatars: geometric faces ---------- */
var FACE = {
  heads: [{ n: 'Round', d: cpath(50, 58, 27) }, { n: 'Oval', d: epath(50, 58, 23, 29) }, { n: 'Square', d: rrpath(24, 31, 52, 54, 17) }],
  skins: [{ n: 'Porcelain', c: '#FFDCC7' }, { n: 'Sand', c: '#F1C29B' }, { n: 'Honey', c: '#D9A273' }, { n: 'Caramel', c: '#B07A4F' }, { n: 'Cocoa', c: '#7E5236' }, { n: 'Espresso', c: '#58391F' }],
  eyes: [{ n: 'Dots', ink: cpath(40, 56, 4) + cpath(60, 56, 4), line: '' }, { n: 'Big', ink: epath(40, 56, 4, 6) + epath(60, 56, 4, 6), line: '' },
    { n: 'Sleepy', ink: '', line: 'M35 57h10M55 57h10' }, { n: 'Happy', ink: '', line: 'M35 58q5-6 10 0M55 58q5-6 10 0' }, { n: 'Wink', ink: cpath(40, 56, 4), line: 'M55 57q5-4 10 0' }],
  mouths: [{ n: 'Smile', ink: '', line: 'M42 69q8 7 16 0' }, { n: 'Grin', ink: 'M40 68h20q0 10-10 10q-10 0-10-10Z', line: '' }, { n: 'Straight', ink: '', line: 'M43 71h14' },
    { n: 'Surprised', ink: epath(50, 71, 3.5, 4.5), line: '' }, { n: 'Smirk', ink: '', line: 'M43 71q9 2 15-4' }],
  hairs: [{ n: 'None', f: '', b: '' }, { n: 'Short', f: 'M23 56Q23 26 50 26Q77 26 77 56Q70 40 50 40Q30 40 23 56Z', b: '' },
    { n: 'Spiky', f: 'M24 52L27 29L36 39L42 22L50 37L58 22L64 39L73 29L76 52Q66 40 50 40Q34 40 24 52Z', b: '' },
    { n: 'Long', f: 'M23 54Q24 26 50 26Q76 26 77 54Q66 36 50 38Q34 36 23 54Z', b: rrpath(19, 27, 62, 64, 22) },
    { n: 'Bun', f: 'M23 56Q23 28 50 28Q77 28 77 56Q70 41 50 41Q30 41 23 56Z', b: cpath(50, 22, 11) },
    { n: 'Curly', f: cpath(29, 43, 9) + cpath(39, 34, 10) + cpath(51, 30, 10) + cpath(63, 34, 10) + cpath(72, 43, 9), b: '' },
    { n: 'Mohawk', f: 'M44 42L45 16Q50 12 55 16L56 42Z', b: '' }],
  hairColors: [{ n: 'Black', c: '#2B2118' }, { n: 'Brown', c: '#6B4226' }, { n: 'Blond', c: '#E7C26A' }, { n: 'Ginger', c: '#C2452D' }, { n: 'Silver', c: '#E3E5EE' }, { n: 'Violet', c: '#AC8FFF' }, { n: 'Teal', c: '#34D1BF' }, { n: 'Coral', c: '#FF7A66' }],
  accs: [{ n: 'None', f: '', s: '', c: '' }, { n: 'Glasses', f: '', s: cpath(40, 56, 7.5) + cpath(60, 56, 7.5) + 'M47.5 56h5', c: '' },
    { n: 'Shades', f: 'M31 50h17v8q0 6-8.5 6q-8.5 0-8.5-6ZM52 50h17v8q0 6-8.5 6q-8.5 0-8.5-6Z', s: 'M48 53h4', c: '#0E1433' },
    { n: 'Cap', f: 'M22 47Q23 21 50 21Q77 21 78 47ZM70 44h19q0 6-7 6H70Z', s: '', c: '#FFC447' },
    { n: 'Headband', f: 'M24 43Q50 31 76 43L76 50Q50 38 24 50Z', s: '', c: '#FF7A66' }]
};
var BG_NAMES = ['Coral', 'Teal', 'Violet', 'Amber', 'Rose', 'Sky', 'Lime', 'Sand'];
var LOOK_KEYS = [['head', 'heads', 'Face'], ['eyes', 'eyes', 'Eyes'], ['mouth', 'mouths', 'Mouth'], ['hair', 'hairs', 'Hair'], ['acc', 'accs', 'Extra']];
function hashStr(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function lookFromSeed(seed) {
  var r = TW.rng(hashStr(seed) % 100000 + 1), pick = function (n) { return Math.floor(r() * n); };
  return { head: pick(3), skin: pick(6), eyes: pick(5), mouth: pick(5), hair: 1 + pick(6), hc: pick(8), acc: r() < 0.55 ? 0 : 1 + pick(4), bg: pick(8) };
}
function faceView(look) {
  if (!look) return { head: '', skin: 'transparent', ink: '', line: '', hairF: '', hairB: '', hc: 'transparent', accF: '', accS: '', ac: 'transparent' };
  var e = FACE.eyes[look.eyes] || FACE.eyes[0], m = FACE.mouths[look.mouth] || FACE.mouths[0], h = FACE.hairs[look.hair] || FACE.hairs[0], a = FACE.accs[look.acc] || FACE.accs[0];
  return { head: (FACE.heads[look.head] || FACE.heads[0]).d, skin: (FACE.skins[look.skin] || FACE.skins[0]).c, ink: e.ink + m.ink, line: e.line + m.line,
    hairF: h.f, hairB: h.b, hc: (FACE.hairColors[look.hc] || FACE.hairColors[0]).c, accF: a.f, accS: a.s, ac: a.c || 'transparent' };
}
var AD_PRE_S = 6, AD_POST_S = 5, AD_REWARD_S = 8, REWARD_COINS = 50, REWARD_PER_DAY = 3;

/* ---------- live-ops config (edited in the Admin panel, saved in this browser) ---------- */
var CFG_DEFAULTS = {
  rules: { rounds: 7, qSec: 10, audioSec: 15, minPts: 10, maxPts: 20, lastDouble: true, floorSec: 30, floorPenalty: 3, revealMs: 1600, exitLp: 10 },
  econ: { startCoins: 200, xpBase: 40, xpCorrect: 0, xpWin: 100, coinBase: 10, coinWin: 30, perfectCoins: 50, practicePct: 60, practiceCoinPct: 50, cupCoins: 500, cupXp: 300, questXp: 50, topicDayMult: 2 },
  shop: { prices: {}, off: {} },
  ads: { enabled: true, preSec: 6, postSec: 5, postEvery: 2, rewardSec: 8, rewardCoins: 50, rewardPerDay: 3, banner: true, house: true,
    net: { on: true, test: true, npa: false, pubId: 'ca-pub-0000000000000000', banner: '', inter: '', reward: '' }, campaigns: [] },
  events: { chaos: true, chaosTimer: 5, chaosMult: 2, cup: true, cupDay: 6, cupStart: 20, cupEnd: 23, holidays: true },
  quests: { off: {}, rewards: {} },
  leagues: { silver: 100, gold: 250, diamond: 450, twist: 700, win: 25, second: 10, loss: -5, botHalf: true },
  bots: { skillAdj: 0, chat: true, off: {} },
  topics: { off: {}, sponsor: {}, ofDay: '' },
  questions: { off: {}, edit: {}, add: {} },
  announce: { on: false, text: '', kind: 'info' }
};
function deepMerge(a, b) { var o = JSON.parse(JSON.stringify(a)); if (!b) return o; Object.keys(b).forEach(function (k) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object') o[k] = deepMerge(o[k], b[k]); else o[k] = b[k]; }); return o; }
/* ---------- ad waterfall: direct campaign → Google → house promo ---------- */
function isoDay(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function pickAd(cfg, place, ctx) {
  var A = cfg.ads, today = ctx.today, st = ctx.stats || {}, cc = String(ctx.cc || '').toUpperCase(), pool = [], tot = 0;
  if (place !== 'reward') (A.campaigns || []).forEach(function (c) {
    if (!c.on || !c.img || (c.place !== place && c.place !== 'both')) return;
    if (c.from && today < c.from || c.to && today > c.to) return;
    var cs = (c.cc || '').toUpperCase().split(/[\s,]+/).filter(Boolean); if (cs.length && cs.indexOf(cc) < 0) return;
    var s = st[c.id] || {}, td = (s.d && s.d[today]) || 0;
    if (c.cap && td >= c.cap) return; if (c.perUser && (s.me && s.me[today] || 0) >= c.perUser) return;
    var w = Math.max(1, c.weight || 1); pool.push({ c: c, w: w }); tot += w;
  });
  if (pool.length) { var r = (ctx.rand != null ? ctx.rand : Math.random()) * tot; for (var i = 0; i < pool.length; i++) { r -= pool[i].w; if (r < 0) return { src: 'direct', c: pool[i].c }; } return { src: 'direct', c: pool[0].c }; }
  if (A.net.on && A.net.pubId) return { src: 'google', slot: A.net[place] || '', test: A.net.test, npa: A.net.npa };
  if (A.house && place !== 'reward') return { src: 'house' };
  return null;
}
var CFG = deepMerge(CFG_DEFAULTS, null);
function loadCfg() {
  try { var raw = JSON.parse(window.localStorage.getItem('twist-en-admin') || 'null'); if (raw && raw.cfg) CFG = deepMerge(CFG_DEFAULTS, raw.cfg); } catch (e) { }
  var A = CFG.ads; AD_PRE_S = A.preSec; AD_POST_S = A.postSec; AD_REWARD_S = A.rewardSec; REWARD_COINS = A.rewardCoins; REWARD_PER_DAY = A.rewardPerDay;
  var L = CFG.leagues; LEAGUES[1].min = L.silver; LEAGUES[2].min = L.gold; LEAGUES[3].min = L.diamond; LEAGUES[4].min = L.twist;
  [BACKS, TABLES, EMOTES, FXS].forEach(function (list) { list.forEach(function (it) { if (it._p === undefined) it._p = it.price; var pp = CFG.shop.prices[it.id]; it.price = pp != null && it._p != null ? pp : it._p; it.off = !!CFG.shop.off[it.id]; }); });
  QUEST_POOL.forEach(function (q) { if (q._r === undefined) q._r = q.r; q.r = CFG.quests.rewards[q.id] != null ? CFG.quests.rewards[q.id] : q._r; q.off = !!CFG.quests.off[q.id]; });
  PERSONAS.forEach(function (x) { x.off = !!CFG.bots.off[x.id]; });
}

/* ---------- computer personalities ---------- */
var PERSONAS = [
  { id: 'avenger', name: 'Ada', title: 'The Professor', q: { skill: 0.8, speed: 5 }, t: { aggr: 0.6, rev: 0.95, hoard: 0.4, chaos: 0.3, chat: 0.7 } },
  { id: 'calc', name: 'Max', title: 'The Calculator', q: { skill: 0.74, speed: 4.4 }, t: { aggr: 0.4, rev: 0.25, hoard: 0.9, chaos: 0.1, chat: 0.3 } },
  { id: 'chaos', name: 'Ivy', title: 'Speed Demon', q: { skill: 0.58, speed: 2.3 }, t: { aggr: 0.9, rev: 0.5, hoard: 0.1, chaos: 0.95, chat: 0.85 } },
  { id: 'hoard', name: 'Rex', title: 'Lucky Guesser', q: { skill: 0.48, speed: 3.4 }, t: { aggr: 0.3, rev: 0.45, hoard: 1, chaos: 0.2, chat: 0.35 } },
  { id: 'prov', name: 'Zoe', title: 'The Provoker', q: { skill: 0.66, speed: 3.8 }, t: { aggr: 0.75, rev: 0.6, hoard: 0.5, chaos: 0.5, chat: 1 } }
];
var PERSONA_LOOK = { avenger: { head: 1, skin: 2, eyes: 4, mouth: 4, hair: 3, hc: 3, acc: 0, bg: 0 }, calc: { head: 2, skin: 0, eyes: 0, mouth: 2, hair: 1, hc: 1, acc: 1, bg: 5 },
  chaos: { head: 0, skin: 3, eyes: 1, mouth: 1, hair: 5, hc: 5, acc: 4, bg: 6 }, hoard: { head: 2, skin: 4, eyes: 2, mouth: 4, hair: 0, hc: 0, acc: 3, bg: 3 },
  prov: { head: 1, skin: 1, eyes: 3, mouth: 1, hair: 6, hc: 7, acc: 2, bg: 2 } };
var LINES = {
  hit: { _: ['Seriously?', 'Noted, {name}.', 'Oh, it’s on.', 'That’s going in the book.'], avenger: ['You’ll regret that, {name}.', 'Revenge is best served +4.'], calc: ['Statistically annoying.', 'Recalculating…'], chaos: ['LOL okay.', 'Chaos accepted!'], hoard: ['I’ll remember this.', 'Keep them coming. I’m saving up.'], prov: ['Is that all you’ve got?', 'Cute, {name}.'] },
  revenge: { _: ['Told you, {name}.', 'Payback!', 'Remember that +2? Me too.'], avenger: ['Balance restored.', 'We’re even now, {name}. Almost.'], prov: ['How does it feel, {name}?'] },
  caught: { _: ['Ugh!', 'Wasn’t looking!', 'Fine. FINE.'], calc: ['Rounding error.'], chaos: ['Worth it.'], prov: ['Lucky catch.'] },
  catcher: { _: ['Gotcha, {name}!', 'Eyes everywhere.', 'TWIST! means TWIST!'], calc: ['Predictable.'], prov: ['Too slow, {name}.'] },
  last: { _: ['One left. Sweat.', 'Almost there…'], hoard: ['Saved the best for last.'], prov: ['Start panicking, {name}.'] },
  won: { _: ['GG, see you next round.', 'Too easy.'], calc: ['As calculated.'], chaos: ['Did I just win?!'], prov: ['Bow.'] },
  lost: { _: ['GG {name}.', 'Next time.', 'Rematch. Now.'], avenger: ['This isn’t over, {name}.'], calc: ['Variance.'] },
  grudge: { _: ['We meet again, {name}.', 'Remember last game, {name}?'], avenger: ['I haven’t forgotten, {name}.'], prov: ['Back for more, {name}?'] }
};
function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.15; }

/* ---------- quiz bank ---------- */
var OPT_C = ['coral', 'teal', 'amber', 'violet'];
function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return null; }
function bankFor(cfg, tid) {
  var t = topicById(tid); if (!t) return [];
  var Q = cfg.questions, out = [];
  t.q.forEach(function (q, i) { var id = tid + '-' + i; if (Q.off[id]) return; var e = Q.edit[id]; out.push({ id: id, q: e ? e[0] : q[0], a: e ? e[1] : q[1], w: e ? [e[2], e[3], e[4]] : [q[2], q[3], q[4]], d: e ? e[5] || q[5] : q[5], tune: q[6] }); });
  (Q.add[tid] || []).forEach(function (q, i) { if (q.off) return; out.push({ id: tid + '-n' + i, q: q.q, a: q.a, w: [q.w1, q.w2, q.w3], d: q.d || 2 }); });
  return out;
}
function tLvl(xp) { return Math.floor(Math.sqrt((xp || 0) / 40)) + 1; }
function parseTune(s) { var NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }; return s.split(' ').map(function (tok) { var p = tok.split(':'), len = p[1] ? parseFloat(p[1]) : 1; if (p[0] === '-') return { f: 0, l: len }; var m = /^([A-G]#?)(\d)$/.exec(p[0]); var midi = 12 * (+m[2] + 1) + NOTE[m[1]]; return { f: 440 * Math.pow(2, (midi - 69) / 12), l: len }; }); }
var TOPIC_ICON = { globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9',
  mountain: 'M3 19l6-10 4 6 2-3 6 7z', planet: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM4 15.5c-2 2.3 1.2 3.5 8 1.3s10.3-5.6 8.2-7.6c-.7-.7-2.2-.7-4 0',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', paw: 'M8 10a1.8 2.2 0 1 0 0-.1zM16 10a1.8 2.2 0 1 0 0-.1zM5 14a1.6 2 0 1 0 0-.1zM19 14a1.6 2 0 1 0 0-.1zM12 13c-3 0-5 3-5 5s2 2 5 1 5 1 5-1-2-5-5-5z',
  ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5l4 3-1.5 4.5h-5L8 10.5zM12 3v4.5M21 10.5l-5 0M3 10.5h5M6.5 19l3-4M17.5 19l-3-4',
  rings: 'M7 11a3 3 0 1 0 0-.1zM12 11a3 3 0 1 0 0-.1zM17 11a3 3 0 1 0 0-.1zM9.5 14a3 3 0 1 0 0-.1zM14.5 14a3 3 0 1 0 0-.1z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4', tv: 'M4 7h16v11H4zM9 3l3 4 3-4', mic: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4',
  cassette: 'M3 6h18v12H3zM8 12a1.5 1.5 0 1 0 0-.1zM16 12a1.5 1.5 0 1 0 0-.1zM7 18l2-3h6l2 3', column: 'M4 20h16M6 17h12M7 9v8M12 9v8M17 9v8M4 9h16L12 4z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', cup: 'M5 8h12v5a6 6 0 0 1-12 0zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3',
  brush: 'M14 4l6 6-8 8H6v-6zM4 20l2-2', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7', pad: 'M7 9h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14 14h-4l-1.6 1.8A3 3 0 0 1 3 14v-1a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3',
  atom: 'M12 13a1 1 0 1 0 0-.1zM12 21c2.2 0 4-4 4-9s-1.8-9-4-9-4 4-4 9 1.8 9 4 9zM4.2 16.5c1.1 1.9 5.5 1.5 9.8-1s6.9-6 5.8-8-5.5-1.5-9.8 1-6.9 6-5.8 8z', abc: 'M4 17l3-10 3 10M5 14h4M13 7h3a2 2 0 0 1 0 4h-3zM13 11h3.5a2 2 0 0 1 0 4H13zM13 7v8',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', note: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z' };
var CAT_INFO = { Popular: 'What everyone is playing', Geography: 'Capitals, maps and places', Science: 'Space, the body and big ideas', Nature: 'Animals of every kind', Sport: 'Football, the Olympics and more', 'Film & TV': 'Blockbusters and binge-worthy series', Music: 'Hits, decades and tunes to name', History: 'Empires, revolutions and turning points', Lifestyle: 'Food and drink from everywhere', Culture: 'Art, books and words', Games: 'Consoles, classics and characters' };
function illuView(tid) { return (ILLU[tid] || []).map(function (p) { var st = p[0].indexOf('s:') === 0; return { d: p[1], f: st ? 'none' : p[0], s: st ? p[0].slice(2) : 'none', w: p[2] || 3 }; }); }
function topicPlays(tid) { return 400 + hashStr(tid + 'plays') % 9000; }
function topicFollowers(tid) { return 80 + hashStr(tid + 'fol') % 2400; }
var TPAL = ['coral', 'teal', 'violet', 'amber', 'sky', 'pink'];
function tColor(tid) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === tid) return TPAL[(i * 5) % 6]; return 'coral'; }
var TOUR_KIND = ['Marathon', 'Showdown', 'Blitz', 'Masters'];
var HUE_CC = { blue: 'violet', mint: 'teal', violet: 'violet', coral: 'coral', amber: 'amber', pink: 'coral' };
function qCard(color, txt) { return { cls: 'card c-' + color + ' k-num', shapeD: SHAPES[SHAPE_OF[color]], big: txt, hasBig: true, isIcon: false, iconD: '', isWild: false, isWildish: false, aria: txt }; }

class Component extends React.Component {
  render() { return React.createElement(AppView, { V: this.renderVals() }); }
  constructor(props) {
    super(props);
    var self = this;
    this.H = ['toggleSound', 'toggleMotion', 'toggleHaptics', 'openLobby', 'cancelLobby', 'startNowBots', 'openCpu', 'closeCpu', 'cpuBg', 'playCpu', 'openRoom', 'startRoom',
      'openRules', 'closeRules', 'rulesBg', 'goHome', 'newTable', 'drawCard', 'playPending', 'keepPending', 'cancelPick', 'cancelPickBg', 'askExit', 'cancelExit', 'exitBg', 'doExit',
      'roomHostTab', 'roomJoinTab', 'copyRoom', 'newCode', 'onCode', 'tryJoin', 'pickClassic', 'pickExtreme', 'multiOne', 'multiAll', 'pressTwist', 'catchIt',
      'goProfile', 'goQuests', 'goShop', 'editProfile', 'copyInvite', 'simInvite', 'toggleEmotes', 'onHandScroll', 'resPrimary', 'resHome', 'openShare', 'closeShare',
      'shareBg', 'doShare', 'copyShare', 'closeLevelUp', 'cancelRematch', 'cupBack', 'cupPlay', 'cupWatch', 'toggleMusic', 'claimAd', 'closeAd', 'adClick', 'bannerClick', 'watchRewardAd', 'doubleCoins', 'toggleNoAds', 'toggleCb', 'skipTutorial', 'storyLevel', 'storyStreak', 'storyLeague', 'storyCup', 'onFriendQuery', 'toggleAllRecent', 'answer0', 'answer1', 'answer2', 'answer3', 'floorPass', 'replayTune', 'closeTopic', 'topicBg', 'topicOnline', 'topicCpu', 'toggleFav', 'dismissTip', 'closeReport', 'sendReport', 'showAllTopics', 'quickPlay', 'onTopicQuery', 'clearTopicQuery', 'tabTopicsList', 'tabTours', 'openChallenge', 'closeChallenge', 'scrollRanks', 'closeInterests', 'finishInterests', 'tPrev', 'tNext', 'goTopics', 'openPicker', 'closePicker', 'pickRandom', 'pickAll', 'pickerRoom', 'pickerCpu', 'heroPlay', 'heroOpen', 'topicFloor'];
    this.H.forEach(function (k) { self[k] = self[k].bind(self); });
    this.timers = []; this.gid = 0; this.lock = false; this.frozen = false; this.queue = []; this.banner = null; this.bannerK = 0;
    this.aiNote = ''; this.note = ''; this.noteK = 0; this.result = null; this.firstSeat = 0; this.pd = null; this.gi = 0; this.g = null; this.aiTimer = null;
    this.players = null; this.source = 'cpu'; this.lobby = null; this.tm = null; this.ticking = false; this.preview = null; this.lastBeep = -1;
    this.emo = {}; this.lastEmote = 0; this.gs = null; this.botLevel = 'normal'; this.chaos = false; this.cup = null; this.rematch = null; this.lvUp = null;
    this.moreL = 0; this.moreR = 0; this.toastText = ''; this.toastK = 0; this.slowmo = false; this.share = null;
    this.bootT = Date.now();
    this.osReduced = false;
    try { this.osReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    this.topicPick = null;
    var st = { topic: null, report: null, tip: true, allTopics: false, tq: '', topicsTab: 'topics', tBoard: 'global', tPeriod: 'month', challenge: false, interests: null, screen: 'hub', tab: 'play', mode: 'classic', sound: false, music: false, theme: 'dark', cb: false, motion: true, haptics: true, v: 0, picking: null, multi: null, rules: false, exit: false,
      emoteOpen: false, board: 'world', shopTab: 'back', cpu: { open: false, n: 4, lvl: 'normal' }, ob: { open: false, edit: false, name: '', look: newProfile().look, cc: 'SI' },
      room: { tab: 'host', guests: [], code: this.makeCode(), size: 4, copied: '', joinCode: '', joinMsg: '', k: 0 }, inviteCopied: '', shareMsg: '' };
    var pv = props && props.preview;
    if (!pv || pv === 'live') loadCfg();
    this.prof = newProfile();
    this.prof.coins = CFG.econ.startCoins;
    if (!pv || pv === 'live') {
      try {
        var saved = JSON.parse(window.localStorage.getItem('twist-en-settings') || 'null');
        if (saved) { st.sound = !!saved.sound; st.music = !!saved.music; st.theme = saved.theme || 'dark'; st.cb = !!saved.cb; st.motion = saved.motion !== false; st.haptics = saved.haptics !== false; if (saved.mode === 'extreme') st.mode = 'extreme'; }
        var pr = JSON.parse(window.localStorage.getItem('twist-en-profile') || 'null');
        if (pr && pr.v === 1) { this.prof = Object.assign(newProfile(), pr); if (!this.prof.owned.fx) this.prof.owned.fx = ['confetti']; if (!this.prof.eq.fx) this.prof.eq.fx = 'confetti'; this.prof.friends = this.prof.friends || []; this.prof.recent = this.prof.recent || []; if (!pr.look) { this.prof.look = lookFromSeed(this.prof.name); this.prof.look.bg = this.prof.av || 1; } }
      } catch (e) { }
      if (!this.prof.created) { var nk = randomNick(); st.ob = { open: true, edit: false, name: nk, look: lookFromSeed(nk + Math.random()), cc: 'SI' }; }
    }
    if (props && props.theme) st.theme = props.theme;
    if (props && props.cb) st.cb = true;
    this.state = st;
    
    this.refreshPeriods();
    this.applyPreview(pv);
  }

  componentWillUnmount() { this.clearTimers(); this.gid++; }
  componentDidMount() { var self = this; if (this.pendingTut) { this.pendingTut = false; setTimeout(function () { self.startTutorial(); }, 50); } }
  setTheme(t) { var self = this; this.setState({ theme: t }, function () { self.saveSettings(); }); }
  toggleCb() { var self = this; this.setState({ cb: !this.state.cb }, function () { self.saveSettings(); }); }
  isLight() { var t = this.state.theme; if (t === 'light') return true; if (t === 'system') { try { return window.matchMedia('(prefers-color-scheme: light)').matches; } catch (e) { } } return false; }
  componentDidUpdate() {
    var g = this.g;
    if (!g || this.state.screen !== 'game' || this.frozen) return;
    var mine = g.turn === 0 && g.winner < 0 && !this.result;
    var key = mine ? (g.moves + ':' + (g.pending ? 1 : 0) + ':' + (g.chain ? g.chain.total : 0)) : null;
    if (key !== this.tKey) {
      this.tKey = key;
      if (key) {
        var R0 = CFG.rules, lim = this.tut ? 600000 : (this.chaos ? CFG.events.chaosTimer : g.mode === 'extreme' ? R0.timerExtreme : R0.timerClassic) * 1000;
        this.tm = { deadline: this.now() + lim, limit: lim, key: key, bonus: false };
        this.startTicker();
      } else this.tm = null;
    }
    if (this.tm && !this.tm.bonus && (this.state.picking || TW.canTwist(g, 0))) { this.tm.bonus = true; this.tm.deadline += CFG.rules.bonusSec * 1000; this.tm.limit += CFG.rules.bonusSec * 1000; }
    var rk = (mine && !this.lock) ? key : null;
    if (rk && rk !== this.revealKey) { this.revealKey = rk; this.revealPlayable(); }
    if (rk && !this.preview && !this.tut && !this.state.picking && !this.state.multi && !g.pending && rk !== this.autoKey && !TW.legalIds(g, 0).length) {
      this.autoKey = rk;
      var self = this, chain = !!g.chain;
      this.autoNote = chain ? 'No ' + (g.chain.kind === 'd2' ? '+2' : '+4') + ' to answer — taking the chain…' : 'No match — drawing for you…';
      this.later(function () {
        if (self.g === g && g.turn === 0 && g.winner < 0 && !self.lock && !g.pending && !self.result && !TW.legalIds(g, 0).length) { self.autoNote = ''; g.armed[0] = -1; self.drawCard('auto'); }
        else { self.autoNote = ''; self.bump(); }
      }, CFG.rules.autoDrawMs + (chain ? 300 : 0));
    }
    this.measureHand();
  }

  /* ---------- clock & persistence ---------- */
  now() { var o = this.props && this.props.today; var b = o ? Date.parse(o) : NaN; return isNaN(b) ? Date.now() : b + (Date.now() - this.bootT); }
  save() {
    if (this.preview) return;
    try { window.localStorage.setItem('twist-en-profile', JSON.stringify(this.prof)); } catch (e) { }
  }
  saveSettings() {
    if (this.preview) return;
    try { window.localStorage.setItem('twist-en-settings', JSON.stringify({ sound: this.state.sound, music: this.state.music, theme: this.state.theme, cb: this.state.cb, motion: this.state.motion, haptics: this.state.haptics, mode: this.state.mode })); } catch (e) { }
  }
  refreshPeriods() {
    var P = this.prof, t = this.now(), dn = dayNum(t);
    if (P.quests.day !== dn) {
      var r = TW.rng(dn * 31 + 7), pick = shuffled(QUEST_POOL.filter(function (q) { return !q.off; }), r).slice(0, 3);
      P.quests = { day: dn, list: pick.map(function (q) { return { id: q.id, progress: 0, claimed: false }; }) };
    }
    var sn = Math.floor((dn - SEASON_EPOCH) / 28) + 1;
    if (P.season.n !== sn) { P.season = { n: sn, xp: 0, lp: Math.round((P.season.lp || 0) * 0.5), claimed: [] }; }
    var wk = weekNum(t);
    if (P.week.n !== wk) P.week = { n: wk, score: 0 };
    if (P.streak.last >= 0 && dn - P.streak.last > 2) { P.streak.count = 0; P.streak.claimed = []; }
    if (P.streak.last >= 0 && dn - P.streak.last === 2 && P.streak.freezeWeek === weekNum(t)) { P.streak.count = 0; P.streak.claimed = []; }
    if (!P.invite.code) P.invite.code = this.makeCode();
  }
  grant(r) {
    var P = this.prof;
    if (!r) return '';
    if (r.coins) P.coins += r.coins;
    else if (r.kind && P.owned[r.kind].indexOf(r.id) < 0) P.owned[r.kind].push(r.id);
    return rewardLabel(r);
  }
  league() { return leagueOf(this.prof.season.lp || 0); }
  events() {
    var t = this.now(), d = new Date(t), dow = d.getDay(), h = d.getHours(), mo = d.getMonth(), day = d.getDate();
    return {
      chaosLive: CFG.events.chaos && (dow === 5 || dow === 6 || dow === 0),
      cupLive: CFG.events.cup && dow === +CFG.events.cupDay && h >= CFG.events.cupStart && h < CFG.events.cupEnd,
      holiday: !CFG.events.holidays ? '' : mo === 11 ? 'winter' : (mo === 1 && day >= 10 && day <= 16) ? 'valentine' : mo === 5 ? 'summer' : '',
      dow: dow, h: h
    };
  }

  /* ---------- previews for the canvas boards ---------- */
  sampleProfile() {
    var P = newProfile();
    P.created = true; P.name = 'SwiftFox21'; P.av = 1; P.look = { head: 0, skin: 1, eyes: 3, mouth: 1, hair: 2, hc: 6, acc: 1, bg: 1 }; P.cc = 'SI'; P.xp = 1890; P.coins = 860;
    P.owned = { back: ['midnight', 'sunset', 'neon'], table: ['midnight', 'forest', 'winter'], emote: BASE_EMOTES.concat(['nice']) };
    P.eq = { back: 'sunset', table: 'winter' };
    P.stats = { games: 48, wins: 29, correct: 251, answered: 342, perfect: 3, floor: 9, floorWins: 6, bestScore: 131, cups: 1 };
    P.done = { movies: ['movies-0', 'movies-1', 'movies-2', 'movies-4', 'movies-5'], pop: ['pop-0', 'pop-1', 'pop-2', 'pop-3', 'pop-4', 'pop-5', 'pop-6', 'pop-8'] }; P.txm = {}; P.tours = {};
    P.favs = ['pop', 'movies', 'europe', 'classical', 'space']; P.lastT = 'pop'; P.tx = { pop: 820, movies: 610, europe: 300, classical: 170, space: 120, football: 60 }; P.best = { pop: 131, movies: 112 };
    var dn = dayNum(this.now());
    P.streak = { count: 5, last: dn - 1, freezeWeek: -1, claimed: [3] };
    P.season = { n: Math.floor((dn - SEASON_EPOCH) / 28) + 1, xp: 520, lp: 280, claimed: [0, 1] };
    P.week = { n: weekNum(this.now()), score: 940 };
    P.invite = { code: 'K7Q-2MX', joined: false };
    P.hof = [{ dn: dn - 7, name: 'SwiftFox21', me: true }];
    P.friends = [{ name: 'mici_ns', cc: 'RS' }, { name: 'luka_kranj', cc: 'SI' }, { name: 'aoife_dub', cc: 'IE' }];
    P.recent = [{ name: 'aiko_rmx', cc: 'JP', at: this.now() - 25 * 60000 }, { name: 'oks_lviv', cc: 'UA', at: this.now() - 25 * 60000 }, { name: 'chidi_lagos', cc: 'NG', at: this.now() - 3 * 3600000 }];
    P.owned.fx = ['confetti', 'fireworks']; P.eq.fx = 'confetti'; P.owned.back.push('flow');
    var r = TW.rng(dn * 31 + 7), pick = shuffled(QUEST_POOL, r).slice(0, 3);
    P.quests = { day: dn, list: pick.map(function (q, i) { return { id: q.id, progress: i === 0 ? q.goal : Math.max(0, q.goal - 1), claimed: false }; }) };
    return P;
  }
  aiStepSync(g) {
    var p = g.turn, m = TW.aiMove(g, p);
    if (m.action === 'play') TW.play(g, p, m.ids || [m.cardId], m.color);
    else if (m.action === 'draw') TW.draw(g, p);
    else TW.pass(g, p);
  }
  presetPlayers() { return [this.meProfile(), worldProfile(WORLD[0], 0, 7), botProfile(1, 1, 'normal'), worldProfile(WORLD[14], 2, 7)]; }
  applyPreview(pv) {
    if (!pv || pv === 'live') return;
    this.frozen = true; this.preview = pv; this.prof = this.sampleProfile(); this.refreshPeriods();
    var S = this.state; S.sound = false;
    var map = { home: 'play', quests: 'quests', ranks: 'ranks', shop: 'shop', profile: 'profile' };
    if (map[pv]) { S.tab = map[pv]; return; }
    if (pv === 'topic') { S.tab = 'topics'; S.topic = 'pop'; return; }
    if (pv === 'topics') { S.tab = 'topics'; return; }
    if (pv === 'tours') { S.tab = 'topics'; S.topicsTab = 'tours'; var tz = this.tours(); this.prof.tours[tz[0].key] = 118; return; }
    if (pv === 'picker') { S.picker = true; return; }
    if (pv === 'challenge') { S.tab = 'topics'; S.topic = 'movies'; S.challenge = true; return; }
    if (pv === 'interests') { S.interests = ['pop', 'movies', 'space']; return; }
    if (pv === 'shopfx') { S.tab = 'shop'; S.shopTab = 'fx'; return; }
    if (pv === 'onboard') { S.ob = { open: true, edit: false, name: 'SwiftFox21', look: Object.assign({}, this.prof.look), cc: 'SI' }; return; }
    if (pv === 'cpu') { S.cpu = { open: true, n: 2, lvl: 'hard' }; return; }
    if (pv === 'rules') { S.rules = true; return; }
    if (pv === 'room') { S.screen = 'room'; S.room.code = 'K7Q-2MX'; return; }
    if (pv === 'lobby' || pv === 'lobbyfull' || pv === 'ad') {
      S.screen = 'lobby'; S.mode = 'classic';
      if (pv === 'ad') this.ad = { kind: 'pre', secs: AD_PRE_S, t0: 0, frozenLeft: 4, done: false };
      var full = pv === 'lobbyfull';
      this.lobby = { t0: this.now() - (full ? 9000 : 6400), limit: 8000, frozenEl: full ? 9000 : 6400, plan: [], scan: 7, done: full, full: full,
        slots: full ? [worldProfile(WORLD[14], 0, 7)] : [null], withBots: false }; this.topicPick = 'movies';
      return;
    }
    if (pv === 'cup') { S.screen = 'cup'; this.cup = this.makeCup(TW.rng(4)); this.cup.tables[0].wins = [1, 0, 1, 0]; this.cup.game = 3; return; }
    this.players = this.presetPlayers().slice(0, 2); this.source = 'online';
    var self = this, mk = function (tid, n) { return shuffled(bankFor(CFG, tid), TW.rng(hashStr(tid) % 999 + 1)).slice(0, n).map(function (q) { var o = shuffled([q.a].concat(q.w), TW.rng(hashStr(q.id) % 999 + 1)); return { id: q.id, q: q.q, a: q.a, opts: o, right: o.indexOf(q.a), d: q.d, tune: q.tune }; }); };
    if (pv === 'game' || pv === 'reveal' || pv === 'audio' || pv === 'group') {
      var tid = pv === 'audio' ? 'classical' : 'movies', qs = mk(tid, 7), n = pv === 'group' ? 4 : 2;
      if (n === 4) this.players = this.presetPlayers();
      var g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: pv === 'audio', qs: qs, i: pv === 'reveal' ? 6 : 2, phase: pv === 'reveal' ? 'reveal' : 'q', sec: pv === 'audio' ? 15 : 10, frozenLeft: pv === 'audio' ? 9.4 : 6.2,
        scores: n === 4 ? [34, 18, 29, 12] : [34, 18], picks: [], times: [], last: [], log: [{ ok: true }, { ok: false }], rights: n === 4 ? [2, 1, 2, 0] : [2, 1], winner: -1 };
      if (pv === 'reveal') { g.scores = [124, 92]; g.picks = [qs[6].right, (qs[6].right + 1) % 4]; g.times = [1.8, 2.6]; g.last = [36, 0]; g.log = [{ ok: true }, { ok: true }, { ok: false }, { ok: true }, { ok: true }, { ok: true }, { ok: true }]; }
      else { g.picks[1] = qs[g.i].right; g.times[1] = 2.1; if (n === 4) { g.picks[2] = 0; } }
      this.g = g; S.screen = 'game'; S.tip = false; this.emo = n === 4 ? { 2: { text: 'Too easy' } } : {};
      return;
    }
    if (pv === 'floor') { var b = bankFor(CFG, 'europe'); this.players = [this.meProfile(), botProfile(0, 0, 'normal')]; this.source = 'cpu'; this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: 'europe', bank: b, bi: 3, clocks: [17.4, 9.8], turn: 0, q: mk('europe', 3)[2], phase: 'q', log: [], rights: [6, 5], scores: [6, 5], winner: -1 }; S.screen = 'game'; return; }
    if (pv === 'result' || pv === 'share' || pv === 'levelup' || pv === 'report') {
      var qs2 = mk('movies', 7);
      this.g = { kind: 'quiz', mode: 'classic', n: 2, tid: 'movies', qs: qs2, i: 6, phase: 'over', picks: [], times: [], last: [], scores: [112, 87], rights: [6, 5], winner: 0, sec: 10,
        log: qs2.map(function (q, i) { var ok = i !== 3; return { id: q.id, q: q.q, a: q.a, mine: ok ? q.a : q.opts[(q.right + 1) % 4], ok: ok, t: 1.2 + i * 0.4, mp: ok ? 16 : 0 }; }) };
      S.screen = 'game';
      this.newQs = 4; this.result = this.makeResult(this.computeRewards(true));
      if (pv === 'share') this.share = this.makeShare();
      if (pv === 'levelup') { var lvx = levelInfo(this.prof.xp).level; this.lvUp = { level: lvx, reward: 'Unlocked: ' + rewardLabel(LEVEL_REWARDS[lvx] || { coins: 100 }) }; }
      if (pv === 'report') S.report = { id: qs2[1].id, text: qs2[1].q, reason: 'wrong' };
      return;
    }
  }

  /* ---------- helpers ---------- */
  meProfile() { var P = this.prof; return { name: P.name || 'You', f: false, initial: (P.name || 'Y').charAt(0).toUpperCase(), av: AVS[P.look.bg] || AVS[1], look: P.look, kind: 'you', flag: FLAGS[P.cc] || FLAGS.XX, country: CC_NAME[P.cc] || '' }; }
  motionOn() { return !!this.state.motion && !this.osReduced; }
  later(fn, ms) {
    var self = this, gid = this.gid, id = setTimeout(function () {
      self.timers = self.timers.filter(function (x) { return x !== id; });
      if (gid === self.gid) fn();
    }, ms);
    this.timers.push(id);
    return id;
  }
  clearTimers() { this.timers.forEach(function (t) { clearTimeout(t); }); this.timers = []; this.aiTimer = null; this.ticking = false; this.tm = null; this.tKey = null; }
  bump(cb) { this.setState({ v: this.state.v + 1 }, cb); }
  el(id) { return document.getElementById(id); }
  rootEl() { return document.querySelector('.tw'); }
  pf(p) { return (this.players && this.players[p]) || (p === 0 ? this.meProfile() : botProfile(p - 1, p - 1)); }
  nm(p) { return p === 0 ? 'You' : this.pf(p).name; }
  makeCode() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) { s += a[Math.floor(Math.random() * a.length)]; if (i === 2) s += '-'; }
    return s;
  }
  toast(t) { var self = this, k = ++this.toastK; this.toastText = t; this.bump(); setTimeout(function () { if (self.toastK === k) { self.toastText = ''; self.bump(); } }, 2600); }
  haptic(p) { if (!this.state.haptics) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  toggleSound() { var self = this; this.setState({ sound: !this.state.sound }, function () { self.saveSettings(); if (self.state.sound) self.snd('color'); }); }
  toggleMusic() { var self = this; this.setState({ music: !this.state.music }, function () { self.saveSettings(); }); }
  toggleMotion() { var self = this; this.setState({ motion: !this.state.motion }, function () { self.saveSettings(); }); }
  toggleHaptics() { var self = this; this.setState({ haptics: !this.state.haptics }, function () { self.saveSettings(); self.haptic(30); }); }
  pickClassic() { var self = this; this.setState({ mode: 'classic' }, function () { self.saveSettings(); }); }
  pickExtreme() { var self = this; this.snd('twist'); this.setState({ mode: 'extreme' }, function () { self.saveSettings(); }); }
  goTab(t) { this.refreshPeriods(); this.setState({ screen: 'hub', tab: t }); }
  goProfile() { this.goTab('profile'); }
  goQuests() { this.goTab('quests'); }
  goShop() { this.goTab('shop'); }

  snd(type, x) {
    if (!this.state.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ac) this.ac = new AC();
      var ctx = this.ac;
      if (ctx.state === 'suspended') ctx.resume();
      var now = ctx.currentTime;
      var tone = function (f, t0, d, kind, g, f2) {
        var o = ctx.createOscillator(), gn = ctx.createGain();
        o.type = kind || 'sine';
        o.frequency.setValueAtTime(f, now + t0);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + t0 + d);
        gn.gain.setValueAtTime(0.0001, now + t0);
        gn.gain.exponentialRampToValueAtTime(g || 0.06, now + t0 + 0.012);
        gn.gain.exponentialRampToValueAtTime(0.0001, now + t0 + d);
        o.connect(gn); gn.connect(ctx.destination);
        o.start(now + t0); o.stop(now + t0 + d + 0.03);
      };
      switch (type) {
        case 'play': tone(620, 0, 0.09, 'triangle', 0.07, 420); tone(1240, 0, 0.04, 'sine', 0.02); break;
        case 'draw': tone(260, 0, 0.14, 'sine', 0.05, 520); break;
        case 'deal': tone(880, 0, 0.035, 'triangle', 0.025); break;
        case 'bad': tone(190, 0, 0.12, 'square', 0.02, 150); break;
        case 'rev': tone(300, 0, 0.32, 'triangle', 0.05, 900); tone(900, 0.12, 0.25, 'sine', 0.03, 300); break;
        case 'skip': tone(520, 0, 0.07, 'square', 0.025); tone(520, 0.1, 0.07, 'square', 0.025); break;
        case 'pen': tone(150, 0, 0.24, 'sawtooth', 0.035, 90); break;
        case 'chain': var f = 240 + Math.min(20, x || 2) * 45; tone(f, 0, 0.18, 'sawtooth', 0.035, f * 1.5); tone(f * 2, 0.06, 0.14, 'triangle', 0.03); break;
        case 'jump': tone(400, 0, 0.12, 'sawtooth', 0.03, 1200); tone(1200, 0.1, 0.12, 'triangle', 0.04); break;
        case 'twist': [660, 880, 1175].forEach(function (f2, i) { tone(f2, i * 0.07, 0.16, 'triangle', 0.06); }); break;
        case 'win': [523, 659, 784, 1047].forEach(function (f2, i) { tone(f2, i * 0.09, 0.34, 'triangle', 0.06); }); break;
        case 'lose': [440, 370, 311].forEach(function (f2, i) { tone(f2, i * 0.12, 0.28, 'sine', 0.05); }); break;
        case 'color': tone(740, 0, 0.1, 'sine', 0.05, 988); break;
        case 'join': tone(880, 0, 0.12, 'triangle', 0.05); tone(1320, 0.08, 0.16, 'triangle', 0.05); break;
        case 'full': [523, 784, 1047, 1568].forEach(function (f2, i) { tone(f2, i * 0.08, 0.3, 'triangle', 0.05); }); break;
        case 'coin': tone(988, 0, 0.08, 'square', 0.03); tone(1319, 0.07, 0.16, 'square', 0.03); break;
        case 'tick': tone(1000, 0, 0.05, 'square', 0.02); break;
        case 'emote': tone(660, 0, 0.06, 'sine', 0.04, 880); break;
      }
    } catch (e) { }
  }

  /* ---------- animation helpers ---------- */
  flip(el, from, opt) {
    opt = opt || {};
    if (!el || !from || !this.motionOn() || !el.animate) return;
    var to = el.getBoundingClientRect();
    if (!to.width || !from.width) return;
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && !opt.force) return;
    var s = from.width / to.width;
    el.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotate(' + (opt.rot || 0) + 'deg)', opacity: opt.fadeIn ? 0 : 1 },
      { transform: 'none', opacity: 1 }
    ], { duration: opt.dur || 360, delay: opt.delay || 0, easing: opt.ease || 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }
  flyGhost(from, to, delay, dur) {
    if (!this.motionOn() || !from || !to) return;
    var gs = document.querySelectorAll('.tw .ghost'), root = this.rootEl();
    if (!gs.length || !root) return;
    var el = gs[this.gi++ % gs.length];
    if (!el.animate) return;
    var rr = root.getBoundingClientRect(), w = from.width, h = w * 1.42;
    el.style.setProperty('--cw', w + 'px');
    var ax = from.left - rr.left, ay = from.top - rr.top;
    var sc = Math.max(0.28, Math.min(1, to.width / w));
    var bx = to.left - rr.left + to.width / 2 - (w * sc) / 2, by = to.top - rr.top + to.height / 2 - (h * sc) / 2;
    var mx = (ax + bx) / 2, my = Math.min(ay, by) - 30;
    el.animate([
      { transform: 'translate(' + ax + 'px,' + ay + 'px) scale(1) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + ax + 'px,' + (ay - 6) + 'px) scale(1) rotate(-4deg)', opacity: 1, offset: 0.12 },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(' + ((1 + sc) / 2) + ') rotate(8deg)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + bx + 'px,' + by + 'px) scale(' + sc + ') rotate(0deg)', opacity: 1, offset: 0.9 },
      { transform: 'translate(' + bx + 'px,' + by + 'px) scale(' + (sc * 0.9) + ') rotate(0deg)', opacity: 0 }
    ], { duration: dur || 420, delay: delay || 0, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'none' });
  }
  snapHand() { var m = {}; document.querySelectorAll('.tw .hc').forEach(function (b) { m[b.getAttribute('data-cid')] = b.getBoundingClientRect(); }); return m; }
  flipHand(snap, baseDelay, stagger) {
    if (!snap || !this.motionOn()) return;
    var deck = this.el('tw-deck'), self = this, dr = deck ? deck.getBoundingClientRect() : null, i = 0;
    document.querySelectorAll('.tw .hc').forEach(function (b) {
      var id = b.getAttribute('data-cid');
      if (snap[id]) self.flip(b, snap[id], { dur: 300 });
      else self.flip(b, dr, { dur: 440, delay: (baseDelay || 0) + (i++) * (stagger || 0), fadeIn: true, rot: -10, force: true });
    });
  }
  seatAv(p) { var s = this.el('tw-seat-' + p); return s ? s.querySelector('.av') : null; }
  ghostsTo(p, k, delay) {
    var deck = this.el('tw-deck'), av = this.seatAv(p);
    if (!deck || !av) return;
    var dr = deck.getBoundingClientRect(), ar = av.getBoundingClientRect();
    for (var i = 0; i < k; i++) this.flyGhost(dr, ar, (delay || 0) + i * 90, 420);
  }
  shake(el, big) {
    if (!el || !this.motionOn() || !el.animate) return;
    var a = big ? 10 : 7;
    el.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-' + a + 'px,2px) rotate(-1deg)' }, { transform: 'translate(' + a + 'px,-2px) rotate(1deg)' }, { transform: 'translate(-' + (a / 2) + 'px,1px)' }, { transform: 'translate(' + (a / 2) + 'px,0)' }, { transform: 'none' }], { duration: big ? 520 : 320 });
  }
  pulseColor() {
    this.snd('color');
    if (!this.motionOn()) return;
    var chip = this.el('tw-chip'), rip = this.el('tw-ripple');
    if (chip && chip.animate) chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (rip && rip.animate) rip.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 0 }], { duration: 700, easing: 'ease-out' });
  }
  twistRing(dir) {
    var el = this.el('tw-ring');
    if (!el || !this.motionOn() || !el.animate) return;
    var a = dir < 0 ? -1 : 1;
    el.animate([{ transform: 'translate(-50%,-50%) rotate(0deg) scale(1)' }, { transform: 'translate(-50%,-50%) rotate(' + (a * 560) + 'deg) scale(1.2)', offset: 0.62 }, { transform: 'translate(-50%,-50%) rotate(' + (a * 720) + 'deg) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.55,0,.2,1)' });
  }
  flash(t) { var self = this, k = ++this.noteK; this.note = t; this.bump(); this.later(function () { if (self.noteK === k) { self.note = ''; self.bump(); } }, 2400); }
  revealPlayable() {
    var sc = this.el('tw-hand-scroll');
    if (!sc || sc.scrollWidth <= sc.clientWidth + 2) return;
    var oks = document.querySelectorAll('.tw .hand.my .hc.ok');
    if (!oks.length) return;
    var sr = sc.getBoundingClientRect();
    for (var i = 0; i < oks.length; i++) { var r = oks[i].getBoundingClientRect(); if (r.left >= sr.left + 4 && r.right <= sr.right - 4) return; }
    var br = oks[0].getBoundingClientRect();
    var target = Math.max(0, sc.scrollLeft + (br.left - sr.left) - (sr.width - br.width) / 2);
    try { sc.scrollTo({ left: target, behavior: this.motionOn() ? 'smooth' : 'auto' }); } catch (e) { sc.scrollLeft = target; }
  }
  measureHand() {
    var sc = this.el('tw-hand-scroll');
    if (!sc) return;
    var sr = sc.getBoundingClientRect(), l = 0, r = 0;
    document.querySelectorAll('.tw .hc').forEach(function (b) { var x = b.getBoundingClientRect(); if (x.left < sr.left - 6) l++; else if (x.left > sr.right - 14) r++; });
    if (l !== this.moreL || r !== this.moreR) { this.moreL = l; this.moreR = r; this.bump(); }
  }
  onHandScroll() { this.measureHand(); }

  /* ---------- banners & emotes ---------- */
  pushBanner(b) { this.queue.push(b); if (this.queue.length > 3) this.queue.shift(); if (!this.banner) this.nextBanner(); }
  nextBanner() {
    var self = this, b = this.queue.shift();
    if (!b) { this.banner = null; this.bump(); return; }
    this.banner = b; this.bannerK++; this.bump();
    this.later(function () { self.nextBanner(); }, this.motionOn() ? 950 : 1100);
  }
  showEmote(p, text) {
    var self = this, k = (this.emoK = (this.emoK || 0) + 1);
    this.emo[p] = { text: text, k: k };
    if (p !== 0) this.snd('emote');
    this.bump();
    this.later(function () { if (self.emo[p] && self.emo[p].k === k) { delete self.emo[p]; self.bump(); } }, 2300);
  }
  botEmote(p, texts, prob) {
    if (!this.g || p === 0 || Math.random() > prob) return;
    var self = this, t = texts[Math.floor(Math.random() * texts.length)];
    this.later(function () { self.showEmote(p, t); }, 350 + Math.random() * 700);
  }
  toggleEmotes() { this.setState({ emoteOpen: !this.state.emoteOpen }); }
  sendEmote(t) {
    var n = this.now();
    if (n - this.lastEmote < 2500) { this.setState({ emoteOpen: false }); return; }
    this.lastEmote = n;
    this.setState({ emoteOpen: false });
    this.showEmote(0, t); this.snd('emote');
    if (this.g && Math.random() < 0.4) { var p = 1 + Math.floor(Math.random() * (this.g.n - 1)); this.botEmote(p, ['Haha', 'GG', 'Oops', 'Revenge!'], 1); }
  }

  /* ---------- ticker: turn timer ---------- */
  startTicker() { if (this.ticking || this.frozen) return; this.ticking = true; var self = this; this.later(function () { self.tick(); }, 200); }
  tick() {
    this.ticking = false;
    var S = this.state;
    if (S.screen !== 'game' || !this.g) return;
    var now = this.now(), paused = S.rules || S.exit;
    if (this.tm) {
      if (paused || this.lock) this.tm.deadline += 200;
      else {
        var left = this.tm.deadline - now, secs = Math.ceil(left / 1000);
        if (secs !== this.lastBeep && secs <= 2 && secs > 0) { this.lastBeep = secs; this.snd('tick'); }
        if (left <= 0) { this.tm = null; this.onTimeout(); }
      }
    }
    if (this.tm) { this.bump(); this.startTicker(); }
  }
  onTimeout() {
    var g = this.g, S = this.state;
    if (!g || g.winner >= 0 || g.turn !== 0 || this.result) return;
    this.pushBanner({ t: 'Time!', s: 'Your turn ended automatically.', k: 'time' });
    if (S.picking) { var rest = g.players[0].hand.filter(function (c) { return S.picking.ids.indexOf(c.id) < 0; }); this.humanPlay(S.picking.ids, TW.bestColor(rest)); return; }
    if (S.multi) { this.playIds([S.multi.ids[0]]); return; }
    if (g.pending) { this.keepPending(); return; }
    g.armed[0] = -1;
    this.drawCard(true);
  }

  /* ---------- lobby (simulated matchmaking) ---------- */
  openLobby(chaos, tid) {
    this.clearTimers(); this.gid++; this.topicPick = tid || null;
    this.frozen = false; this.snd('deal');
    this.chaos = chaos === true; this.shuffleBots();
    var pool = shuffled(WORLD), used = {}, picks = [], lvl = levelInfo(this.prof.xp).level;
    for (var i = 0; i < pool.length && picks.length < 1; i++) { if (!used[pool[i].cc]) { used[pool[i].cc] = 1; picks.push(pool[i]); } }
    var roll = Math.random(), k = roll < 0.15 ? 0 : 1, times = [];
    for (var j = 0; j < k; j++) times.push(1800 + Math.random() * 9000);
    times.sort(function (a, b) { return a - b; });
    this.lobby = { t0: this.now(), limit: 15000, slots: [null], done: false, full: false, withBots: false, scan: 0, lvl: lvl,
      plan: times.map(function (t, i) { return { at: t, w: picks[i], joined: false }; }) };
    var self = this;
    this.setState({ screen: 'lobby', v: this.state.v + 1 }, function () { self.later(function () { self.lobbyTick(); }, 200); self.showAd('pre'); });
  }
  lobbyTick() {
    var L = this.lobby, self = this;
    if (!L || this.state.screen !== 'lobby' || L.done) return;
    var el = this.now() - L.t0;
    L.plan.forEach(function (pl) {
      if (!pl.joined && el >= pl.at) {
        var idx = L.slots.indexOf(null);
        if (idx >= 0) { L.slots[idx] = worldProfile(pl.w, idx, L.lvl); pl.joined = true; self.snd('join'); }
      }
    });
    L.scan = Math.floor(el / 420) % SCAN.length;
    if (L.slots.indexOf(null) < 0) { this.lobbyFull(); return; }
    if (el >= L.limit) { this.fillBots(); return; }
    this.bump();
    this.later(function () { self.lobbyTick(); }, 200);
  }
  fillBots() {
    var L = this.lobby, b = 0, lv = this.league().lvl;
    if (!L || L.done) return;
    L.slots = L.slots.map(function (s, i) { if (s) return s; L.withBots = true; return botProfile(b++, i, lv); });
    this.lobbyFull();
  }
  lobbyFull() {
    var L = this.lobby, self = this;
    L.done = true; L.full = true;
    this.snd('full'); this.haptic([30, 40, 30]); this.bump();
    var go = function () { self.later(function () { var tp = self.topicPick; self.startGame(2, 'online', [self.meProfile()].concat(L.slots)); self.topicPick = tp; }, self.motionOn() ? 1900 : 900); };
    if (this.ad) this.adQueued = go; else go();
  }
  startNowBots() { this.fillBots(); }
  shuffleBots() { BOT_SHIFT = Math.floor(Math.random() * PERSONAS.length); }
  cancelLobby() { this.lobby = null; this.ad = null; this.adQueued = null; this.goHome(); }

  /* ---------- game flow ---------- */
  startGame(n, source, profiles, mode) {
    this.clearTimers(); this.gid++; this.stopTune();
    this.queue = []; this.banner = null; this.result = null; this.frozen = false; this.lvUp = null; this.share = null; this.rematch = null;
    this.source = source || 'cpu'; this.tut = null;
    if (this.source === 'online' || this.source === 'cup') this.botLevel = this.league().lvl;
    if (!profiles) { profiles = [this.meProfile()]; for (var i = 1; i < n; i++) profiles.push(botProfile(i - 1, i - 1, this.botLevel)); }
    profiles[0] = this.meProfile(); n = profiles.length;
    this.players = profiles;
    var md = mode || (this.chaos ? 'classic' : this.state.mode); if (n !== 2) md = 'classic';
    var tid = this.topicPick || this.randomTopic(md === 'extreme'); this.topicPick = null;
    var t = topicById(tid); if (t.audio) md = 'classic'; if (source !== 'tutorial') this.prof.lastT = tid;
    if (source === 'online' || source === 'cup') { var P0 = this.prof, tnow = this.now(); profiles.forEach(function (pr) { if (pr.kind !== 'human') return; P0.recent = (P0.recent || []).filter(function (r) { return r.name !== pr.name; }); P0.recent.unshift({ name: pr.name, cc: (WORLD.filter(function (w) { return w.user === pr.name; })[0] || {}).cc || 'XX', at: tnow }); }); P0.recent = P0.recent.slice(0, 50); this.save(); }
    var bank = shuffled(bankFor(CFG, tid)), self = this;
    var sec = this.chaos ? CFG.events.chaosTimer : CFG.rules.qSec;
    if (md === 'extreme') {
      this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: tid, bank: bank, bi: 0, clocks: [CFG.rules.floorSec, CFG.rules.floorSec], turn: Math.random() < 0.5 ? 0 : 1, q: null, phase: 'q', log: [], lastT: Date.now(), flash: null, rights: [0, 0], winner: -1, scores: [0, 0] };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      this.floorNext(); this.floorLoop();
    } else {
      var rounds = Math.min(CFG.rules.rounds, bank.length);
      this.g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: !!t.audio, qs: bank.slice(0, rounds).map(function (q) { return self.makeQ(q); }), i: 0, phase: 'intro', log: [], sec: t.audio ? CFG.rules.audioSec : sec,
        scores: profiles.map(function () { return 0; }), picks: [], times: [], last: [], winner: -1, rights: profiles.map(function () { return 0; }) };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      this.nextQ(true);
    }
  }
  randomTopic(noAudio) {
    var P = this.prof, live = this.liveTopics().filter(function (t) { return !t.audio || !noAudio; }), favs = (P.favs || []).filter(function (id) { return live.some(function (t) { return t.id === id; }); });
    var pool = favs.length ? favs : live.map(function (t) { return t.id; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  liveTopics() { return TOPICS.filter(function (t) { return !CFG.topics.off[t.id] && bankFor(CFG, t.id).length >= 4; }); }
  topicOfDay() { if (CFG.topics.ofDay) return CFG.topics.ofDay; var on = this.liveTopics(); return on.length ? on[dayNum(this.now()) % on.length].id : TOPICS[0].id; }
  makeQ(raw) { var opts = shuffled([raw.a].concat(raw.w)); return { id: raw.id, q: raw.q, a: raw.a, opts: opts, right: opts.indexOf(raw.a), d: raw.d || 2, tune: raw.tune }; }
  botQ(p) { var pr = this.pf(p), q = (pr.persona && pr.persona.q) || { skill: 0.65, speed: 4 }, lv = pr.lvl || this.botLevel || 'normal'; var sk = q.skill + (lv === 'easy' ? -0.15 : lv === 'hard' ? 0.1 : 0) + (CFG.bots.skillAdj || 0) / 100, sp = q.speed + (lv === 'easy' ? 1.2 : lv === 'hard' ? -0.8 : 0);
    if (pr.kind === 'human') { var r = TW.rng(hashStr(pr.name) % 9999 + 1); sk = 0.5 + r() * 0.32; sp = 2.6 + r() * 3; }
    return { skill: Math.max(0.15, Math.min(0.96, sk)), speed: Math.max(1.2, sp) }; }
  nextQ(first) {
    var g = this.g, self = this; if (!g) return;
    g.phase = 'intro'; g.picks = []; g.times = []; g.last = []; g.lastTick = -1; this.bump();
    this.later(function () {
      var Q = g.qs[g.i];
      g.phase = 'q'; g.t0 = Date.now(); self.bump();
      [0, 1, 2, 3].forEach(function (k) { self.later(function () { self.snd('deal'); }, k * 70); });
      if (g.audio) self.playTune(Q.tune);
      for (var p = 1; p < g.n; p++) (function (p) {
        var b = self.botQ(p), sk = b.skill - (Q.d - 2) * 0.08, tA = Math.max(0.8, b.speed + (Math.random() + Math.random() - 1) * 1.6 + (g.audio ? 2 : 0));
        var pick = Math.random() < sk ? Q.right : [0, 1, 2, 3].filter(function (x) { return x !== Q.right; })[Math.floor(Math.random() * 3)];
        if (tA < g.sec) self.later(function () { if (g.phase !== 'q') return; g.picks[p] = pick; g.times[p] = tA; self.snd('tick'); self.bump(); self.maybeReveal(); }, tA * 1000);
      })(p);
      self.tickLoop();
    }, first ? 1000 : 1100);
  }
  tickLoop() { var g = this.g, self = this; if (!g || g.phase !== 'q') return; var left = g.sec - (Date.now() - g.t0) / 1000; if (left <= 0) { this.reveal(); return; } var sl = Math.ceil(left); if (sl <= 3 && g.lastTick !== sl && g.picks[0] == null) { g.lastTick = sl; this.snd('tick'); } this.bump(); this.later(function () { self.tickLoop(); }, 100); }
  answer0() { this.answer(0); } answer1() { this.answer(1); } answer2() { this.answer(2); } answer3() { this.answer(3); }
  answer(k) {
    var g = this.g; if (!g || this.result) return;
    if (g.kind === 'floor') { this.floorAnswer(k); return; }
    if (g.phase !== 'q' || g.picks[0] != null) return;
    g.picks[0] = k; g.times[0] = (Date.now() - g.t0) / 1000; this.snd('play'); this.haptic(15); this.bump(); this.maybeReveal();
  }
  maybeReveal() { var g = this.g; for (var p = 0; p < g.n; p++) if (g.picks[p] == null) return; this.reveal(); }
  qPts(t, sec) { var R0 = CFG.rules; return Math.round(R0.minPts + (R0.maxPts - R0.minPts) * Math.max(0, 1 - t / sec)); }
  reveal() {
    var g = this.g, self = this; if (!g || g.phase !== 'q') return;
    g.phase = 'reveal'; this.stopTune();
    var Q = g.qs[g.i], mult = g.i === g.qs.length - 1 && CFG.rules.lastDouble ? 2 : 1;
    for (var p = 0; p < g.n; p++) { var ok = g.picks[p] === Q.right, pts = ok ? this.qPts(g.times[p], g.sec) * mult : 0; g.scores[p] += pts; g.last[p] = pts; if (ok) g.rights[p]++; }
    g.log.push({ id: Q.id, q: Q.q, a: Q.a, mine: g.picks[0] != null ? Q.opts[g.picks[0]] : null, ok: g.picks[0] === Q.right, t: g.times[0], mp: g.last[0] });
    var okMe = g.picks[0] === Q.right; this.snd(okMe ? 'twist' : 'bad'); if (!okMe) this.haptic(40);
    this.bump();
    this.later(function () { g.i++; if (g.i >= g.qs.length) self.quizOver(); else self.nextQ(); }, CFG.rules.revealMs);
  }
  quizOver() {
    var g = this.g, best = 0;
    for (var p = 1; p < g.n; p++) if (g.scores[p] > g.scores[best]) best = p;
    g.winner = best; g.phase = 'over'; this.finishGame();
  }
  finishGame() { var self = this, g = this.g; this.stopTune(); this.snd(g.winner === 0 ? 'win' : 'lose'); this.later(function () { self.showResult(); }, 500); }
  /* floor duel (chess clock) */
  floorNext() { var g = this.g; if (g.bi >= g.bank.length) { g.bank = shuffled(g.bank); g.bi = 0; } g.q = this.makeQ(g.bank[g.bi++]); g.picked = null; this.bump(); [0, 1, 2, 3].forEach(function (k) { this.later(function () { this.snd('deal'); }.bind(this), k * 60); }, this); if (g.turn === 1) this.floorBot(); }
  floorBot() {
    var g = this.g, self = this, Q = g.q, b = this.botQ(1), sk = b.skill - (Q.d - 2) * 0.08, t = Math.max(0.9, b.speed * 0.7 + (Math.random() + Math.random() - 1) * 1.2), qid = Q.id;
    this.later(function () { if (!self.g || g.phase !== 'q' || g.turn !== 1 || g.q.id !== qid) return; var ok = Math.random() < sk; g.picked = ok ? Q.right : (Q.right + 1 + Math.floor(Math.random() * 3)) % 4; self.floorResolve(1, ok); }, t * 1000);
  }
  floorAnswer(k) { var g = this.g; if (g.phase !== 'q' || g.turn !== 0 || g.picked != null) return; g.picked = k; this.floorResolve(0, k === g.q.right); }
  floorResolve(who, ok) {
    var g = this.g, self = this; g.flash = { who: who, ok: ok }; if (who === 0) g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: g.q.opts[g.picked], ok: ok, t: 9 });
    if (ok) { g.rights[who]++; g.scores[who]++; }
    this.snd(ok ? 'twist' : 'bad'); g.phase = 'flash'; this.bump();
    this.later(function () {
      if (!self.g || g.phase === 'over') return;
      g.flash = null; g.phase = 'q';
      if (ok) { g.turn = 1 - g.turn; self.snd('skip'); } else g.clocks[who] = Math.max(0, g.clocks[who] - CFG.rules.floorPenalty);
      g.lastT = Date.now();
      if (g.clocks[who] <= 0) { self.floorOver(who); return; }
      self.floorNext();
    }, ok ? 650 : 900);
  }
  floorPass() { var g = this.g; if (!g || g.kind !== 'floor' || g.phase !== 'q' || g.turn !== 0) return; g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: 'Passed', ok: false, pass: true }); g.clocks[0] = Math.max(0, g.clocks[0] - CFG.rules.floorPenalty); this.snd('bad'); if (g.clocks[0] <= 0) { this.floorOver(0); return; } this.floorNext(); }
  floorLoop() {
    var g = this.g, self = this; if (!g || g.kind !== 'floor' || g.phase === 'over' || this.result) return;
    if (this.state.exit) { g.lastT = Date.now(); this.later(function () { self.floorLoop(); }, 150); return; }
    var now = Date.now(), dt = (now - g.lastT) / 1000; g.lastT = now;
    if (g.phase === 'q') { g.clocks[g.turn] = Math.max(0, g.clocks[g.turn] - dt); if (g.clocks[g.turn] <= 0) { this.floorOver(g.turn); return; } var c = g.clocks[g.turn]; if (c < 5 && Math.floor(c) !== Math.floor(c + dt)) this.snd('tick'); }
    this.bump(); this.later(function () { self.floorLoop(); }, 100);
  }
  floorOver(loser) { var g = this.g; g.phase = 'over'; g.winner = 1 - loser; g.loser = loser; this.bump(); this.finishGame(); }
  actx() { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; if (!this.ac) this.ac = new AC(); if (this.ac.state === 'suspended') this.ac.resume(); return this.ac; }
  playTune(id) {
    this.stopTune(); if (this.frozen || !TUNES[id]) return;
    try {
      var ctx = this.actx(); if (!ctx) return; var t = ctx.currentTime + 0.08, beat = 0.42, nodes = [], master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      parseTune(TUNES[id]).forEach(function (n) { var d = n.l * beat; if (n.f) { var o = ctx.createOscillator(), o2 = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = n.f; o2.frequency.value = n.f * 2; gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.12, t + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.95); o.connect(gg); o2.connect(gg); gg.connect(master); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); nodes.push(o, o2); } t += d; });
      this.tune = { master: master, nodes: nodes };
    } catch (e) { }
  }
  stopTune() { var T = this.tune; this.tune = null; if (!T) return; try { T.master.gain.value = 0; T.nodes.forEach(function (n) { try { n.stop(); } catch (e) { } }); } catch (e) { } }
  replayTune() { var g = this.g; if (!g || !g.audio || g.phase !== 'q') return; this.playTune(g.qs[g.i].tune); }
  /* topics */
  goTopics() { this.goTab('topics'); }
  quickPlay() { this.snd('deal'); this.openLobby(false, this.randomTopic(this.state.mode === 'extreme')); }
  onTopicQuery(e) { this.setState({ tq: String(e && e.target ? e.target.value : '').slice(0, 30) }); }
  clearTopicQuery() { this.setState({ tq: '' }); }
  tabTopicsList() { this.setState({ topicsTab: 'topics' }); }
  tabTours() { this.setState({ topicsTab: 'tours' }); }
  playCategory(cat) { var ids = this.liveTopics().filter(function (t) { return cat === 'Popular' ? true : t.cat === cat; }).map(function (t) { return t.id; }); if (cat === 'Popular') ids = this.popularIds(); this.snd('deal'); this.openLobby(false, ids[Math.floor(Math.random() * ids.length)]); }
  popularIds() { return this.liveTopics().slice().sort(function (a, b) { return topicPlays(b.id) - topicPlays(a.id); }).slice(0, 6).map(function (t) { return t.id; }); }
  openChallenge() { this.setState({ challenge: true }); }
  closeChallenge() { this.setState({ challenge: false }); }
  challengeFriend(f) {
    var tid = this.state.topic, w = WORLD.filter(function (x) { return x.user === f.name; })[0] || { user: f.name, name: f.name, f: true, cc: f.cc || 'XX', country: CC_NAME[f.cc] || '', x: 50, y: 50 };
    this.setState({ challenge: false, topic: null }); this.topicPick = tid; this.chaos = false; this.snd('full');
    this.startGame(2, 'online', [this.meProfile(), worldProfile(w, 0, levelInfo(this.prof.xp).level)], this.state.mode === 'extreme' ? 'extreme' : 'classic');
    this.toast('Challenge sent to ' + f.name + ' — they play the same questions later (simulated).');
  }
  scrollRanks() { try { var el = document.getElementById('bb-trank'); if (el) el.scrollIntoView({ behavior: this.motionOn() ? 'smooth' : 'auto', block: 'start' }); } catch (e) { } }
  tPrev() { this.setState({ tPeriod: this.state.tPeriod === 'all' ? 'month' : 'prev' }); }
  tNext() { this.setState({ tPeriod: this.state.tPeriod === 'prev' ? 'month' : 'all' }); }
  closeInterests() { this.setState({ interests: null }); }
  finishInterests() { var I = this.state.interests; if (!I || I.length < 3) return; this.prof.favs = I.slice(); this.save(); this.snd('full'); this.setState({ interests: null }); this.toast('Following ' + I.length + ' topics. Tap one to play.'); }
  toggleInterest(id) { var I = (this.state.interests || []).slice(), i = I.indexOf(id); if (i >= 0) I.splice(i, 1); else I.push(id); this.snd('color'); this.setState({ interests: I }); }
  tours() {
    var wk = weekNum(this.now()), r = TW.rng(wk * 97 + 5), live = this.liveTopics().filter(function (t) { return !t.audio; }), pick = shuffled(live, r).slice(0, 4), P = this.prof;
    var nextMon = new Date(this.now()); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return pick.map(function (t, i) { var key = wk + ':' + t.id, best = (P.tours || {})[key] || 0, players = 300 + Math.floor(r() * 4000), prize = [300, 500, 400, 800][i];
      var rank = best ? Math.max(1, Math.round(players * Math.max(0.002, 1 - best / 150))) : 0;
      return { tid: t.id, key: key, name: t.name + ' ' + TOUR_KIND[i], ends: nextMon - this.now(), players: players, prize: prize, best: best, rank: rank }; }, this);
  }
  playTour(T) { this.tourKey = T.key; this.snd('deal'); this.openLobby(false, T.tid); }
  openTopic(id) { this.snd('color'); this.setState({ topic: id, tab: 'topics', screen: 'hub', tPeriod: 'month', tBoard: 'global', challenge: false }); try { var hm = document.querySelector('.tw .hub-main'); if (hm) hm.scrollTop = 0; } catch (e) { } }
  closeTopic() { this.setState({ topic: null, challenge: false }); }
  topicBg(e) { if (e && e.target === e.currentTarget) this.closeTopic(); }
  topicOnline() { var id = this.state.topic; this.setState({ topic: null, mode: 'classic' }); this.topicPick = id; this.openLobby(false, id); }
  topicFloor() { var id = this.state.topic; this.setState({ topic: null, mode: 'extreme' }); this.topicPick = id; this.openLobby(false, id); }
  topicCpu() { var id = this.state.topic; this.topicPick = id; this.setState({ topic: null, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  openPicker() { this.snd('deal'); this.setState({ picker: true }); }
  closePicker() { this.setState({ picker: false }); }
  pickTopic(id) { this.setState({ picker: false, topic: null, mode: 'classic' }); this.openLobby(false, id); }
  pickRandom() { this.pickTopic(this.randomTopic(false)); }
  pickAll() { this.setState({ picker: false }); this.goTopics(); }
  pickerRoom() { this.setState({ picker: false }); this.openRoom(); }
  pickerCpu() { this.topicPick = null; this.setState({ picker: false, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  heroId() { var P = this.prof, live = this.liveTopics().map(function (t) { return t.id; }), tod = this.topicOfDay(); if (P.lastT && live.indexOf(P.lastT) >= 0) return P.lastT; var f = (P.favs || []).filter(function (id) { return live.indexOf(id) >= 0; }); return f.indexOf(tod) >= 0 ? tod : (f[0] || tod); }
  heroPlay() { var id = this.heroId(); this.setState({ mode: 'classic' }); this.openLobby(false, id); }
  heroOpen() { this.openTopic(this.heroId()); }
  toggleFav() { var P = this.prof, id = this.state.topic; P.favs = P.favs || []; var i = P.favs.indexOf(id); if (i >= 0) P.favs.splice(i, 1); else P.favs.push(id); this.save(); this.bump(); }
  showAllTopics() { this.setState({ allTopics: !this.state.allTopics }); }
  dismissTip() { this.setState({ tip: false }); }
  reportQ(id, text) { this.setState({ report: { id: id, text: text, reason: '' } }); }
  closeReport() { this.setState({ report: null }); }
  sendReport() {
    var R0 = this.state.report; if (!R0 || !R0.reason) return;
    try { var list = JSON.parse(window.localStorage.getItem('bb-reports') || '[]'); list.unshift({ id: R0.id, q: R0.text, reason: R0.reason, by: this.prof.name, t: Date.now(), status: 'open' }); window.localStorage.setItem('bb-reports', JSON.stringify(list.slice(0, 200))); } catch (e) { }
    if (this.result) { this.result.reported = this.result.reported || {}; this.result.reported[R0.id] = true; }
    this.setState({ report: null }); this.toast('Thanks — a moderator will check this question.');
  }
  openCpu() { var c = Object.assign({}, this.state.cpu, { open: true }); this.setState({ cpu: c }); }
  closeCpu() { this.setState({ cpu: Object.assign({}, this.state.cpu, { open: false }) }); }
  cpuBg(e) { if (e && e.target === e.currentTarget) this.closeCpu(); }
  playCpu() {
    var c = this.state.cpu;
    this.botLevel = c.lvl; this.chaos = false; this.shuffleBots();
    this.setState({ cpu: Object.assign({}, c, { open: false }) });
    this.snd('deal');
    this.startGame(c.n, 'cpu');
  }
  startRoom() {
    var n = this.state.room.size, prof = [this.meProfile()];
    this.botLevel = 'normal'; this.chaos = false; this.shuffleBots();
    var gs = (this.state.room.guests || []).filter(function (x) { return x.status === 'joined'; }), b = 0;
    for (var i = 1; i < n; i++) { var gq = gs[i - 1]; if (gq) { var w = { user: gq.name, name: gq.name, f: true, cc: gq.cc || 'XX', country: CC_NAME[gq.cc] || '', x: 50, y: 50 }; prof.push(worldProfile(w, i - 1, levelInfo(this.prof.xp).level)); } else prof.push(botProfile(b++, i - 1, 'normal')); }
    this.snd('full');
    this.startGame(n, 'room', prof);
  }
  newTable() { var self = this; this.postAd(function () { self.openLobby(self.chaos); }); }
  goHome() {
    this.clearTimers(); this.gid++;
    this.g = null; this.result = null; this.queue = []; this.banner = null; this.lock = false; this.lobby = null; this.rematch = null; this.share = null; this.lvUp = null;
    this.refreshPeriods();
    this.setState({ screen: 'hub', picking: null, multi: null, exit: false, emoteOpen: false, v: this.state.v + 1 });
  }

  tapCard(id, e) {
    if (e && e.detail !== 0 && this.pd && this.pd.id === id) {
      var sc = this.el('tw-hand-scroll');
      var moved = Math.abs(e.clientX - this.pd.x) > 12 || Math.abs(e.clientY - this.pd.y) > 12 || (sc && Math.abs(sc.scrollLeft - this.pd.sl) > 6);
      this.pd = null;
      if (moved) return;
    }
    var g = this.g, S = this.state;
    if (!g || this.lock || g.winner >= 0 || S.picking || this.result) return;
    var c = TW.findIn(g.players[0].hand, id);
    if (!c) return;
    this.frozen = false;
    var jump = g.turn !== 0;
    if (jump) {
      if (TW.jumpIds(g, 0).indexOf(id) < 0) {
        this.snd('bad'); this.shake(document.querySelector('.tw .hc[data-cid="' + id + '"]'));
        this.flash(g.mode === 'extreme' ? 'Out of turn you can only play the exact same card.' : 'Wait for your turn.');
        return;
      }
    } else if (this.tut && TW.canTwist(g, 0) && !TW.isArmed(g, 0)) { this.snd('bad'); this.flash('Press TWIST! first.'); return;
    } else if (TW.legalIds(g, 0).indexOf(id) < 0) {
      this.snd('bad'); this.shake(document.querySelector('.tw .hc[data-cid="' + id + '"]'));
      this.flash(g.pending ? 'You can only play the card you just drew.' : g.chain ? 'Answer the chain with a ' + (g.chain.kind === 'd2' ? '+2' : '+4') + ' — or tap the deck to take it.' : c.kind === 'w4' ? '+4 only when you have no card of the active color.' : "That card doesn't match the top card.");
      return;
    }
    var group = g.pending ? [id] : TW.groupOf(g, 0, id);
    if (group.length > 1) { this.setState({ multi: { ids: group, jump: jump }, picking: null }); return; }
    this.playIds([id]);
  }
  playIds(ids) {
    var g = this.g, c = TW.findIn(g.players[0].hand, ids[0]);
    if (!c) return;
    if (TW.isWild(c) && g.players[0].hand.length > ids.length) { this.setState({ picking: { ids: ids }, multi: null }); return; }
    this.humanPlay(ids, null);
  }
  multiOne() { var m = this.state.multi; if (m) this.playIds([m.ids[0]]); }
  multiAll() { var m = this.state.multi; if (m) this.playIds(m.ids.slice()); }
  pickColor(color) { var pk = this.state.picking; if (!pk || this.lock) return; this.humanPlay(pk.ids, color); }
  humanPlay(ids, color) {
    var g = this.g, self = this;
    var btn = document.querySelector('.tw .hc[data-cid="' + ids[0] + '"] .card');
    var src = btn ? btn.getBoundingClientRect() : null, snap = this.snapHand(), ev;
    try { ev = TW.play(g, 0, ids, color); }
    catch (err) { this.setState({ picking: null, multi: null }); this.flash("That move isn't possible anymore."); return; }
    this.lock = true;
    this.setState({ picking: null, multi: null, v: this.state.v + 1 }, function () { self.afterPlay(ev, src, snap); });
  }
  trackPlay(ev) {
    if (ev.p !== 0 || !this.gs) return;
    var G = this.gs;
    if (ev.jump) G.jumps++;
    if (ev.card.kind !== 'num') G.actions += ev.count;
    if (ev.card.kind === 'w4') G.playedW4 = true;
    if (ev.chainTotal) G.chainMax = Math.max(G.chainMax, ev.chainTotal);
    if (ev.twistCalled) G.twists++;
  }
  afterPlay(ev, src, snap) {
    var self = this, g = this.g, m = this.motionOn(), who = ev.p;
    this.trackPlay(ev);
    this.memPlay(ev);
    this.framePlay(ev);
    if (this.tut) this.tut.note = '';
    this.snd(ev.jump ? 'jump' : 'play');
    if (ev.win) {
      this.slowmo = m; this.bump();
      this.flip(this.el('tw-top'), src, { dur: m ? 1150 : 380, rot: who === 0 ? -24 : 24, force: true, ease: 'cubic-bezier(.15,.85,.1,1)' });
      this.flipHand(snap, 0, 0);
      this.snd(who === 0 ? 'win' : 'lose');
      this.haptic(who === 0 ? [40, 60, 40, 60, 120] : 60);
      this.memEnd(who);
      this.later(function () { self.slowmo = false; self.showResult(); }, m ? 1500 : 450);
      return;
    }
    this.flip(this.el('tw-top'), src, { dur: 380, rot: who === 0 ? -10 : 14, force: true });
    if (ev.colorChanged) this.later(function () { self.pulseColor(); }, m ? 220 : 0);
    var hold = m ? 420 : 150;
    if (ev.jump) this.pushBanner({ t: 'Jump-in!', s: who === 0 ? 'Play continues from you.' : this.nm(who) + ' jumped in.', k: 'jump' });
    if (ev.count > 1) this.pushBanner({ t: '×' + ev.count, s: ev.count === 2 ? 'Two identical cards at once.' : 'Identical cards at once.', k: 'multi' });
    if (TW.isWild(ev.card) && who !== 0) this.pushBanner({ t: COLOR_NAME[ev.color], s: this.nm(who) + ' picked ' + COLOR_NAME[ev.color].toLowerCase() + '.', k: 'col' });
    if (ev.reversed) { this.twistRing(g.dir); this.snd('rev'); this.pushBanner({ t: 'Reverse', s: 'Direction flips.', k: 'rev' }); }
    else if (ev.reverseCancel) { this.snd('rev'); this.pushBanner({ t: 'Reverse ×2', s: 'They cancel out.', k: 'rev' }); }
    else if (ev.reverseAsSkip) { this.snd('skip'); this.pushBanner({ t: 'Reverse', s: 'With two players it works as a skip.', k: 'rev' }); }
    else if (ev.card.kind === 'skip') {
      this.snd('skip');
      var sk = ev.skippedList || [ev.skipped];
      this.pushBanner({ t: sk.length > 1 ? 'Skip ×' + sk.length : 'Skip', s: sk.length > 1 ? 'Skipped: ' + sk.map(function (p) { return p === 0 ? 'you' : self.nm(p); }).join(' and ') + '.' : (sk[0] === 0 ? 'You lose your turn.' : this.nm(sk[0]) + ' loses a turn.'), k: 'skip' });
    }
    if (ev.chainKind) {
      var v = g.turn, tot = ev.chainTotal;
      this.snd('chain', tot);
      this.pushBanner({ t: '+' + tot, s: v === 0 ? 'Answer it or take ' + plCards(tot) + '!' : (tot > ev.chainAdd ? 'The chain grows! ' : 'Chain! ') + this.nm(v) + ' must answer.', k: 'pen' });
      if (tot >= 8) {
        this.shake(document.querySelector('.tw .piles'), true); this.haptic([20, 30, 20]);
      }
    }
    if (ev.penalty) {
      var pv = ev.penalty.p, k = ev.penalty.cards.length;
      this.pushBanner({ t: ev.card.kind === 'd2' ? '+2' : '+4', s: pv === 0 ? 'Take ' + plCards(k) + ' — you lose your turn.' : this.nm(pv) + ' takes ' + plCards(k) + '.', k: 'pen' });
      this.later(function () { self.snd('pen'); }, m ? 260 : 0);
      if (pv === 0) this.flipHand(snap, 280, 110);
      else { this.flipHand(snap, 0, 0); this.ghostsTo(pv, k, 280); this.later(function () { self.shake(self.el('tw-seat-' + pv)); }, 300 + k * 90); }
      hold += m ? 300 + k * 100 : 0;
    } else this.flipHand(snap, 0, 0);
    if (ev.falseTwist) this.falseTwistFx(ev.falseTwist, 0);
    if (ev.twistCalled) { this.snd('twist'); this.pushBanner({ t: 'TWIST!', s: who === 0 ? 'Called in time!' : this.nm(who) + ' called the last card.', k: 'twist' }); }
    if (ev.twistDue) this.startTwistWatch(who);
    this.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, hold);
  }
  afterTake(ev, snap, p) {
    var m = this.motionOn(), k = ev.cards.length;
    this.memTake(ev, p);
    if (ev.type === 'accept') { this.snd('pen'); this.pushBanner({ t: '+' + ev.total, s: p === 0 ? 'You take ' + plCards(k) + '.' : this.nm(p) + ' takes ' + plCards(k) + '.', k: 'pen' }); if (p === 0) this.haptic(80); }
    else this.snd('draw');
    if (ev.falseTwist) this.falseTwistFx(ev.falseTwist, 200);
    if (ev.refilled) this.pushBanner({ t: 'Reshuffled', s: 'The discard pile became the new deck.', k: 'mix' });
    if (p === 0) this.flipHand(snap, 0, k > 1 ? 80 : 0); else if (k) this.ghostsTo(p, k, 0);
    return m ? Math.min(1400, 450 + k * 80) : 250;
  }
  drawCard(auto) {
    var g = this.g, self = this, m = this.motionOn();
    if (!g || this.lock || g.winner >= 0 || g.turn !== 0 || this.result) return;
    if (g.pending) { this.flash('Play the drawn card or keep it.'); return; }
    if (this.tut && TW.legalIds(g, 0).length) { this.flash(g.chain ? 'Stack your +2 instead — tap the raised card.' : 'You have a playable card — tap it.'); return; }
    this.frozen = false; this.lock = true; this.autoNote = '';
    var snap = this.snapHand(), ev = TW.draw(g, 0);
    this.setState({ multi: null, v: this.state.v + 1 }, function () {
      var wait = self.afterTake(ev, snap, 0);
      if (ev.type === 'accept') { self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, wait); return; }
      if (!ev.cards.length) { self.flash('No cards left to draw — turn passes.'); self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); }, 500); return; }
      if (ev.playable) {
        if (auto === true) { self.later(function () { self.lock = false; if (self.g === g && g.pending && g.turn === 0) TW.pass(g, 0); self.bump(function () { self.scheduleAI(); }); }, m ? 450 : 100); return; }
        self.later(function () {
          self.lock = false; self.bump();
          var b = document.querySelector('.tw .hc[data-cid="' + ev.cards[0].id + '"]');
          if (b && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: m ? 'smooth' : 'auto' }); } catch (e) { } }
        }, m ? 380 : 50);
        return;
      }
      if (auto !== true) self.flash("The drawn card doesn't fit — turn passes.");
      self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, m ? 650 : 250);
    });
  }
  playPending() { var g = this.g; if (g && g.pending && g.turn === 0) this.tapCard(g.pending.cardId, null); }
  keepPending() {
    var g = this.g, self = this;
    if (!g || !g.pending || this.lock || g.turn !== 0) return;
    TW.pass(g, 0);
    this.setState({ multi: null, picking: null, v: this.state.v + 1 }, function () { self.scheduleAI(); self.scheduleJumps(); });
  }
  cancelPick() { this.setState({ picking: null }); }
  cancelPickBg(e) { if (e && e.target === e.currentTarget) this.cancelPick(); }

  falseTwistFx(ft, delay) {
    var self = this, p = ft.p;
    this.pushBanner({ t: 'False TWIST!', s: p === 0 ? 'You didn’t end on one card — draw 2.' : this.nm(p) + ' called TWIST! too early — draws 2.', k: 'pen' });
    this.later(function () { self.snd('pen'); if (p !== 0) self.ghostsTo(p, ft.cards.length, 0); else self.haptic([60, 40, 60]); }, delay || 0);
    if (p !== 0) this.botSay(p, 'caught', 0, 0.6);
  }
  /* ---------- TWIST! ---------- */
  startTwistWatch(p) {
    if (this.tut) return;
    var g = this.g, self = this, due = TW.dueOf(g, p);
    if (!due) return;
    var key = due.at;
    var valid = function () { var d = TW.dueOf(g, p); return self.g === g && d && d.at === key && g.winner < 0; };
    var others = []; for (var q = 1; q < g.n; q++) if (q !== p) others.push(q);
    var lv = this.botLevel, catchP = (lv === 'easy' ? CFG.bots.catchEasy : lv === 'hard' ? CFG.bots.catchHard : CFG.bots.catchNormal) / 100;
    if (p === 0) {
      if (others.length && Math.random() < catchP) this.later(function () { if (valid() && !self.lock) self.doCatch(p, others[Math.floor(Math.random() * others.length)]); }, (lv === 'hard' ? 800 : 1200) + Math.random() * 2400);
    } else if (others.length && Math.random() < 0.35) this.later(function () { if (valid() && !self.lock) self.doCatch(p, others[Math.floor(Math.random() * others.length)]); }, 1500 + Math.random() * 2600);
  }
  doCatch(target, catcher) {
    var g = this.g, self = this;
    if (!g) return;
    var snap = target === 0 ? this.snapHand() : null, ev = TW.catchTwist(g, target);
    if (!ev) return;
    if (catcher === 0 && this.gs) this.gs.catches++;
    this.pushFrame({ p: catcher, card: null, chain: 0, big: 'Caught!', caption: (catcher === 0 ? 'You' : this.nm(catcher)) + ' caught ' + (target === 0 ? 'you' : this.nm(target)) + ' without TWIST! — draw 2.', kind: 'catch' });
    var by = catcher > 0 ? this.nm(catcher) + ' caught you! ' : '';
    this.pushBanner({ t: 'Caught!', s: target === 0 ? by + 'No TWIST! — draw 2.' : this.nm(target) + ' forgot TWIST! and draws 2.', k: 'pen' });
    this.snd('pen'); this.haptic([60, 40, 60]);
    this.addGrudge(target, catcher, 3);
    this.botSay(catcher, 'catcher', target, 0.9);
    this.botSay(target, 'caught', catcher, 0.7);
    this.bump(function () {
      if (target === 0) self.flipHand(snap, 0, 120);
      else { self.ghostsTo(target, ev.cards.length, 0); self.later(function () { self.shake(self.el('tw-seat-' + target)); }, 300); }
    });
  }
  pressTwist() {
    var g = this.g;
    if (!g || g.winner >= 0) return;
    var r = TW.callTwist(g, 0);
    if (!r.ok) return;
    this.frozen = false; this.snd('color'); this.haptic(25);
    this.flash(g.mode === 'extreme' ? 'TWIST! called — now get down to one card, or it’s +2.' : (g.turn === 0 ? 'TWIST! called — now play your card.' : 'TWIST! called — now jump in.'));
    this.bump();
  }
  catchIt() {
    var g = this.g;
    if (!g) return;
    var d = g.dues.filter(function (x) { return x.p !== 0; })[0];
    if (d) this.doCatch(d.p, 0);
  }

  /* ---------- computer & simulated players ---------- */
  levelOf(p) { var pr = this.pf(p); return pr.kind === 'bot' ? (pr.lvl || this.botLevel) : this.botLevel; }
  aiDelay(p) {
    var m = this.motionOn(), human = this.pf(p).kind === 'human';
    var base = m ? (human ? 900 : 720) : 420;
    return (base + Math.random() * (human ? 900 : 320) + Math.min(this.queue.length, 2) * 240) * (this.tut ? 1.7 : 1);
  }
  scheduleAI() {
    var g = this.g, self = this;
    if (!g || this.state.screen !== 'game' || g.winner >= 0 || g.turn === 0 || this.frozen || this.aiTimer || this.lock || this.state.exit) return;
    if (this.tut && TW.jumpIds(g, 0).length) return;
    this.aiTimer = this.later(function () { self.aiTimer = null; self.aiAct(); }, this.aiDelay(g.turn));
  }
  scheduleJumps() {
    var g = this.g, self = this;
    if (!g || g.mode !== 'extreme' || g.winner >= 0 || this.frozen || this.tut) return;
    var key = g.moves;
    for (var p = 1; p < g.n; p++) {
      if (p === g.turn || !TW.aiJump(g, p)) continue;
      var lv = this.levelOf(p);
      if (Math.random() > (lv === 'easy' ? 0.3 : lv === 'hard' ? 0.6 : 0.45)) continue;
      var lo = lv === 'easy' ? 2000 : lv === 'hard' ? 1200 : 1600, span = lv === 'easy' ? 500 : lv === 'hard' ? 400 : 600;
      (function (p) {
        self.later(function () {
          if (self.g !== g || g.moves !== key || self.lock || g.winner >= 0 || self.state.exit || self.state.rules) return;
          var j = TW.aiJump(g, p);
          if (j) self.botPlay(p, j.ids, j.color);
        }, lo + Math.random() * span);
      })(p);
    }
  }
  botPlay(p, ids, color) {
    var g = this.g, self = this;
    var av = this.seatAv(p), src = av ? av.getBoundingClientRect() : null, snap = this.snapHand(), ev;
    var lv = this.levelOf(p), callP = (lv === 'easy' ? CFG.bots.callEasy : lv === 'hard' ? CFG.bots.callHard : CFG.bots.callNormal) / 100;
    if (g.players[p].hand.length - ids.length === 1 && Math.random() < callP) TW.callTwist(g, p);
    try { ev = TW.play(g, p, ids, color); }
    catch (err) { this.lock = false; this.aiNote = ''; this.bump(function () { self.scheduleAI(); }); return; }
    this.lock = true; this.aiNote = '';
    this.setState({ picking: null, multi: null, v: this.state.v + 1 }, function () { self.afterPlay(ev, src, snap); });
  }
  aiAct() {
    var g = this.g, self = this, m = this.motionOn();
    if (!g || g.winner >= 0 || g.turn === 0 || this.lock) return;
    if (this.state.exit || this.state.rules) { this.later(function () { self.aiAct(); }, 400); return; }
    var p = g.turn, mv = this.personaMove(g, p, this.levelOf(p));
    if (mv.action === 'draw') {
      var snap = this.snapHand(), ev = TW.draw(g, p);
      this.aiNote = ev.type === 'accept' ? this.nm(p) + ' takes the penalty' : this.nm(p) + ' draws';
      this.lock = true;
      this.bump(function () {
        var wait = self.afterTake(ev, snap, p);
        self.later(function () {
          self.lock = false; self.aiNote = '';
          if (ev.playable) { self.bump(); self.aiAct(); }
          else self.bump(function () { self.scheduleAI(); self.scheduleJumps(); });
        }, Math.max(wait, m ? 600 : 300));
      });
      return;
    }
    if (mv.action === 'pass') { TW.pass(g, p); this.bump(function () { self.scheduleAI(); self.scheduleJumps(); }); return; }
    var c = TW.findIn(g.players[p].hand, mv.cardId), ids = mv.ids || [mv.cardId];
    if (TW.isWild(c)) {
      this.aiNote = this.nm(p) + ' is picking a color…';
      this.lock = true; this.bump();
      this.later(function () { self.lock = false; if (self.g === g && g.turn === p) self.botPlay(p, ids, mv.color); else self.scheduleAI(); }, m ? 700 : 350);
    } else this.botPlay(p, ids, mv.color);
  }



  /* ---------- friends ---------- */
  onFriendQuery(e) { this.setState({ fq: String(e && e.target ? e.target.value : '').slice(0, 24) }); }
  toggleAllRecent() { this.setState({ allRecent: !this.state.allRecent }); }
  addFriend(r) { var P = this.prof; if (P.friends.some(function (f) { return f.name === r.name; })) return; P.friends.unshift({ name: r.name, cc: r.cc || 'XX' }); this.save(); this.snd('join'); this.toast('Added ' + r.name + ' as a friend.'); }
  isOnline(n) { return (hashStr(n) + new Date(this.now()).getHours()) % 3 !== 0; }
  inviteFriend(f) {
    var self = this, R0 = this.state.room, guests = (R0.guests || []).filter(function (x) { return x.name !== f.name; }), on = this.isOnline(f.name);
    guests.push({ name: f.name, cc: f.cc, status: on ? 'invited' : 'notified' });
    var size = Math.max(R0.size, Math.min(4, guests.length + 1));
    this.setState({ screen: 'room', room: Object.assign({}, R0, { tab: 'host', guests: guests, size: size, copied: '', joinMsg: '' }) });
    this.toast(on ? 'Invite sent to ' + f.name + '.' : f.name + ' is offline — notification sent. Empty seats go to bots when you start.');
    if (on) setTimeout(function () { var R1 = self.state.room; self.setRoom({ guests: (R1.guests || []).map(function (x) { return x.name === f.name ? Object.assign({}, x, { status: 'joined' }) : x; }) }); self.snd('join'); }, 2600);
  }

  /* ---------- guided first game ---------- */
  buildTutorial() {
    var C = function (id, color, kind, value) { var c = { id: id, color: color, kind: kind }; if (kind === 'num') c.value = value; return c; };
    var g = TW.newGame(4, { mode: 'extreme', first: 0 });
    g.mode = 'extreme'; g.turn = 0; g.dir = 1; g.chain = null; g.pending = null; g.dues = []; g.moves = 0;
    g.players[0].hand = [C(901, 'coral', 'num', 9), C(902, 'violet', 'd2'), C(903, 'violet', 'num', 7), C(904, 'amber', 'num', 6), C(905, 'amber', 'num', 8)];
    g.players[1].hand = [C(911, 'coral', 'num', 3), C(912, 'violet', 'num', 2), C(913, 'amber', 'num', 1), C(914, 'teal', 'num', 9), C(915, 'coral', 'num', 5), C(916, 'violet', 'num', 4)];
    g.players[2].hand = [C(921, 'teal', 'num', 3), C(922, 'violet', 'num', 7), C(923, 'amber', 'num', 2), C(924, 'amber', 'num', 4), C(925, 'teal', 'num', 1), C(926, 'coral', 'num', 6), C(927, 'violet', 'num', 9)];
    g.players[3].hand = [C(931, 'teal', 'd2'), C(932, 'amber', 'num', 5), C(933, 'amber', 'num', 9), C(934, 'coral', 'num', 1), C(935, 'teal', 'num', 6), C(936, 'violet', 'num', 3)];
    var deck = [], id = 950, cols = ['coral', 'teal', 'violet', 'coral', 'teal'];
    for (var i = 0; i < 24; i++) deck.push(C(id++, cols[i % cols.length], 'num', 1 + (i * 3) % 5));
    g.deck = deck; g.discard = [C(900, 'coral', 'num', 4)]; g.color = 'coral';
    return g;
  }
  startTutorial() {
    BOT_SHIFT = 0;
    var prof = [this.meProfile(), botProfile(0, 0, 'easy'), botProfile(1, 1, 'easy'), botProfile(2, 2, 'easy')];
    this.tut = { script: { 1: [911, 'draw', 912, 913], 2: [921, 922, 923, 924], 3: [931, 932, 933] }, note: '' };
    this.chaos = false;
    this.startGame(4, 'tutorial', prof, 'extreme');
    this.g = this.buildTutorial();
    this.initMem();
  }
  skipTutorial() { this.finishTutorial(); }
  finishTutorial() {
    this.tut = null; this.prof.tutDone = true;
    this.goHome();
    if (!this.prof.created) { var nk = randomNick(); this.setState({ ob: { open: true, edit: false, name: nk, look: Object.assign({}, this.prof.look), cc: 'SI' } }); }
  }
  tutMove(g, p) {
    var q = this.tut.script[p], nx = q && q[0];
    if (nx === 'draw') { q.shift(); return { action: 'draw' }; }
    if (nx != null) { var c = TW.findIn(g.players[p].hand, nx); if (c && TW.legalIds(g, p).indexOf(nx) >= 0) { q.shift(); return { action: 'play', cardId: nx, ids: [nx], color: c.color }; } }
    return null;
  }
  coachView(g, myTurn) {
    if (!this.tut || !g || g.winner >= 0 || this.result) return { show: false };
    var hand = g.players[0].hand, t, s;
    if (TW.jumpIds(g, 0).length) { t = 'Jump-in!'; s = 'You hold the exact same card as the top one. Tap it now — even though it’s not your turn.'; }
    else if (myTurn && g.chain) { t = 'Chain!'; s = 'A +2 is on you. Stack your own +2 to pass it on — the next player then takes 4.'; }
    else if (myTurn && TW.isArmed(g, 0)) { t = 'TWIST! called'; s = 'Now play one of your amber cards.'; }
    else if (myTurn && TW.canTwist(g, 0)) { t = 'Two cards left'; s = 'Press TWIST! first, then play. Forget it and anyone can catch you.'; }
    else if (myTurn && hand.length === 1) { t = 'Last card'; s = 'Play it to win!'; }
    else if (myTurn) { t = 'Your turn'; s = 'Match the top card by color or number. Playable cards are raised — tap one.'; }
    else { t = 'Watch'; s = this.tut.note || (this.nm(g.turn) + ' is playing…'); }
    return { show: true, title: t, sub: s };
  }

  /* ---------- replay of the key moment ---------- */
  cardLabel(c) { if (!c) return ''; if (c.kind === 'num') return COLOR_NAME[c.color] + ' ' + c.value; if (c.kind === 'd2') return '+2'; if (c.kind === 'w4') return '+4'; if (c.kind === 'wild') return 'Wild'; return COLOR_NAME[c.color] + ' ' + KIND_NAME[c.kind].toLowerCase(); }
  pushFrame(f) { if (!this.frames) this.frames = []; this.frames.push(f); if (this.frames.length > 40) this.frames.shift(); }
  framePlay(ev) {
    var nm = ev.p === 0 ? this.prof.name || 'You' : this.nm(ev.p), lab = this.cardLabel(ev.card) + (ev.count > 1 ? ' ×' + ev.count : '');
    var cap = ev.win ? nm + ' plays the last card!' : nm + (ev.jump ? ' jumps in with ' : ' plays ') + lab + (ev.chainTotal ? ' — chain +' + ev.chainTotal : '') + (ev.twistCalled ? ' · TWIST!' : '');
    this.pushFrame({ p: ev.p, card: ev.card, chain: ev.chainTotal || 0, caption: cap, win: !!ev.win, kind: ev.win ? 'win' : ev.jump ? 'jump' : 'play' });
  }
  pickMoment() {
    var F = this.frames || [], i, best = -1, bv = 3;
    for (i = 0; i < F.length; i++) if (F[i].chain > bv) { bv = F[i].chain; best = i; }
    if (best >= 0) { var a = best; while (a > 0 && F[a - 1].chain > 0) a--; return { title: 'Chain +' + bv, list: F.slice(Math.max(0, a, best - 4), Math.min(F.length, best + 2)) }; }
    for (i = F.length - 1; i >= 0; i--) if (F[i].kind === 'catch') return { title: 'Caught!', list: F.slice(Math.max(0, i - 2), i + 2) };
    for (i = F.length - 1; i >= 0; i--) if (F[i].kind === 'jump') return { title: 'Jump-in', list: F.slice(Math.max(0, i - 1), i + 3).concat(F.length - 1 > i + 2 ? [F[F.length - 1]] : []) };
    return { title: 'Last card', list: F.slice(Math.max(0, F.length - 4)) };
  }
  startReplay() {
    var M = this.pickMoment();
    if (!M.list.length) { this.replay = null; return; }
    this.replay = { title: M.title, list: M.list, i: 0, k: 0 };
    var self = this, loop = function () { if (!self.replay || !self.result) return; self.replay.i = (self.replay.i + 1) % (self.replay.list.length + 1); self.replay.k++; self.bump(); self.later(loop, self.replay.i === self.replay.list.length ? 1600 : 1150); };
    this.later(loop, 1300);
  }
  replayView() {
    var R0 = this.replay;
    if (!R0) return { has: false, cur: { card: fakeCard('coral', 'num', 1), avCls: 'av-coral', name: '' }, dots: [] };
    var end = R0.i >= R0.list.length, f = end ? R0.list[R0.list.length - 1] : R0.list[R0.i], pr = this.pf(f.p);
    var isCard = !!f.card && !end;
    return { has: true, title: R0.title, cur: { name: f.p === 0 ? (this.prof.name || 'You') : pr.name, look: pr.look, avCls: pr.av, card: isCard ? cardView(f.card) : fakeCard('amber', 'num', 1), isCard: isCard, isText: !isCard, big: end ? R0.title : f.big || '', hasChain: isCard && f.chain > 0, chain: '+' + f.chain, caption: end ? 'Replay — tap Share to post it' : f.caption, cls: 'rp-stage ' + (R0.k % 2 ? 'rp-a' : 'rp-b') + (f.kind === 'catch' || f.kind === 'take' ? ' rp-hit' : '') },
      dots: R0.list.map(function (x, j) { return { cls: 'rp-dot' + (j === R0.i ? ' on' : j < R0.i ? ' past' : '') }; }) };
  }
  fxView(kind, m) {
    var out = { hasConfetti: false, confetti: [], fwCls: '', fireworks: [], hasFireworks: false, coins: [], hasCoins: false };
    if (!m) return out;
    if (kind === 'fireworks') { var cols = ['#FF7A66', '#34D1BF', '#FFC447', '#AC8FFF', '#FFFFFF'], fw = []; for (var i = 0; i < 7; i++) { var c = cols[i % 5], sh = []; for (var a = 0; a < 14; a++) { var ang = a / 14 * Math.PI * 2; sh.push(Math.round(Math.cos(ang) * 70) + 'px ' + Math.round(Math.sin(ang) * 70) + 'px 0 1px ' + c); } fw.push({ x: 12 + (i * 37) % 78, y: 10 + (i * 23) % 45, d: i * 380, sh: sh.join(',') }); } out.fireworks = fw; out.hasFireworks = true; }
    else if (kind === 'goldrain') { var cs = []; for (var j = 0; j < 26; j++) cs.push({ x: (j * 41) % 100, d: (j * 137) % 1400, t: 1600 + (j * 89) % 1300 }); out.coins = cs; out.hasCoins = true; }
    else if (kind === 'stars') { out.confetti = CONFETTI.map(function (c) { return Object.assign({}, c, { p: SHAPES.star, cls: c.cls === 'te' || c.cls === 'vi' ? 'am' : 'wh' }); }); out.hasConfetti = true; }
    else { out.confetti = CONFETTI; out.hasConfetti = true; }
    return out;
  }

  /* ---------- computer memory & personalities ---------- */
  initMem() {
    var g = this.g, n = g.n, M = { grudge: [], lacks: [], lastChainBy: -1, said: {} }, P = this.prof, self = this;
    for (var a = 0; a < n; a++) { M.grudge.push([]); M.lacks.push({}); for (var b = 0; b < n; b++) M.grudge[a].push(0); }
    for (var q = 1; q < n; q++) { var pr = this.pf(q), rel = P.botRel && P.botRel[pr.name]; if (pr.kind === 'bot' && rel && rel.grudge > 0) M.grudge[q][0] = rel.grudge; }
    this.mem = M;
    for (var q2 = 1; q2 < n; q2++) if (M.grudge[q2][0] >= 4) (function (q3) { self.later(function () { self.botSay(q3, 'grudge', 0, 1); }, 1800 + q3 * 500); })(q2);
  }
  addGrudge(victim, by, w) { var M = this.mem; if (!M || victim == null || by == null || victim < 0 || by < 0 || victim === by) return; M.grudge[victim][by] += w; }
  topTarget(p) { var M = this.mem; if (!M) return null; var best = null, bv = 1.9; for (var q = 0; q < M.grudge[p].length; q++) if (q !== p && M.grudge[p][q] > bv) { bv = M.grudge[p][q]; best = q; } return best; }
  memPlay(ev) {
    var M = this.mem, g = this.g, self = this;
    if (!M) return;
    M.grudge.forEach(function (row) { for (var i = 0; i < row.length; i++) row[i] *= 0.97; });
    if (ev.card.color) delete M.lacks[ev.p][ev.card.color];
    var tgtBefore = ev.p !== 0 ? this.topTarget(ev.p) : null;
    if (ev.chainKind) M.lastChainBy = ev.p;
    if (ev.penalty) {
      this.addGrudge(ev.penalty.p, ev.p, ev.penalty.cards.length);
      if (tgtBefore != null && tgtBefore === ev.penalty.p) { this.botSay(ev.p, 'revenge', ev.penalty.p, 0.9); M.grudge[ev.p][ev.penalty.p] *= 0.4; }
      else this.botSay(ev.penalty.p, 'hit', ev.p, 0.6);
    }
    (ev.skippedList || (ev.card.kind === 'skip' && ev.skipped != null ? [ev.skipped] : [])).forEach(function (q) { self.addGrudge(q, ev.p, 1); });
    if (ev.p !== 0 && g.players[ev.p].hand.length === 1 && !ev.win) this.botSay(ev.p, 'last', this.topTarget(ev.p) != null ? this.topTarget(ev.p) : 0, 0.5);
  }
  memTake(ev, p) {
    var M = this.mem, g = this.g;
    if (!M) return;
    if (ev.type === 'accept') {
      this.pushFrame({ p: p, card: null, chain: 0, big: '+' + ev.total + ' taken', caption: (p === 0 ? (this.prof.name || 'You') : this.nm(p)) + ' can’t answer — takes ' + plCards(ev.total) + '.', kind: 'take' });
      if (this.tut) this.tut.note = this.nm(p) + ' couldn’t answer the chain, so ' + (this.pf(p).f ? 'she' : 'he') + ' takes all ' + ev.total + ' cards.';
      var by = M.lastChainBy;
      this.addGrudge(p, by, ev.total);
      if (by > 0 && this.topTarget(by) === p) { this.botSay(by, 'revenge', p, 0.9); M.grudge[by][p] *= 0.4; }
      else this.botSay(p, 'hit', by, 0.7);
      M.lastChainBy = -1;
    } else if (ev.cards && ev.cards.length && g.color) M.lacks[p][g.color] = true;
  }
  memEnd(winner) {
    var M = this.mem, P = this.prof, g = this.g;
    if (!M) return;
    if (winner > 0) this.botSay(winner, 'won', 0, 0.9);
    else if (winner === 0) for (var q = 1; q < g.n; q++) if (Math.random() < 0.5) { this.botSay(q, 'lost', 0, 0.8); break; }
    P.botRel = P.botRel || {};
    for (var b = 1; b < g.n; b++) {
      var pr = this.pf(b);
      if (pr.kind !== 'bot') continue;
      var rel = P.botRel[pr.name] || { grudge: 0, games: 0, lostToYou: 0 };
      rel.games++; if (winner === 0) rel.lostToYou++;
      rel.grudge = Math.min(10, Math.round((rel.grudge * 0.5 + M.grudge[b][0] * 0.4) * 10) / 10);
      P.botRel[pr.name] = rel;
    }
  }
  botSay(p, event, other, prob) {
    if (!this.g || p == null || p <= 0 || this.tut || !CFG.bots.chat) return;
    var pr = this.pf(p), per = pr.persona;
    if (!per) return;
    var now = Date.now(), M = this.mem || { said: {} };
    if (M.said[p] && now - M.said[p] < 5000) return;
    if (Math.random() > (prob || 0.6) * (0.35 + per.t.chat * 0.75)) return;
    var pool = LINES[event] || {}, own = pool[per.id] || [], gen = pool._ || [];
    var list = own.length && Math.random() < 0.6 ? own : gen.length ? gen : own;
    if (!list.length) return;
    var who = other != null && other >= 0 ? (other === 0 ? this.prof.name || 'you' : this.pf(other).name) : 'you';
    var text = list[Math.floor(Math.random() * list.length)].replace('{name}', who), self = this;
    M.said[p] = now;
    this.later(function () { self.showEmote(p, text); }, 400 + Math.random() * 600);
  }
  personaMove(g, p, lv) {
    if (this.tut) { var tm0 = this.tutMove(g, p); if (tm0) return tm0; }
    var base = TW.aiMove(g, p, lv), pr = this.pf(p), per = pr.persona, M = this.mem;
    if (!per || !M || base.action !== 'play' || g.pending) return base;
    var t = per.t, k = lv === 'easy' ? 0.5 : 1, hand = g.players[p].hand, legal = TW.legalIds(g, p);
    if (!legal.length) return base;
    var tgt = this.topTarget(p), n = g.n, nx = TW.step(g, p, 1), pv = TW.step(g, p, -1), best = null, bs = -1e9;
    legal.forEach(function (id) {
      var c = TW.findIn(hand, id);
      if (!c) return;
      var s = id === base.cardId ? 2.5 : 0, pen = c.kind === 'w4' ? 2.5 : c.kind === 'd2' ? 1.5 : c.kind === 'skip' ? 1 : 0;
      s += t.aggr * pen * k;
      if (tgt != null) {
        if (pen && nx === tgt) s += t.rev * 3 * k;
        else if (pen) s -= t.rev * 0.8 * k;
        if (c.kind === 'rev' && n > 2 && pv === tgt) s += t.rev * 1.5 * k;
      }
      if (TW.isWild(c) && hand.length > 3 && !g.chain) s -= t.hoard * 3;
      s += gauss() * (0.4 + t.chaos * 1.6);
      if (s > bs) { bs = s; best = c; }
    });
    if (!best) return base;
    var ids = g.mode === 'extreme' ? TW.groupOf(g, p, best.id) : [best.id];
    if (ids.length > 1 && Math.random() > 0.4 + t.aggr * 0.5) ids = [best.id];
    var color = best.id === base.cardId ? base.color : null;
    if (TW.isWild(best)) {
      var rest = hand.filter(function (x) { return ids.indexOf(x.id) < 0; });
      color = color || TW.bestColor(rest);
      if (tgt != null && Math.random() < t.rev) {
        var lk = Object.keys(M.lacks[tgt] || {}), have = lk.filter(function (cc) { return rest.some(function (x) { return x.color === cc; }); });
        if (have.length) color = have[0]; else if (lk.length && Math.random() < 0.5) color = lk[0];
      }
    }
    return { action: 'play', cardId: best.id, ids: ids, color: color || TW.bestColor(hand) };
  }

  /* ---------- XP, ads ---------- */
  addXp(xp) {
    var P = this.prof, before = levelInfo(P.xp).level;
    P.xp += xp; P.season.xp += xp; P.week.score += xp;
    var after = levelInfo(P.xp).level;
    if (after > before) {
      var labels = [];
      for (var L = before + 1; L <= after; L++) labels.push(this.grant(LEVEL_REWARDS[L] || { coins: 100 }));
      this.lvUp = { level: after, reward: labels.join(' · ') };
    }
  }
  adsLeftToday() { var P = this.prof, dn = dayNum(this.now()); if (!P.ads || P.ads.day !== dn) P.ads = { day: dn, n: 0 }; return Math.max(0, REWARD_PER_DAY - P.ads.n); }
  adStats() { try { return JSON.parse(window.localStorage.getItem('twist-en-adstats') || '{}') || {}; } catch (e) { return {}; } }
  adCount(c, what) {
    if (this.frozen || !c) return; var S = this.adStats(), t = isoDay(Date.now()), x = S[c.id] || (S[c.id] = { d: {}, me: {}, clk: {} });
    if (what === 'imp') { x.d[t] = (x.d[t] || 0) + 1; x.me[t] = (x.me[t] || 0) + 1; } else x.clk[t] = (x.clk[t] || 0) + 1;
    try { window.localStorage.setItem('twist-en-adstats', JSON.stringify(S)); } catch (e) { }
  }
  fillFor(place) { var f = pickAd(CFG, place, { today: isoDay(Date.now()), stats: this.adStats(), cc: this.prof.cc }); if (f && f.src === 'direct') this.adCount(f.c, 'imp'); return f; }
  adClick() { var A = this.ad, f = A && A.fill; if (!f || f.src !== 'direct') return; this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } }
  bannerClick() { var f = this.adBanner; if (!f) return; if (f.src === 'direct') { this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } } else if (f.src === 'house') this.setState({ tab: 'shop' }); }
  showAd(kind, then, extra) {
    if (kind !== 'reward' && (this.prof.noAds || !CFG.ads.enabled || (kind === 'pre' && Date.now() - (this.lastAdAt || 0) < 60000))) { if (then) then(); return; }
    var secs = kind === 'pre' ? AD_PRE_S : kind === 'post' ? AD_POST_S : AD_REWARD_S;
    var fill = this.fillFor(kind === 'reward' ? 'reward' : 'inter');
    if (!fill) { if (kind === 'reward') this.toast('No ad available right now — try again later.'); else if (then) then(); return; }
    this.ad = Object.assign({ kind: kind, secs: secs, t0: Date.now(), done: false, then: then || null, fill: fill }, extra || {});
    this.adGen = (this.adGen || 0) + 1;
    this.adLoop(this.adGen); this.bump();
  }
  adLoop(gen) {
    var self = this;
    setTimeout(function () {
      if (self.adGen !== gen || !self.ad) return;
      var A = self.ad, left = A.secs - (Date.now() - A.t0) / 1000;
      if (left <= 0) { A.done = true; if (A.kind === 'reward') { self.snd('coin'); self.bump(); } else self.finishAd(); return; }
      self.bump(); self.adLoop(gen);
    }, 250);
  }
  finishAd() { this.lastAdAt = Date.now(); var A = this.ad, q = this.adQueued; this.ad = null; this.adQueued = null; this.bump(); if (A && A.then) A.then(); if (q) q(); }
  claimAd() { var A = this.ad; if (!A || !A.done) return; if (A.kind === 'reward') { this.prof.coins += A.coins; this.prof.ads.n++; this.save(); this.toast('+' + A.coins + ' coins'); } this.finishAd(); }
  closeAd() { var A = this.ad; if (!A || A.kind !== 'reward') return; A.then = null; this.finishAd(); }
  watchRewardAd() { if (!this.adsLeftToday()) { this.toast('No more reward ads today — come back tomorrow.'); return; } this.showAd('reward', null, { coins: REWARD_COINS }); }
  doubleCoins() {
    var r = this.result;
    if (!r || r.doubled || !this.adsLeftToday()) return;
    var self = this;
    this.showAd('reward', function () { r.doubled = true; self.bump(); }, { coins: r.coins });
  }
  toggleNoAds() { this.prof.noAds = !this.prof.noAds; this.save(); this.toast(this.prof.noAds ? 'Simulated purchase: ads removed.' : 'Ads are back (demo).'); }
  postAd(fn) {
    var P = this.prof;
    if (!P.noAds && (P.sinceAd || 0) >= CFG.ads.postEvery && CFG.ads.enabled) { P.sinceAd = 0; this.save(); this.showAd('post', fn); } else fn();
  }

  /* ---------- rewards ---------- */
  computeRewards(dry) {
    var g = this.g, P = this.prof, win = g.winner === 0, ev = this.events(), EC = CFG.econ, self = this;
    var correct = g.rights[0], fast = g.kind === 'quiz' ? g.log.filter(function (l) { return l.ok && l.t < 2; }).length : 0, perfect = g.kind === 'quiz' && correct === g.qs.length;
    var match = g.kind === 'floor' ? g.rights[0] * 15 : g.scores[0], finish = g.quit ? 0 : EC.xpBase, victory = win ? EC.xpWin : 0;
    var xp = match + finish + victory + correct * (EC.xpCorrect || 0);
    var ranked = this.source === 'online' || this.source === 'cup', practice = !ranked;
    var mult = (this.chaos ? CFG.events.chaosMult : 1) * (g.tid === this.topicOfDay() ? EC.topicDayMult : 1);
    xp *= mult;
    var coins = EC.coinBase + (win ? EC.coinWin : 0) + (perfect ? EC.perfectCoins : 0);
    if (practice) { xp = Math.round(xp * EC.practicePct / 100); coins = Math.round(coins * EC.practiceCoinPct / 100); }
    var order = g.scores.map(function (sc, p) { return { p: p, sc: sc }; }).sort(function (a, b) { return b.sc - a.sc; }), place = order.findIndex(function (o) { return o.p === 0; });
    var lp = 0, half = false, pts = g.scores[0];
    if (ranked) { lp = win ? CFG.leagues.win : (place === 1 && g.n > 2 ? CFG.leagues.second : CFG.leagues.loss); var bots = (this.players || []).filter(function (x) { return x.kind === 'bot'; }).length; if (bots >= 2 && CFG.leagues.botHalf) { lp = Math.round(lp / 2); half = true; } }
    P.played = P.played || {}; var dnp = dayNum(this.now()), newTopic = !(P.played[dnp] || []).some(function (x) { return x === g.tid; });
    var metrics = { games: 1, wins: win ? 1 : 0, correct: correct, fast: fast, floor: g.kind === 'floor' ? 1 : 0, tune: g.audio ? 1 : 0, topics: newTopic ? 1 : 0, perfect: perfect ? 1 : 0 };
    var done = [];
    if (!dry) {
      P.coins += coins; P.week.score += pts; P.sinceAd = (P.sinceAd || 0) + 1;
      this.addXp(xp);
      var mk = new Date(this.now()).getFullYear() * 12 + new Date(this.now()).getMonth(); P.txm = P.txm || {}; P.txm[mk + ':' + g.tid] = (P.txm[mk + ':' + g.tid] || 0) + xp;
      P.done = P.done || {}; var dl = P.done[g.tid] || [], nq = 0; g.log.forEach(function (l) { if (l.ok && l.id && dl.indexOf(l.id) < 0) { dl.push(l.id); nq++; } }); P.done[g.tid] = dl; this.newQs = nq;
      if (this.tourKey) { P.tours = P.tours || {}; if (pts > (P.tours[this.tourKey] || 0)) P.tours[this.tourKey] = pts; }
      P.tx = P.tx || {}; var tb = tLvl(P.tx[g.tid]); P.tx[g.tid] = (P.tx[g.tid] || 0) + xp; this.tUp = tLvl(P.tx[g.tid]) > tb ? tLvl(P.tx[g.tid]) : 0;
      P.best = P.best || {}; if (!P.best[g.tid] || pts > P.best[g.tid]) P.best[g.tid] = pts;
      P.played[dnp] = (P.played[dnp] || []).concat(newTopic ? [g.tid] : []); Object.keys(P.played).forEach(function (k) { if (+k < dnp - 2) delete P.played[k]; });
      if (ranked) { var lp0 = P.season.lp || 0; P.season.lp = Math.max(0, lp0 + lp); lp = P.season.lp - lp0; }
      var S0 = P.stats; S0.games++; if (win) S0.wins++; S0.correct = (S0.correct || 0) + correct; S0.answered = (S0.answered || 0) + (g.kind === 'quiz' ? g.qs.length : g.log.length); if (perfect) S0.perfect = (S0.perfect || 0) + 1; if (g.kind === 'floor') S0.floor = (S0.floor || 0) + 1; if (g.kind === 'floor' && win) S0.floorWins = (S0.floorWins || 0) + 1; S0.bestScore = Math.max(S0.bestScore || 0, g.kind === 'quiz' ? pts : 0);
      P.quests.list.forEach(function (q) {
        var def = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0];
        if (!def || q.progress >= def.goal || !ranked) return;
        q.progress = Math.min(def.goal, q.progress + (metrics[def.m] || 0));
        if (q.progress >= def.goal) done.push({ t: def.t });
      });
      var dn = dayNum(this.now()), S = P.streak;
      if (S.last !== dn) {
        if (S.last === dn - 1) S.count++;
        else if (S.last === dn - 2 && S.freezeWeek !== weekNum(this.now())) { S.count++; S.freezeWeek = weekNum(this.now()); }
        else { S.count = 1; S.claimed = []; }
        S.last = dn;
      }
      this.save();
    }
    var info = levelInfo(P.xp + (dry ? xp : 0));
    return { xp: xp, coins: coins, lp: lp, half: half, practice: practice, ranked: ranked, level: info.level, pct: info.pct, into: info.into, need: info.need, quests: done, mult: mult, perfect: perfect, correct: correct, match: match, finish: finish, victory: victory, newQs: this.newQs || 0, practiceMult: practice ? EC.practicePct : 100 };
  }
  makeResult(rw) {
    var g = this.g, w = g.winner, self = this, t = topicById(g.tid), opp = this.pf(1), me0 = this.pf(0), P = this.prof, total = bankFor(CFG, g.tid).length, doneN = ((P.done || {})[g.tid] || []).length, lvlNow = levelInfo(P.xp + (this.frozen ? rw.xp : 0));
    var order = g.scores.map(function (sc, p) { return { p: p, sc: sc }; }).sort(function (a, b) { return b.sc - a.sc; });
    var rows = order.map(function (o, i) { var pr = self.pf(o.p); return { rank: i + 1, name: o.p === 0 ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag,
      cardsLabel: g.kind === 'floor' ? g.rights[o.p] + ' right' + (o.p === g.loser ? ' · clock ran out' : '') : g.rights[o.p] + ' / ' + g.qs.length + ' right', ptsLabel: g.kind === 'floor' ? '' : String(o.sc), cls: o.p === w ? 'is-win' : '' }; });
    var wp = this.pf(w), unit = g.kind === 'floor' ? 'right answers' : 'points';
    return {
      w: w, name: wp.name, look: wp.look, coins: rw.coins, total: g.scores[0], totalLabel: String(g.scores[0]), unit: unit + ' · ' + t.name, rows: rows,
      title: w === 0 ? 'You win!' : wp.name + ' wins',
      sub: g.kind === 'floor' ? (w === 0 ? opp.name + '’s clock ran out first.' : 'Your clock ran out first.') : rw.perfect ? 'Flawless — every answer right!' : rw.correct + ' of ' + g.qs.length + ' right · faster answers earn more points.',
      initial: wp.initial, avCls: wp.av,
      xpLabel: '+' + rw.xp + (rw.mult > 1 ? ' (×' + rw.mult + ')' : ''), coinLabel: '+' + rw.coins, hasLp: rw.ranked && rw.lp !== 0, lpLabel: (rw.lp >= 0 ? '+' : '') + rw.lp + (rw.half ? ' (½, bots)' : ''), practiceNote: rw.practice ? 'Practice vs computer: reduced XP and coins, no league points.' : '', hasPracticeNote: rw.practice,
      level: rw.level, lvlPct: rw.pct, canShare: !!this.makeShare(), quests: rw.quests, hasQuests: rw.quests.length > 0, canNewTable: this.source === 'online',
      tUp: this.tUp ? t.name + ': topic level ' + this.tUp + ' reached' : '', hasTUp: !!this.tUp, log: g.log.slice(0, 12), reported: {},
      qu: { two: g.n === 2, multi: g.n > 2, title: w === 0 ? 'YOU WIN!' : g.n === 2 ? 'YOU LOSE' : wp.name.toUpperCase() + ' WINS', titleCls: 'qu-t ' + (w === 0 ? 'win' : 'lose'), topic: t.name + (g.kind === 'floor' ? ' · Floor duel' : ''),
        meName: me0.name, meLook: me0.look, meAv: me0.av, meSc: g.kind === 'floor' ? g.rights[0] : g.scores[0], meLv: 'Level ' + lvlNow.level, meCls: 'qu-p ' + (w === 0 ? 'won' : 'lost'),
        opName: opp.name, opLook: opp.look, opAv: opp.av, opSc: g.kind === 'floor' ? g.rights[1] : g.scores[1], opLv: opp.kind === 'bot' ? 'Computer' : 'Level ' + (opp.level || 1), opCls: 'qu-p ' + (w === 1 ? 'won' : 'lost'),
        boxes: [{ k: 'Match score', v: rw.match, c: 'b-amber' }, { k: 'Finish bonus', v: '+' + rw.finish, c: 'b-teal' }, { k: 'Victory bonus', v: '+' + rw.victory, c: 'b-sky' }].concat(Math.abs(rw.mult * rw.practiceMult / 100 - 1) > 0.01 ? [{ k: rw.practice ? 'Practice' : 'Bonus', v: '×' + ((rw.mult * rw.practiceMult) / 100).toFixed(1), c: 'b-violet' }] : []).concat([{ k: 'Total XP', v: rw.xp, c: 'b-coral' }]),
        me: { name: me0.name, avCls: me0.av, look: me0.look }, op: { name: opp.name, avCls: opp.av, look: opp.look }, lvlNext: lvlNow.level + 1,
        lvl: lvlNow.level, ringGain: Math.min(100, Math.round(100 * rw.xp / Math.max(1, lvlNow.need))), ringPct: lvlNow.pct, toNext: lvlNow.need - lvlNow.into, gained: rw.xp,
        newQs: rw.newQs + (rw.newQs === 1 ? ' new question completed' : ' new questions completed'), donePct: total ? Math.round(100 * doneN / total) : 0, doneLabel: doneN + ' / ' + total + ' questions in ' + t.name + ' completed' }
    };
  }
  showResult() {
    if (this.source === 'tutorial') {
      this.tm = null;
      this.result = { w: this.g.winner, name: this.pf(this.g.winner).name, look: this.pf(this.g.winner).look, avCls: this.pf(this.g.winner).av, total: 0, totalLabel: 'Nice!', unit: 'You’re ready for real tables', rows: [], quests: [],
        title: this.g.winner === 0 ? 'You win your first game!' : this.pf(this.g.winner).name + ' wins', sub: 'You learned matching, chains, jump-ins and TWIST!. Now make it yours: pick a name and a look.',
        xpLabel: '+0', coinLabel: '+200', hasLp: false, level: 1, lvlPct: 0, hasQuests: false, canNewTable: false, canShare: false, coins: 0, doubled: true, tutorial: true };
      this.bump(); return;
    }
    var rw = this.computeRewards(false);
    this.tm = null; this.tUp = this.tUp || 0;
    if (this.source === 'cup') this.cupAfterGame();
    this.result = this.makeResult(rw); this.tUp = 0;
    this.share = null;
    this.bump();
  }
  closeLevelUp() { this.lvUp = null; this.snd('coin'); this.bump(); }
  resPrimary() {
    var self = this;
    if (this.source === 'tutorial') return this.finishTutorial();
    this.postAd(function () {
      if (self.source === 'online') return self.startRematch();
      if (self.source === 'cup') return self.cupContinue();
      var prof = self.players.slice(); self.topicPick = self.g ? self.g.tid : null;
      self.startGame(prof.length, self.source, prof, self.g ? self.g.mode : null);
    });
  }
  resHome() { var self = this; this.postAd(function () { self.resHome2(); }); }
  resHome2() { if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup' }); return; } this.goHome(); }

  /* ---------- rematch (simulated) ---------- */
  startRematch() {
    var self = this, g = this.g;
    this.result = null;
    this.rematch = { list: [] };
    for (var p = 1; p < g.n; p++) {
      var pr = this.pf(p), accept = pr.kind === 'bot' ? true : Math.random() < 0.7;
      this.rematch.list.push({ p: p, status: 'wait', accept: accept, at: pr.kind === 'bot' ? 500 + Math.random() * 700 : 900 + Math.random() * 2200 });
    }
    this.bump();
    this.rematch.list.forEach(function (it) { self.later(function () { if (!self.rematch) return; it.status = it.accept ? 'yes' : 'left'; if (it.accept) self.snd('join'); self.bump(); self.rematchCheck(); }, it.at); });
  }
  rematchCheck() {
    var R = this.rematch, self = this;
    if (!R || R.list.some(function (x) { return x.status === 'wait'; })) return;
    var pool = shuffled(WORLD), lv = levelInfo(this.prof.xp).level;
    var profiles = [this.meProfile()];
    R.list.forEach(function (it, i) {
      if (it.status === 'yes') profiles.push(self.pf(it.p));
      else { var w = pool.filter(function (x) { return !self.players.some(function (q) { return q.name === x.user; }); })[i] || pool[i]; profiles.push(worldProfile(w, it.p - 1, lv)); }
    });
    var tid0 = this.g ? this.g.tid : null, md0 = this.g ? this.g.mode : null; this.later(function () { self.rematch = null; self.topicPick = tid0; self.startGame(profiles.length, 'online', profiles, md0); }, 700);
  }
  cancelRematch() { this.rematch = null; this.goHome(); }

  /* ---------- share card ---------- */
  makeShare() {
    var g = this.g, P = this.prof; if (!g) return null; var win = g.winner === 0, t = topicById(g.tid), m;
    if (g.kind === 'quiz' && g.rights[0] === g.qs.length) m = { k: 'Flawless · ' + t.name, big: g.rights[0] + ' / ' + g.qs.length, cls: 'sc-amber', c1: qCard('amber', '!'), c2: qCard('teal', 'A') };
    else if (win) m = { k: 'Victory · ' + t.name, big: g.kind === 'floor' ? 'Floor duel won' : g.scores[0] + ' pts', cls: 'sc-teal', c1: qCard('teal', 'A'), c2: qCard('coral', '?') };
    else if (g.rights[0] >= 4) m = { k: t.name, big: g.rights[0] + ' right', cls: 'sc-violet', c1: qCard('violet', 'B'), c2: qCard('amber', '?') };
    else return null;
    m.sub = P.name + ' · Level ' + levelInfo(P.xp).level + ' · ' + this.league().n + ' league';
    m.text = m.big + ' in BRAINBOLT! Think you know more? Know it first.';
    return m;
  }
  openShare() { this.share = this.makeShare(); if (!this.share) return; this.setState({ shareMsg: '' }); }
  closeShare() { this.share = null; this.bump(); }
  shareBg(e) { if (e && e.target === e.currentTarget) this.closeShare(); }
  openStory(st) { this.share = st; this.setState({ shareMsg: '' }); }
  storyBase(k, big, cls, c1, c2) { var P = this.prof; return { k: k, big: big, cls: cls, c1: c1, c2: c2, sub: (P.name || 'Player') + ' · Level ' + levelInfo(P.xp).level + ' · ' + this.league().n + ' league', text: big + ' in BRAINBOLT! Know it first.' }; }
  storyLevel() { var L = this.lvUp || {}; var st = this.storyBase('Level up', 'Level ' + L.level, 'sc-violet', qCard('violet', '?'), qCard('coral', String(L.level))); st.sub = L.reward || st.sub; this.lvUp = null; this.openStory(st); }
  storyStreak() { var n = this.prof.streak.count; this.openStory(this.storyBase('Daily streak', n + '-day streak', 'sc-coral', qCard('coral', String(n)), qCard('amber', '!'))); }
  storyQuest(title) { this.openStory(this.storyBase('Quest complete', title, 'sc-teal', qCard('teal', 'A'), qCard('violet', '?'))); }
  storyLeague() { var lg = this.league(); this.openStory(this.storyBase('Season ' + this.prof.season.n, lg.n + ' league', 'sc-amber', qCard('amber', '1'), qCard('coral', '?'))); }
  storyCup() { this.openStory(this.storyBase('Saturday Quiz Cup', 'Cup champion', 'sc-amber', qCard('amber', '1'), qCard('violet', '!'))); }
  drawStory(st, cb) {
    try {
      var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d'), pal = { 'sc-coral': ['#FF7A66', '#3A1C4E'], 'sc-teal': ['#34D1BF', '#123E55'], 'sc-amber': ['#FFC447', '#4A2E1A'], 'sc-violet': ['#AC8FFF', '#2E2160'] }[st.cls] || ['#FF7A66', '#3A1C4E'];
      var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, pal[1]); bg.addColorStop(1, '#0B1130'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      var gl = x.createRadialGradient(W / 2, 620, 40, W / 2, 620, 620); gl.addColorStop(0, pal[0]); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.75; x.fillStyle = gl; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      var CC = { coral: '#FF7A66', teal: '#34D1BF', amber: '#FFC447', violet: '#AC8FFF', wild: '#161D47' };
      var card = function (c, cx, cy, rot) {
        x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180);
        var w = 300, h = 426, r = 40; x.beginPath(); x.moveTo(-w / 2 + r, -h / 2); x.arcTo(w / 2, -h / 2, w / 2, h / 2, r); x.arcTo(w / 2, h / 2, -w / 2, h / 2, r); x.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); x.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); x.closePath();
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = CC[(c.cls.match(/c-(\w+)/) || [])[1]] || '#161D47'; x.fill(); x.shadowColor = 'transparent';
        x.fillStyle = /c-wild/.test(c.cls) ? '#FFFFFF' : '#0E1433'; x.font = '900 150px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(c.big || (/k-skip/.test(c.cls) ? '⊘' : /k-rev/.test(c.cls) ? '⇄' : '★'), 0, 10); x.restore();
      };
      card(st.c1, W / 2 - 150, 620, -14); card(st.c2, W / 2 + 150, 650, 12);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '800 44px Figtree, Arial, sans-serif'; x.fillText(String(st.k).toUpperCase(), W / 2, 1120);
      x.fillStyle = '#FFFFFF'; var fs = 128, words = String(st.big).split(' '), lines = [], cur = '';
      x.font = '900 ' + fs + 'px Unbounded, "Arial Black", sans-serif';
      words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > 940 && cur) { lines.push(cur); cur = wd; } else cur = t; }); lines.push(cur);
      lines.slice(0, 3).forEach(function (ln, i) { x.fillText(ln, W / 2, 1270 + i * 140); });
      x.fillStyle = 'rgba(255,255,255,.78)'; x.font = '700 40px Figtree, Arial, sans-serif'; x.fillText(st.sub, W / 2, 1300 + lines.length * 140);
      x.fillStyle = '#FFFFFF'; x.font = '900 84px Unbounded, "Arial Black", sans-serif'; x.fillText('TWIST', W / 2, 1760);
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '700 36px Figtree, Arial, sans-serif'; x.fillText('Flip the game.', W / 2, 1820);
      cv.toBlob(function (b) { cb(b); }, 'image/png');
    } catch (e) { cb(null); }
  }
  doShare() {
    var self = this, st = this.share;
    if (!st) return;
    this.drawStory(st, function (blob) {
      if (!blob) { self.setState({ shareMsg: "Couldn't create the image here — take a screenshot of the card." }); return; }
      var file = null;
      try { file = new File([blob], 'twist-story.png', { type: 'image/png' }); } catch (e) { }
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'TWIST', text: st.text }).then(function () { self.setState({ shareMsg: 'Shared!' }); }, function () { }); return; }
      } catch (e) { }
      self.saveBlob(blob);
    });
  }
  saveBlob(blob) {
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'twist-story.png'; document.body.appendChild(a); a.click(); a.remove(); this.setState({ shareMsg: 'Image saved — post it from your gallery to your Story.' }); }
    catch (e) { this.setState({ shareMsg: "Couldn't save here — take a screenshot of the card." }); }
  }
  copyShare() { var self = this, st = this.share; if (!st) return; this.drawStory(st, function (b) { if (b) self.saveBlob(b); else self.setState({ shareMsg: "Couldn't create the image here." }); }); }

  /* ---------- Saturday Night Cup (simulated) ---------- */
  makeCup(r) {
    r = r || Math.random;
    var pool = shuffled(WORLD, r), lv = levelInfo(this.prof.xp).level, me = this.meProfile(), tables = [];
    for (var t = 0; t < 4; t++) {
      var players = t === 0 ? [me] : [];
      while (players.length < 4) { var w = pool.shift(); players.push(worldProfile(w, players.length, lv)); }
      tables.push({ id: 'ABCD'.charAt(t), players: players, wins: [0, 0, 0, 0], winner: -1 });
    }
    return { stage: 'r1', tables: tables, final: null, champion: null, game: 1, live: this.events().cupLive };
  }
  openCup() { if (!this.cup || this.cup.stage === 'done') this.cup = this.makeCup(); this.setState({ screen: 'cup' }); }
  cupBack() { if (this.cup && this.cup.stage === 'done') { this.cup = null; return this.goHome(); } if (this.state.screen === 'cup') return this.goHome(); this.setState({ screen: 'cup' }); }
  cupTable() { var C = this.cup; return C.stage === 'final' ? C.final : C.tables[0]; }
  cupPlay() {
    var C = this.cup, T = this.cupTable();
    this.chaos = false;
    this.topicPick = this.randomTopic(true); this.startGame(4, 'cup', T.players.map(function (x) { return x; }), 'classic');
  }
  simTable(T) {
    var w = Math.floor(Math.random() * 4);
    T.wins = [0, 0, 0, 0]; T.wins[w] = 2;
    var o = (w + 1 + Math.floor(Math.random() * 3)) % 4;
    if (Math.random() < 0.5) T.wins[o] = 1;
    T.winner = w;
  }
  cupAfterGame() {
    var C = this.cup, T = this.cupTable(), w = this.g.winner;
    if (!C || !T) return;
    T.wins[w]++;
    C.game++;
    if (T.wins[w] >= 2) {
      T.winner = w;
      if (C.stage === 'r1') {
        for (var i = 1; i < 4; i++) this.simTable(C.tables[i]);
        if (w === 0) { C.stage = 'final'; C.game = 1; C.final = { id: 'F', players: C.tables.map(function (t) { return t.players[t.winner]; }), wins: [0, 0, 0, 0], winner: -1 }; }
        else C.stage = 'out';
      } else {
        C.stage = 'done'; C.champion = T.players[w];
        this.recordChampion(C.champion, w === 0);
      }
    }
  }
  recordChampion(pr, me) {
    var P = this.prof;
    if (!this.cup || !this.cup.live) { if (me) { this.toast('Practice cup won! Rewards and the Hall of Fame are for the live Saturday cup.'); this.snd('full'); } return; }
    P.hof.unshift({ dn: dayNum(this.now()), name: pr.name, me: !!me, flag: pr.flag || '', av: pr.av });
    P.hof = P.hof.slice(0, 8);
    if (me) { P.stats.cups++; P.coins += CFG.econ.cupCoins; this.addXp(CFG.econ.cupXp); this.toast('Cup champion! +' + CFG.econ.cupCoins + ' coins · +' + CFG.econ.cupXp + ' XP'); this.snd('full'); }
    this.save();
  }
  cupForfeit() {
    var C = this.cup;
    if (!C) return;
    if (C.stage === 'r1') { for (var i = 1; i < 4; i++) this.simTable(C.tables[i]); C.stage = 'out'; }
    else if (C.stage === 'final') { var w = 1 + Math.floor(Math.random() * 3); C.final.wins = [0, 0, 0, 0]; C.final.wins[w] = 2; C.final.winner = w; C.stage = 'done'; C.champion = C.final.players[w]; this.recordChampion(C.champion, false); }
    this.toast('You left the table — knocked out of the cup.');
  }
  cupWatch() {
    var C = this.cup;
    if (!C || C.stage !== 'out') return;
    C.final = { id: 'F', players: C.tables.map(function (t) { return t.players[t.winner]; }), wins: [0, 0, 0, 0], winner: -1 };
    this.simTable(C.final);
    C.stage = 'done'; C.champion = C.final.players[C.final.winner];
    this.recordChampion(C.champion, false);
    this.bump();
  }
  cupContinue() {
    var C = this.cup;
    if (C && (C.stage === 'r1' || C.stage === 'final') && this.cupTable().winner < 0) return this.cupPlay();
    this.clearTimers(); this.gid++; this.g = null; this.result = null;
    this.setState({ screen: 'cup' });
  }

  /* ---------- hub actions ---------- */
  claimQuest(q) {
    var def = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0];
    if (!def || q.claimed || q.progress < def.goal) return;
    q.claimed = true; this.prof.coins += def.r; this.addXp(CFG.econ.questXp); this.save(); this.snd('coin'); this.toast('+' + def.r + ' coins · +' + CFG.econ.questXp + ' XP'); this.checkLevelUp();
  }
  checkLevelUp() { this.bump(); }
  claimStreak(ms) { var S = this.prof.streak; if (S.count < ms.day || S.claimed.indexOf(ms.day) >= 0) return; S.claimed.push(ms.day); var l = this.grant(ms.r); this.save(); this.snd('coin'); this.toast('Streak reward: ' + l); }
  claimTier(i) {
    var Sx = this.prof.season, tier = Math.floor(Sx.xp / PASS_STEP);
    if (i >= tier || Sx.claimed.indexOf(i) >= 0) return;
    Sx.claimed.push(i); var l = this.grant(PASS_FREE[i]); this.save(); this.snd('coin'); this.toast('Season reward: ' + l);
  }
  shopAct(kind, it) {
    var P = this.prof, owned = P.owned[kind].indexOf(it.id) >= 0;
    if (owned) { if (kind !== 'emote') { P.eq[kind] = it.id; this.save(); this.toast('Equipped: ' + it.name); } return; }
    if (it.price == null || it.locked) return;
    if (P.coins < it.price) { this.toast('Not enough coins yet — finish quests to earn more.'); return; }
    P.coins -= it.price; P.owned[kind].push(it.id); if (kind !== 'emote') P.eq[kind] = it.id;
    this.save(); this.snd('coin'); this.toast('Unlocked: ' + (it.name || it.t));
  }
  claimHoliday(id) {
    var P = this.prof;
    if (P.owned.table.indexOf(id) < 0) P.owned.table.push(id);
    P.eq.table = id; this.save(); this.snd('coin'); this.toast('Equipped: ' + itemOf('table', id).name);
  }
  editProfile() { var P = this.prof; this.setState({ ob: { open: true, edit: true, name: P.name, look: Object.assign({}, P.look), cc: P.cc } }); }
  obLook(patch) { var o = this.state.ob; this.setState({ ob: Object.assign({}, o, { look: Object.assign({}, o.look, patch) }) }); }
  usernameError(nm) {
    var P = this.prof;
    if (!/^[A-Za-z0-9_.]{3,16}$/.test(nm)) return 'Use 3–16 letters, numbers, _ or .';
    if (P.created && nm === P.name) return '';
    var taken = WORLD.some(function (w) { return w.user.toLowerCase() === nm.toLowerCase(); }) || SLO_NAMES.concat(FRIEND_NAMES).some(function (x) { return x.toLowerCase() === nm.toLowerCase(); }) || PERSONAS.some(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); });
    return taken ? 'That username is taken.' : '';
  }
  renameDaysLeft() { var P = this.prof; if (!P.created || !P.renamedAt) return 0; return Math.max(0, Math.ceil((P.renamedAt + 30 * 864e5 - this.now()) / 864e5)); }
  saveProfile() {
    var wasNew = !this.prof.created;
    this.afterSave = wasNew;
    var o = this.state.ob, P = this.prof, nm = String(o.name || '').trim().slice(0, 16) || randomNick();
    var locked = this.renameDaysLeft() > 0 && nm !== P.name;
    if (locked) nm = P.name;
    var err = this.usernameError(nm);
    if (err) { this.setState({ ob: Object.assign({}, o, { err: err }) }); this.snd('bad'); return; }
    if (P.created && nm !== P.name) P.renamedAt = this.now();
    P.name = nm; P.look = Object.assign({}, o.look); P.av = o.look.bg; P.cc = o.cc;
    var first = !P.created;
    P.created = true; this.save();
    this.setState({ ob: Object.assign({}, o, { open: false }), interests: first ? (P.favs || []).slice() : this.state.interests });
    if (first) this.toast('Welcome, ' + nm + '! Now pick what you’re into.');
  }
  copyInvite() {
    var self = this, text = 'Join me in BRAINBOLT! Use my invite code ' + this.prof.invite.code + ' and we both get the Friendship card back.';
    var done = function (ok) { self.setState({ inviteCopied: ok ? 'ok' : 'fail' }); self.later(function () { self.setState({ inviteCopied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  simInvite() {
    var P = this.prof;
    if (P.invite.joined) return;
    P.invite.joined = true; this.grant({ kind: 'back', id: 'friend' }); P.eq.back = 'friend'; this.save(); this.snd('full'); this.toast('Simulated: a friend joined — Friendship back unlocked!');
  }

  /* ---------- rules, exit, room ---------- */
  openRules() { this.setState({ rules: true, emoteOpen: false }); }
  closeRules() { var self = this; this.setState({ rules: false }, function () { self.scheduleAI(); }); }
  rulesBg(e) { if (e && e.target === e.currentTarget) this.closeRules(); }
  askExit() { this.setState({ exit: true, emoteOpen: false }); }
  cancelExit() { this.setState({ exit: false }); }
  exitBg(e) { if (e && e.target === e.currentTarget) this.cancelExit(); }
  doExit() {
    if (this.source === 'tutorial') return this.finishTutorial();
    var g = this.g, live = g && g.winner < 0 && !this.result;
    if (live && this.source === 'online') { var P = this.prof; P.season.lp = Math.max(0, (P.season.lp || 0) - CFG.rules.exitLp); P.stats.games++; this.save(); this.toast('Left early — counted as a loss (−' + CFG.rules.exitLp + ' league points).'); }
    if (live && this.source === 'cup') this.cupForfeit();
    this.stopTune();
    if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup', exit: false }); return; } this.goHome(); }
  openRoom() { var r = Object.assign({}, this.state.room, { copied: '', joinMsg: '', k: this.state.room.k + 1 }); this.setState({ screen: 'room', room: r }); }
  setRoom(patch) { this.setState({ room: Object.assign({}, this.state.room, patch) }); }
  roomHostTab() { this.setRoom({ tab: 'host' }); }
  roomJoinTab() { this.setRoom({ tab: 'join', joinMsg: '' }); }
  newCode() { this.snd('deal'); this.setRoom({ code: this.makeCode(), copied: '', k: this.state.room.k + 1 }); }
  copyRoom() {
    var self = this, text = 'Join my TWIST table! Room code: ' + this.state.room.code;
    var done = function (ok) { self.setRoom({ copied: ok ? 'ok' : 'fail' }); self.later(function () { self.setRoom({ copied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  onCode(e) { var v = String(e && e.target ? e.target.value : '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 7); this.setRoom({ joinCode: v, joinMsg: '' }); }
  tryJoin(e) {
    if (e && e.preventDefault) e.preventDefault();
    var c = this.state.room.joinCode.replace(/-/g, '');
    this.setRoom({ joinMsg: c.length < 6 ? 'Enter the full six-character code, e.g. K7Q-2MX.' : "Can't join: this prototype isn't connected to a server, so the room can't be found." });
  }

  /* ---------- view ---------- */
  renderVals() {
    var S = this.state, g = this.g, self = this, m = this.motionOn(), now = this.now(), P = this.prof;
    var V = {}, xm = S.mode === 'extreme', EV = this.events(), lg = this.league(), li = levelInfo(P.xp);
    var mp = this.meProfile();
    var gT = g ? topicById(g.tid) : null, gAct = g && S.screen === 'game' ? (g.kind === 'quiz' && g.phase === 'reveal' ? (g.last[0] > 0 ? 'teal' : 'coral') : HUE_CC[gT.hue]) : 'coral';
    V.rootCls = 'tw on-' + S.screen + (m ? '' : ' no-motion') + ' act-' + gAct + '' + (xm ? ' xm' : '') +
      ' bk-' + P.eq.back + ' tb-' + P.eq.table + (this.isLight() ? ' light' : '') + (S.cb ? ' cb' : '') + (this.slowmo ? ' slowmo' : '') + (this.chaos && S.screen === 'game' ? ' chaos' : '');
    V.partCls = 'snow ' + (TABLE_PARTS[P.eq.table] || ''); V.snow = !!TABLE_PARTS[P.eq.table] && m; V.snowFlakes = V.snow ? SNOW : [];
    V.isHub = S.screen === 'hub'; V.isGame = S.screen === 'game' && !!g; V.isRoom = S.screen === 'room'; V.isLobby = S.screen === 'lobby' && !!this.lobby; V.isCup = S.screen === 'cup' && !!this.cup;
    V.isExtreme = xm; V.isClassic = !xm;
    V.soundOn = !!S.sound; V.soundD = S.sound ? IC.soundOn : IC.soundOff;
    V.soundText = S.sound ? 'Sound on' : 'Sound off'; V.soundShort = S.sound ? 'Sound on' : 'Sound off';
    V.motionOnFlag = m; V.hapticsOn = !!S.haptics;
    V.soundTogCls = 'tog' + (S.sound ? ' on' : ''); V.soundBtnCls = 'ibtn' + (S.sound ? '' : ' off');
    this.H.forEach(function (k) { V[k] = self[k]; });
    V.openLobby = function () { self.openLobby(false); };

    // me
    V.me = { name: mp.name, initial: mp.initial, avCls: mp.av, flag: mp.flag, country: mp.country, level: li.level, xpPct: li.pct, xpLabel: li.into + ' / ' + li.need + ' XP to level ' + (li.level + 1),
      coins: fmtNum(P.coins), streak: P.streak.count, leagueName: lg.n, aria: mp.name + ', level ' + li.level + '. Open profile', streakAria: P.streak.count + '-day streak. Open quests', coinsAria: P.coins + ' coins. Open shop' };

    // nav
    var qClaim = P.quests.list.some(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && !q.claimed && q.progress >= d.goal; });
    var mkTab = function (t) { var on = S.tab === t[0] || (t[0] === 'play' && (S.tab === 'quests' || S.tab === 'shop')); return { label: t[1], d: t[2], cls: 'nav-b' + (on ? ' on' : ''), current: on ? 'page' : 'false', dot: t[0] === 'play' && qClaim, go: function () { self.goTab(t[0]); } }; };
    V.tabsL = [['play', 'Home', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['topics', 'Topics', TOPIC_ICON.globe]].map(mkTab);
    V.tabsR = [['ranks', 'Ranks', IC.ranks], ['profile', 'Profile', IC.profile]].map(mkTab);
    V.tabs = V.tabsL.concat(V.tabsR);
    V.tabTopics = S.tab === 'topics' && !S.topic; V.tabPlay = S.tab === 'play'; V.tabQuests = S.tab === 'quests'; V.tabRanks = S.tab === 'ranks'; V.tabShop = S.tab === 'shop'; V.tabProfile = S.tab === 'profile';

    // play tab
    V.mClassicCls = 'mode' + (xm ? '' : ' on'); V.mExtremeCls = 'mode xmode' + (xm ? ' on' : '');
    V.homeCards = [{ pos: 'd1', c: qCard('coral', '?') }, { pos: 'd2', c: qCard('amber', 'B') }, { pos: 'd3', c: qCard('teal', 'A') }, { pos: 'd4', c: qCard('violet', '?') }];
    var evs = [];
    var toFri = (5 - EV.dow + 7) % 7 || 7;
    evs.push({ cls: 'ev ev-chaos' + (EV.chaosLive ? ' live' : ''), live: EV.chaosLive, kicker: 'Weekend', title: 'Speed Weekend', sub: CFG.events.chaosTimer + ' seconds per question · double XP', cta: EV.chaosLive ? 'Play now' : 'Back on Friday · in ' + toFri + (toFri === 1 ? ' day' : ' days'), go: function () { if (EV.chaosLive) self.openLobby(true); else self.toast('Speed Weekend runs Friday to Sunday.'); } });
    evs.push({ cls: 'ev ev-cup' + (EV.cupLive ? ' live' : ''), live: EV.cupLive, kicker: 'Sat 20:00', title: 'Saturday Quiz Cup', sub: '16 players · 4 quiz tables → final · win ' + CFG.econ.cupCoins + ' coins', cta: EV.cupLive ? 'Enter the cup' : 'Practice the cup', go: function () { self.openCup(); } });
    evs.push({ cls: 'ev ev-season ' + lg.cls, live: false, kicker: 'Season ' + P.season.n, title: lg.n + ' league', sub: (P.season.lp || 0) + ' league points · ' + this.seasonDaysLeft() + ' days left', cta: 'View ranks', go: function () { self.goTab('ranks'); } });
    if (EV.holiday === 'winter') evs.unshift({ cls: 'ev ev-winter live', live: true, kicker: 'December', title: 'Winter Lodge', sub: 'A free snowy table all month', cta: P.owned.table.indexOf('winter') >= 0 ? (P.eq.table === 'winter' ? 'Equipped' : 'Equip') : 'Claim free table', go: function () { self.claimHoliday('winter'); } });
    if (EV.holiday === 'summer') evs.unshift({ cls: 'ev ev-summer live', live: true, kicker: 'June', title: 'Summer Deck', sub: 'A free sunny table all month', cta: P.owned.table.indexOf('summer') >= 0 ? 'Equip' : 'Claim free table', go: function () { self.claimHoliday('summer'); } });
    if (EV.holiday === 'valentine') evs.unshift({ cls: 'ev ev-valentine live', live: true, kicker: 'Valentine’s week', title: 'Play for Two', sub: '2-player games give double XP', cta: 'Play for two', go: function () { self.setState({ cpu: { open: true, n: 2, lvl: S.cpu.lvl } }); } });
    V.events = evs;
    // topics on the Play tab
    var liveT = this.liveTopics(), tod = this.topicOfDay(), favs = P.favs || [], spons = CFG.topics.sponsor || {};
    var tView = function (t) { var xp = (P.tx || {})[t.id] || 0, lv = tLvl(xp), lo = Math.pow(lv - 1, 2) * 40, hi = Math.pow(lv, 2) * 40, cc = tColor(t.id);
      return { id: t.id, name: t.name, d: TOPIC_ICON[t.ic], cls: 'tcard tc-' + cc + (t.id === tod ? ' tod' : ''), lvl: 'Lv ' + lv, pct: Math.round(100 * (xp - lo) / (hi - lo)), audio: !!t.audio, tod: t.id === tod, fav: favs.indexOf(t.id) >= 0, sponsored: !!(spons[t.id] && spons[t.id].name), sponsor: spons[t.id] && spons[t.id].name ? 'Sponsored · ' + spons[t.id].name : '', open: function () { self.openTopic(t.id); } }; };
    var ordered = liveT.slice().sort(function (a, b) { var fa = favs.indexOf(a.id) >= 0 ? 0 : 1, fb = favs.indexOf(b.id) >= 0 ? 0 : 1; if (a.id === tod) return -1; if (b.id === tod) return 1; return fa - fb; });
    V.topics = ordered.slice(0, S.allTopics ? 99 : 8).map(tView); V.topicsMore = ordered.length > 8; V.topicsMoreLabel = S.allTopics ? 'Show fewer' : 'All ' + ordered.length + ' topics';
    // home: followed topics + quest card
    var qDone = P.quests.list.filter(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && q.progress >= d.goal; }).length;
    V.events.unshift({ cls: 'ev ev-quests' + (qClaim ? ' live' : ''), live: qClaim, kicker: 'Daily quests', title: qDone + ' of 3 done', sub: (P.streak.count ? P.streak.count + '-day streak' : 'Play today to start a streak') + ' · new quests at midnight', cta: qClaim ? 'Claim rewards' : 'Open quests', go: function () { self.goTab('quests'); } });
    // topics tab
    var tq = String(S.tq || '').trim().toLowerCase(), cats = [], card = function (t) { var v = tView(t); v.illu = illuView(t.id); v.count = v.lvl; v.cls = 'tbig tc-' + tColor(t.id) + (t.id === tod ? ' tod' : ''); return v; };
    var hid = this.heroId(), ht = topicById(hid), hv = tView(ht);
    V.hero = { name: ht.name, illu: illuView(hid), cls: 'hero tc-' + tColor(hid), tod: hid === tod, kicker: hid === tod ? 'Topic of the day · ×' + CFG.econ.topicDayMult + ' XP' : P.lastT === hid ? 'Keep going' : 'Start here', sub: ht.audio ? 'Name the tune · ' + CFG.rules.audioSec + ' s each' : 'Duel · ' + CFG.rules.rounds + ' questions · ' + CFG.rules.qSec + ' s', pct: hv.pct };
    V.homeTopics = ordered.filter(function (t) { return (favs.indexOf(t.id) >= 0 || t.id === tod) && t.id !== hid; }).slice(0, 8).map(card);
    V.homeTopicsN = V.homeTopics.length;
    var pk = function (t) { var v = tView(t); v.illu = illuView(t.id); v.cls = 'pk-row tc-' + tColor(t.id); v.go = function () { self.pickTopic(t.id); }; return v; };
    V.showPicker = !!S.picker && S.screen === 'hub';
    V.pickMine = ordered.filter(function (t) { return favs.indexOf(t.id) >= 0 || t.id === tod; }).slice(0, 10).map(pk);
    V.pickPop = this.popularIds().filter(function (id) { return favs.indexOf(id) < 0 && id !== tod; }).slice(0, 4).map(topicById).map(pk); V.hasPickPop = V.pickPop.length > 0;
    if (!tq) cats.push({ name: 'Popular', sub: CAT_INFO.Popular, count: 6, items: this.popularIds().map(topicById).map(card), play: function () { self.playCategory('Popular'); } });
    liveT.forEach(function (t) { if (tq && (t.name + ' ' + t.cat).toLowerCase().indexOf(tq) < 0) return; var c = cats.filter(function (x) { return x.name === t.cat; })[0]; if (!c) cats.push(c = { name: t.cat, sub: CAT_INFO[t.cat] || '', count: 0, items: [], play: function () { self.playCategory(t.cat); } }); c.items.push(card(t)); c.count++; });
    V.tcats = cats; V.tq = S.tq || ''; V.hasTq = !!S.tq; V.noTopicHits = !cats.length; V.topicTotal = liveT.length;
    var TR = this.tours(); V.isTopicsList = S.topicsTab !== 'tours'; V.isTours = S.topicsTab === 'tours';
    V.topicsTabs = [['topics', 'Topics', 'tabTopicsList'], ['tours', 'Tournaments (' + TR.length + ')', 'tabTours']].map(function (x) { return { label: x[1], on: S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours'), cls: 'seg-b' + ((S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours')) ? ' on' : ''), go: self[x[2]] }; });
    V.tours = TR.map(function (T) { var t = topicById(T.tid); return { name: T.name, illu: illuView(T.tid), cls: 'tour tc-' + tColor(t.id), ends: 'Ends in ' + fmtLeft(T.ends), players: fmtNum(T.players) + ' players', prize: T.prize + ' coins for the top 10', best: T.best ? 'Your best: ' + T.best + ' · #' + fmtNum(T.rank) : 'Not played yet', hasBest: !!T.best, play: function () { self.playTour(T); } }; });
    // interests (first launch)
    V.hasInterests = !!S.interests && S.screen === 'hub' && !S.ob.open; var II = S.interests || [];
    V.intN = II.length; V.intCant = II.length < 3; V.intLabel = II.length < 3 ? 'Pick ' + (3 - II.length) + ' more' : 'Done · follow ' + II.length;
    V.interestTiles = liveT.map(function (t) { var on = II.indexOf(t.id) >= 0; return { name: t.name, cat: t.cat, illu: illuView(t.id), on: on, cls: 'itile tc-' + tColor(t.id) + (on ? ' on' : ''), pick: function () { self.toggleInterest(t.id); } }; });
    var tsT = S.topic ? topicById(S.topic) : null; V.hasTopic = !!tsT && S.screen === 'hub';
    if (tsT) { var tv = tView(tsT); V.ts = Object.assign(tv, { cat: tsT.cat, desc: tsT.cat, playSub: tsT.audio ? 'Hear a tune, name it · ' + CFG.rules.audioSec + ' s each' : 'Duel · ' + CFG.rules.rounds + ' questions · ' + CFG.rules.qSec + ' s each', canFloor: !tsT.audio, best: P.best && P.best[tsT.id] ? 'Best ' + P.best[tsT.id] : 'Not played yet', count: bankFor(CFG, tsT.id).length + ' questions', xp: fmtNum((P.tx || {})[tsT.id] || 0) + ' XP', favLabel: tv.fav ? 'Following' : 'Follow topic', favCls: 'btn btn-s btn-sm' + (tv.fav ? ' on' : ''), todNote: tv.tod ? 'Topic of the day · ×' + CFG.econ.topicDayMult + ' XP' : '' }); }
    else V.ts = {};
    if (tsT) {
      var doneN = ((P.done || {})[tsT.id] || []).length, totalN = bankFor(CFG, tsT.id).length;
      V.ts.illu = illuView(tsT.id); V.ts.bigCls = 'tp-art tc-' + tColor(tsT.id); V.ts.followers = fmtNum(topicFollowers(tsT.id) + (V.ts.fav ? 1 : 0)); V.ts.qcount = fmtNum(totalN); V.ts.lvlN = tLvl((P.tx || {})[tsT.id]);
      V.ts.donePct = totalN ? Math.round(100 * doneN / totalN) : 0; V.ts.doneLabel = doneN + ' of ' + totalN + ' questions completed · ' + V.ts.donePct + '%';
      var dNow = new Date(now), mIdx = dNow.getFullYear() * 12 + dNow.getMonth(), MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], per = S.tPeriod;
      var endM = new Date(dNow.getFullYear(), dNow.getMonth() + 1, 1);
      V.tr = { title: per === 'all' ? 'ALL TIME' : per === 'prev' ? MN[(mIdx - 1) % 12].toUpperCase() : MN[mIdx % 12].toUpperCase(), left: per === 'month' ? 'Time left ' + fmtLeft(endM - now) : per === 'prev' ? 'Final standings' : 'Since launch',
        prevLabel: per === 'all' ? MN[mIdx % 12] : per === 'prev' ? '' : MN[(mIdx - 1) % 12], hasPrev: per !== 'prev', nextLabel: per === 'prev' ? MN[mIdx % 12] : per === 'month' ? 'All time' : '', hasNext: per !== 'all',
        tabs: [['following', 'Following'], ['country', CC_NAME[P.cc] || 'Country'], ['global', 'Global']].map(function (x) { return { label: x[1], on: S.tBoard === x[0], cls: 'seg-b' + (S.tBoard === x[0] ? ' on' : ''), go: function () { self.setState({ tBoard: x[0] }); } }; }) };
      var rr = TW.rng(hashStr(tsT.id + S.tBoard + per) % 99999 + 1), rows = [], base = per === 'all' ? 60000 : 24000;
      var pool = S.tBoard === 'following' ? (P.friends.length ? P.friends.map(function (f) { return { user: f.name, cc: f.cc }; }) : FRIEND_NAMES.map(function (n) { return { user: n, cc: 'SI' }; })) : S.tBoard === 'country' ? SLO_NAMES.map(function (n) { return { user: n, cc: P.cc }; }) : WORLD;
      pool.slice(0, 14).forEach(function (w) { rows.push({ name: w.user, cc: w.cc, xp: Math.round(base * Math.pow(rr(), 2.2)) }); });
      var mineXp = per === 'all' ? (P.tx || {})[tsT.id] || 0 : per === 'prev' ? (P.txm || {})[(mIdx - 1) + ':' + tsT.id] || 0 : (P.txm || {})[mIdx + ':' + tsT.id] || 0;
      rows.push({ name: P.name, cc: P.cc, xp: mineXp, me: true }); rows.sort(function (a, b) { return b.xp - a.xp; });
      V.trows = rows.slice(0, 10).map(function (x, i) { return { rank: i + 1, name: x.name + (x.me ? ' (you)' : ''), look: x.me ? P.look : lookFromSeed(x.name), avCls: AVS[(x.me ? P.look : lookFromSeed(x.name)).bg], flag: FLAGS[x.cc] || FLAGS.XX, xp: x.xp >= 10000 ? (x.xp / 1000).toFixed(1) + 'K' : fmtNum(x.xp), cls: 'brow' + (x.me ? ' me' : '') + (i < 3 ? ' top' + (i + 1) : '') }; });
      var myI = rows.findIndex(function (x) { return x.me; }); V.trMine = myI >= 10; V.trMy = { rank: myI + 1, xp: fmtNum(mineXp) };
      V.challengeList = P.friends.concat(P.recent.filter(function (r) { return !P.friends.some(function (f) { return f.name === r.name; }); }).slice(0, 4)).slice(0, 8).map(function (f) { var on = self.isOnline(f.name); return { name: f.name, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(f.name).bg], look: lookFromSeed(f.name), status: on ? 'Online' : 'Plays later', stCls: 'fr-st' + (on ? ' on' : ''), go: function () { self.challengeFriend(f); } }; });
      V.hasChallengeList = V.challengeList.length > 0; V.showChallenge = !!S.challenge;
    } else { V.trows = []; V.challengeList = []; V.showChallenge = false; V.tr = {}; }
    if (this.adBanner === undefined) this.adBanner = (CFG.ads.banner && CFG.ads.enabled) ? this.fillFor('banner') : null;
    var BF = this.adBanner; V.hasAdBanner = !!BF && !this.prof.noAds;
    V.bn = !BF ? {} : BF.src === 'direct' ? { isImg: true, img: BF.c.img, tag: 'Sponsored', label: 'Sponsored by ' + (BF.c.adv || 'partner') } : BF.src === 'google' ? { isG: true, tag: 'Ad', label: 'Google banner 320×50' + (BF.test ? ' · TEST MODE' : '') } : { isHouse: true, tag: 'BRAINBOLT', label: 'New in the shop — animated tables →' };
    V.hasAnnounce = !!(CFG.announce.on && CFG.announce.text); V.announce = CFG.announce.text; V.announceCls = 'announce an-' + (CFG.announce.kind || 'info');

    // quests tab
    var midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
    V.qs = { resetIn: fmtLeft(midnight - now), list: P.quests.list.map(function (q) {
      var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0] || { t: q.id, goal: 1, r: 0 }, full = q.progress >= d.goal;
      return { title: d.t, canStory: q.claimed || q.progress >= d.goal, story: function () { self.storyQuest(d.t); }, reward: '+' + d.r, pct: Math.round(100 * Math.min(q.progress, d.goal) / d.goal), progressLabel: Math.min(q.progress, d.goal) + ' / ' + d.goal, canClaim: full && !q.claimed, claimed: q.claimed, cls: 'quest' + (full ? ' full' : '') + (q.claimed ? ' claimed' : ''), claim: function () { self.claimQuest(q); } };
    }) };
    var STK = P.streak, dn = dayNum(now), playedToday = STK.last === dn;
    var week = [];
    for (var di = 6; di >= 0; di--) { var dd = new Date(now - di * 864e5); var on = STK.count > 0 && (dn - di) <= STK.last && (dn - di) > STK.last - STK.count; week.push({ label: 'SMTWTFS'.charAt(dd.getDay()), cls: 'dw' + (on ? ' on' : '') + (di === 0 ? ' today' : '') }); }
    V.st = { canStory: STK.count >= 2, count: STK.count, daysWord: STK.count === 1 ? 'day' : 'days', week: week,
      note: playedToday ? 'Today counts — see you tomorrow' : STK.count ? 'Play a game today to keep it' : 'Play a game to start a streak',
      freeze: STK.freezeWeek === weekNum(now) ? 'Your weekly freeze is used — miss a day now and the streak resets.' : 'One free freeze per week: miss a single day and your streak survives.',
      miles: STREAK_MILES.map(function (ms) { var cl = STK.claimed.indexOf(ms.day) >= 0; return { day: ms.day, reward: rewardLabel(ms.r), canClaim: STK.count >= ms.day && !cl, claimed: cl, cls: 'ms' + (STK.count >= ms.day ? ' got' : ''), claim: function () { self.claimStreak(ms); } }; }) };
    var SX = P.season, tier = Math.floor(SX.xp / PASS_STEP);
    V.ss = { n: SX.n, daysLeft: this.seasonDaysLeft() + ' days left', tier: Math.min(tier, 10), tierPct: tier >= 10 ? 100 : Math.round(100 * (SX.xp % PASS_STEP) / PASS_STEP), tierXpLabel: tier >= 10 ? 'pass complete' : (SX.xp % PASS_STEP) + ' / ' + PASS_STEP + ' XP to next tier',
      tiers: PASS_FREE.map(function (r, i) { var cl = SX.claimed.indexOf(i) >= 0, got = i < tier; return { n: i + 1, free: rewardLabel(r), prem: rewardLabel(PASS_PREM[i]), canClaim: got && !cl, claimed: cl, cls: 'tier' + (got ? ' got' : ''), claim: function () { self.claimTier(i); } }; }) };

    // ranks tab
    var nextL = LEAGUES[LEAGUES.indexOf(lg) + 1];
    V.lg = { name: lg.n + ' league', cls: lg.cls, pct: nextL ? Math.round(100 * ((SX.lp || 0) - lg.min) / (nextL.min - lg.min)) : 100,
      sub: nextL ? (SX.lp || 0) + ' points · ' + (nextL.min - (SX.lp || 0)) + ' to ' + nextL.n + ' · win +25, runner-up +10, else −5' : (SX.lp || 0) + ' points · top league',
      ladder: LEAGUES.map(function (x) { return { name: x.n, min: x.min + '+', cls: 'ld ' + x.cls + (x === lg ? ' on' : '') }; }) };
    V.lb2 = this.boardView(S.board, now);
    V.hof = this.hofView(now);

    // shop tab
    var kinds = [['back', 'Backs'], ['table', 'Tables'], ['fx', 'Win FX'], ['emote', 'Reactions']];
    V.shop = { tabs: kinds.map(function (k) { return { label: k[1], on: S.shopTab === k[0], cls: 'seg-b' + (S.shopTab === k[0] ? ' on' : ''), go: function () { self.setState({ shopTab: k[0] }); } }; }),
      items: CATALOG[S.shopTab].filter(function (it) { return !it.off; }).map(function (it) {
        var kind = S.shopTab, owned = P.owned[kind].indexOf(it.id) >= 0, eq = kind !== 'emote' && P.eq[kind] === it.id;
        var status, btn = '', can = false, dis = false, btnCls = 'btn btn-s btn-xs';
        if (eq) { status = 'Equipped'; }
        else if (owned) { status = 'Owned'; if (kind !== 'emote') { btn = 'Equip'; can = true; } }
        else if (it.locked) status = it.special;
        else if (it.price != null) { status = (it.lvl ? 'Level ' + it.lvl + ' or ' : '') + it.price + ' coins'; btn = 'Buy · ' + it.price; can = true; dis = P.coins < it.price; btnCls = 'btn btn-a btn-xs'; }
        else status = it.special;
        return { name: it.name || it.t, status: status, btn: btn, canAct: can, disabled: dis, btnCls: btnCls, isBack: kind === 'back', isTable: kind === 'table', isEmote: kind === 'emote', isFx: kind === 'fx', anim: !!it.anim,
          vcls: (kind === 'back' ? 'bk-' : kind === 'fx' ? 'fx-' : 'tb-') + it.id, cls: 'item' + (eq ? ' eq' : owned ? ' own' : '') + (it.locked ? ' lock' : '') + (it.anim ? ' anim' : ''), act: function () { self.shopAct(kind, it); } };
      }) };

    // profile tab
    var stt = P.stats;
    V.stats = [{ k: 'Games', v: stt.games }, { k: 'Wins', v: stt.wins }, { k: 'Win rate', v: stt.games ? Math.round(100 * stt.wins / stt.games) + '%' : '—' }, { k: 'Accuracy', v: stt.answered ? Math.round(100 * (stt.correct || 0) / stt.answered) + '%' : '—' },
      { k: 'Best score', v: stt.bestScore || '—' }, { k: 'Flawless games', v: stt.perfect || 0 }, { k: 'Floor duels won', v: stt.floorWins || 0 }, { k: 'Cups won', v: stt.cups || 0 }];
    V.topicLevels = Object.keys(P.tx || {}).filter(function (k) { return P.tx[k] > 0 && topicById(k); }).sort(function (a, b) { return P.tx[b] - P.tx[a]; }).slice(0, 6).map(function (k) { var t = topicById(k), lv = tLvl(P.tx[k]); return { name: t.name, d: TOPIC_ICON[t.ic], cls: 'tlv tc-' + tColor(t.id), lvl: 'Lv ' + lv, open: function () { self.setState({ tab: 'play' }); self.openTopic(k); } }; });
    V.hasTopicLevels = V.topicLevels.length > 0;
    V.inv = { status: P.invite.joined ? 'Unlocked — you both got the Friendship back.' : 'Your code: ' + P.invite.code + ' · waiting for a friend (needs the real server).', canSim: !P.invite.joined,
      copyD: S.inviteCopied === 'ok' ? IC.check : IC.copy, copyLabel: S.inviteCopied === 'ok' ? 'Invite copied' : S.inviteCopied === 'fail' ? "Couldn't copy" : 'Copy invite' };
    V.set = { sound: 'set-row' + (S.sound ? ' on' : ''), motion: 'set-row' + (S.motion ? ' on' : ''), haptics: 'set-row' + (S.haptics ? ' on' : ''), cb: 'set-row' + (S.cb ? ' on' : '') };
    V.cbOn = !!S.cb;
    V.themes = [['dark', 'Dark'], ['light', 'Light'], ['system', 'System']].map(function (t) { return { label: t[1], on: S.theme === t[0], cls: 'seg-b' + (S.theme === t[0] ? ' on' : ''), go: function () { self.setTheme(t[0]); } }; });
    V.friends = P.friends.map(function (f) { var on = self.isOnline(f.name); return { name: f.name, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(f.name).bg], online: on, status: on ? 'Online' : 'Offline · last seen ' + (1 + hashStr(f.name) % 9) + 'h ago', stCls: 'fr-st' + (on ? ' on' : ''), invite: function () { self.inviteFriend(f); } }; });
    V.hasFriends = V.friends.length > 0;
    var isFr = function (n) { return P.friends.some(function (f) { return f.name === n; }); };
    var recAll = P.recent.filter(function (r) { return !isFr(r.name); });
    V.recentCount = recAll.length; V.recentMore = recAll.length > 6; V.recentMoreLabel = S.allRecent ? 'Show less' : 'Show all ' + recAll.length;
    var POOL = WORLD.map(function (w) { return { name: w.user, cc: w.cc }; }).concat(SLO_NAMES.map(function (n) { return { name: n, cc: 'SI' }; })).concat(P.recent.map(function (r) { return { name: r.name, cc: r.cc }; }));
    var seenN = {}; POOL = POOL.filter(function (x) { if (seenN[x.name] || x.name === P.name) return false; seenN[x.name] = 1; return true; });
    var fq = String(S.fq || '').trim().toLowerCase();
    var mkP = function (x, note) { var added = isFr(x.name); return { name: x.name, flag: FLAGS[x.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(x.name).bg], when: note, added: added, canAdd: !added, add: function () { self.addFriend(x); } }; };
    V.fq = S.fq || ''; V.hasQuery = fq.length >= 2;
    V.found = V.hasQuery ? POOL.filter(function (x) { return x.name.toLowerCase().indexOf(fq) >= 0; }).slice(0, 8).map(function (x) { return mkP(x, CC_NAME[x.cc] || ''); }) : [];
    V.noFound = V.hasQuery && !V.found.length;
    var sugg = [], sseen = {};
    P.friends.forEach(function (f) { for (var k = 0; k < 2; k++) { var x = POOL[(hashStr(f.name) + k * 7) % POOL.length]; if (x && !isFr(x.name) && !sseen[x.name] && x.name !== f.name) { sseen[x.name] = 1; sugg.push(mkP(x, 'Friend of ' + f.name)); } } });
    V.suggest = sugg.slice(0, 5); V.hasSuggest = V.suggest.length > 0;
    V.recent = recAll.slice(0, S.allRecent ? 50 : 6).map(function (r) { return { name: r.name, flag: FLAGS[r.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(r.name).bg], when: 'Played ' + fmtAgo(now - r.at), add: function () { self.addFriend(r); } }; });
    V.hasRecent = V.recent.length > 0;

    // onboarding
    var O = S.ob; if (!O.look) O.look = Object.assign({}, P.look);
    V.showOnboard = !!O.open;
    var obInitial = (String(O.name || '').trim().charAt(0) || '?').toUpperCase();
    V.ob = { title: O.edit ? 'Edit profile' : 'Welcome to BRAINBOLT', sub: O.edit ? 'Change how others see you in duels.' : 'Pick a name and a face and you’re in. No sign-up needed.',
      err: O.err || '', hasErr: !!O.err, nameLocked: O.edit && this.renameDaysLeft() > 0, nameHint: O.edit ? (this.renameDaysLeft() > 0 ? 'You can change your username again in ' + this.renameDaysLeft() + ' days.' : 'You can change your username once every 30 days.') : 'This is your username — friends find you with it.',
      name: O.name, nameShown: String(O.name || '').trim() || 'Your name', initial: obInitial, avCls: AVS[O.look.bg], cta: O.edit ? 'Save' : 'Let’s play', canCancel: !!O.edit,
      onName: function (e) { if (O.edit && self.renameDaysLeft() > 0) return; self.setState({ ob: Object.assign({}, self.state.ob, { err: '', name: String(e && e.target ? e.target.value : '').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 16) }) }); },
      shuffle: function () { self.setState({ ob: Object.assign({}, self.state.ob, { name: randomNick() }) }); },
      save: function () { self.saveProfile(); }, cancel: function () { self.setState({ ob: Object.assign({}, self.state.ob, { open: false }) }); },
      look: O.look, randomize: function () { var lk = lookFromSeed(Math.random()); self.setState({ ob: Object.assign({}, self.state.ob, { look: lk }) }); },
      parts: LOOK_KEYS.map(function (k) { var list = FACE[k[1]], cur = O.look[k[0]] || 0, n = list.length; var mk = function (d) { return function () { var pt = {}; pt[k[0]] = (cur + d + n) % n; self.obLook(pt); }; }; return { label: k[2], value: list[cur].n, prev: mk(-1), next: mk(1), prevAria: 'Previous ' + k[2].toLowerCase(), nextAria: 'Next ' + k[2].toLowerCase() }; }),
      swatchRows: [['skin', FACE.skins, 'Skin'], ['hc', FACE.hairColors, 'Hair color'], ['bg', AVS.map(function (a, i) { return { n: BG_NAMES[i], c: 'var(--' + a + ')' }; }), 'Background']].map(function (r) { return { label: r[2], items: r[1].map(function (it, i) { var on = (O.look[r[0]] || 0) === i; return { name: it.n, c: it.c, on: on, cls: 'swb' + (on ? ' on' : ''), pick: function () { var pt = {}; pt[r[0]] = i; self.obLook(pt); } }; }) }; }),
      countries: COUNTRIES.map(function (c) { return { name: c.name, flag: FLAGS[c.cc], on: O.cc === c.cc, cls: 'cc-opt' + (O.cc === c.cc ? ' on' : ''), pick: function () { self.setState({ ob: Object.assign({}, self.state.ob, { cc: c.cc }) }); } }; }) };

    // cpu sheet
    var C0 = S.cpu;
    V.showCpu = !!C0.open;
    V.cpu = { sizes: [2, 3, 4].map(function (n) { return { label: n + ' players', on: C0.n === n, cls: 'seg-b' + (C0.n === n ? ' on' : ''), pick: function () { self.setState({ cpu: Object.assign({}, self.state.cpu, { n: n }) }); } }; }),
      levels: ['easy', 'normal', 'hard'].map(function (l) { return { label: LEVEL_WORD[l], on: C0.lvl === l, cls: 'seg-b' + (C0.lvl === l ? ' on' : ''), pick: function () { self.setState({ cpu: Object.assign({}, self.state.cpu, { lvl: l }) }); } }; }),
      hint: (C0.lvl === 'easy' ? 'Easy computer players answer slowly and get about half right.' : C0.lvl === 'hard' ? 'Hard computer players answer fast and rarely miss.' : 'Normal computer players get about two in three right.') + (this.topicPick ? ' Topic: ' + topicById(this.topicPick).name + '.' : ' Random topic you follow.') + (S.mode === 'extreme' && C0.n !== 2 ? ' Floor duel is for 2 players — this will be a quiz table.' : '') };

    // lobby
    var L = this.lobby;
    V.modeBadge = this.chaos ? 'SPEED ×2 XP' : (g && S.screen === 'game' ? g.mode : S.mode) === 'extreme' ? 'FLOOR DUEL' : 'DUEL';
    V.modeBadgeCls = this.chaos ? 'xm-badge chaos-badge' : V.modeBadge === 'FLOOR DUEL' ? 'xm-badge' : 'cl-badge';
    V.lb = { dots: GLOBE_DOTS, pins: [], seats: [], searching: false, full: false };
    if (L) {
      var el = L.frozenEl != null ? L.frozenEl : Math.min(L.limit, now - L.t0), left = Math.max(0, L.limit - el);
      var filled = L.slots.filter(function (x) { return !!x; }).length, dots = GLOBE_DOTS.slice();
      L.slots.forEach(function (s) { if (s && s.kind === 'human') { dots.push({ x: s.gx, y: s.gy, dl: 0, cls: 'gdot hit' }); V.lb.pins.push({ x: s.gx, y: s.gy, label: s.name }); } });
      var seats = [{ cls: 'lseat you', avCls: mp.av, initial: mp.initial, name: mp.name + ' (you)', sub: 'Lv ' + li.level + ' · ' + lg.n, hasFlag: true, flag: mp.flag, isBot: false }];
      L.slots.forEach(function (s, i) {
        if (!s) seats.push({ cls: 'lseat search', avCls: 'av-search', initial: '', name: 'Searching…', sub: 'Seat ' + (i + 2), hasFlag: false, isBot: false });
        else if (s.kind === 'bot') seats.push({ cls: 'lseat bot', avCls: s.av, look: s.look, initial: s.initial, name: s.name, sub: (s.persona ? s.persona.title : 'Computer') + ' · ' + LEVEL_WORD[s.lvl || 'normal'], hasFlag: false, isBot: true });
        else seats.push({ cls: 'lseat found', avCls: s.av, initial: s.initial, name: s.name, sub: s.country + ' · Lv ' + s.level, flag: s.flag, hasFlag: true, isBot: false });
      });
      V.lb = { dots: dots, pins: V.lb.pins, seats: seats, searching: !L.done, full: !!L.full,
        title: L.full ? 'Opponent found!' : this.chaos ? 'Speed Weekend: finding an opponent' : 'Finding an opponent worldwide',
        sub: L.full ? 'Get ready — first question coming up.' : '1 vs 1 · ' + (this.chaos ? CFG.events.chaosTimer + ' s per question' : xm ? 'Floor duel' : 'Duel') + ' · ' + (this.topicPick ? topicById(this.topicPick).name : 'random topic you follow') + ' · ' + lg.n + ' league',
        scan: SCAN[L.scan % SCAN.length], secs: L.done ? '0' : String(Math.ceil(left / 1000)), dash: (163.4 * (1 - left / L.limit)).toFixed(1),
        filledLabel: filled ? 'Opponent found' : 'Searching…',
        cdText: L.done ? (L.withBots ? 'A computer player took the seat.' : 'Your opponent is here.') : 'If nobody turns up in ' + Math.round(L.limit / 1000) + ' seconds, a computer player takes the seat.',
        fullSub: L.withBots ? 'A computer player took the seat. Let’s go!' : 'Your opponent is here. Let’s go!' };
    }

    // cup
    var CU = this.cup;
    if (CU) {
      var pv2 = function (pr, wins, isW, meRow) { return { name: pr.kind === 'you' ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, flag: pr.flag, hasFlag: !!pr.flag, wins: wins + (wins === 1 ? ' win' : ' wins'), cls: 'cp' + (isW ? ' win' : '') + (meRow ? ' me' : '') }; };
      var stageTxt = { r1: 'Round 1 — win 2 quizzes at your table to reach the final.', final: 'You’re in the final! First to 2 wins takes the cup.', out: 'Knocked out at your table. The final is being played.', done: CU.champion ? (CU.champion.kind === 'you' ? (CU.live ? 'You are the champion! +500 coins · +300 XP' : 'You won the practice cup! Rewards are for the live Saturday cup.') : CU.champion.name + ' wins the cup.') : '' };
      V.cup = { liveCls: EV.cupLive ? 'live-tag' : 'cl-badge', liveLabel: EV.cupLive ? 'Live tonight' : 'Practice cup', canStory: CU.stage === 'done' && CU.champion && CU.champion.kind === 'you', status: stageTxt[CU.stage],
        tables: CU.tables.map(function (t, ti) { return { id: t.id, cls: 'ctab' + (ti === 0 ? ' mine' : '') + (t.winner >= 0 ? ' done' : ''), state: t.winner >= 0 ? 'Winner: ' + t.players[t.winner].name : ti === 0 ? 'Game ' + (t.wins.reduce(function (a, b) { return a + b; }, 0) + 1) : 'Playing…',
          players: t.players.map(function (p, i) { return pv2(p, t.wins[i], t.winner === i, p.kind === 'you'); }) }; }),
        finalCls: 'ctab final' + (CU.stage === 'final' ? ' mine' : '') + (CU.stage === 'done' ? ' done' : ''),
        finalState: CU.stage === 'done' ? 'Champion: ' + CU.champion.name : CU.final ? 'Game ' + (CU.final.wins.reduce(function (a, b) { return a + b; }, 0) + 1) : 'Waiting for table winners',
        finalPlayers: CU.final ? CU.final.players.map(function (p, i) { return pv2(p, CU.final.wins[i], CU.final.winner === i, p.kind === 'you'); }) : [0, 1, 2, 3].map(function (i) { return { name: 'Winner of table ' + 'ABCD'.charAt(i), initial: '?', avCls: 'av-search', hasFlag: false, wins: '', cls: 'cp tbd' }; }),
        canPlay: CU.stage === 'r1' || CU.stage === 'final', playLabel: CU.stage === 'final' ? 'Play the final' : 'Play table A · game ' + (CU.tables[0].wins.reduce(function (a, b) { return a + b; }, 0) + 1),
        canWatch: CU.stage === 'out', isDone: CU.stage === 'done' };
    }

    // room
    var R = S.room, code = R.code, tiles = [];
    for (var ci = 0; ci < code.length; ci++) tiles.push(code[ci] === '-' ? { c: '–', cls: 'tile dash', d: 0 } : { c: code[ci], cls: 'tile ' + TILE_CC[tiles.length % 4], d: ci * 70 });
    var posBy = { 2: ['p-b', 'p-t'], 3: ['p-b', 'p-l', 'p-r'], 4: ['p-b', 'p-l', 'p-t', 'p-r'] }[R.size];
    V.rm = { host: R.tab === 'host', join: R.tab === 'join', hostCls: 'tab' + (R.tab === 'host' ? ' on' : ''), joinCls: 'tab' + (R.tab === 'join' ? ' on' : ''),
      tiles: tiles, codeAria: 'Room code: ' + code.split('').join(' '), copyD: R.copied === 'ok' ? IC.check : IC.copy, copyLabel: R.copied === 'ok' ? 'Invite copied' : 'Copy invite',
      copyHint: R.copied === 'fail' ? "Couldn't copy — send the code to your friends yourself." : 'Send the code to your friends — they join your table with it.',
      seats: posBy.map(function (pz, i) { var gst = (R.guests || [])[i - 1]; if (i > 0 && gst) return { cls: 'rt-seat ' + pz + (gst.status === 'joined' ? ' ready' : ' invited'), empty: false, filled: true, name: gst.name, avCls: AVS[lookFromSeed(gst.name).bg], sub: gst.status === 'joined' ? 'Ready · simulated' : gst.status === 'notified' ? 'Offline · notified' : 'Invited · waiting…' }; return i === 0 ? { cls: 'rt-seat ' + pz + ' ready', empty: false, filled: true, name: mp.name, avCls: mp.av, look: mp.look, sub: 'Host' } : { cls: 'rt-seat empty ' + pz, empty: true, filled: false, name: 'Open seat', sub: 'Waiting for a friend' }; }),
      countLabel: '1 of ' + R.size,
      sizes: [2, 3, 4].map(function (n) { return { label: String(n), on: R.size === n, cls: 'seg-b' + (R.size === n ? ' on' : ''), aria: n + ' players', pick: function () { self.setRoom({ size: n }); } }; }),
      clsClassic: 'seg-b' + (xm ? '' : ' on'), clsExtreme: 'seg-b' + (xm ? ' on xon' : ''), joinCode: R.joinCode, joinMsg: R.joinMsg, hasMsg: !!R.joinMsg };

    // overlays
    V.showShare = !!this.share;
    if (this.share) { var sh = this.share; V.share = { cls: 'scard ' + sh.cls, kicker: sh.k, big: sh.big, sub: sh.sub, c1: sh.c1, c2: sh.c2, hint: S.shareMsg || 'On your phone, pick Instagram or Facebook → Story. On a computer the image is saved.', copyLabel: 'Save image' }; }
    else V.share = { c1: fakeCard('coral', 'num', 1), c2: fakeCard('coral', 'num', 1) };
    V.showLevelUp = !!this.lvUp && !this.ad; V.lv = this.lvUp || {};
    V.hasToast = !!this.toastText; V.toast = this.toastText;
    V.hasAd = !!this.ad;
    if (this.ad) {
      var A = this.ad, aleft = A.frozenLeft != null ? A.frozenLeft : Math.max(0, A.secs - (Date.now() - A.t0) / 1000);
      V.ad = { pct: Math.round(100 * (1 - aleft / A.secs)), secsLabel: A.done ? 'Done' : Math.ceil(aleft) + ' s',
        kicker: A.kind === 'pre' ? 'While we find your opponent' : A.kind === 'post' ? 'Between games' : 'Reward ad',
        spec: A.kind === 'reward' ? 'Rewarded video · ' + A.secs + ' s' : 'Video ad · 16:9 · ' + A.secs + ' s · not skippable',
        note: A.kind === 'pre' ? 'The search keeps running in the background — your seat is safe.' : A.kind === 'post' ? 'Both players watch at the same time, then the next game starts together.' : A.done ? 'Thanks for watching!' : 'Watch to the end to get +' + A.coins + ' coins.',
        canClaim: A.kind === 'reward' && A.done, claimLabel: 'Claim +' + A.coins + ' coins',
        canClose: A.kind === 'reward' && !A.done, closeLabel: 'No thanks' };
      var F = A.fill || { src: 'google', test: true, slot: '' };
      V.ad.isDirect = F.src === 'direct'; V.ad.isGoogle = F.src === 'google'; V.ad.isHouse = F.src === 'house';
      if (F.src === 'direct') { V.ad.img = F.c.img; V.ad.adv = 'Sponsored · ' + (F.c.adv || 'Partner'); V.ad.cta = (F.c.cta || 'Learn more') + ' ↗'; V.ad.tag = 'Sponsored'; }
      else if (F.src === 'google') { V.ad.tag = 'Ad'; V.ad.gLabel = 'Google ' + (A.kind === 'reward' ? 'rewarded' : 'interstitial') + (F.test ? ' · TEST MODE' : ''); V.ad.gSlot = F.slot ? 'Slot ' + F.slot : 'No slot ID yet — Google picks a default'; }
      else { V.ad.tag = 'BRAINBOLT'; V.ad.houseT = 'Season pass is live'; V.ad.houseS = 'Unlock animated tables and card backs in the shop.'; }
    } else V.ad = {};
    V.set.music = 'set-row' + (S.music ? ' on' : ''); V.musicOn = !!S.music;
    var adsLeft = this.adsLeftToday();
    V.shopAds = { rewardSub: adsLeft ? adsLeft + ' of ' + REWARD_PER_DAY + ' left today' : 'Back tomorrow', canReward: adsLeft > 0, noReward: adsLeft <= 0,
      noAdsTitle: P.noAds ? 'Ads removed' : 'Remove ads', noAdsSub: P.noAds ? 'No ads before or between games. Reward ads stay optional.' : 'No ads before or between games · price set at launch',
      noAdsBtn: P.noAds ? 'Undo (demo)' : 'Simulate purchase' };
    V.exitText = this.source === 'online' ? 'Leaving counts as a loss: −' + CFG.rules.exitLp + ' league points.' : this.source === 'cup' ? 'Leaving knocks you out of the cup.' : 'This game won’t count.';
    V.showRules = !!S.rules;
    V.hasReport = !!S.report; var RP = S.report || {};
    V.rpt = { q: RP.text, cantSend: !RP.reason };
    V.reasons = [['wrong', 'The answer is wrong'], ['unclear', 'Question is unclear'], ['typo', 'Typo or spelling'], ['offensive', 'Offensive'], ['outdated', 'Out of date']].map(function (x) { return { label: x[1], cls: 'reason' + (RP.reason === x[0] ? ' on' : ''), on: RP.reason === x[0], pick: function () { self.setState({ report: Object.assign({}, self.state.report, { reason: x[0] }) }); } }; });
    V.ruleCards = []; var _unused = [
      { c: fakeCard('violet', 'skip'), t: 'Skip', d: 'The next player loses their turn.' },
      { c: fakeCard('teal', 'rev'), t: 'Reverse', d: 'Direction flips. With two players it works as a skip.' },
      { c: fakeCard('coral', 'd2'), t: '+2', d: 'The next player draws 2 and loses their turn.' },
      { c: fakeCard(null, 'wild'), t: 'Wild', d: 'Pick the next color. Playable any time.' },
      { c: fakeCard(null, 'w4'), t: '+4', d: 'Pick a color; the next player draws 4 and loses their turn. Only when you have no card of the active color.' }
    ];
    V.colorKey = OPT_C.map(function (c) { return { cls: 'c-' + c, d: SHAPES[SHAPE_OF[c]], name: COLOR_NAME[c], shape: SHAPE_NAME[c] }; });

    // game
    V.ghosts = []; for (var gi = 0; gi < 14; gi++) V.ghosts.push({ id: 'tw-ghost-' + gi });
    V.seats = []; V.hand = []; V.under = []; V.top = fakeCard('coral', 'num', 0); V.topRot = 0;
    V.hasBanner = false; V.picking = false; V.hasResult = false; V.showExit = false; V.pending = false; V.hasMulti = false; V.hasRematch = false;
    V.hasTwistBtn = false; V.hasCatch = false; V.hasChain = false; V.hasSecs = false; V.tPct = 0; V.tbarCls = 'tbar idle'; V.tFillCls = '';
    V.res = { rows: [], quests: [] }; V.rlog = []; V.hasRlog = false; V.confetti = []; V.hasConfetti = false; V.fireworks = []; V.hasFireworks = false; V.coinsFx = []; V.hasCoinsFx = false; V.coach = { show: false }; V.rp = this.replayView(); V.rpNone = !V.rp.has; V.colorChoices = []; V.rmList = [];
    V.gSim = false; V.gCupTag = false; V.emoteOpen = !!S.emoteOpen; V.meHasEmote = false; V.moreL = false; V.moreR = false;
    V.emoteList = EMOTES.filter(function (e2) { return P.owned.emote.indexOf(e2.id) >= 0; }).map(function (e2) { return { text: e2.t, send: function () { self.sendEmote(e2.t); } }; });
    V.q = {}; V.opts = []; V.qPlayers = []; V.fl = {};
    if (g) {
      V.gSim = this.source === 'online' || this.source === 'cup';
      if (this.source === 'cup' && this.cup) { var CT = this.cupTable(); V.gCupTag = true; V.cupTagLabel = (this.cup.stage === 'final' ? 'Final' : 'Table ' + CT.id) + ' · ' + CT.wins.join('–'); }
      V.isQuiz = g.kind === 'quiz'; V.isFloor = g.kind === 'floor';
      var gt = topicById(g.tid);
      V.qPlayers = g.scores.map(function (sc, p) { var pr = self.pf(p), em = self.emo[p], answered = g.kind === 'quiz' && g.phase === 'q' && g.picks[p] != null, rev = g.kind === 'quiz' && g.phase === 'reveal';
        return { name: p === 0 ? pr.name : pr.name, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag && p > 0, isBot: pr.kind === 'bot', score: g.kind === 'floor' ? g.rights[p] : sc, cls: 'qp' + (p === 0 ? ' qme' : '') + (answered ? ' qdone' : '') + (g.kind === 'floor' && g.turn === p && g.phase !== 'over' ? ' qturn' : '') + (g.winner === p ? ' qwin' : ''),
          answered: answered, gain: rev && g.last[p] > 0 ? '+' + g.last[p] : '', hasGain: rev && g.last[p] > 0, miss: rev && !(g.last[p] > 0), hasEmote: !!em, emote: em ? em.text : '',
          clock: g.kind === 'floor' ? g.clocks[p].toFixed(1) : '', clockPct: g.kind === 'floor' ? Math.round(100 * g.clocks[p] / CFG.rules.floorSec) : 0, low: g.kind === 'floor' && g.clocks[p] < 5 }; });
      V.qPlayersCls = 'qplayers n' + g.n;
      if (g.kind === 'quiz') {
        var Q = g.qs[Math.min(g.i, g.qs.length - 1)], left = g.frozenLeft != null ? g.frozenLeft : g.phase === 'q' ? Math.max(0, g.sec - (Date.now() - g.t0) / 1000) : g.phase === 'intro' ? g.sec : 0, rev = g.phase === 'reveal', last = g.i === g.qs.length - 1 && CFG.rules.lastDouble;
        var streak = 0; for (var li2 = g.log.length - 1; li2 >= 0 && g.log[li2].ok; li2--) streak++;
        V.q = { topic: gt.name, round: 'Question ' + Math.min(g.i + 1, g.qs.length) + ' of ' + g.qs.length, intro: g.phase === 'intro', showQ: g.phase !== 'intro', last: last, introBig: last ? 'Last question' : 'Question ' + (g.i + 1), introSub: last ? 'Double points!' : gt.name, introCard: qCard(last ? 'amber' : OPT_C[g.i % 4], last ? '×2' : String(g.i + 1)),
          text: g.audio ? 'Which piece is this?' : Q.q, audio: !!g.audio, secs: Math.ceil(left), ring: (163.4 * (1 - left / g.sec)).toFixed(1), ringCls: 'ring-t' + (left < 3.5 && g.phase === 'q' ? ' low' : '') + (rev ? ' done' : ''),
          cardCls: 'qcard' + (rev ? (g.last[0] > 0 ? ' ok' : ' no') : '') + (last ? ' last' : ''), combo: rev && streak >= 2 && g.log.length && g.log[g.log.length - 1].ok, comboLabel: streak + ' in a row!',
          dots: g.qs.map(function (x, i) { var l = g.log[i]; return { cls: 'qdot' + (i === g.i && !rev ? ' cur' : '') + (l ? (l.ok ? ' ok' : ' no') : '') }; }),
          status: g.phase === 'q' ? (g.picks[0] != null ? 'Locked in — waiting for the others' : 'Faster answers score more') : rev ? (g.last[0] > 0 ? 'Right! +' + g.last[0] : g.picks[0] == null ? 'Time’s up' : 'Not this time') : '' };
        V.opts = Q.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (rev) { if (i === Q.right) cls += ' right'; else if (i === g.picks[0]) cls += ' wrong'; else cls += ' dim'; } else if (i === g.picks[0]) cls += ' picked'; else if (g.picks[0] != null) cls += ' dim';
          var who = []; if (rev) for (var p = 0; p < g.n; p++) if (g.picks[p] === i) { var pr = self.pf(p); who.push({ name: pr.name, avCls: pr.av, look: pr.look }); }
          return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: rev || g.picks[0] != null || g.phase !== 'q', who: who, hasWho: who.length > 0, aria: 'Answer ' + (i + 1) + ': ' + o }; });
        V.showTip = S.tip && g.i === 0 && g.phase === 'q' && this.source !== 'cup';
      } else {
        var myT = g.turn === 0, fl2 = g.flash, fq = g.q || { q: '', opts: [] };
        V.fl = { topic: gt.name, text: fq.q, myTurn: myT, turnLabel: g.phase === 'over' ? (g.loser === 0 ? 'Your clock ran out' : this.pf(1).name + '’s clock ran out') : myT ? 'Your turn — answer!' : this.pf(1).name + ' is answering…',
          hasFlash: !!fl2, flashCls: fl2 ? 'fflash ' + (fl2.ok ? 'ok' : 'no') : '', flashT: fl2 ? (fl2.ok ? (fl2.who === 0 ? 'Correct — over to ' + this.pf(1).name : this.pf(1).name + ' got it — your turn') : (fl2.who === 0 ? 'Wrong — −' + CFG.rules.floorPenalty + ' s' : this.pf(1).name + ' missed — −' + CFG.rules.floorPenalty + ' s')) : '',
          canPass: myT && g.phase === 'q', passLabel: 'Pass (−' + CFG.rules.floorPenalty + ' s)', rule: 'A right answer hands the clock to your opponent. Wrong or pass costs ' + CFG.rules.floorPenalty + ' s. First clock to zero loses.' };
        V.opts = fq.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (fl2 && g.picked === i) cls += fl2.ok ? ' right' : ' wrong'; else if (!myT || fl2) cls += ' dim'; return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: !myT || g.phase !== 'q', who: [], hasWho: false, aria: 'Answer ' + (i + 1) + ': ' + o }; });
      }
      V.meHasEmote = !!this.emo[0]; V.meEmote = this.emo[0] ? this.emo[0].text : '';
      V.hasResult = !!this.result;
      if (this.result) {
        V.res = this.result; V.res.canDouble = !this.result.doubled && adsLeft > 0 && this.result.coins > 0; V.res.doubleLabel = '+' + this.result.coins + ' coins · watch ad'; var FXV = this.fxView(P.eq.fx || 'confetti', this.result.w === 0 && m); V.hasConfetti = FXV.hasConfetti; V.confetti = FXV.confetti; V.fireworks = FXV.fireworks; V.hasFireworks = FXV.hasFireworks; V.coinsFx = FXV.coins; V.hasCoinsFx = FXV.hasCoins;
        V.res.notTut = !this.result.tutorial;
        var RS = this.result; RS.reported = RS.reported || {};
        V.rlog = (RS.log || []).map(function (l) { return { q: l.q, a: l.a, mine: l.mine == null ? 'No answer' : l.mine, ok: !!l.ok, no: !l.ok, cls: 'rl' + (l.ok ? ' ok' : ' no'), pts: l.mp != null ? (l.mp ? '+' + l.mp : '0') : (l.ok ? '✓' : '✗'), reported: !!RS.reported[l.id], canReport: !RS.reported[l.id], report: function () { self.reportQ(l.id, l.q); } }; });
        V.hasRlog = V.rlog.length > 0; var sugg = (this.players || []).filter(function (pr) { return pr.kind === 'human' && !P.friends.some(function (f) { return f.name === pr.name; }); })[0];
        V.res.hasSuggest = !!sugg && !this.result.tutorial; if (sugg) { V.res.suggest = { name: sugg.name, look: sugg.look, avCls: sugg.av, text: 'You played with ' + sugg.name, add: function () { self.addFriend({ name: sugg.name, cc: (WORLD.filter(function (w) { return w.user === sugg.name; })[0] || {}).cc }); } }; }
        var CUx = this.cup, more = this.source === 'cup' && CUx && (CUx.stage === 'r1' || CUx.stage === 'final') && this.cupTable().winner < 0;
        V.resPrimaryLabel = this.source === 'tutorial' ? 'Create your profile' : this.source === 'online' ? 'Rematch' : this.source === 'cup' ? (more ? 'Next game' : 'View bracket') : 'Play again';
        V.resHomeLabel = this.source === 'cup' ? 'Back to the cup' : 'Home';
      }
      V.hasRematch = !!this.rematch;
      if (this.rematch) V.rmList = this.rematch.list.map(function (it) { var pr = self.pf(it.p); return { name: pr.name, initial: pr.initial, avCls: pr.av, label: it.status === 'wait' ? 'Waiting…' : it.status === 'yes' ? 'Accepted' : 'Left — finding someone new', cls: 'rm-st ' + it.status }; });
      V.showExit = !!S.exit;
    }
    this.attachFaces(V);
    return V;
  }
  lookFor(name) {
    var n = String(name || '').replace(/ \(you\)$/, '');
    if (n === this.prof.name) return this.prof.look;
    for (var i = 0; i < PERSONAS.length; i++) if (PERSONAS[i].name === n) return PERSONA_LOOK[PERSONAS[i].id];
    return lookFromSeed(n);
  }
  attachFaces(V) {
    var self = this, seen = [];
    var walk = function (o, d) {
      if (!o || typeof o !== 'object' || d > 6 || seen.indexOf(o) >= 0) return;
      seen.push(o);
      if (Array.isArray(o)) { o.forEach(function (x) { walk(x, d + 1); }); return; }
      if (o.avCls !== undefined && !o.face) o.face = o.avCls === 'av-search' || o.empty ? faceView(null) : faceView(o.look || self.lookFor(o.name));
      for (var k in o) if (k !== 'face' && o[k] && typeof o[k] === 'object' && !(o[k] instanceof Node)) walk(o[k], d + 1);
    };
    walk(V, 0);
  }
  seasonDaysLeft() { var dn = dayNum(this.now()); return 28 - (((dn - SEASON_EPOCH) % 28) + 28) % 28; }
  boardView(which, now) {
    var self = this, P = this.prof, wk = weekNum(now), r = TW.rng(wk * 13 + (which === 'world' ? 1 : which === 'slo' ? 2 : 3));
    var dow = new Date(now).getDay(), frac = (((dow + 6) % 7) + new Date(now).getHours() / 24 + 0.3) / 7;
    var mp = this.meProfile(), rows = [];
    var mk = function (name, flag, av, score) { return { name: name, flag: flag, hasFlag: !!flag, av: av, score: score }; };
    if (which === 'friends') (P.friends.length ? P.friends.map(function (f) { return f.name; }) : FRIEND_NAMES).forEach(function (n, i) { rows.push(mk(n, FLAGS.SI, AVS[(i + 2) % 8], Math.round((200 + r() * 1400) * frac))); });
    else if (which === 'slo') for (var i = 0; i < 24; i++) rows.push(mk(SLO_NAMES[i % SLO_NAMES.length], FLAGS.SI, AVS[i % 8], Math.round((300 + 2600 * Math.pow(r(), 1.6)) * frac)));
    else for (var j = 0; j < 24; j++) { var w = WORLD[(j * 7) % WORLD.length]; rows.push(mk(w.user, FLAGS[w.cc], AVS[j % 8], Math.round((500 + 4200 * Math.pow(r(), 1.8)) * frac))); }
    rows.push({ name: mp.name + ' (you)', flag: mp.flag, hasFlag: true, av: mp.av, score: P.week.score, me: true });
    rows.sort(function (a, b) { return b.score - a.score; });
    var meIdx = rows.findIndex(function (x) { return x.me; });
    var show = rows.slice(0, 10).map(function (x, k) { return Object.assign({ rank: k + 1 }, x); });
    if (meIdx >= 10) show.push(Object.assign({ rank: meIdx + 1 }, rows[meIdx]));
    var nextMon = new Date(now); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return { resetIn: fmtLeft(nextMon - now),
      tabs: [['friends', 'Friends'], ['slo', 'Slovenia'], ['world', 'World']].map(function (t) { return { label: t[1], on: which === t[0], cls: 'seg-b' + (which === t[0] ? ' on' : ''), go: function () { self.setState({ board: t[0] }); } }; }),
      rows: show.map(function (x) { return { rank: x.rank, name: x.name, initial: x.name.charAt(0).toUpperCase(), avCls: x.av, flag: x.flag, hasFlag: x.hasFlag, score: fmtNum(x.score) + ' pts', cls: 'brow' + (x.me ? ' me' : '') + (x.rank <= 3 ? ' top' + x.rank : '') }; }) };
  }
  hofView(now) {
    var P = this.prof, wk = weekNum(now), out = [], mine = {};
    P.hof.forEach(function (h) { mine[weekNum(h.dn * 864e5)] = h; });
    for (var i = 1; i <= 5; i++) {
      var w = wk - 7 * i + 5, r = TW.rng(w), h = mine[weekNum((w) * 864e5)];
      var d = new Date(w * 864e5), when = d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].at(d.getUTCMonth());
      if (h) out.push({ when: when, name: h.me ? P.name + ' (you)' : h.name, initial: (h.me ? P.name : h.name).charAt(0).toUpperCase(), avCls: h.me ? AVS[P.av] : (h.av || AVS[2]), flag: h.me ? FLAGS[P.cc] : h.flag, hasFlag: true, cls: 'brow' + (h.me ? ' me' : '') });
      else { var x = WORLD[Math.floor(r() * WORLD.length)]; out.push({ when: when, name: x.user, initial: x.user.charAt(0), avCls: AVS[Math.floor(r() * 8)], flag: FLAGS[x.cc], hasFlag: true, cls: 'brow' }); }
    }
    return out;
  }
}

export default Component;
