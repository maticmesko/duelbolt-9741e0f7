// @ts-nocheck
/* eslint-disable */
// Game: ported 1:1 from the DUELBOLT prototype (main.js). Same rules and numbers; do not "clean up".
import * as React from "react";
import { AppView } from "./views";
import * as net from "./net";
import { voltWinter } from "./volt";
import "./perf";

/* v5e: the sticker wordmark for story images; loaded when a share card opens, drawn if ready (else the old text logo) */
var BRAND_IMG = null;
function brandImg() { if (typeof Image === 'undefined') return null; if (!BRAND_IMG) { BRAND_IMG = new Image(); BRAND_IMG.src = '/brand/wordmark.png'; } return BRAND_IMG; }

/* ---------- topics (meta only: the questions live on the server; n = how many, until the live counts load) ---------- */
var TOPICS = [
  { id: 'capitals', name: 'World Capitals', cat: 'Geography', hue: 'blue', ic: 'globe', n: 12 },
  { id: 'geo', name: 'Geography', cat: 'Geography', hue: 'mint', ic: 'mountain', n: 12 },
  { id: 'space', name: 'Space', cat: 'Science', hue: 'violet', ic: 'planet', n: 12 },
  { id: 'body', name: 'Human Body', cat: 'Science', hue: 'coral', ic: 'heart', n: 12 },
  { id: 'animals', name: 'Animals', cat: 'Nature', hue: 'mint', ic: 'paw', n: 12 },
  { id: 'football', name: 'Football', cat: 'Sport', hue: 'mint', ic: 'ball', n: 12 },
  { id: 'olympics', name: 'Olympics', cat: 'Sport', hue: 'amber', ic: 'rings', n: 12 },
  { id: 'movies', name: 'Movies', cat: 'Film & TV', hue: 'coral', ic: 'film', n: 12 },
  { id: 'tv', name: 'TV Series', cat: 'Film & TV', hue: 'violet', ic: 'tv', n: 12 },
  { id: 'pop', name: 'Pop Music', cat: 'Music', hue: 'pink', ic: 'mic', n: 12 },
  { id: 'retro', name: '80s & 90s', cat: 'Music', hue: 'amber', ic: 'cassette', n: 12 },
  { id: 'history', name: 'History', cat: 'History', hue: 'amber', ic: 'column', n: 12 },
  { id: 'inventions', name: 'Inventions', cat: 'Science', hue: 'blue', ic: 'bulb', n: 12 },
  { id: 'food', name: 'Food & Drink', cat: 'Lifestyle', hue: 'coral', ic: 'cup', n: 12 },
  { id: 'art', name: 'Art', cat: 'Culture', hue: 'pink', ic: 'brush', n: 12 },
  { id: 'books', name: 'Literature', cat: 'Culture', hue: 'blue', ic: 'book', n: 12 },
  { id: 'games', name: 'Video Games', cat: 'Games', hue: 'violet', ic: 'pad', n: 12 },
  { id: 'science', name: 'Science', cat: 'Science', hue: 'mint', ic: 'atom', n: 12 },
  { id: 'words', name: 'Words & Languages', cat: 'Culture', hue: 'amber', ic: 'abc', n: 12 },
  { id: 'europe', name: 'Europe', cat: 'Geography', hue: 'blue', ic: 'flag', n: 12 },
  /* audio topics: tunes are synthesised in the browser (public-domain melodies) */
  { id: 'classical', name: 'Classical Tunes', cat: 'Music', hue: 'pink', ic: 'note', n: 10 },
  { id: 'folk', name: 'Folk Tunes', cat: 'Music', hue: 'amber', ic: 'note', n: 10 },
  { id: 'flags', name: 'Flags of the World', cat: 'Geography', hue: 'coral', ic: 'flag', n: 26 },
  { id: 'rivers', name: 'Rivers & Lakes', cat: 'Geography', hue: 'blue', ic: 'globe', n: 12 },
  { id: 'islands', name: 'Islands', cat: 'Geography', hue: 'mint', ic: 'globe', n: 12 },
  { id: 'mountains', name: 'Mountains', cat: 'Geography', hue: 'violet', ic: 'mountain', n: 12 },
  { id: 'usstates', name: 'US States', cat: 'Geography', hue: 'coral', ic: 'flag', n: 12 },
  { id: 'landmarks', name: 'Famous Landmarks', cat: 'Geography', hue: 'amber', ic: 'column', n: 12 },
  { id: 'chemistry', name: 'Chemistry', cat: 'Science', hue: 'mint', ic: 'atom', n: 12 },
  { id: 'physics', name: 'Physics', cat: 'Science', hue: 'blue', ic: 'atom', n: 12 },
  { id: 'dinosaurs', name: 'Dinosaurs', cat: 'Science', hue: 'mint', ic: 'paw', n: 12 },
  { id: 'weather', name: 'Weather & Climate', cat: 'Science', hue: 'blue', ic: 'globe', n: 12 },
  { id: 'math', name: 'Numbers & Math', cat: 'Science', hue: 'violet', ic: 'abc', n: 12 },
  { id: 'oceans', name: 'Oceans & Sea Life', cat: 'Nature', hue: 'blue', ic: 'paw', n: 12 },
  { id: 'birds', name: 'Birds', cat: 'Nature', hue: 'amber', ic: 'paw', n: 12 },
  { id: 'plants', name: 'Plants & Trees', cat: 'Nature', hue: 'mint', ic: 'paw', n: 12 },
  { id: 'pets', name: 'Cats & Dogs', cat: 'Nature', hue: 'coral', ic: 'paw', n: 12 },
  { id: 'tennis', name: 'Tennis', cat: 'Sport', hue: 'mint', ic: 'ball', n: 12 },
  { id: 'basketball', name: 'Basketball', cat: 'Sport', hue: 'coral', ic: 'ball', n: 12 },
  { id: 'f1', name: 'Formula 1', cat: 'Sport', hue: 'coral', ic: 'flag', n: 12 },
  { id: 'winter', name: 'Winter Sports', cat: 'Sport', hue: 'blue', ic: 'mountain', n: 12 },
  { id: 'cycling', name: 'Cycling', cat: 'Sport', hue: 'amber', ic: 'ball', n: 12 },
  { id: 'animated', name: 'Animated Films', cat: 'Film & TV', hue: 'amber', ic: 'film', n: 12 },
  { id: 'heroes', name: 'Superheroes', cat: 'Film & TV', hue: 'violet', ic: 'film', n: 12 },
  { id: 'sitcoms', name: 'Sitcoms', cat: 'Film & TV', hue: 'pink', ic: 'tv', n: 12 },
  { id: 'rock', name: 'Rock Legends', cat: 'Music', hue: 'coral', ic: 'mic', n: 12 },
  { id: 'hiphop', name: 'Hip-Hop', cat: 'Music', hue: 'violet', ic: 'mic', n: 12 },
  { id: 'eurovision', name: 'Eurovision', cat: 'Music', hue: 'pink', ic: 'mic', n: 12 },
  { id: 'instruments', name: 'Instruments', cat: 'Music', hue: 'amber', ic: 'note', n: 12 },
  { id: 'egypt', name: 'Ancient Egypt', cat: 'History', hue: 'amber', ic: 'column', n: 12 },
  { id: 'rome', name: 'Greece & Rome', cat: 'History', hue: 'coral', ic: 'column', n: 12 },
  { id: 'ww2', name: 'World War II', cat: 'History', hue: 'blue', ic: 'column', n: 12 },
  { id: 'explorers', name: 'Explorers', cat: 'History', hue: 'mint', ic: 'globe', n: 12 },
  { id: 'coffee', name: 'Coffee & Tea', cat: 'Lifestyle', hue: 'amber', ic: 'cup', n: 12 },
  { id: 'cars', name: 'Cars', cat: 'Lifestyle', hue: 'blue', ic: 'flag', n: 12 },
  { id: 'fashion', name: 'Fashion', cat: 'Lifestyle', hue: 'pink', ic: 'brush', n: 12 },
  { id: 'desserts', name: 'Desserts', cat: 'Lifestyle', hue: 'coral', ic: 'cup', n: 12 },
  { id: 'myth', name: 'Mythology', cat: 'Culture', hue: 'violet', ic: 'book', n: 12 },
  { id: 'architecture', name: 'Architecture', cat: 'Culture', hue: 'blue', ic: 'column', n: 12 },
  { id: 'boardgames', name: 'Board Games', cat: 'Games', hue: 'mint', ic: 'pad', n: 12 },
  { id: 'chess', name: 'Chess', cat: 'Games', hue: 'violet', ic: 'pad', n: 12 },
  { id: 'internet', name: 'Internet & Tech', cat: 'Tech', hue: 'blue', ic: 'bulb', n: 12 }
];
/* melodies: note names with octave, beat length (1 = quarter). '-' is a rest */
var TUNES = {
  ode: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2',
  elise: 'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5',
  hall: 'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:1 D#4:.5 B3:.5 D#4:1 D4:.5 A#3:.5 D4:1',
  nacht: 'G4 -:.5 D4:.5 G4 -:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5:2',
  cancan: 'C4 D4:.5 F4:.5 E4:.5 D4:.5 G4 G4 G4 A4:.5 E4:.5 F4 D4 D4 D4',
  morning: 'G4:.5 E4:.5 D4:.5 C4:.5 D4:.5 E4:.5 G4:.5 E4:.5 D4:.5 C4:.5 D4:.5 E4:.25 D4:.25 E4:.5 G4:.5 E4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 E4:.5 D4:.5 C4:2',
  habanera: 'D5:.75 C#5:.25 C5:.5 C5:.5 B4:.75 A#4:.25 A4:.5 A4:.5 G#4:.5 G4:.5 F4:.25 G4:.25 F4:.5 E4:1',
  lullaby: 'E4:.5 E4:.5 G4:1.5 E4:.5 E4:.5 G4:1.5 E4:.5 G4:.5 C5 B4:1 A4 A4 G4',
  wedding: 'C5:.5 F5:.75 F5:.25 F5 F5:.75 G5:.25 E5 E5:.75 F5:.25 D5 E5:.75 F5:.25 G5:2',
  turkish: 'B4:.25 A4:.25 G#4:.25 A4:.25 C5:1 D5:.25 C5:.25 B4:.25 C5:.25 E5:1 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:1',
  twinkle: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
  jingle: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:3',
  jacques: 'F4 G4 A4 F4 F4 G4 A4 F4 A4 A#4 C5:2 A4 A#4 C5:2',
  bday: 'C4:.75 C4:.25 D4 C4 F4 E4:2 C4:.75 C4:.25 D4 C4 G4 F4:2',
  green: 'A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4',
  mary: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2',
  susanna: 'C4:.5 D4:.5 E4 G4 G4:.75 A4:.25 G4 E4 C4:.75 D4:.25 E4 E4 D4 C4 D4:2',
  silent: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3',
  grace: 'D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:2 E4 D4:2',
  row: 'C4:1.5 C4:1.5 C4 D4:.5 E4:1.5 E4 D4:.5 E4 F4:.5 G4:3'
};

/* ---------- topic illustrations (drawn for DUELBOLT; 100×100) ---------- */
/* topic illustrations: the original DUELBOLT set (restored 17 Dec 2026, Matic prefers it) */
var ILLU = (function () {
  var W = '#F6F7FF', W2 = '#D9DDF2', K = '#0E1433', A = '#FFC447', CO = '#FF7A66', T = '#34D1BF', V = '#AC8FFF', S = 'rgba(14,20,51,.22)', P = '#FF8FC0', B = '#6FA8FF';
  var C = cpath, E = epath, R = rrpath;
  var gnd = function (w) { return [S, E(50, 88, w || 24, 4)]; };
  var spark = function (x, y, s, c) { return [c || A, '']; }, sparkOld = function (x, y, s, c) { return [c || A, 'M' + x + ' ' + (y - s) + 'L' + (x + s * .3) + ' ' + (y - s * .3) + 'L' + (x + s) + ' ' + y + 'L' + (x + s * .3) + ' ' + (y + s * .3) + 'L' + x + ' ' + (y + s) + 'L' + (x - s * .3) + ' ' + (y + s * .3) + 'L' + (x - s) + ' ' + y + 'L' + (x - s * .3) + ' ' + (y - s * .3) + 'Z']; };
  return {
    capitals: [gnd(30), [W2, R(22, 70, 56, 12, 2)], [W, R(26, 46, 48, 26, 1)], [K, R(31, 52, 5, 18, 1) + R(41, 52, 5, 18, 1) + R(54, 52, 5, 18, 1) + R(64, 52, 5, 18, 1)], [W, 'M30 46a20 18 0 0 1 40 0Z'], [W2, R(47, 18, 6, 12, 2)], ['s:' + K, 'M50 6v14', 3], [CO, 'M50 6h14l-3 4 3 4H50Z'], spark(80, 26, 5)],
    geo: [gnd(18), [W2, R(46, 74, 8, 10, 2)], [W2, 'M32 84h36v4H32Z'], [B, C(50, 46, 26)], [T, 'M34 34c6-4 12-2 14 4s-4 8-2 14-6 6-10 2-8-14-2-20zM58 30c6 0 12 4 14 10-4 2-8 0-10 4s-6 2-6-4 0-10 2-10zM58 58c4-2 10 0 10 6s-6 8-10 6-4-10 0-12z'], [K, 'M72 14c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z'], [CO, C(72, 25, 4)], spark(22, 24, 5)],
    space: [gnd(22), [A, C(50, 50, 22)], [K, E(43, 44, 4, 3) + E(58, 58, 5, 3) + E(54, 38, 3, 2)], ['s:' + W, 'M14 56c4 8 30 4 50-4s30-18 22-22c-3-1-8 0-12 1', 4], [A, 'M28 50a22 22 0 0 1 44 0c-6 4-14 6-22 6s-16-2-22-6z'], [K, E(43, 44, 4, 3) + E(54, 38, 3, 2)], spark(80, 18, 6, W), spark(20, 22, 4, W), spark(84, 72, 4)],
    body: [gnd(22), [W, 'M50 80S20 62 20 40c0-12 9-20 19-20 6 0 9 3 11 7 2-4 5-7 11-7 10 0 19 8 19 20 0 22-30 40-30 40z'], [CO, 'M30 46h10l5-10 7 20 5-12 4 6h10v4H59l-2-3-5 13-7-20-3 6H30z'], spark(80, 20, 5, W)],
    animals: [gnd(24), [CO, 'M24 30L36 54h28L76 30 66 40c-4-4-10-6-16-6s-12 2-16 6z'], [CO, 'M26 50c0 18 10 30 24 30s24-12 24-30c0-10-10-18-24-18S26 40 26 50z'], [W, 'M36 64c4 10 10 14 14 14s10-4 14-14c-4-4-8-6-14-6s-10 2-14 6z'], [K, C(40, 52, 3.4) + C(60, 52, 3.4) + E(50, 64, 4, 3)], [W, 'M30 34l6 12 6-8zM70 34l-6 12-6-8z']],
    football: [gnd(22), [W, C(50, 50, 26)], [K, 'M50 38l10 7-4 12H44l-4-12z'], [K, 'M50 24l-8 4 2 6h12l2-6zM74 46l-2 10-6-2-2-8 6-4zM26 46l2 10 6-2 2-8-6-4zM36 72l10 4 4-6-6-6zM64 72l-10 4-4-6 6-6z'], spark(82, 22, 5)],
    olympics: [gnd(14), [W2, 'M42 50h16l-4 34h-8z'], [W, R(38, 44, 24, 8, 3)], [CO, 'M50 6c4 10 14 16 14 26 0 8-6 12-14 12s-14-4-14-12c0-10 10-16 14-26z'], [A, 'M50 20c3 6 8 10 8 16 0 4-3 6-8 6s-8-2-8-6c0-6 5-10 8-16z'], spark(78, 18, 5, W), spark(22, 30, 4, W)],
    movies: [gnd(28), [K, R(20, 44, 60, 38, 4)], [W, 'M20 34l58-12 3 12-58 12z'], ['s:' + K, 'M32 30l6 10M46 27l6 10M60 24l6 10', 4], [W, R(26, 52, 48, 4, 2) + R(26, 60, 34, 4, 2) + R(26, 68, 40, 4, 2)], spark(82, 16, 5)],
    tv: [gnd(26), [W, R(18, 34, 64, 44, 8)], [V, R(24, 40, 40, 32, 5)], [K, C(72, 48, 3) + C(72, 60, 3)], ['s:' + K, 'M36 34L28 18M64 34l8-16', 3.5], [K, C(28, 17, 2.5) + C(72, 17, 2.5)], ['s:' + W, 'M30 48c4-3 9-3 11 2', 3], [W2, R(26, 78, 8, 6, 2) + R(66, 78, 8, 6, 2)]],
    pop: [gnd(14), [W2, R(46, 60, 8, 24, 3)], [W2, R(36, 82, 28, 4, 2)], [K, R(34, 14, 32, 46, 16)], ['s:' + W, 'M42 24h16M42 32h16M42 40h16', 3], [P, R(34, 46, 32, 6, 2)], spark(78, 20, 6, P), spark(20, 34, 4)],
    retro: [gnd(28), [A, R(16, 30, 68, 46, 6)], [W, R(24, 38, 52, 22, 4)], [K, C(38, 49, 6) + C(62, 49, 6)], [W, C(38, 49, 2.5) + C(62, 49, 2.5)], [K, 'M30 76l6-10h28l6 10z'], [CO, R(24, 38, 52, 5, 2)], spark(84, 22, 5, W)],
    history: [gnd(26), [W2, R(28, 80, 44, 6, 2)], [W, R(34, 30, 22, 50, 1)], ['s:' + W2, 'M40 36v40M45 36v40M50 36v40', 2.5], [W, R(30, 24, 30, 8, 2)], [W, 'M60 70l18-8 4 8-18 8z'], [A, C(80, 66, 4)], spark(78, 24, 5)],
    inventions: [gnd(12), [W, C(50, 40, 22)], ['s:' + A, 'M42 44l4 8 4-8 4 8 4-8', 3], [W2, R(40, 60, 20, 8, 2)], [K, R(42, 68, 16, 10, 3)], ['s:' + A, 'M12 40h8M80 40h8M22 18l5 5M78 18l-5 5', 3.5], spark(80, 54, 4)],
    food: [gnd(22), [A, 'M50 14L20 76c18 8 42 8 60 0z'], [CO, C(44, 50, 5) + C(56, 62, 5) + C(48, 68, 4) + C(54, 36, 4)], [W, 'M20 76c18 8 42 8 60 0l2 6c-20 8-44 8-64 0z'], [T, E(62, 46, 4, 2.5)]],
    art: [gnd(24), [W, 'M50 18c-20 0-34 14-34 30 0 14 12 22 22 18 6-2 6 6 12 8 16 4 32-10 32-26 0-16-14-30-32-30z'], [CO, C(34, 40, 5)], [A, C(46, 30, 5)], [T, C(62, 32, 5)], [V, C(70, 48, 5)], ['s:' + K, 'M82 16L58 58', 5], [A, 'M54 58l6 3-4 8-5-3z']],
    books: [gnd(30), [W, 'M50 30c-10-6-22-8-32-6v48c10-2 22 0 32 6z'], [W2, 'M50 30c10-6 22-8 32-6v48c-10-2-22 0-32 6z'], ['s:' + K, 'M50 30v48', 2.5], ['s:' + V, 'M26 36c6-1 12 0 18 2M26 44c6-1 12 0 18 2M26 52c6-1 12 0 18 2', 2.5], [CO, 'M62 24h8v20l-4-4-4 4z'], spark(84, 16, 5)],
    games: [gnd(26), [W, 'M28 36h44c10 0 16 10 16 22 0 10-4 16-10 16-8 0-10-10-18-10H40c-8 0-10 10-18 10-6 0-10-6-10-16 0-12 6-22 16-22z'], [K, R(26, 48, 14, 4, 1) + R(31, 43, 4, 14, 1)], [CO, C(66, 46, 4)], [T, C(74, 54, 4)], [A, C(58, 54, 4)], [V, C(66, 62, 4)], spark(80, 20, 5)],
    science: [gnd(18), [W, 'M42 14h16v4h-2v18l18 34c3 6-1 12-8 12H34c-7 0-11-6-8-12l18-34V18h-2z'], [T, 'M32 64h36l5 8c2 4-1 8-6 8H33c-5 0-8-4-6-8z'], [W, C(44, 72, 3) + C(56, 68, 2)], [V, C(70, 22, 5)], [V, C(80, 34, 3)], spark(24, 26, 5)],
    words: [gnd(26), [V, 'M14 24h44c4 0 6 2 6 6v22c0 4-2 6-6 6H32l-10 8v-8h-8c-4 0-6-2-6-6V30c0-4 2-6 6-6z'], ['s:' + W, 'M20 50l7-18 7 18M23 43h8M40 37c3-3 9-2 9 3v10M49 44c-5-2-11 0-10 4s9 3 10-2', 3.5], [W, 'M60 46h22c4 0 6 2 6 6v14c0 4-2 6-6 6h-4v8l-8-8H60c-4 0-6-2-6-6V52c0-4 2-6 6-6z'], [K, C(64, 59, 2.5) + C(71, 59, 2.5) + C(78, 59, 2.5)]],
    europe: [gnd(20), [B, C(50, 48, 26)], [A, (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += C(50 + 18 * Math.cos(a), 48 + 18 * Math.sin(a), 2.6); } return s; })()], [K, 'M50 22c-6 0-10 4-10 9 0 7 10 16 10 16s10-9 10-16c0-5-4-9-10-9z'], [CO, C(50, 31, 3.5)]],
    classical: [gnd(28), [K, 'M18 70c0-24 18-42 44-42h8c6 0 12 6 12 12v30z'], [W, R(18, 70, 64, 10, 2)], ['s:' + K, 'M26 70v10M34 70v10M42 70v10M50 70v10M58 70v10M66 70v10M74 70v10', 2.5], [W2, R(20, 80, 6, 6, 1) + R(74, 80, 6, 6, 1)], [A, 'M68 12v18a5 4 0 1 1-3-4V12z'], spark(28, 22, 5, W)],
    folk: [gnd(24), [W, 'M20 56c0-18 14-32 30-32s30 14 30 32h-6c0-14-10-26-24-26S26 42 26 56z'], [CO, R(16, 52, 14, 26, 6) + R(70, 52, 14, 26, 6)], [K, R(20, 56, 6, 18, 3) + R(74, 56, 6, 18, 3)], [A, 'M46 44v18a5 4 0 1 1-3-4V44zM46 44l12-3v6l-12 3z'], spark(80, 22, 5, P)],
    flags: [gnd(18), [W2, R(26, 12, 5, 76, 2)], [CO, R(31, 16, 46, 11, 2)], [W, R(31, 27, 46, 11, 0)], [B, R(31, 38, 46, 11, 2)], [A, C(28.5, 11, 4)], spark(80, 66, 5)],
    rivers: [[B, 'M8 58c10-6 20 6 30 0s20-6 30 0 20 6 30 0v26c-10 6-20-6-30 0s-20 6-30 0-20-6-30 0z'], ['s:' + W, 'M18 72c6-3 10 3 16 0M56 78c6-3 10 3 16 0', 3], [W, 'M36 54h28l-5 7H41z'], ['s:' + K, 'M50 22v32', 3], [W, 'M52 24l14 26H52z'], [CO, 'M50 22l-9 4 9 4z'], spark(80, 22, 5)],
    islands: [[B, E(50, 82, 42, 9)], [A, 'M22 82c4-12 16-18 28-18s24 6 28 18z'], ['s:' + K, 'M52 66c-2-14 0-28 6-40', 4], [T, 'M58 26c-10-6-22-4-28 4 10-2 18 0 28-4zM58 26c8-8 20-10 28-4-10 0-18 2-28 4zM58 26c4 10 2 20-6 26 2-10 4-18 6-26zM58 26c-12 4-18 12-18 22 6-8 12-16 18-22z'], [CO, C(60, 31, 3) + C(55, 33, 3)], spark(20, 24, 5)],
    mountains: [gnd(36), [B, 'M10 86l30-54 30 54z'], [W2, 'M44 86l24-42 24 42z'], [W, 'M40 32l-8 14 5-2 3 4 4-4 5 2z'], [W, 'M68 44l-6 10 4-1 2 3 3-3 4 1z'], spark(22, 22, 5)],
    usstates: [gnd(26), [W2, R(18, 26, 64, 52, 8)], [CO, R(18, 38, 64, 6, 0) + R(18, 52, 64, 6, 0) + R(18, 66, 64, 6, 0)], [K, 'M26 26h22v26H18V34a8 8 0 0 1 8-8z'], spark(33, 39, 6, W)],
    landmarks: [gnd(28), [K, 'M50 10l4 22h-8zM44 32h12l6 30H38zM36 62h28l10 26H58c0-8-4-12-8-12s-8 4-8 12H26z'], [W, R(39, 58, 22, 4, 1)], [A, C(50, 10, 2.5)], spark(78, 24, 5), spark(22, 40, 4, W)],
    chemistry: [gnd(30), [W, R(24, 22, 12, 58, 6) + R(44, 16, 12, 64, 6) + R(64, 26, 12, 54, 6)], [T, 'M24 52h12v22a6 6 0 0 1-12 0z'], [CO, 'M44 44h12v30a6 6 0 0 1-12 0z'], [V, 'M64 58h12v16a6 6 0 0 1-12 0z'], [W2, R(16, 34, 68, 5, 2)], spark(84, 16, 5)],
    physics: [gnd(20), ['s:' + V, E(50, 50, 36, 12), 3.5], ['s:' + T, E(50, 50, 12, 36), 3.5], [CO, C(50, 50, 8)], [A, C(86, 50, 4) + C(50, 14, 4)], spark(80, 18, 5, W)],
    dinosaurs: [gnd(30), [W, 'M20 70c0-14 12-24 28-24h10c4-14 10-24 20-24 6 0 10 4 10 8s-4 6-8 6c-4 0-6 4-6 10v14c0 10-8 18-18 18H34c-8 0-14-4-16-8l-12 4c2-4 8-8 14-6z'], [W, R(34, 74, 8, 14, 3) + R(54, 74, 8, 14, 3)], [CO, 'M40 46l4-8 4 8zM50 44l4-8 4 8z'], [K, C(80, 28, 2)], spark(20, 26, 5)],
    weather: [[A, C(36, 38, 16)], [W, 'M30 68c-8 0-14-6-14-13s6-13 14-13c2-8 9-14 18-14 10 0 18 8 18 18h2c7 0 12 5 12 11s-5 11-12 11z'], ['s:' + B, 'M34 78l-3 8M50 78l-3 8M66 78l-3 8', 4]],
    math: [gnd(24), [K, R(28, 14, 44, 70, 8)], [T, R(34, 20, 32, 14, 3)], [W2, R(34, 40, 8, 8, 2) + R(46, 40, 8, 8, 2) + R(58, 40, 8, 8, 2) + R(34, 52, 8, 8, 2) + R(46, 52, 8, 8, 2) + R(34, 64, 8, 8, 2) + R(46, 64, 8, 8, 2)], [CO, R(58, 52, 8, 20, 2)], spark(84, 20, 5)],
    oceans: [[W, 'M22 52c8-14 30-16 44 0-14 16-36 14-44 0z'], [CO, 'M64 52l18-12v24z'], [W2, C(34, 48, 4.5)], [K, C(35, 48, 2.2)], ['s:' + CO, 'M48 42c3 6 3 14 0 20', 3], [W, C(20, 30, 3) + C(27, 22, 2) + C(16, 18, 2)], [B, 'M8 80c10-5 20 5 30 0s20-5 30 0 20 5 30 0v8H8z']],
    birds: [gnd(18), [W, C(48, 54, 22)], [W, C(64, 34, 12)], [CO, 'M74 34l12 3-12 4z'], [K, C(67, 32, 2.4)], [A, 'M28 56c6-10 18-12 26-6-6 10-18 12-26 6z'], ['s:' + K, 'M44 76v12M54 76v12', 3]],
    plants: [gnd(20), [CO, 'M34 62h32l-4 26H38z'], [W2, R(30, 58, 40, 8, 2)], [T, 'M50 58c-2-18-12-30-26-30 2 16 12 26 26 30zM50 58c2-22 12-36 28-38-2 18-12 32-28 38z'], ['s:' + K, 'M50 58V38', 3]],
    pets: [gnd(24), [W, E(50, 62, 18, 15)], [W, E(30, 40, 7, 9) + E(44, 30, 7, 9) + E(58, 30, 7, 9) + E(72, 40, 7, 9)], [K, E(50, 64, 6, 4)], spark(84, 22, 5)],
    tennis: [gnd(18), [A, C(40, 54, 22)], ['s:' + W, C(40, 54, 23), 2.5], ['s:' + W, 'M20 46c10 4 14 14 10 26M60 36c-10 2-16 12-12 26', 3], ['s:' + K, E(74, 28, 11, 15), 4], ['s:' + K, 'M68 42l-8 18', 5]],
    basketball: [gnd(22), [CO, C(50, 50, 28)], ['s:' + W, C(50, 50, 29), 3], ['s:' + K, 'M22 50h56M50 22v56M30 30c10 10 10 30 0 40M70 30c-10 10-10 30 0 40', 3]],
    f1: [gnd(34), [W, 'M14 66c0-6 4-10 10-10h14l8-10h16l6 10h14c6 0 10 4 10 10v6H14z'], [K, C(28, 74, 9) + C(72, 74, 9)], [W2, C(28, 74, 4) + C(72, 74, 4)], [K, 'M48 48h12l4 8H44z'], [CO, R(14, 62, 72, 4, 0)], [K, R(80, 50, 6, 10, 1)]],
    winter: [['s:' + W, 'M50 14v72M19 32l62 36M19 68l62-36M43 20l7 7 7-7M43 80l7-7 7 7', 4], [B, C(50, 50, 7)], spark(84, 20, 5)],
    cycling: [gnd(30), ['s:' + K, C(28, 64, 15) + C(72, 64, 15), 4], ['s:' + W, 'M28 64l16-24h22l6 24M44 40l14 24h14M38 34h12M66 40l-2-8h8', 5], [K, C(28, 64, 3) + C(72, 64, 3)]],
    animated: [gnd(26), [W2, R(20, 28, 44, 54, 6)], [W, R(30, 20, 46, 56, 6)], ['s:' + W2, 'M36 60c8-18 16-22 24-6', 3], [CO, C(64, 46, 8)], spark(84, 18, 5)],
    heroes: [gnd(28), [W2, 'M30 30h40l12 54c-10 4-22-2-32 2-10-4-22 2-32-2z'], [K, 'M18 40c8-10 22-12 32-4 10-8 24-6 32 4-4 12-14 16-24 12-4-2-6-4-8-4s-4 2-8 4c-10 4-20 0-24-12z'], [W, E(36, 42, 6, 4) + E(64, 42, 6, 4)], spark(50, 16, 8)],
    sitcoms: [gnd(36), [W2, R(20, 36, 60, 22, 8)], [W2, R(14, 52, 72, 24, 8)], [W, R(8, 48, 14, 30, 6) + R(78, 48, 14, 30, 6)], [K, R(20, 76, 6, 8, 2) + R(74, 76, 6, 8, 2)], [CO, R(26, 56, 22, 8, 4) + R(52, 56, 22, 8, 4)]],
    rock: [[W, 'M30 58c-10 0-16 8-14 16s12 12 20 8c4 6 14 8 20 2s4-14-2-18c4-6 2-14-6-16-6-2-12 2-14 8z'], [K, 'M50 46l28-28 6 6-28 28z'], [K, C(38, 66, 5)], [CO, R(78, 10, 10, 10, 2)], ['s:' + K, 'M30 76l12-12', 3]],
    hiphop: [gnd(32), [W2, R(14, 38, 72, 44, 8)], [K, C(32, 62, 12) + C(68, 62, 12)], [W, C(32, 62, 5) + C(68, 62, 5)], [K, R(42, 44, 16, 8, 2)], ['s:' + K, 'M28 38c0-10 8-16 22-16s22 6 22 16', 4]],
    /* v5f: Finish the Lyrics: a lyric bubble with a blank to fill in, a caret and a note */
    lyrics: [gnd(26), [W, R(12, 16, 66, 48, 12) + 'M24 60l-7 17 20-13z'], [K, R(22, 27, 42, 6, 3) + R(22, 38, 30, 6, 3)], ['s:' + CO, 'M23 53h8M37 53h8M51 53h6', 4], [K, R(62, 46, 3.5, 13, 1.75)], [K, C(70, 76, 7) + R(73, 44, 4, 32, 2)], [K, 'M77 44c7 1 12 6 10 15-2-5-6-7-10-7z'], [W, C(68, 74, 2)]],
    eurovision: [[W, 'M50 84S18 64 18 42c0-10 8-18 17-18 6 0 11 3 15 8 4-5 9-8 15-8 9 0 17 8 17 18 0 22-32 42-32 42z'], [K, R(44, 26, 12, 26, 6)], ['s:' + K, 'M50 52v12M42 64h16', 3], [W, R(44, 26, 12, 7, 3)], spark(82, 18, 5, W)],
    instruments: [gnd(26), [W2, R(22, 46, 56, 34, 4)], [CO, R(22, 46, 56, 6, 2) + R(22, 74, 56, 6, 2)], [W, E(50, 46, 28, 8)], ['s:' + K, 'M26 54l10 22M42 56l8 20M58 56l-8 20M74 54l-10 22', 2.5], ['s:' + K, 'M30 18l16 24M70 18L54 42', 4], [A, C(29, 17, 4) + C(71, 17, 4)]],
    egypt: [[A, C(78, 20, 8)], gnd(40), [W, 'M14 86L50 24l36 62z'], [W2, 'M50 24l36 62H56z'], ['s:' + K, 'M30 66h28M38 52h18', 2.5]],
    rome: [gnd(20), ['s:' + K, 'M41 30c-11 0-14 12-7 19M59 30c11 0 14 12 7 19', 4], [K, 'M39 14h22v5c0 3-3 5-3 9 0 4 15 10 15 27 0 13-9 21-14 23v3h3v5H38v-5h3v-3c-5-2-14-10-14-23 0-17 15-23 15-27 0-4-3-6-3-9z'], [A, 'M30 47h40c1 3 1 7 0 10H30c-1-3-1-7 0-10z'], [W, R(34, 50, 5, 4, 1) + R(43, 50, 5, 4, 1) + R(52, 50, 5, 4, 1) + R(61, 50, 5, 4, 1)], [A, 'M33 68h34c-1 2-2 3-3 4H36c-1-1-2-2-3-4z'], spark(84, 24, 5)],
    ww2: [[B, 'M38 10h10l6 28H44zM52 10h10l-6 28h-8z'], [CO, 'M44 10h12l-4 24h-4z'], [W, C(50, 62, 20)], [A, 'M50 48l3.8 7.7 8.5 1.2-6.1 6 1.4 8.5-7.6-4-7.6 4 1.4-8.5-6.1-6 8.5-1.2z']],
    explorers: [gnd(22), [W, C(50, 50, 30)], ['s:' + K, C(50, 50, 30), 4], [CO, 'M50 24l7 26H43z'], [K, 'M43 50h14l-7 26z'], [A, C(50, 50, 4)]],
    coffee: [gnd(30), [W2, E(48, 80, 34, 6)], [W, 'M24 48h48v14c0 12-10 20-24 20s-24-8-24-20z'], ['s:' + W, 'M72 52c10 0 12 12 2 14', 5], [K, E(48, 48, 24, 5)], ['s:' + W2, 'M40 38c-4-6 4-10 0-16M54 38c-4-6 4-10 0-16', 3]],
    cars: [gnd(34), [W, 'M12 70v-10c0-6 4-10 10-10l10-14c2-3 5-4 8-4h22c4 0 7 2 9 5l9 13h6c6 0 10 4 10 10v10z'], [B, 'M36 36h12v14H28zM54 36h10l8 14H54z'], [K, C(30, 72, 9) + C(72, 72, 9)], [W2, C(30, 72, 4) + C(72, 72, 4)], [A, R(80, 58, 6, 4, 2)]],
    fashion: [gnd(24), ['s:' + K, 'M50 22c0-6 8-6 8 0s-8 4-8 10L22 46h56L50 32', 3], [W, 'M38 46h24l4 14 12 26H22l12-26z'], [CO, R(38, 46, 24, 6, 2)]],
    desserts: [gnd(20), [CO, 'M30 58h40l-6 28H36z'], ['s:' + W, 'M40 60l2 24M50 60v24M60 60l-2 24', 2], [W, 'M26 58c0-10 8-16 14-16 2-8 8-12 14-10 8-2 16 6 14 12 6 2 6 10 6 14z'], [CO, C(54, 26, 5)], ['s:' + K, 'M54 21c2-4 6-6 10-6', 2]],
    myth: [[B, 'M10 82c10-5 20 5 30 0s20-5 30 0 20 5 30 0v8H10z'], ['s:' + K, 'M50 84V32M36 18v14c0 8 6 12 14 12s14-4 14-12V18M50 12v32', 5], [W, 'M33 18l3-8 3 8zM47 12l3-8 3 8zM61 18l3-8 3 8z'], spark(80, 22, 5, W)],
    architecture: [gnd(36), [B, R(18, 40, 20, 48, 2)], [V, R(42, 14, 18, 74, 2)], [W2, R(64, 30, 20, 58, 2)], [W, R(46, 22, 4, 6, 1) + R(52, 22, 4, 6, 1) + R(46, 34, 4, 6, 1) + R(52, 34, 4, 6, 1) + R(46, 46, 4, 6, 1) + R(52, 46, 4, 6, 1) + R(22, 48, 4, 6, 1) + R(30, 48, 4, 6, 1) + R(22, 60, 4, 6, 1) + R(30, 60, 4, 6, 1)], [K, R(68, 38, 4, 6, 1) + R(76, 38, 4, 6, 1) + R(68, 50, 4, 6, 1) + R(76, 50, 4, 6, 1)]],
    boardgames: [gnd(30), [W, R(16, 42, 34, 34, 7)], [CO, R(50, 28, 34, 34, 7)], [K, C(26, 52, 3.5) + C(40, 66, 3.5) + C(33, 59, 3.5)], [W, C(60, 38, 3.5) + C(74, 38, 3.5) + C(60, 52, 3.5) + C(74, 52, 3.5)]],
    chess: [gnd(22), [K, C(50, 28, 10)], [K, 'M42 42h16l-2 4c4 8 8 20 8 30H36c0-10 4-22 8-30z'], [K, R(32, 76, 36, 10, 4)], [W, C(46, 25, 3)], spark(80, 24, 5)],
    internet: [gnd(36), [W2, 'M10 76h80l-6 8H16z'], [K, R(20, 24, 60, 50, 5)], [B, R(25, 29, 50, 40, 3)], ['s:' + W, 'M40 50c6-6 14-6 20 0M44 56c4-3 8-3 12 0', 3], [W, C(50, 62, 2.5)]]
  };
})();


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
  GB: 'linear-gradient(90deg, rgba(0,0,0,0) 44%, #C8102E 44% 56%, rgba(0,0,0,0) 56%), linear-gradient(rgba(0,0,0,0) 40%, #C8102E 40% 60%, rgba(0,0,0,0) 60%), linear-gradient(90deg, rgba(0,0,0,0) 39%, #FFFFFF 39% 61%, rgba(0,0,0,0) 61%), linear-gradient(rgba(0,0,0,0) 32%, #FFFFFF 32% 68%, rgba(0,0,0,0) 68%), linear-gradient(to bottom right, rgba(0,0,0,0) 43%, #FFFFFF 43% 47%, #C8102E 47% 53%, #FFFFFF 53% 57%, rgba(0,0,0,0) 57%), linear-gradient(to top right, rgba(0,0,0,0) 43%, #FFFFFF 43% 47%, #C8102E 47% 53%, #FFFFFF 53% 57%, rgba(0,0,0,0) 57%), #012169',
  US: 'linear-gradient(#3C3B6E, #3C3B6E) 0 0 / 42% 54% no-repeat, repeating-linear-gradient(#B22234 0 7.69%, #FFFFFF 7.69% 15.38%)',
  CA: 'radial-gradient(circle at 50% 50%, #D80621 0 15%, rgba(0,0,0,0) 16%), linear-gradient(90deg, #D80621 0 25%, #FFFFFF 25% 75%, #D80621 75%)',
  AU: 'radial-gradient(circle at 26% 74%, #FFFFFF 0 7%, rgba(0,0,0,0) 8%), radial-gradient(circle at 76% 26%, #FFFFFF 0 4%, rgba(0,0,0,0) 5%), radial-gradient(circle at 66% 52%, #FFFFFF 0 4%, rgba(0,0,0,0) 5%), radial-gradient(circle at 86% 46%, #FFFFFF 0 4%, rgba(0,0,0,0) 5%), radial-gradient(circle at 76% 78%, #FFFFFF 0 4%, rgba(0,0,0,0) 5%), linear-gradient(#C8102E, #C8102E) 22% 0 / 6% 46% no-repeat, linear-gradient(#C8102E, #C8102E) 0 20% / 46% 9% no-repeat, linear-gradient(#FFFFFF, #FFFFFF) 21% 0 / 10% 46% no-repeat, linear-gradient(#FFFFFF, #FFFFFF) 0 18% / 46% 15% no-repeat, #012169',
  BR: 'radial-gradient(circle at 50% 50%, #002776 0 17%, rgba(0,0,0,0) 18%), linear-gradient(to top left, #009C3B 0 43%, rgba(0,0,0,0) 43.5%), linear-gradient(to top right, #009C3B 0 43%, rgba(0,0,0,0) 43.5%), linear-gradient(to bottom left, #009C3B 0 43%, rgba(0,0,0,0) 43.5%), linear-gradient(to bottom right, #009C3B 0 43%, rgba(0,0,0,0) 43.5%), #FFDF00',
  AR: 'radial-gradient(circle at 50% 50%, #F6B40E 0 10%, rgba(0,0,0,0) 11%), linear-gradient(#74ACDF 0 33.4%, #FFFFFF 33.4% 66.7%, #74ACDF 66.7%)',
  GR: 'linear-gradient(#FFFFFF, #FFFFFF) 16% 0 / 7.4% 55.6% no-repeat, linear-gradient(#FFFFFF, #FFFFFF) 0 25% / 37% 11.1% no-repeat, linear-gradient(#0D5EAF, #0D5EAF) 0 0 / 37% 55.6% no-repeat, repeating-linear-gradient(#0D5EAF 0 11.11%, #FFFFFF 11.11% 22.22%)',
  IN: 'radial-gradient(circle at 50% 50%, #000080 0 9%, rgba(0,0,0,0) 10%), linear-gradient(#FF9933 0 33.4%, #FFFFFF 33.4% 66.7%, #138808 66.7%)',
  KR: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0 23%, #FFFFFF 24%), linear-gradient(#CD2E3A 0 50%, #0047A0 50%)',
  CZ: 'conic-gradient(from 0deg at 50% 50%, #FFFFFF 0 90deg, #D7141A 90deg 236.3deg, #11457E 236.3deg 303.7deg, #FFFFFF 303.7deg)',
  FI: 'linear-gradient(90deg, rgba(0,0,0,0) 28%, #003580 28% 44%, rgba(0,0,0,0) 44%), linear-gradient(rgba(0,0,0,0) 38%, #003580 38% 62%, rgba(0,0,0,0) 62%), #FFFFFF',
  SK: 'radial-gradient(circle at 30% 50%, #EE1C25 0 14%, #FFFFFF 15% 18%, rgba(0,0,0,0) 19%), linear-gradient(#FFFFFF 0 33.4%, #0B4EA2 33.4% 66.7%, #EE1C25 66.7%)',
  PT: 'radial-gradient(circle at 40% 50%, #FFE900 0 16%, rgba(0,0,0,0) 17%), linear-gradient(90deg, #006600 0 40%, #FF0000 40%)',
  NO: 'linear-gradient(90deg, rgba(0,0,0,0) 31%, #00205B 31% 41%, rgba(0,0,0,0) 41%), linear-gradient(rgba(0,0,0,0) 42%, #00205B 42% 58%, rgba(0,0,0,0) 58%), linear-gradient(90deg, rgba(0,0,0,0) 26%, #FFFFFF 26% 46%, rgba(0,0,0,0) 46%), linear-gradient(rgba(0,0,0,0) 34%, #FFFFFF 34% 66%, rgba(0,0,0,0) 66%), #BA0C2F',
  DK: 'linear-gradient(90deg, rgba(0,0,0,0) 30%, #FFFFFF 30% 43%, rgba(0,0,0,0) 43%), linear-gradient(rgba(0,0,0,0) 41%, #FFFFFF 41% 59%, rgba(0,0,0,0) 59%), #C8102E',
  BA: 'conic-gradient(from 0deg at 72% 0%, rgba(0,0,0,0) 0 180deg, #FECB00 180deg 217deg, rgba(0,0,0,0) 217deg), #002395',
  MX: 'radial-gradient(circle at 50% 50%, #8C5A2B 0 10%, rgba(0,0,0,0) 11%), linear-gradient(90deg, #006847 0 33.4%, #FFFFFF 33.4% 66.7%, #CE1126 66.7%)',
  TR: 'radial-gradient(circle at 43% 50%, #E30A17 0 17%, rgba(0,0,0,0) 18%), radial-gradient(circle at 37% 50%, #FFFFFF 0 22%, rgba(0,0,0,0) 23%), #E30A17',
  XX: 'linear-gradient(135deg, #3A4170, #6B74A8)'
};
var COUNTRIES = [
  { cc: 'SI', name: 'Slovenia' }, { cc: 'HR', name: 'Croatia' }, { cc: 'RS', name: 'Serbia' }, { cc: 'AT', name: 'Austria' },
  { cc: 'DE', name: 'Germany' }, { cc: 'IT', name: 'Italy' }, { cc: 'FR', name: 'France' }, { cc: 'ES', name: 'Spain' },
  { cc: 'NL', name: 'Netherlands' }, { cc: 'PL', name: 'Poland' }, { cc: 'SE', name: 'Sweden' }, { cc: 'GB', name: 'United Kingdom' },
  { cc: 'US', name: 'United States' }, { cc: 'XX', name: 'Other' }
];
var CC_NAME = {}; COUNTRIES.forEach(function (c) { CC_NAME[c.cc] = c.name; });
/* countries that players from the server can have but the sign-up list does not offer */
var CC_MORE = { IE: 'Ireland', HU: 'Hungary', BE: 'Belgium', UA: 'Ukraine', ID: 'Indonesia', JP: 'Japan', LT: 'Lithuania', PE: 'Peru', RO: 'Romania', NG: 'Nigeria', CO: 'Colombia', EE: 'Estonia', BG: 'Bulgaria', CA: 'Canada', AU: 'Australia', BR: 'Brazil', AR: 'Argentina', GR: 'Greece', IN: 'India', KR: 'South Korea', CZ: 'Czechia', FI: 'Finland', SK: 'Slovakia', PT: 'Portugal', NO: 'Norway', BA: 'Bosnia and Herzegovina', MX: 'Mexico', DK: 'Denmark', TR: 'Türkiye' };
Object.keys(CC_MORE).forEach(function (k) { if (!CC_NAME[k]) CC_NAME[k] = CC_MORE[k]; });
function ccName(cc) { if (CC_NAME[cc]) return CC_NAME[cc]; try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) || cc; } catch (e) { return cc; } } /* countries outside the sign-up list still get a name on the country board */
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
  { id: 'friend', name: 'Friendship', special: 'Invite reward' }, { id: 's1', name: 'Season 1', special: 'Season pass, tier 5', anim: true },
  { id: 'flow', name: 'Aurora Flow', price: 900, anim: true }, { id: 'blaze', name: 'Blaze', price: 1100, anim: true }, { id: 'shine', name: 'Gold Shine', price: 1200, anim: true }, { id: 'holo', name: 'Hologram', special: 'Premium pass preview', locked: true }
];
var TABLES = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'forest', name: 'Forest', price: 400, lvl: 5 }, { id: 'ocean', name: 'Deep Ocean', price: 500, lvl: 10 },
  { id: 'crimson', name: 'Crimson', price: 400, lvl: 15 }, { id: 'inferno', name: 'Inferno', special: 'Day-30 streak reward', anim: true }, { id: 'aurora', name: 'Aurora', special: 'Season pass, tier 10', anim: true },
  { id: 'snowfall', name: 'Snowfall', price: 1000, anim: true }, { id: 'galaxy', name: 'Galaxy', price: 1400, anim: true },
  { id: 'winter', name: 'Winter', special: 'Free in December' }, { id: 'summer', name: 'Summer', special: 'Free in June' }, { id: 'royal', name: 'Royal', special: 'Premium pass preview', locked: true }
];
var EMOTES = [
  { id: 'caught', t: 'Caught!' }, { id: 'haha', t: 'Haha' }, { id: 'oops', t: 'Oops' }, { id: 'gg', t: 'GG' }, { id: 'revenge', t: 'Revenge!' }, { id: 'rematch', t: 'Rematch?' },
  { id: 'nice', t: 'Nice one', price: 150, lvl: 4 }, { id: 'wow', t: 'Wow', price: 150, lvl: 8 }, { id: 'unlucky', t: 'Unlucky', price: 150 }, { id: 'gotcha', t: 'Gotcha', price: 150 },
  { id: 'close', t: 'So close', special: 'Season pass, tier 2' }, { id: 'boss', t: 'Boss move', special: 'Premium pass preview', locked: true }
];
var BASE_EMOTES = ['caught', 'haha', 'oops', 'gg', 'revenge', 'rematch'];
var FXS = [{ id: 'confetti', name: 'Confetti', price: 0 }, { id: 'fireworks', name: 'Fireworks', price: 800, anim: true }, { id: 'goldrain', name: 'Gold Rain', price: 1000, anim: true }, { id: 'stars', name: 'Star Burst', special: 'Season pass, tier 8', anim: true }];
var CATALOG = { back: BACKS, table: TABLES, emote: EMOTES, fx: FXS };
var KIND_WORD = { back: 'style', table: 'theme', emote: 'reaction', fx: 'win effect' };
var TABLE_PARTS = { winter: 'p-snow', snowfall: 'p-snow', inferno: 'p-ember', galaxy: 'p-star' };
var LEVEL_REWARDS = { 3: { kind: 'emote', id: 'unlucky' }, 4: { kind: 'emote', id: 'nice' }, 5: { kind: 'table', id: 'forest' }, 7: { kind: 'emote', id: 'gotcha' }, 8: { kind: 'emote', id: 'wow' }, 10: { kind: 'table', id: 'ocean' }, 12: { kind: 'table', id: 'galaxy' }, 15: { kind: 'table', id: 'crimson' } };
var PASS_FREE = [{ coins: 100 }, { kind: 'emote', id: 'close' }, { coins: 150 }, { coins: 150 }, { coins: 200 }, { coins: 200 }, { coins: 200 }, { kind: 'fx', id: 'stars' }, { coins: 250 }, { kind: 'table', id: 'aurora' }];
var PASS_PREM = [{ kind: 'fx', id: 'goldrain' }, { coins: 300 }, { kind: 'emote', id: 'boss' }, { coins: 300 }, { kind: 'table', id: 'royal' }, { coins: 400 }, { coins: 400 }, { coins: 500 }, { coins: 500 }, { coins: 800 }];
var PASS_STEP = 150;
var STREAK_MILES = [{ day: 3, r: { coins: 150 } }, { day: 7, r: { kind: 'fx', id: 'fireworks' } }, { day: 30, r: { kind: 'table', id: 'inferno' } }];
var LEAGUES = [{ n: 'Bronze', min: 0, cls: 'lg-bronze', lvl: 'easy' }, { n: 'Silver', min: 100, cls: 'lg-silver', lvl: 'normal' }, { n: 'Gold', min: 250, cls: 'lg-gold', lvl: 'normal' }, { n: 'Diamond', min: 450, cls: 'lg-diamond', lvl: 'hard' }, { n: 'Genius', min: 700, cls: 'lg-twist', lvl: 'hard' }];
var QUEST_POOL = [
  { id: 'play3', t: 'Play 3 games', goal: 3, m: 'games', r: 60 }, { id: 'win1', t: 'Win a game', goal: 1, m: 'wins', r: 80 },
  { id: 'right15', t: 'Answer 15 questions right', goal: 15, m: 'correct', r: 70 }, { id: 'fast5', t: 'Answer 5 right in under 2 seconds', goal: 5, m: 'fast', r: 90 },
  { id: 'floor1', t: 'Play a Floor duel', goal: 1, m: 'floor', r: 80 }, { id: 'tune1', t: 'Play a Name That Tune game', goal: 1, m: 'tune', r: 80 },
  { id: 'topics2', t: 'Play 2 different topics', goal: 2, m: 'topics', r: 60 }, { id: 'perfect', t: 'Get every question right in a game', goal: 1, m: 'perfect', r: 150 },
  { id: 'b_play2', t: 'Play 2 games', goal: 2, m: 'games', r: 50, beg: true }, { id: 'b_right5', t: 'Answer 5 questions right', goal: 5, m: 'correct', r: 50, beg: true },
  { id: 'b_fast3', t: 'Answer 3 right in under 5 seconds', goal: 3, m: 'fast5', r: 60, beg: true }, { id: 'b_topics2', t: 'Try 2 different topics', goal: 2, m: 'topics', r: 50, beg: true }
];
var BEGINNER_LEVEL = 5;
/* v5c: a duel question shows alone for this long before the answers are dealt; the server clock (and the points) start with the answers */
var QREAD = 1000;
/* v5f: falling snow on the December card: left %, size px, seconds, delay, drift px */
var SNOW_FLAKES = [[6, 4, 7, 0, 10], [14, 6, 9, 2.5, -8], [23, 3, 6, 1.2, 6], [31, 5, 8, 4, -6], [40, 4, 10, 0.6, 12], [48, 6, 7.5, 3.1, -10], [57, 3, 6.5, 5, 8], [64, 5, 9, 1.8, -4], [72, 4, 8, 3.6, 10], [80, 6, 10, 0.3, -12], [88, 3, 7, 2.2, 6], [95, 5, 8.5, 4.4, -8]].map(function (f) { return { st: 'left:' + f[0] + '%;width:' + f[1] + 'px;height:' + f[1] + 'px;animation-duration:' + f[2] + 's;animation-delay:-' + f[3] + 's;--dx:' + f[4] + 'px' }; });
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
function weekEndAt(t) { var d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7); } /* the week ends on Monday 00:00 UTC for everyone */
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
/* names that insult, impersonate staff or advertise: checked on the leetspeak-normalised name */
/* names that insult, impersonate staff or advertise. Strong stems are caught anywhere (after undoing leetspeak), short ones only as a whole word, so Sussex, Dickens or Cocktail stay allowed */
var NAME_STRONG = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'whore', 'slut', 'porn', 'pussy', 'penis', 'vagina', 'retard', 'hitler', 'nazi', 'jizz', 'dickhead', 'killyourself', 'rapist',
  'asshole', 'bastard', 'wanker', 'twat', 'faggot', 'dildo', 'blowjob', 'handjob', 'pedo', 'paedo', 'molest', 'rapeu', 'kike', 'chink', 'tranny',
  'kurac', 'kurc', 'pizd', 'picka', 'jebem', 'jebi', 'jebac', 'jebe', 'jebo', 'zajeb', 'odjeb', 'pojeb', 'peder', 'cigan', 'cefur', 'sranj', 'kurb', 'fukat', 'fukan', 'drkat',
  'buzerant', 'seronja', 'usran', 'fafanj', 'lezbac', 'siptar', 'balija', 'ustas', 'cetnik',
  'admin', 'adrnin', 'moderator', 'moderater', 'modrator', 'duelbolt', 'dueibolt', 'duelboit', 'duelbot', 'official', 'offical', 'oficial', 'support', 'suport', 'staff', 'helpdesk', 'helpcenter', 'infodesk'];
var NAME_SHORT = ['fuk', 'fag', 'sex', 'anal', 'cum', 'dick', 'cock', 'rape', 'kys', 'tit', 'tits', 'ass', 'jeba', 'jeb', 'kurec', 'joske', 'buzi', 'cigo', 'drek',
  'info', 'help', 'mod', 'mods'];
function nameLeet(t) { return String(t || '').toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/[@]/g, 'a').replace(/[$]/g, 's'); }
function nameBlocked(nm) {
  var flat = nameLeet(nm).replace(/[^a-z]/g, ''), squeezed = flat.replace(/(.)\1+/g, '$1');
  if (NAME_STRONG.some(function (w) { return flat.indexOf(w) >= 0 || squeezed.indexOf(w.replace(/(.)\1+/g, '$1')) >= 0; })) return true;
  var words = String(nm || '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9@$]+|(?<=[A-Za-z])(?=[0-9]{2,})/).map(function (w) { return nameLeet(w).replace(/[^a-z]/g, ''); }).filter(Boolean);
  return words.some(function (w) { return NAME_SHORT.indexOf(w) >= 0 || NAME_SHORT.indexOf(w.replace(/(.)\1+/g, '$1')) >= 0; });
}
function botProfile(i, slot, lvl) { var act = PERSONAS.filter(function (x) { return !x.off; }); if (!act.length) act = PERSONAS; var per = act[(i + BOT_SHIFT) % act.length], look = PERSONA_LOOK[per.id]; return { name: per.name, f: true, initial: per.name.charAt(0), av: AVS[look.bg], look: look, persona: per, kind: 'bot', flag: '', country: '', lvl: lvl || 'normal' }; }
function worldProfile(w, slot, lvlBase) { var lk = lookFromSeed(w.user); return { name: w.user, f: w.f, initial: w.user.charAt(0).toUpperCase(), av: AVS[lk.bg], look: lk, kind: 'human', flag: FLAGS[w.cc], country: w.country, gx: w.x, gy: w.y, level: Math.max(1, (lvlBase || 5) + Math.round(Math.random() * 6 - 3)) }; }
/* a profile saved by an older version can miss newer fields: fill every missing or wrongly typed one from a fresh profile */
function fillProfile(base, saved) { Object.keys(saved || {}).forEach(function (k) { var dv = base[k], sv = saved[k];
  if (sv == null) return;
  if (Array.isArray(dv)) { if (Array.isArray(sv)) base[k] = sv; return; }
  if (dv && typeof dv === 'object') { if (sv && typeof sv === 'object' && !Array.isArray(sv)) base[k] = fillProfile(Object.assign({}, dv), sv); return; }
  if (dv != null && typeof dv !== typeof sv) return;
  base[k] = sv; }); return base; }
function newProfile() {
  return { v: 1, created: false, name: '', av: 1, look: { head: 0, skin: 1, eyes: 0, mouth: 0, hair: 1, hc: 1, acc: 0, bg: 1 }, cc: 'SI', xp: 0, coins: 200, noAds: false, ads: { day: -1, n: 0 }, sinceAd: 0, botRel: {},
    owned: { back: ['midnight'], table: ['midnight'], emote: BASE_EMOTES.slice(), fx: ['confetti'] }, eq: { back: 'midnight', table: 'midnight', fx: 'confetti' }, friends: [], recent: [], tutDone: false,
    stats: { games: 0, wins: 0, catches: 0, bestChain: 0, jumps: 0, cups: 0, twists: 0 },
    quests: { day: -1, list: [] }, streak: { count: 0, last: -1, freezeWeek: -1, claimed: [] },
    season: { n: 0, xp: 0, lp: 0, claimed: [] }, week: { n: 0, score: 0 }, invite: { code: '', joined: false }, hof: [] };
}
function randomNick() { return NICK_A[Math.floor(Math.random() * NICK_A.length)] + NICK_B[Math.floor(Math.random() * NICK_B.length)] + Math.floor(10 + Math.random() * 89); }

/* ---------- avatars: geometric faces ---------- */
function cpath(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
function epath(x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 1 0 ' + (2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0Z'; }
function rrpath(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (-(h - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'Z'; }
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
/* v5d: the last 7 days of the streak, for the week row with checks (profile, Home, weekly summary) */
function streakWeek(STK, now) {
  var dn = dayNum(now), out = [];
  for (var di = 6; di >= 0; di--) { var dd = new Date(now - di * 864e5); var on = STK.count > 0 && (dn - di) <= STK.last && (dn - di) > STK.last - STK.count; out.push({ label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][dd.getDay()], on: on, today: di === 0, cls: 'dw' + (on ? ' on' : '') + (di === 0 ? ' today' : '') }); }
  return out;
}
/* v5d: this device's own tally of the week (XP, duels, wins), for the Monday summary; display only, the server owns rewards */
function weekTally(roll) {
  var k = 'bb-week', W = null; try { W = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { }
  var n = weekNum(Date.now()); W = W || { cur: { n: n, xp: 0, duels: 0, wins: 0 }, prev: null, prev2: null };
  if (W.cur.n !== n) { W.prev2 = W.prev; W.prev = W.cur.n === n - 1 ? W.cur : { n: n - 1, xp: 0, duels: 0, wins: 0 }; if (W.prev2 && W.prev2.n !== n - 2) W.prev2 = null; W.cur = { n: n, xp: 0, duels: 0, wins: 0 }; }
  if (roll) { roll(W.cur); }
  try { localStorage.setItem(k, JSON.stringify(W)); } catch (e) { }
  return W;
}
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
  rules: { rounds: 7, qSec: 10, photoSec: 2, audioSec: 15, minPts: 10, maxPts: 20, lastDouble: true, floorSec: 30, floorPenalty: 3, revealMs: 1000, exitLp: 10, minLive: 30 },
  econ: { startCoins: 200, xpBase: 40, xpCorrect: 0, xpWin: 100, coinBase: 10, coinWin: 30, perfectCoins: 50, practicePct: 60, practiceCoinPct: 50, cupCoins: 500, cupXp: 300, questXp: 50, topicDayMult: 2 },
  shop: { prices: {}, off: {} },
  ads: { enabled: true, freeGames: 3, preSec: 6, postSec: 5, postEvery: 2, rewardSec: 8, rewardCoins: 50, rewardPerDay: 3, banner: true, house: false,
    net: { on: true, test: true, npa: false, pubId: 'ca-pub-0000000000000000', banner: '', inter: '', reward: '' }, campaigns: [] },
  events: { chaos: true, chaosTimer: 5, chaosMult: 2, cup: true, cupDay: 6, cupStart: 20, cupEnd: 23, holidays: true },
  quests: { off: {}, rewards: {} },
  leagues: { silver: 100, gold: 250, diamond: 450, twist: 700, win: 25, second: 10, loss: 5, botHalf: true, promote: 150, stay: 50 },
  bots: { skillAdj: 0, chat: true, off: {} },
  topics: { off: {}, sponsor: {}, ofDay: '', custom: [] },
  questions: { off: {}, edit: {}, add: {} },
  announce: { on: false, text: '', kind: 'info' },
  notify: { email: false }
};
function deepMerge(a, b) { var o = JSON.parse(JSON.stringify(a)); if (!b) return o; Object.keys(b).forEach(function (k) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object') o[k] = deepMerge(o[k], b[k]); else o[k] = b[k]; }); return o; }
/* ---------- ad waterfall: direct campaign → Google → house promo ---------- */
function isoDay(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
/* own campaigns only (v5): Google and the house promo are gone; an unsold slot shows nothing.
   place: inter (before/between duels), banner (Home), reward (video for coins), topic (sponsored topic, ctx.topic), duel (duel sponsor) */
function pickAd(cfg, place, ctx) {
  var A = cfg.ads, today = ctx.today, st = ctx.stats || {}, cc = String(ctx.cc || '').toUpperCase(), pool = [], tot = 0;
  (A.campaigns || []).forEach(function (c) {
    if (!c.on) return;
    var pl = c.place === 'both' ? (place === 'inter' || place === 'banner' ? place : '') : c.place; if (pl !== place) return;
    if (place === 'reward' ? !c.video : !(c.img || (place === 'inter' && c.video))) return;
    if (place === 'topic' && c.topic !== ctx.topic) return;
    if (c.from && today < c.from || c.to && today > c.to) return;
    var cs = (c.cc || '').toUpperCase().split(/[\s,]+/).filter(Boolean); if (cs.length && cs.indexOf(cc) < 0) return;
    var s = st[c.id] || {}, td = (s.d && s.d[today]) || 0;
    if (c.cap && td >= c.cap) return; if (c.perUser && (s.me && s.me[today] || 0) >= c.perUser) return;
    var w = Math.max(1, c.weight || 1); pool.push({ c: c, w: w }); tot += w;
  });
  if (!pool.length) return null;
  var r = (ctx.rand != null ? ctx.rand : Math.random()) * tot; for (var i = 0; i < pool.length; i++) { r -= pool[i].w; if (r < 0) return { src: 'direct', c: pool[i].c }; } return { src: 'direct', c: pool[0].c };
}
var CFG = deepMerge(CFG_DEFAULTS, null);
function loadCfg(srv) {
  /* srv: app_config.cfg from the server (the admin's live settings); without it the last local copy or the defaults */
  if (srv) { try { CFG = deepMerge(CFG_DEFAULTS, srv); } catch (e) { } }
  else { try { var raw = JSON.parse(window.localStorage.getItem('bb-admin') || 'null'); if (raw && raw.cfg) CFG = deepMerge(CFG_DEFAULTS, raw.cfg); } catch (e) { } }
  try { applyCustomTopics(CFG); } catch (e) { }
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
  hit: { _: ['Seriously?', 'Noted, {name}.', 'Oh, it’s on.', 'That’s going in the book.'], avenger: ['You’ll regret that, {name}.', 'Revenge is best served fast.'], calc: ['Statistically annoying.', 'Recalculating…'], chaos: ['LOL okay.', 'Chaos accepted!'], hoard: ['I’ll remember this.', 'Keep them coming. I’m saving up.'], prov: ['Is that all you’ve got?', 'Cute, {name}.'] },
  revenge: { _: ['Told you, {name}.', 'Payback!', 'Remember that last question? Me too.'], avenger: ['Balance restored.', 'We’re even now, {name}. Almost.'], prov: ['How does it feel, {name}?'] },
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
function applyCustomTopics(cfg) {
  var list = (cfg && cfg.topics && cfg.topics.custom) || [];
  list.forEach(function (c) {
    if (!c || !c.id || !c.name) return; var t = topicById(c.id);
    if (!t) { t = { id: c.id, q: [], custom: true }; TOPICS.push(t); }
    t.name = c.name; t.cat = c.cat || 'Culture'; t.hue = c.color || 'coral'; t.ic = c.ic || 'bulb'; t.cover = c.cover || ''; t.color = c.color || ''; t.desc = c.desc || '';
    if (t.cat && !CAT_INFO[t.cat]) CAT_INFO[t.cat] = c.catDesc || '';
  });
}
function guessCC() { try { var l = (navigator.language || 'en-SI').split('-')[1]; if (l && FLAGS[l.toUpperCase()]) return l.toUpperCase(); } catch (e) { } return 'SI'; }
var EDITOR_PICKS = ['flags', 'dinosaurs', 'heroes', 'chess', 'eurovision', 'coffee', 'space', 'egypt', 'internet', 'myth', 'oceans', 'sitcoms', 'f1', 'landmarks'];
var START_IDS = ['movies', 'animals', 'capitals', 'football', 'space', 'pop', 'food', 'history', 'games', 'flags', 'dinosaurs', 'heroes'];
function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return null; }
/* The questions and right answers live on the server (edge functions matchmaking and match). The client only knows
   how many questions a topic has: QN from rpc topic_question_counts, or the topic's own n before that has loaded.
   SAMPLE is a small sample bank that only the ?preview= screens get (src/game/previewBank.ts). */
var QN = null, SAMPLE = null;
export function setSampleBank(b) { SAMPLE = b || null; }
/* the avatar and flag for the public profile page (/u/<name>), drawn like everywhere else */
export function publicArt(look, name, cc) { var lk = look && typeof look === 'object' && Object.keys(look).length ? Object.assign({}, newProfile().look, look) : lookFromSeed(name || 'Player'); return { face: faceView(lk), avCls: AVS[lk.bg] || AVS[1], flag: FLAGS[cc] || FLAGS.XX, country: CC_NAME[cc] || '' }; }
function qCount(tid) { var t = topicById(tid); return !t ? 0 : QN ? (QN[tid] || 0) : (t.n || 0); }
function bankFor(cfg, tid) {
  var out = []; if (!SAMPLE) return out;
  (SAMPLE[tid] || []).forEach(function (q, i) { var m = q[6] && typeof q[6] === 'object' ? q[6] : null; out.push({ id: tid + '-' + i, q: q[0], a: q[1], w: [q[2], q[3], q[4]], d: q[5], tune: m ? undefined : q[6], img: m && m.img ? imgUrl(m.img) : '', qt: m && m.img ? m.type || 'photo_text' : 'text', alt: (m && m.alt) || '' }); });
  return out;
}
/* topics from the database (topics table): names, categories, colours and order; the art stays keyed by topic id */
function applyTopics(T) {
  if (!T || !T.rows || !T.rows.length) return;
  var byId = {}, next = []; TOPICS.forEach(function (t) { byId[t.id] = t; });
  T.rows.forEach(function (r) {
    if (!r || !r.id || r.active === false) return; var t = byId[r.id] || { id: r.id, custom: true, n: 0 };
    t.name = r.name || t.name || r.id; t.cat = r.category || t.cat || 'Culture'; t.hue = r.hue || t.hue || 'coral'; t.ic = TOPIC_ICON_BY_ID[r.id] || r.icon || t.ic || 'bulb';
    if (r.audio) t.audio = true; else delete t.audio;
    if (r.cover_url) t.cover = imgUrl(r.cover_url);
    if (t.custom && !t.color) t.color = r.hue || '';
    if (t.cat && CAT_INFO[t.cat] == null) CAT_INFO[t.cat] = '';
    next.push(t);
  });
  TOPICS.length = 0; next.forEach(function (t) { TOPICS.push(t); }); QN = T.counts || {};
}
/* question picking: easy to hard, fresh for everyone at the table first */
function levelPlan(n) { if (n <= 3) return [1, 1, 2].slice(0, n); var n1 = Math.round(n * 2 / 7), n3 = Math.round(n * 2 / 7), n2 = n - n1 - n3, out = []; for (var i = 0; i < n1; i++) out.push(1); for (i = 0; i < n2; i++) out.push(2); for (i = 0; i < n3; i++) out.push(3); return out; }
function oppSeen(name, qid, lvl, now) { var h = hashStr(String(name) + '|' + qid), pct = Math.min(70, 8 + (lvl || 3) * 4); return (h % 100) < pct ? now - (1 + (h >>> 7) % 60) * 864e5 : 0; }
function seenInfo(qid, mySeen, opps, now) { var times = [mySeen[qid] || 0].concat(opps.map(function (o) { return o.seen ? o.seen[qid] || 0 : oppSeen(o.name, qid, o.level, now); })), seenBy = times.filter(function (t) { return t > 0; }).length; return { tier: seenBy, mine: times[0] > 0 ? 1 : 0, last: Math.max.apply(null, times) }; }
function rankQs(list, mySeen, opps, now, rr) { var rnd = {}; list.forEach(function (q) { rnd[q.id] = rr(); }); var info = {}; list.forEach(function (q) { info[q.id] = seenInfo(q.id, mySeen, opps, now); });
  return list.slice().sort(function (a, b) { var A = info[a.id], B = info[b.id]; if (A.tier !== B.tier) return A.tier - B.tier; if (A.mine !== B.mine) return A.mine - B.mine; if (A.tier > 0 && A.last !== B.last) return A.last - B.last; return rnd[a.id] - rnd[b.id]; }); }
function pickPack(bank, n, mySeen, opps, now, rr) { var plan = levelPlan(n), used = {}, out = [], ranked = rankQs(bank, mySeen || {}, opps || [], now, rr || Math.random);
  plan.forEach(function (L) { var pick = null; for (var dist = 0; dist <= 2 && !pick; dist++) { for (var i = 0; i < ranked.length; i++) { var q = ranked[i], d = q.d || 2; if (!used[q.id] && Math.abs(d - L) === dist && (dist === 0 || d <= L || !ranked.some(function (x) { return !used[x.id] && Math.abs((x.d || 2) - L) === dist && (x.d || 2) < L; }))) { pick = q; break; } } } if (pick) { used[pick.id] = 1; out.push(pick); } });
  return out.sort(function (a, b) { return (a.d || 2) - (b.d || 2); }); }
function floorOrder(bank, mySeen, opps, now) { var ranked = rankQs(bank, mySeen || {}, opps || [], now, Math.random), by = { 1: [], 2: [], 3: [] }; ranked.forEach(function (q) { by[Math.min(3, Math.max(1, q.d || 2))].push(q); });
  var out = [], take = function (L, k) { for (var i = 0; i < k && by[L].length; i++) out.push(by[L].shift()); }; take(1, 3); take(2, 5); while (by[1].length + by[2].length + by[3].length) { take(2, 1); take(3, 2); if (!by[2].length && !by[3].length) take(1, 3); } return out; }
function tLvl(xp) { return Math.min(15, Math.floor(Math.sqrt((xp || 0) / 40)) + 1); } /* topic level, 1–15 (v5d); each level has its own question mix (rules.ts MIX15) */
function parseTune(s) { var NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }; return s.split(' ').map(function (tok) { var p = tok.split(':'), len = p[1] ? parseFloat(p[1]) : 1; if (p[0] === '-') return { f: 0, l: len }; var m = /^([A-G]#?)(\d)$/.exec(p[0]); var midi = 12 * (+m[2] + 1) + NOTE[m[1]]; return { f: 440 * Math.pow(2, (midi - 69) / 12), l: len }; }); }
/* v5f: a topic whose own icon is drawn here wins over the icon set in Admin */
var TOPIC_ICON_BY_ID = { lyrics: 'lyrics' };
var TOPIC_ICON = { lyrics: 'M4 4h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM6 8h9M6 11.5h2.5M10.5 11.5H13', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9',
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

/* ---------- DUELBOLT audio ---------- */
var AUD_BASE = '/audio/';
// canvas: audio lives in the artifact's asset store (MP4/AAC); elsewhere (local, Lovable) the files under audio/
var AUD_BLOB = {}; // canvas only
var AUD_BLOB_CANVAS = { bb_mus_hard_strong: '/_blob/92a429689c6929600af13c62826d24a6', bb_sfx_floor_clock: '/_blob/0a0dbdb3781cbc598200514ab826f164', bb_sfx_floor_out: '/_blob/1a6419e2afd5b32ca00a84a3bd0122e2', bb_mus_hard: '/_blob/cd61b90134304042217a4f0bd8c3fe61', bb_mus_lobby1: '/_blob/a949ac6070f629f0de0bb733db2ec861', bb_mus_lobby2: '/_blob/0f0db2a228e131a82c18a841decbfe2a', bb_mus_quiz1: '/_blob/b449cb85b0816f071bcc4e9edd53b030', bb_mus_quiz2: '/_blob/6727118364052d71399a5793da91324b', bb_mus_tense: '/_blob/09985e5ac0b9726f806f83598e3b0a19', bb_mus_welcome1: '/_blob/d6b8c35539365273e76afe3a4812626a', bb_mus_welcome2: '/_blob/d8016c2f46d6aadb0d2847ec381016cb', bb_sfx_clock: '/_blob/cd8ce0b30febd21099dc6e4f1f4da401', bb_sfx_clock_out: '/_blob/56a411bde337bb21aa8f13b5f4834a0b', bb_sfx_clock_press: '/_blob/3ace93983e3ffbb5579bc21d2757c31c', bb_sfx_clock_switch: '/_blob/0fe596be76af4527e292f4dec18db068', bb_sfx_coin: '/_blob/70dfab5f7bb056314f0982bae173e5c6', bb_sfx_coins: '/_blob/5f68411a98676400d58df271993ed241', bb_sfx_correct1: '/_blob/745334f1967a09fb35ead58306fc7db9', bb_sfx_correct2: '/_blob/f8ba24fab32d2c6e67c8e59ea9f17ef1', bb_sfx_correct_fast: '/_blob/87bd9b00b0d3f46c7ddcaf4fb22d7c06', bb_sfx_count: '/_blob/a84a40bd053dc15ddee089b9aec24f75', bb_sfx_ding: '/_blob/d5b157cbb2018320f92c1d6243823f0a', bb_sfx_emote_get: '/_blob/c22616f6375dacbd8d913406ea0fe963', bb_sfx_emote_send: '/_blob/e38f2134c2b28a8e3068b0d10ff88fbf', bb_sfx_final_alert: '/_blob/97e87c2cd404859f95d1e46ba8d1d601', bb_sfx_go: '/_blob/50ba5ac6873f1331801a33e1c4242a69', bb_sfx_heartbeat: '/_blob/6db89a5c085256c90262ca7d4b4ea38a', bb_sfx_join: '/_blob/098d83940c1e8f2d7d30ca9ea790f9cb', bb_sfx_levelup_small: '/_blob/36cdebb5d0294027419cf3d6fbc86f36', bb_sfx_lock: '/_blob/92ca76349042736c5d27afbc31380c0e', bb_sfx_opp: '/_blob/9a7ed2bebb275e134e5d31939395e0b3', bb_sfx_pass: '/_blob/881f80c088bcb364fdfd60c8199dadf7', bb_sfx_penalty: '/_blob/b86c364cd4b771dad627c65f653e7536', bb_sfx_point: '/_blob/75d272df4309da1e5a53fc0c2ad0b14d', bb_sfx_points_land: '/_blob/340743c40bd8a60af366f6a6ef05e3df', bb_sfx_q_deal: '/_blob/de18fae4e41952704d9403a2d44b8a8f', bb_sfx_q_in: '/_blob/78195201811008082955b5d3320a0457', bb_sfx_reveal: '/_blob/7b09ccc569ecc12f900e63d6db3d8a6b', bb_sfx_reward: '/_blob/1a3c973ee67e9e95bf0628a92dae3455', bb_sfx_streak: '/_blob/d4912cfcaf672c9c04269b1d39c808b6', bb_sfx_tick: '/_blob/b5b6548df56931383c3094ad4eab91c4', bb_sfx_tick_urgent: '/_blob/d717028398c426b752c0b939df416dea', bb_sfx_timeup: '/_blob/10b634ad3e471b4baace2540c1579d4b', bb_sfx_ui_close: '/_blob/65fa663d3d830755fd71531e06372e20', bb_sfx_ui_deselect: '/_blob/70b521b21ce299692b0cd437f39c7688', bb_sfx_ui_error: '/_blob/375085064b49b1e7c70dde423b90b2aa', bb_sfx_ui_open: '/_blob/f6cf46e42c48d5cae46bbb80294f7b2b', bb_sfx_ui_play: '/_blob/ccbf1b81d9b569e1ff7cce746c1ec2c8', bb_sfx_ui_select: '/_blob/7060788807dd30c1a17dd9cbc99fceea', bb_sfx_ui_shuffle: '/_blob/5c857e28234937f93fcc1f63793559ab', bb_sfx_ui_tab: '/_blob/c8d9ffd790f321a908578d958bde6bf0', bb_sfx_ui_tap: '/_blob/5f1f48d736c3d2a5a115246a84eb5c15', bb_sfx_ui_toast: '/_blob/9e19f2d1220334463a1129fbf2c7d373', bb_sfx_ui_toggle_off: '/_blob/f06c2eaaf771b400888d5f8de8af75a9', bb_sfx_ui_toggle_on: '/_blob/b29824fdea7419e592323afb6dede9da', bb_sfx_volt1: '/_blob/c662ac7af43df470e58694b4f38880d6', bb_sfx_volt2: '/_blob/ea63c87285528c71957314137910dbec', bb_sfx_volt3: '/_blob/8c3f6c3394d7f2e3081b66c96d4ebb32', bb_sfx_wrong: '/_blob/be3767337e61fbd075d7ccf630b7a3d1', bb_st_lose: '/_blob/7a952d5e290d5ae277483c7831555460', bb_st_reveal1: '/_blob/e13012fc55dac9ae131d43b07a56d7eb', bb_st_reveal2: '/_blob/7a8c7e60e29728374262228c5a3c0454', bb_st_win1: '/_blob/ef4ac0e2f18dca8226ddb1252284b73d', bb_st_win2: '/_blob/52071c6d98194131c166c3e30f8db8de' , bb_sfx_buy: '/_blob/b905e1005047923bbd3ecc1094634417', bb_sfx_combo: '/_blob/8e2fff8dceeba7f9418bf7e8f1dc33a5', bb_sfx_copy: '/_blob/179864ae99b947f0c87b3e531d64cd50', bb_sfx_draw: '/_blob/62837762563bd9233f63d23d01a7d386', bb_sfx_equip: '/_blob/32de2438bc5fb9423a29af998b9d76d7', bb_sfx_levelup_big: '/_blob/0b5f94f42752092fda09e5256c2169ef', bb_sfx_perfect: '/_blob/528acdfe57752193c27706bfbe12bf97', bb_sfx_photo: '/_blob/9ad3088b33e8616b297ec3239ad0f868', bb_sfx_pop: '/_blob/20e0c3efa91520a4a17a26847c403f1b', bb_sfx_promote: '/_blob/c9fc1ebad27f8b42eb36ebdbba9ccfa5', bb_sfx_search_ping: '/_blob/4af06551d3557007841e3ad5d392ba44', bb_sfx_stamp: '/_blob/0e0be86719388dbee70970c8f0a3556e', bb_sfx_tour: '/_blob/6dd7da1281aa78944897084d422aaf4f', bb_sfx_vs_zap: '/_blob/a73dbbba61e71579f7f6803c58d94a71', bb_sfx_whoosh: '/_blob/3126d6f22ee78436c5843e515360affd', bb_sfx_xp_tick: '/_blob/e54471cfa3bf750064ffe57f1c62918c'};
var IMG_BLOB = {}; // canvas only
var IMG_BLOB_CANVAS = { 'cover_sample.png': '/_blob/3a83a0955ceb81fd6a8f949213f7b6c0', flag_be: '/_blob/4b64ae0b8775c93ffa9dd2f3d0716369', flag_br: '/_blob/e09400cfa969a2a1f83998f2303520b1', flag_de: '/_blob/9696357a0600da616fe495562da4c5ab', flag_fi: '/_blob/c5de1df8b1bd01f1af5985fe695a1b1c', flag_gr: '/_blob/888efc8101043504981f76a95dd1335a', flag_ie: '/_blob/5fb8008ce0ee56dcdb56f968ca2c4dfb', flag_it: '/_blob/ee155ff37ca1ab3c8c8c02e6c596a9e1', flag_jp: '/_blob/3ef65b1ad7d170d44093448a44561da6', flag_ng: '/_blob/3d26fec36535e760ba142faa8097418d', flag_nl: '/_blob/b7f8e3c44049d645dc8fa739c393d7a0', flag_no: '/_blob/c893c822cf0320b52844596f15da5232', flag_pl: '/_blob/3981fcd05f61aacbc66392dd60d2e317', flag_se: '/_blob/e15626504b45d6a5521436c2dc8988e4', flag_ua: '/_blob/76b24279f96219201c275e2c1d846f01' };
function imgUrl(f) { if (!f) return ''; if (/^(data:|https?:|\/)/.test(f)) return f; var local = /^(localhost|127\.)/.test(location.hostname); return !local && IMG_BLOB[f] ? IMG_BLOB[f] : '/img/' + f + (/\.[a-z]+$/.test(f) ? '' : '.jpg'); }
function audUrl(f) { var local = /^(localhost|127\.)/.test(location.hostname); return !local && AUD_BLOB[f] ? AUD_BLOB[f] : AUD_BASE + f + '.m4a'; }
var SFX_PACK = null;
function sfxPack() { if (!SFX_PACK) SFX_PACK = fetch('/audio/sfx.pack').then(function (r) { if (!r.ok) throw new Error('no pack'); return r.arrayBuffer(); }).then(function (ab) { var n = new DataView(ab).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))); return { ab: ab, idx: idx, base: 4 + n }; }).catch(function () { return null; }); return SFX_PACK; }
/* v5f: sounds that are not in the pack are fetched while the player looks at Home, so the first tap only has to decode them */
var AUD_MEM = {};
function audPrefetch(f) { if (!AUD_MEM[f]) AUD_MEM[f] = fetch(audUrl(f)).then(function (r) { if (!r.ok) throw new Error('aud'); return r.arrayBuffer(); }).catch(function () { delete AUD_MEM[f]; return null; }); }
function audBytes(f) { var m = AUD_MEM[f]; if (m) { delete AUD_MEM[f]; return m.then(function (ab) { return ab || audBytes0(f); }); } return audBytes0(f); }
function audBytes0(f) { return sfxPack().then(function (P) { var e = P && P.idx[f]; if (e) return P.ab.slice(P.base + e[0], P.base + e[0] + e[1]); return fetch(audUrl(f)).then(function (r) { return r.arrayBuffer(); }); }); }
var SFX_DEF = {
  tap: ['bb_sfx_ui_tap', 0.5], play: ['bb_sfx_ui_play', 0.8], tab: ['bb_sfx_ui_tab', 0.45], open: ['bb_sfx_ui_open', 0.45], close: ['bb_sfx_ui_close', 0.4],
  on: ['bb_sfx_ui_toggle_on', 0.5], off: ['bb_sfx_ui_toggle_off', 0.45], select: ['bb_sfx_ui_select', 0.55], deselect: ['bb_sfx_ui_deselect', 0.45],
  error: ['bb_sfx_ui_error', 0.5], toast: ['bb_sfx_ui_toast', 0.4], shuffle: ['bb_sfx_ui_shuffle', 0.7], join: ['bb_sfx_join', 0.55], count: ['bb_sfx_count', 0.7],
  go: ['bb_sfx_go', 0.85], swap: ['bb_sfx_clock_switch', 0.75], qin: ['bb_sfx_q_in', 0.5], deal: ['bb_sfx_q_deal', 0.35], lock: ['bb_sfx_lock', 0.65], correct: [['bb_sfx_correct1', 'bb_sfx_correct2'], 0.75],
  fast: ['bb_sfx_correct_fast', 0.85], wrong: ['bb_sfx_wrong', 0.5], timeup: ['bb_sfx_timeup', 0.55], tick: ['bb_sfx_tick', 0.4], urgent: ['bb_sfx_tick_urgent', 0.6],
  opp: ['bb_sfx_opp', 0.4], reveal: ['bb_sfx_reveal', 0.55], point: ['bb_sfx_point', 0.3], land: ['bb_sfx_points_land', 0.6], finalq: ['bb_sfx_final_alert', 0.8],
  clock: ['bb_sfx_clock', 0.4], press: ['bb_sfx_clock_press', 0.65], pass: ['bb_sfx_pass', 0.55], penalty: ['bb_sfx_penalty', 0.7], heart: ['bb_sfx_heartbeat', 0.7],
  clockout: ['bb_sfx_clock_out', 0.8], floorclock: ['bb_sfx_floor_clock', 0.3], floorstrong: ['bb_mus_hard_strong', 1], floorout: ['bb_sfx_floor_out', 0.9], esend: ['bb_sfx_emote_send', 0.5], eget: ['bb_sfx_emote_get', 0.5], coin: ['bb_sfx_coin', 0.5], coins: ['bb_sfx_coins', 0.6],
  ding: ['bb_sfx_ding', 0.6], streak: ['bb_sfx_streak', 0.75], reward: ['bb_sfx_reward', 0.75], lvlsmall: ['bb_sfx_levelup_small', 0.7], volt: [['bb_sfx_volt1', 'bb_sfx_volt2', 'bb_sfx_volt3'], 0.55],
  whoosh: ['bb_sfx_whoosh', 0.7], vszap: ['bb_sfx_vs_zap', 0.75], stamp: ['bb_sfx_stamp', 0.75], pop: ['bb_sfx_pop', 0.7], buy: ['bb_sfx_buy', 0.75], equip: ['bb_sfx_equip', 0.6],
  ping: ['bb_sfx_search_ping', 0.45], combo: ['bb_sfx_combo', 0.7], lvlbig: ['bb_sfx_levelup_big', 0.85, 1], promote: ['bb_sfx_promote', 0.85, 1], xptick: ['bb_sfx_xp_tick', 0.35],
  copy: ['bb_sfx_copy', 0.55], photo: ['bb_sfx_photo', 0.55], tour: ['bb_sfx_tour', 0.5], draw: ['bb_sfx_draw', 0.75, 1], perfect: ['bb_sfx_perfect', 0.85, 1],
  sweep: ['bb_sfx_sweep', 0.35], pin: ['bb_sfx_pin', 0.6], sparkle: ['bb_sfx_sparkle', 0.45], scantick: ['bb_sfx_scan_tick', 0.16],
  chestshake: ['bb_sfx_chest_shake', 0.6], chestopen: ['bb_sfx_chest_open', 0.7], goalpip: ['bb_sfx_goal_pip', 0.45], goaldone: ['bb_sfx_goal_done', 0.75], star: ['bb_sfx_star', 0.5],
  win: [['bb_st_win1', 'bb_st_win2'], 0.9, 1], lose: ['bb_st_lose', 0.85, 1], found: ['bb_st_reveal1', 0.85, 1], bigreveal: ['bb_st_reveal2', 0.9, 1]
};
var MUSIC_DEF = { hub: ['bb_mus_welcome1', 'bb_mus_welcome2'], lobby: ['bb_mus_lobby1', 'bb_mus_lobby2'], quiz: ['bb_mus_quiz1', 'bb_mus_quiz2'], tense: ['bb_mus_tense'], hard: ['bb_mus_hard'] };
/* Floor music: HARD light part, then the strong part from 1:32 timed so its peak (2:01) lands on the losing clock's zero */
var FM = { strongAt: 92.0, climax: 121.0, beat: 0.53182, bar: 2.12728, loopFrom: 225.05, loopTo: 190.9205, trigger: 10 };   /* bb_mus_floor: the light loop of bb_mus_hard (54.4625–88.6 s) written out four times */
var FLOOR_LOOP = 32.011088, FLOOR_TICK = FLOOR_LOOP / 32, FLOOR_LEAD = 0.00698;
var SFX_PRELOAD = ['sweep', 'pin', 'sparkle', 'scantick', 'chestshake', 'chestopen', 'goalpip', 'goaldone', 'star', 'floorclock', 'floorout', 'lvlbig', 'promote', 'buy', 'equip', 'copy', 'tour', 'draw', 'perfect', 'pop', 'ping', 'whoosh', 'vszap', 'stamp', 'combo', 'photo', 'xptick', 'swap', 'tap', 'play', 'tab', 'open', 'close', 'select', 'deselect', 'error', 'toast', 'shuffle', 'join', 'count', 'go', 'qin', 'deal', 'lock', 'correct', 'fast', 'wrong', 'timeup', 'tick', 'urgent', 'opp', 'reveal', 'point', 'land', 'finalq', 'win', 'lose', 'found', 'bigreveal', 'coin', 'coins', 'ding', 'reward', 'streak', 'volt', 'on', 'off'];
// legacy event names used across the code → DUELBOLT sounds
var SND_MAP = { color: 'select', deal: 'deal', play: 'lock', tick: 'tick', bad: 'error', join: 'join', full: 'play', coin: 'coin', emote: 'eget', skip: 'press', twist: 'correct', win: 'win', lose: 'lose', rev: 'reveal', pen: 'penalty', draw: 'tap', chain: 'reveal', jump: 'fast' };


var LEGAL_OP = 'Five Lines Interactive (Mesko productions, radijska dejavnost, Matic Meško s.p.), Borštnikova ulica 33, 2000 Maribor, Slovenia';
var LEGAL_REG = 'Registration number 8988838000, tax number 87082624. We are not registered for VAT.';
var LEGAL_MAIL = 'info@duelbolt.app';
var HELP_TOPICS = [['account', 'My account'], ['bug', 'Something is broken'], ['question', 'A question or answer is wrong'], ['idea', 'An idea'], ['other', 'Something else']];
var LEGAL_SITE = 'duelbolt.app';
var LEGAL = {
  terms: { title: 'Terms of Use', updated: '15 December 2026', intro: 'These terms apply when you play DUELBOLT on the web or in the app. By creating a profile or playing a game you accept them.', sections: [
    { h: 'Who runs DUELBOLT', p: ['DUELBOLT (' + LEGAL_SITE + ') is run by ' + LEGAL_OP + '. ' + LEGAL_REG + ' You can reach us at ' + LEGAL_MAIL + '.'] },
    { h: 'Who can play', p: ['You need to be at least 13 years old. If you are under 15, you also need permission from a parent or guardian.', 'If you are under 15, we show no ads and we do not use analytics for you.'] },
    { h: 'Your profile', p: ['Pick a nickname that does not insult anyone, impersonate someone or advertise anything. We can change or remove names that break this rule.', 'If you add an email, keep your login to yourself. You are responsible for what happens in your account.'] },
    { h: 'Fair play', p: ['No cheating: no scripts, automated answering, multiple accounts to boost rankings, or exploiting bugs. Be decent in reactions and challenges.', 'We can reset scores, remove players from leaderboards or suspend accounts that break these rules.'] },
    { h: 'Computer opponents', p: ['When not enough players are online, you may be matched with computer-controlled opponents so you never wait long for a game. They play by the same rules, questions and timers as you.', 'When you choose Play vs Computer yourself, your opponent is always a computer player.'] },
    { h: 'Coins, XP and items', p: ['Coins, XP, Level, Mastery and shop items are part of the game. They have no cash value, cannot be sold or exchanged for money, and only change how things look. They never give anyone an advantage.', 'We can adjust prices, rewards and items, and leaderboards reset on a schedule.'] },
    { h: 'Purchases', p: ['Paid features such as removing ads are sold through the app store or payment provider shown at checkout, and their terms apply to the payment. Your rights as a consumer under EU and Slovenian law stay in place.', 'Digital content starts right after purchase. When you confirm that, you lose the 14-day right of withdrawal for that purchase.'] },
    { h: 'Ads', p: ['The free version shows ads served by Google. How ad data is used is explained in the Privacy Policy.'] },
    { h: 'Questions and mistakes', p: ['We check every question, but mistakes happen. Use Report on any question you think is wrong. We may correct or remove it without changing past results.'] },
    { h: 'Our content', p: ['The DUELBOLT name, logo, design, questions, illustrations, music and sounds belong to us or our licensors. You may use them only to play the game.'] },
    { h: 'Availability', p: ['We work to keep DUELBOLT running, but we cannot promise it will always be available or free of errors. We can change, pause or end features.'] },
    { h: 'Ending your account', p: ['You can delete your account and all its data at any time in Profile › Settings › Delete account. We can suspend or close accounts that seriously or repeatedly break these terms.'] },
    { h: 'Liability', p: ['As far as the law allows, we are not liable for indirect losses or lost progress. Nothing here limits liability that cannot be limited by law, or your rights as a consumer.'] },
    { h: 'Law and disputes', p: ['Slovenian law applies. If you live in another EU country, you keep the protection of your local consumer law. Disputes go to the competent court in Maribor unless consumer law gives you another choice.'] },
    { h: 'Changes to these terms', p: ['If we change these terms, we will show a notice in the game before the new version applies.'] }
  ] },
  privacy: { title: 'Privacy Policy', updated: '16 December 2026', intro: 'This policy explains what data DUELBOLT collects, why, and what you can do about it.', sections: [
    { h: 'Who is responsible', p: ['The controller of your data is ' + LEGAL_OP + '. ' + LEGAL_REG + ' Contact: ' + LEGAL_MAIL + '.'] },
    { h: 'What we collect', p: ['Account: an anonymous account for your device when you play without signing in, your email address if you add one, your nickname, the look of your avatar and the country you choose.', 'Game data: answers, points, XP, coins, Level and Mastery, streaks, topics you follow, friends you add and questions you report.', 'Device and usage data: device and browser type, IP address, app events and error logs.', 'Advertising data: advertising identifiers and cookies set by Google when ads are shown.'] },
    { h: 'Why we use it', p: ['To run the game and your account, and to show leaderboards (needed to provide the service).', 'To keep the game fair and secure, and to fix errors (our legitimate interest).', 'To count visits without cookies (our legitimate interest), and to measure how the game is played (only with your consent).', 'To show ads that pay for the free version. Personalised ads are only shown with your consent; otherwise Google shows non-personalised ads.'] },
    { h: 'What other players see', p: ['Your nickname, avatar, country, Level, points and league position are visible to other players.'] },
    { h: 'Who we share data with', p: ['Lovable and Supabase host the game, our database and sign-in. Visit counts run on our own domain without cookies. When ads are on, Google provides them (AdSense on the web, AdMob in the app) and may act as an independent controller under its own privacy policy.', 'We do not sell your personal data.'] },
    { h: 'Transfers outside the EU', p: ['Some of these providers process data in the United States. Those transfers rely on the EU-US Data Privacy Framework or the European Commission’s standard contractual clauses.'] },
    { h: 'Cookies and storage', p: ['We keep your sign-in and settings in your browser so the game works; your progress is stored on our servers. Game analytics and advertising cookies are only used after you agree in the consent window we show when you first open the game. Refusing is as easy as agreeing, and you can change your choice at any time in Profile › Settings › Privacy choices.'] },
    { h: 'How long we keep it', p: ['Account and game data: while your account exists, then deleted within 30 days. Guest accounts without an email that are not opened for 12 months are deleted. Support messages: until answered, then up to 12 months. Question reports: 12 months. Server logs: 90 days. Analytics data: up to 14 months.'] },
    { h: 'Your rights', p: ['You can ask for a copy of your data, correct it, delete it, limit or object to its use, and take it with you. Where we rely on consent, you can withdraw it at any time. You can download a copy of your data in Profile › Settings › Download my data, and delete your account and its data yourself in Profile › Settings › Delete account.', 'Write to ' + LEGAL_MAIL + '. You can also complain to the Information Commissioner of the Republic of Slovenia (www.ip-rs.si).'] },
    { h: 'Children', p: ['DUELBOLT is for players aged 13 and over. When you first open the game we ask for your year of birth. We do not store it: we only keep whether you are 13 or 14, or 15 and older. If you are under 13 you cannot play, and nothing is kept about you.', 'If you are under 15 we show no ads and record no usage analytics, and you cannot turn them on.', 'If you think a child gave us data without permission, contact us at ' + LEGAL_MAIL + ' and we will delete it.'] },
    { h: 'Security', p: ['Data is encrypted in transit, and access is limited to the people who need it to run the game.'] },
    { h: 'Changes', p: ['If we change this policy, we will show a notice in the game.'] }
  ] }
};
var NAV_IC = {
  home: 'M4.5 10.2 12 3.8l7.5 6.4v9.3c0 .6-.5 1-1 1h-4.2v-5.6H9.7v5.6H5.5c-.5 0-1-.4-1-1z',
  topics: 'M4.5 8.5h11a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 19.5V10a1.5 1.5 0 0 1 1.5-1.5zM7 5h11.5A2.5 2.5 0 0 1 21 7.5V17',
  ranks: 'M3 20.5h18M4.5 20.5V15h5v5.5M9.5 20.5V10h5v10.5M14.5 20.5V13h5v7.5M12 3.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z',
  profile: 'M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9.2 10.2v1.2M14.8 10.2v1.2M8.8 14.6c1.8 1.7 4.6 1.7 6.4 0'
};
var CAT_INFO = { Popular: 'What everyone is playing', Geography: 'Capitals, maps and places', Science: 'Space, the body and big ideas', Nature: 'Animals of every kind', Sport: 'Football, the Olympics and more', 'Film & TV': 'Blockbusters and binge-worthy series', Music: 'Hits, decades and tunes to name', History: 'Empires, revolutions and turning points', Lifestyle: 'Food and drink from everywhere', Culture: 'Art, books and words', Games: 'Consoles, classics and characters', Tech: 'Gadgets, the web and how things work' };
function illuView(tid) { var tc = topicById(tid); if (tc && tc.cover) { var a0 = []; a0.img = tc.cover; a0.bg = "url('" + tc.cover + "')"; return a0; } var arr = (ILLU[tid] || []).map(function (p) { var st = p[0].indexOf('s:') === 0; return { d: p[1], f: st ? 'none' : p[0], s: st ? p[0].slice(2) : 'none', w: p[2] || 3 }; }); arr.img = ''; arr.bg = 'none'; return arr; }
function topicPlays(tid) { return 400 + hashStr(tid + 'plays') % 9000; }
function topicFollowers(tid) { return 80 + hashStr(tid + 'fol') % 2400; }
var TPAL = ['coral', 'teal', 'violet', 'amber', 'sky', 'pink'];
/* topic colour that leads the duel screens (v5): a hand-picked hex per topic, else the palette colour */
var PAL_HEX = { coral: '#FF7A66', teal: '#34D1BF', violet: '#AC8FFF', amber: '#FFC447', sky: '#6FA8FF', pink: '#FF8FC0' };
var TOPIC_HEX = {"lyrics":"#B65FD6","capitals":"#4984FF","geo":"#22A06B","europe":"#7582DD","flags":"#EE5050","rivers":"#1593D1","islands":"#13B5A4","mountains":"#847BED","usstates":"#D56275","landmarks":"#EE9B2F","space":"#8B78DE","body":"#F05A78","science":"#17A2B8","chemistry":"#2DB46E","physics":"#5584E8","dinosaurs":"#7AA63A","weather":"#3FA9F5","math":"#9A70F5","inventions":"#F2B21B","animals":"#D9772B","oceans":"#1D8AE8","birds":"#E8B23A","plants":"#3FA34D","pets":"#EF6F5E","football":"#1FA05A","olympics":"#4F84EE","tennis":"#D9673A","basketball":"#8280D1","f1":"#E75A5A","winter":"#5AB4E8","cycling":"#F2C230","movies":"#ED4D61","tv":"#8F74ED","animated":"#F2A23A","heroes":"#6A81EB","sitcoms":"#F26FA0","pop":"#F25C9A","retro":"#9D70F5","classical":"#BC6EA9","folk":"#D98B3A","rock":"#7886C7","hiphop":"#9076E5","eurovision":"#607FFF","instruments":"#D9733A","history":"#C8913A","egypt":"#E0B03A","rome":"#DA654E","ww2":"#7E9044","explorers":"#2A9696","food":"#F26B4F","coffee":"#B87852","cars":"#3D88E8","fashion":"#E35DA6","desserts":"#F28FB0","art":"#A66CEB","books":"#2F9971","words":"#F2B33A","myth":"#7C80D2","architecture":"#518BCB","games":"#9673EA","boardgames":"#2FA88A","chess":"#7B86C3","internet":"#2F8CF0"};
function topicHex(tid) { return TOPIC_HEX[tid] || PAL_HEX[tColor(tid)] || '#FF7A66'; }
function tcls(tid) { return 'tc-' + tColor(tid) + ' tt-' + tid; }
function setTopicColour(tid) { try { var hx = topicHex(tid); if (document.documentElement.style.getPropertyValue('--tc') !== hx) document.documentElement.style.setProperty('--tc', hx); } catch (e) { } }
function tColor(tid) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === tid) return TOPICS[i].color && TPAL.indexOf(TOPICS[i].color) >= 0 ? TOPICS[i].color : TPAL[(i * 5) % 6]; return 'coral'; }
var TOUR_KIND = ['Marathon', 'Showdown', 'Blitz', 'Masters'];
var HUE_CC = { blue: 'violet', mint: 'teal', violet: 'violet', coral: 'coral', amber: 'amber', pink: 'coral' };
function qCard(color, txt) { return { cls: 'card c-' + color + ' k-num', shapeD: SHAPES[SHAPE_OF[color]], big: txt, hasBig: true, isIcon: false, iconD: '', isWild: false, isWildish: false, aria: txt }; }

class Component extends React.Component {
  render() { return React.createElement(AppView, { V: this.renderVals() }); }
  constructor(props) {
    super(props);
    var self = this;
    this.H = ['toggleSound', 'toggleMuteAll', 'toggleMotion', 'toggleHaptics', 'openLobby', 'cancelLobby', 'startNowBots', 'openCpu', 'closeCpu', 'cpuBg', 'playCpu', 'openRoom', 'startRoom',
      'openRules', 'closeRules', 'rulesBg', 'goHome', 'newTable', 'drawCard', 'playPending', 'keepPending', 'cancelPick', 'cancelPickBg', 'askExit', 'cancelExit', 'exitBg', 'doExit',
      'roomHostTab', 'roomJoinTab', 'copyRoom', 'newCode', 'onCode', 'tryJoin', 'codeKey', 'pickClassic', 'pickExtreme', 'multiOne', 'multiAll', 'pressTwist', 'catchIt',
      'goProfile', 'consentAll', 'consentNone', 'consentChoose', 'consentSave', 'consentAge15', 'consentAgeUnder', 'onBirthYear', 'csBack', 'closeWeekSum', 'liveAccept', 'liveDecline', 'liveAsync', 'liveStop', 'bdayYes', 'bdayNo', 'openHelp', 'closeHelp', 'onHelpMsg', 'onHelpEmail', 'helpGo', 'downloadData', 'signInEmail', 'a2hsAdd', 'a2hsLater', 'a2hsOk', 'sendWa', 'consentToggleAds', 'consentToggleAna', 'askDelete', 'cancelDelete', 'confirmDelete', 'challengeLink', 'playDaily', 'closeShopPv', 'goQuests', 'goShop', 'editProfile', 'copyInvite', 'simInvite', 'toggleEmotes', 'onHandScroll', 'resPrimary', 'resHome', 'openShare', 'closeShare',
      'shareBg', 'doShare', 'copyShare', 'closeLevelUp', 'cancelRematch', 'cupBack', 'cupPlay', 'cupWatch', 'toggleMusic', 'claimAd', 'closeAd', 'skipAd', 'adClick', 'bannerClick', 'watchRewardAd', 'doubleCoins', 'toggleNoAds', 'toggleCb', 'skipTutorial', 'storyLevel', 'storyStreak', 'storyLeague', 'storyCup', 'onFriendQuery', 'toggleAllRecent', 'answer0', 'answer1', 'answer2', 'answer3', 'floorPass', 'replayTune', 'closeTopic', 'topicBg', 'topicOnline', 'topicCpu', 'toggleFav', 'dismissTip', 'closeReport', 'sendReport', 'showAllTopics', 'quickPlay', 'onTopicQuery', 'clearTopicQuery', 'tabTopicsList', 'tabTours', 'openChallenge', 'closeChallenge', 'scrollRanks', 'closeInterests', 'finishInterests', 'tPrev', 'tNext', 'goTopics', 'openPicker', 'closePicker', 'pickRandom', 'pickAll', 'pickerRoom', 'pickerCpu', 'heroPlay', 'heroOpen', 'closePlayer', 'plFollow', 'plChallenge', 'plBlock', 'plReport', 'plReportGo', 'onGuestName', 'guestKey', 'guestGo', 'sendPlay', 'sendCopy', 'sendMsgr', 'closeSend', 'topicFloor', 'guideGo', 'guideSkip', 'tourNext', 'tourSkip', 'tourBg', 'replayGuide', 'openTerms', 'openPrivacy', 'closeLegal', 'toggleAdsP', 'toggleAna', 'startSurprise', 'startEdit', 'navPlay', 'lobbyChange', 'tutEdit', 'onBetaCode', 'betaKey', 'betaGo', 'keepEmail', 'onKeepEmail', 'keepEmailKey', 'keepEmailGo', 'closeKeep', 'chModeDuel', 'chModeFloor', 'challengeBg'];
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
    var st = { topic: null, report: null, tip: true, allTopics: false, tq: '', topicsTab: 'topics', tBoard: 'global', tPeriod: 'week', challenge: false, interests: null, screen: 'hub', tab: 'play', mode: 'classic', sound: true, music: true, theme: 'dark', cb: false, motion: true, haptics: true, v: 0, picking: null, multi: null, rules: false, exit: false,
      emoteOpen: false, board: 'world', shopTab: 'table', cpu: { open: false, n: 2, lvl: 'normal' }, ob: { open: false, edit: false, name: '', look: newProfile().look, cc: 'SI' },
      room: { tab: 'host', guests: [], code: this.makeCode(), size: 2, copied: '', joinCode: '', joinMsg: '', k: 0 }, inviteCopied: '', shareMsg: '' };
    var pv = props && props.preview;
    if (!pv || pv === 'live') { loadCfg(); try { applyTopics(net.cachedTopics()); } catch (e) { } }
    this.prof = newProfile();
    this.prof.coins = CFG.econ.startCoins;
    if (!pv || pv === 'live') {
      try {
        var saved = JSON.parse(window.localStorage.getItem('bb-settings') || 'null');
        if (saved) { st.sound = saved.sound !== false; st.music = saved.music !== false; st.theme = saved.theme || 'dark'; st.cb = !!saved.cb; st.motion = saved.motion !== false; st.haptics = saved.haptics !== false; st.adsP = !!saved.adsP; st.ana = !!saved.ana; st.under15 = !!saved.under15; st.consentAt = saved.consentAt || 0; if (saved.mode === 'extreme') st.mode = 'extreme'; }
        var pr = JSON.parse(window.localStorage.getItem('bb-profile') || 'null');
        if (pr && pr.v === 1) { this.prof = fillProfile(newProfile(), pr); ['favs', 'friends', 'recent', 'ch'].forEach(function (k) { if (!Array.isArray(this.prof[k])) this.prof[k] = []; }, this); if (!this.prof.owned.fx) this.prof.owned.fx = ['confetti']; if (!this.prof.eq.fx) this.prof.eq.fx = 'confetti'; this.prof.friends = this.prof.friends || []; this.prof.recent = this.prof.recent || []; if (!pr.look) { this.prof.look = lookFromSeed(this.prof.name); this.prof.look.bg = this.prof.av || 1; } }
      } catch (e) { }
      if (!st.consentAt) { st.consent = true; st.cs = { age: null, ads: false, ana: false, more: false }; }
      if (this.ageNo()) { st.consent = true; st.cs = { age: 'no', locked: true, ads: false, ana: false, more: false }; }
      if (!this.prof.created) { var nk = randomNick(), PP = this.prof, lk = lookFromSeed(nk + Math.random()); PP.name = nk; PP.look = lk; PP.av = lk.bg; PP.cc = guessCC(); PP.created = true; PP.fresh = true; try { this.save(); } catch (e) { } st.start = true; try { window.__dbFresh = nk; } catch (e) { } }
      /* dev preview builds the component twice on mount: the second pass must still show the start screen for the profile the first pass just made */
      else { try { if (this.prof.fresh && window.__dbFresh === this.prof.name) st.start = true; } catch (e) { } }
    }
    if (props && props.theme) st.theme = props.theme;
    if (props && props.cb) st.cb = true;
    this.state = st;
    
    this.refreshPeriods();
    this.applyPreview(pv);
  }

  componentWillUnmount() { try { window.removeEventListener('resize', this.rszH); document.removeEventListener('visibilitychange', this.visH); window.removeEventListener('pagehide', this.hideH); window.removeEventListener('pageshow', this.showH); this.audioHide(true); } catch (e) { } try { if (this.srv && this.srv.un) this.srv.un(); if (this.plUn) this.plUn(); this.plUn = null; this.roomDrop(); } catch (e) { } this.clearTimers(); this.gid++; this.bootK = (this.bootK || 0) + 1; clearTimeout(this.nameT); try { clearInterval(this.chTimer); } catch (e) { } try { document.removeEventListener('keydown', this.keyFn); window.removeEventListener('beforeinstallprompt', this.bipFn); window.removeEventListener('appinstalled', this.instFn); } catch (e) { } }
  componentDidMount() { var self = this; if (!this.preview) { this.chTimer = setInterval(function () { try { self.checkChallenges(); } catch (e) { } }, 4000); this.booting = true; var bootEnd = function () { if (!self.booting) return; self.booting = false; self.bump(); }; try { document.fonts.ready.then(function () { setTimeout(bootEnd, 250); }); } catch (e) { } setTimeout(bootEnd, 1800); } var un = function () { self.audioUnlock(); }; try { document.addEventListener('pointerdown', un, { passive: true }); document.addEventListener('keydown', un); } catch (e) { }
    /* v5c: no sound while the game is not on screen (app switched, phone locked, tab hidden) */
    this.visH = function () { self.audioHide(document.visibilityState === 'hidden'); }; this.hideH = function () { self.audioHide(true); }; this.showH = function () { self.audioHide(document.visibilityState === 'hidden'); };
    try { document.addEventListener('visibilitychange', this.visH); window.addEventListener('pagehide', this.hideH); window.addEventListener('pageshow', this.showH); } catch (e) { }
    this.rszH = function () { if (self.g && self.state.screen === 'game') self.bump(); }; try { window.addEventListener('resize', this.rszH); } catch (e) { } setTimeout(function () { self.fitCheck(); }, 400); if (this.pendingTut) { this.pendingTut = false; setTimeout(function () { self.startTutorial(); }, 50); } if (!this.preview && !this.ageNo()) this.netBoot(); if (!this.preview) setTimeout(function () { self.audioPrefetch(); }, 2500);
    /* desktop: keys 1 to 4 answer; the browser's install offer is kept for later (Add to Home Screen) */
    this.keyFn = function (e) { try { var k = '1234'.indexOf(e.key); if (k < 0 || e.key === '' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; var S = self.state, tg = e.target && e.target.tagName; if (S.screen !== 'game' || S.exit || S.report || S.help || tg === 'INPUT' || tg === 'TEXTAREA') return; self.answer(k); } catch (x) { } };
    this.bipFn = function (e) { try { e.preventDefault(); } catch (x) { } self.bip = e; };
    this.instFn = function () { self.bip = null; self.a2hsSet({ done: true }); self.track('a2hs_accepted', { kind: 'prompt' }); if (self.state.a2hs) self.setState({ a2hs: null }); };
    try { document.addEventListener('keydown', this.keyFn); window.addEventListener('beforeinstallprompt', this.bipFn); window.addEventListener('appinstalled', this.instFn); } catch (e) { } }
  /* ---------- server (net.ts): identity, settings, consent, beta gate, delete account. XP, coins, items, quests and matches stay on the local simulation until steps 4–5. ---------- */
  /* ---------- progress and economy: coins, XP, items, quests, streak, season pass and league are worked out and stored on the server; the local profile only mirrors what it answers ---------- */
  live() { return !!this.netOn && !this.preview; }
  netWallet(r) {
    if (!r) return; var P = this.prof, G = r.progress;
    if (typeof r.coins === 'number') P.coins = r.coins;
    if (typeof r.xp === 'number') P.xp = r.xp;
    if (typeof r.league === 'number') P.league = r.league;
    if (G && typeof G === 'object') { ['owned', 'eq', 'stats', 'quests', 'streak', 'season', 'week', 'ads', 'tx', 'best', 'played', 'done'].forEach(function (k) { if (G[k] && typeof G[k] === 'object') P[k] = G[k]; }); if (G.welcomeGift) P.welcomeGift = true; if (!P.owned.fx) P.owned.fx = ['confetti']; if (!P.eq.fx) P.eq.fx = 'confetti'; }
    if (typeof r.lp === 'number') P.season.lp = r.lp;
  }
  /* daily roll-over and the wallet; also after every match, where the server has already paid out */
  netSync() {
    var self = this; if (!this.live()) return; this.syncAt = Date.now();
    net.sync().then(function (r) { if (!r) return; self.netWallet(r); self.save(); self.bump(); }, function (e) { self.netFail(e); });
    this.netWeek();
  }
  netSyncSoon(ms) { var self = this; clearTimeout(this.syncT); this.syncT = setTimeout(function () { self.netSync(); }, ms || 0); }
  /* the running week: league, tournaments, themed events and what last week brought */
  netWeek() {
    var self = this;
    net.weekInfo().then(function (w) {
      if (!w) return; self.wk = w; var P = self.prof;
      if (typeof w.league === 'number') P.league = w.league;
      if (typeof w.lp === 'number') P.season.lp = w.lp;
      self.weekNews(w.news || []); self.save(); self.bump();
    }, function () { });
  }
  weekNews(news) {
    var N = news[news.length - 1]; if (!N) return; var coins = 0; news.forEach(function (x) { coins += x.coins || 0; });
    var up = N.league_to > N.league_from, down = N.league_to < N.league_from, lg = (LEAGUES[N.league_to] || LEAGUES[0]).n;
    var msg = up ? 'New week. You moved up to ' + lg + ' league.' : down ? 'New week. You dropped to ' + lg + ' league.' : coins ? 'New week.' : '';
    if (coins) msg += ' Tournament prize: +' + coins + ' coins.';
    if (!msg) return; if (up || coins) this.sfx('promote');
    /* v5d: a summary sheet like the weekly email, in place of a toast */
    var W = weekTally(), L0 = W.prev || { xp: 0, duels: 0, wins: 0 }, L1 = W.prev2, pct = function (a, b) { return b ? Math.round(100 * (a - b) / b) : null; };
    this.weekSum = { out: up ? 'up' : down ? 'down' : 'stay', lgFrom: (LEAGUES[N.league_from] || LEAGUES[0]).n, lgTo: lg, lp: N.lp || 0, coins: coins, xp: L0.xp, duels: L0.duels, wins: L0.wins, xpPct: L1 ? pct(L0.xp, L1.xp) : null, duelsPct: L1 ? pct(L0.duels, L1.duels) : null };
    this.bump();
  }
  /* a claim or a shop action: the server decides and answers with the new wallet */
  netAct(action, extra, snd, then) {
    var self = this; if (this.actBusy) return; this.actBusy = true;
    net.act(action, extra || {}).then(function (r) {
      self.actBusy = false; var lv0 = levelInfo(self.prof.xp).level; self.netWallet(r); self.save();
      if (r.level_up && r.level_up.level > lv0) { self.lvUp = { level: r.level_up.level, reward: r.level_up.reward, at: Date.now() }; self.sfx('lvlbig'); }
      if (snd) self.sfx(snd); if (r.toast) self.toast(r.toast); if (then) then(r); self.bump();
    }, function (e) { self.actBusy = false; self.netFail(e); });
  }
  /* leaderboards come from the server and are kept for a minute */
  netBoard(key, loader) {
    var self = this, B = this.boards = this.boards || {}, c = B[key];
    if (c && (c.busy || Date.now() - c.at < 60000)) return c.rows;
    B[key] = { busy: true, rows: c ? c.rows : null, at: 0 };
    loader().then(function (rows) { B[key] = { rows: rows || [], at: Date.now() }; self.bump(); }, function () { B[key] = { rows: (c && c.rows) || [], at: Date.now() - 45000 }; self.bump(); });
    return c ? c.rows : null;
  }
  netFail(e) { if (e && e.code === 'beta') return; this.toast((e && e.message) || 'Something went wrong. Try again.', 'think'); }
  /* the settings that live in the server prefs; netBoot keeps a copy so a change made while the boot is still running is not overwritten by the server values */
  prefsNow() { var S = this.state, P = this.prof; return { sound: S.sound, music: S.music, theme: S.theme, cb: S.cb, motion: S.motion, haptics: S.haptics, mode: S.mode, favs: (P.favs || []).slice(), tutDone: !!P.tutDone, tourDone: !!P.tourDone }; }
  netBoot() { var self = this, k = this.bootK = (this.bootK || 0) + 1; this.prefs0 = this.prefsNow(); net.boot().then(function (r) { if (k !== self.bootK) return; self.netApply(r); /* v5f: the world ranking loads in the background, so the Ranks tab opens with it */ setTimeout(function () { if (self.live()) self.netBoard('|global|week', function () { return net.board(null, 'global', 'week'); }); }, 5000); }).catch(function (e) { if (k === self.bootK) self.netFail(e); }); }
  netApply(r) {
    var self = this, st = r.state || {}, pf = st.profile || {}, pv = st.private || {}, pr = net.mergePrefs(pv.prefs || {}, this.prefs0 || {}, this.prefs0 ? this.prefsNow() : {}), P = this.prof, S = {};
    this.prefs0 = null;
    if (this.ageNo()) { net.deleteAccount().catch(function () { }); return; }
    this.netOn = true; this.acct = r.account || null; this.srvName = pf.username || ''; this.myPid = pf.id || null;
    if (r.cfg && r.cfg.rules) { try { loadCfg(r.cfg); window.localStorage.setItem('bb-admin', JSON.stringify({ cfg: r.cfg })); } catch (e) { } } /* kept for the next start, so Home paints with the live settings */
    try { applyTopics(r.topics); } catch (e) { }
    if (this.myPid && !this.plUn) this.plUn = net.listen('player:' + this.myPid, function (ev, p) { self.plHint(ev, p || {}); });
    this.betaNeed = false; /* closed beta removed (v5): everyone plays straight away */
    if (pf.username) {
      P.name = pf.username; P.created = true;
      if (pf.look && typeof pf.look === 'object' && Object.keys(pf.look).length) { P.look = Object.assign({}, newProfile().look, pf.look); P.av = P.look.bg; }
      if (pf.country && FLAGS[pf.country]) P.cc = pf.country;
      if (pf.renamed_at) P.renamedAt = Date.parse(pf.renamed_at);
    }
    if (pf.username) { this.netWallet({ coins: pv.coins, xp: pf.xp, league: pf.league, lp: pf.league_points, progress: pv.progress }); this.refreshPeriods(); }
    if (Array.isArray(pr.favs)) P.favs = pr.favs.slice();
    if (typeof pr.tutDone === 'boolean') P.tutDone = pr.tutDone;
    if (typeof pr.tourDone === 'boolean') P.tourDone = pr.tourDone;
    ['sound', 'music', 'cb', 'motion', 'haptics'].forEach(function (k) { if (typeof pr[k] === 'boolean') S[k] = pr[k]; });
    if (pr.theme && !(this.props && this.props.theme)) S.theme = pr.theme;
    if (pr.mode === 'extreme' || pr.mode === 'classic') S.mode = pr.mode;
    var push = false;
    if (pv.consent_at) { S.consent = false; S.consentAt = Date.parse(pv.consent_at); S.under15 = !!pv.under15; S.adsP = !!pv.consent_ads; S.ana = !!pv.consent_analytics; net.consentUpdate(!S.under15, S.adsP, S.ana); }
    else if (this.state.consentAt) push = true;
    else { S.consent = true; if (!this.state.cs) S.cs = { age: null, ads: false, ana: false, more: false }; }
    if (P.tutDone && pf.username) S.start = false;
    this.setState(S, function () { self.save(); self.saveSettings(); try { self.syncMusic(true); } catch (e) { } if (push) self.netConsent(true); else if (pv.consent_at) self.netAfterConsent(); });
  }
  netConsent(after) { var S = this.state, self = this; if (this.preview) return; net.consentUpdate(!S.under15, !!S.adsP, !!S.ana); net.setConsent(!S.under15, !!S.adsP, !!S.ana).then(function () { if (after) self.netAfterConsent(); }, function (e) { self.netFail(e); }); }
  /* after consent: the invite code while the beta is closed, then the name on the server, then the daily roll-over */
  netAfterConsent() { if (!this.netOn) return; if (this.betaNeed) { if (!this.state.beta) this.setState({ beta: { code: '', err: '', busy: false } }); return; } this.netName(0); }
  netName(n) {
    var self = this, P = this.prof;
    if (this.srvName) { this.netSync(); this.netGo(); return; }
    /* somebody new who came through a challenge link or a profile page: one name field, then straight into the duel */
    if (this.props && (this.props.challenge || this.props.vs) && P.fresh && !this.guestOk) { if (!this.state.guest) this.setState({ guest: { name: P.name || '', err: '', busy: false }, start: false }); return; }
    net.saveProfile(P.name, Object.assign({}, P.look), P.cc).then(function (v) {
      if (v === 'ok') { self.srvName = P.name; self.netName(0); return; }
      if (n >= 4) return;
      P.name = randomNick(); self.save(); self.bump(); self.netName(n + 1);
    }, function (e) { self.netFail(e); });
  }
  nameMsg(v) { return v === 'format' ? 'Use 3–16 letters, numbers, _ or .' : v === 'blocked' ? 'Please pick another name. This one is not allowed.' : v === 'taken' ? 'That username is taken.' : ''; }
  onGuestName(e) { var g = this.state.guest; if (!g) return; this.setState({ guest: Object.assign({}, g, { err: '', name: String(e && e.target ? e.target.value : '').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 16) }) }); }
  guestKey(e) { if (e && e.key === 'Enter') this.guestGo(); }
  guestGo() {
    var self = this, g = this.state.guest, P = this.prof; if (!g || g.busy) return;
    var nm = String(g.name || '').trim(), err = this.usernameError(nm);
    if (err) { this.setState({ guest: Object.assign({}, g, { err: err }) }); this.snd('bad'); return; }
    this.setState({ guest: Object.assign({}, g, { busy: true, err: '' }) });
    net.saveProfile(nm, Object.assign({}, P.look), P.cc).then(function (v) {
      if (v !== 'ok') { self.setState({ guest: Object.assign({}, self.state.guest, { busy: false, err: self.nameMsg(v) || 'Something went wrong. Try again.' }) }); self.snd('bad'); return; }
      P.name = nm; P.created = true; self.srvName = nm; self.guestCh = true; self.guestOk = true; self.save(); self.sfx('play');
      self.setState({ guest: null }, function () { self.netName(0); });
    }, function (e) { self.setState({ guest: Object.assign({}, self.state.guest, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  /* live username check while typing: the client list first, then the server */
  netNameCheck() {
    var self = this; clearTimeout(this.nameT); if (this.preview || !this.netOn) return;
    this.nameT = setTimeout(function () {
      var o = self.state.ob, nm = String(o.name || '').trim(); if (!o.open || !/^[A-Za-z0-9_.]{3,16}$/.test(nm)) return;
      var err = self.usernameError(nm); if (err) { self.setState({ ob: Object.assign({}, o, { err: err }) }); return; }
      net.checkUsername(nm).then(function (v) { var o2 = self.state.ob; if (!o2.open || String(o2.name || '').trim() !== nm) return; var m = self.nameMsg(v); if (m) self.setState({ ob: Object.assign({}, o2, { err: m }) }); }, function () { });
    }, 350);
  }
  /* ---------- server matches (net.ts): the server creates every match, picks the questions, keeps the clock and the score ---------- */
  netReady() { return !!this.netOn && !!this.srvName && !this.betaNeed; }
  /* a match needs the player to exist on the server (consent, invite code, name): give start-up a moment */
  netWhenReady(fn, n) {
    var self = this; if (this.preview) return; if (this.netReady()) { fn(); return; } n = n || 0;
    if (n > 40) { this.toast(this.betaNeed ? 'Enter your invite code first.' : 'No connection. Try again.'); if (this.state.screen === 'lobby') { this.lobby = null; this.goHome(); } return; }
    setTimeout(function () { self.netWhenReady(fn, n + 1); }, 250);
  }
  /* a seat from the server as a table profile. World players look like people; only computer seats (vs Computer, room filler) are kind 'bot' and carry the BOT tag */
  srvProfile(s) {
    s = s || {}; var has = s.look && typeof s.look === 'object' && Object.keys(s.look).length, nm = s.username || (s.empty ? 'Link challenge' : 'Player');
    if (s.computer) { var per = PERSONAS.filter(function (x) { return x.name === nm; })[0] || PERSONAS[0], lookC = has ? Object.assign({}, newProfile().look, s.look) : PERSONA_LOOK[per.id]; return { id: s.profile_id, name: nm, f: true, initial: nm.charAt(0), av: AVS[lookC.bg] || AVS[1], look: lookC, persona: per, kind: 'bot', flag: '', country: '', lvl: this.botLevel || 'normal' }; }
    var lk = has ? Object.assign({}, newProfile().look, s.look) : lookFromSeed(nm);
    return { id: s.profile_id, name: nm, f: false, initial: nm.charAt(0).toUpperCase(), av: AVS[lk.bg] || AVS[1], look: lk, kind: 'human', flag: FLAGS[s.country] || FLAGS.XX, country: CC_NAME[s.country] || '', cc: s.country || 'XX', gx: 50, gy: 50, level: s.level || 1 };
  }
  /* a question as the server sends it: the four options in shown order, never which one is right */
  srvQ(q) { q = q || {}; var img = q.photo_url ? imgUrl(q.photo_url) : '', solo = q.photo_type === 'photo'; return { id: q.id, q: (solo || !q.text) && img ? 'Photo question' + (q.photo_alt ? ': ' + q.photo_alt : '') : q.text, txt: solo ? '' : q.text, img: img, qt: img ? q.photo_type || 'photo_text' : 'text', alt: q.photo_alt || '', a: '', opts: (q.options || []).slice(), right: -1, d: q.level || 2, tune: q.tune }; }
  /* a match the server created: read its state (topic, seats, rules), then run the prototype's game flow on it */
  netEnter(r, source, opt) {
    var self = this, k = this.enterK = (this.enterK || 0) + 1;
    var asked = Date.now();
    net.match({ action: 'state', match_id: r.match_id }).then(function (st) { if (self.enterK !== k) return; st.rtt = Date.now() - asked; self.srvStart(st, source, opt || {}); },
      function (e) { if (self.enterK !== k) return; if (self.state.screen === 'lobby') { self.lobby = null; self.goHome(); } if (self.state.start === 'busy') self.setState({ start: true }); self.netFail(e); });
  }
  srvStart(st, source, opt) {
    var self = this, mine = st.my_seat, bySeat = {}, order = [mine];
    (st.seats || []).forEach(function (s) { bySeat[s.seat] = s; if (s.seat !== mine && (!s.empty || st.mode === 'challenge')) order.push(s.seat); });
    this.netLeave(); this.roomDrop(); if (this.state.start) this.setState({ start: false });
    if (opt.level) this.botLevel = opt.level;
    var profiles = order.map(function (seat, p) { return p === 0 ? self.meProfile() : self.srvProfile(bySeat[seat]); });
    var SV = this.srv = { id: st.match_id, mode: st.mode, tid: st.topic_id, total: st.total, rules: st.rules || {}, order: order, pOf: {}, off: (st.server_now || Date.now()) - Date.now(), rtt: st.rtt != null ? Math.min(1500, st.rtt) : null, floor: st.floor, totals: opt.resume ? st.totals : null, resume: !!opt.resume, resumed: !!opt.resume, i0: opt.resume ? (opt.i || 0) : 0, pending: !!opt.pending };
    order.forEach(function (seat, p) { SV.pOf[seat] = p; });
    net.matchSave({ id: SV.id, i: SV.i0, source: source });
    SV.un = net.listen('match:' + SV.id, function (ev, p) { self.srvHint(SV, ev, p || {}); });
    if (source === 'cup') this.cupSeat(profiles, opt.cup || {});
    this.chaos = !!SV.rules.speed; this.lobby = null;
    this.startGame(profiles.length, source, profiles, st.mode === 'floor' ? 'extreme' : 'classic');
    if (opt.after) opt.after();
  }
  /* stop following the match (and tell the server when the player walks out of a live one) */
  netLeave(forfeit) {
    var SV = this.srv; this.srv = null; this.enterK = (this.enterK || 0) + 1; if (!SV) return null;
    try { if (SV.un) SV.un(); } catch (e) { } net.matchSave(null); this.lastId = SV.id;
    return forfeit ? net.match({ action: 'forfeit', match_id: SV.id }, 3) : null;
  }
  /* realtime hints on match:<id>; the calls stay the source of truth, so a lost hint only waits for the next poll */
  srvHint(SV, ev, p) {
    var g = this.g; if (this.srv !== SV || !g || g.phase === 'over') return; var pl = SV.pOf[p.seat];
    if (ev === 'answered' && g.kind === 'quiz') { if (!pl || p.q_index !== g.i) return; if (g.phase === 'q' && g.picks[pl] == null) { g.picks[pl] = -2; this.sfx('opp'); this.bump(); } if (g.sent && (g.phase === 'q' || g.phase === 'wait')) this.srvPoll(g, g.i, 0); }
    else if (ev === 'floor' && g.kind === 'floor') { if (p.v === 2) this.floorSrvHint(p); }
    else if (ev === 'fx' && g.kind === 'floor') this.floorPeer(p);
    else if (ev === 'left' && pl !== 0) { if (p.dropped) { g.checking = false; this.toast(this.pf(pl).name + ' lost the connection. The duel ended here.'); this.srvCheckDone(true); } else this.srvCheckDone(false, pl); }
  }
  /* the match ended outside the normal flow (the other player left, or we lost track): take the result from the server */
  srvCheckDone(retry, who) {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || g.phase === 'over' || g.checking) return; g.checking = true;
    net.match({ action: 'state', match_id: SV.id }).then(function (st) {
      g.checking = false; if (self.g !== g || self.srv !== SV || g.phase === 'over') return;
      if (!st.my_result) { if (retry) self.later(function () { self.srvCheckDone(true); }, 1500); return; }
      if (g.kind === 'quiz') SV.order.forEach(function (seat, p) { var T = (st.totals || {})[seat]; if (!T) return; g.scores[p] = T.score || 0; if (g.hits) g.hits[p] = T.hits || 0; g.rights[p] = T.rights || 0; });
      g.fin = { result: st.my_result.result, rewards: st.my_result.rewards, pending: st.mode === 'challenge' && !st.my_result.result };
      if (who != null && who > 0) self.toast(self.pf(who).name + ' left the match.');
      if (g.kind === 'floor') { self.floorSync(st.floor); self.floorOver(st.my_result.result === 'win' ? 1 : 0); } else { self.stopTune(); self.quizOver(); }
    }, function (e) { g.checking = false; if (retry && self.g === g) { self.g.phase = 'over'; self.netMatchFail(e, true); } });
  }
  /* a match call failed for good: an ended match shows its result; anything else goes back Home (a live match is picked up again after a reload) */
  netMatchFail(e, hard, again) {
    var g = this.g; if (!g || this.result || (g.phase === 'over' && !hard)) return;
    if (!hard && again && e && e.status === 0 && this.srv) { this.srvDrop(g, e, again); return; }
    if (!hard && e && (e.code === 'status' || e.code === 'over')) { this.srvCheckDone(true); return; }
    var SV = this.srv; this.srv = null; if (SV) { try { if (SV.un) SV.un(); } catch (x) { } if (!(e && e.status === 0)) net.matchSave(null); }
    this.stopTune(); if (this.source === 'tutorial') { this.tut = null; this.tut2 = null; }
    if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup', exit: false }); } else this.goHome();
    this.netFail(e);
  }
  /* the connection dropped mid-duel: the clock stands still for up to 10 s. Back in time, the server moves the open question's clock on by the time away
     and play goes on (again = the call that failed); any longer and the duel ends here */
  srvDrop(g, e, again) {
    var SV = this.srv, self = this; if (!SV || this.g !== g || g.phase === 'over') return;
    if (g.drop) { g.drop.again = again; return; }
    var D = g.drop = { at: Math.min(Date.now(), (e && e.at) || Date.now()), again: again };
    if (g.kind === 'quiz' && g.phase === 'q') g.frozenLeft = Math.max(0, g.sec - (D.at - g.t0) / 1000);
    net.matchSave({ id: SV.id, i: g.i || 0, source: this.source, drop: D.at });
    this.toast('Connection lost. Reconnecting…'); this.bump();
    var tryIt = function () {
      if (self.g !== g || self.srv !== SV || g.drop !== D) return;
      net.match({ action: 'resume', match_id: SV.id, q_index: g.kind === 'floor' ? (g.qi || 0) : g.i, away_ms: Date.now() - D.at }, 1).then(function (r) {
        if (self.g !== g || self.srv !== SV || g.drop !== D) return;
        g.drop = null; g.frozenLeft = null; net.matchSave({ id: SV.id, i: g.i || 0, source: self.source });
        if (r.ended) { self.toast('The connection was lost for too long, so the duel ended here.'); self.srvCheckDone(true); return; }
        if (g.kind === 'quiz' && r.sent_at) { g.srvT0 = r.sent_at - SV.off; if (g.phase === 'q' || g.phase === 'wait') g.t0 = g.srvT0; g.deadline = r.deadline; }
        if (g.kind === 'floor') g.lastT = Date.now();
        self.toast('Back online.'); self.bump(); if (D.again) D.again();
      }, function (e2) {
        if (self.g !== g || self.srv !== SV || g.drop !== D) return;
        if (e2 && e2.status === 0) { if (Date.now() - D.at < 10000) self.later(tryIt, 1000); else self.srvDropOut(g, D); return; }
        g.drop = null; g.frozenLeft = null; self.netMatchFail(e2, true);
      });
    };
    this.later(tryIt, 700);
  }
  /* still no connection after 10 s: the duel ends here. The server closes it as soon as it hears from this device again */
  srvDropOut(g, D) {
    var SV = this.srv, self = this, src = this.source; if (!SV) return; var id = SV.id, n = 0;
    this.srv = null; try { if (SV.un) SV.un(); } catch (x) { }
    this.stopTune(); if (src === 'tutorial') { this.tut = null; this.tut2 = null; }
    if (src === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup', exit: false }); } else this.goHome();
    this.toast('The connection was lost for too long, so the duel ended here.');
    var close = function () { net.match({ action: 'resume', match_id: id, away_ms: Date.now() - D.at }, 1).then(function (r) { net.matchSave(null); if (r && r.ended) self.srvQuit(r, src); }, function (e) { if (e && e.status === 0 && ++n < 40) setTimeout(close, 3000); else net.matchSave(null); }); };
    setTimeout(close, 3000);
  }
  /* left a live match: the server counted it; mirror what it paid out */
  srvQuit(r, src) {
    var rw = r && r.finished && r.finished.rewards, P = this.prof; if (!rw) return;
    P.coins += rw.coins || 0; if (rw.xp) this.addXp(rw.xp); if (rw.lp) P.season.lp = Math.max(0, (P.season.lp || 0) + rw.lp); P.stats.games++;
    if (src === 'cup' && rw.cup) this.cupStep(rw.cup, null);
    this.save(); this.bump(); this.boards = {}; this.netSyncSoon(600);
  }
  /* a reload during a match: pick it up where the server has it */
  netResume() {
    var M = net.matchSaved(), self = this; if (!M || !M.id || this.g || this.state.screen !== 'hub') return;
    /* the connection was lost in that match for longer than the pause allows: the server closes it */
    if (M.drop && Date.now() - M.drop > 11500) { net.matchSave(null); net.match({ action: 'resume', match_id: M.id, away_ms: Date.now() - M.drop }, 2).then(function (r) { if (r && r.ended) { self.srvQuit(r, M.source); self.toast('The connection was lost for too long, so the duel ended here.'); } }, function () { }); return; }
    net.match({ action: 'state', match_id: M.id }, 2).then(function (st) {
      if (self.g || self.state.screen !== 'hub' || st.status !== 'live' || st.my_result) { net.matchSave(null); return; }
      if (M.source === 'tutorial') { net.matchSave(null); net.match({ action: 'forfeit', match_id: M.id }, 1).catch(function () { }); return; }
      self.setState({ start: false }); self.srvStart(st, M.source || 'online', { resume: true, i: M.i || 0 });
      if (st.mode === 'daily') { self.asyncCh = { id: 'daily-' + self.dailyKey(), daily: true, dir: 'in', them: null }; self.challengeGame = true; }
      else if (st.mode === 'challenge') { self.asyncCh = { id: 'c', dir: 'in', them: null }; self.challengeGame = true; }
    }, function () { net.matchSave(null); });
  }
  /* once the player exists on the server: challenges, today's Daily Duel board, a challenge link (/c/CODE), a match to resume */
  netGo() {
    if (this.went || this.preview) return; this.went = true; var self = this, code = this.props && this.props.challenge;
    this.checkChallenges(true); this.dailyLoad(); this.netSocial(true); this.netLive();
    this.track('app_open', { app: this.standalone() }); if (this.standalone()) { var A0 = this.a2hsGet(); if (A0.at && !A0.done) { this.a2hsSet({ done: true }); this.track('a2hs_accepted', { kind: 'ios' }); } }
    var vs = this.props && this.props.vs;
    if (vs && !code) { try { if (window.sessionStorage.getItem('db-vs-open') === String(vs)) vs = null; else window.sessionStorage.setItem('db-vs-open', String(vs)); } catch (e) { } }
    if (vs && !code) { var vt = this.props.vsTopic, okT = vt && this.liveTopics().some(function (t) { return t.id === vt; });
      this.setState({ start: false }, function () { if (self.noLive()) return; self.challengeFriend({ name: String(vs), cc: 'XX' }, okT ? vt : self.heroId()); }); return; }
    /* the address stays /c/CODE (changing it here would swap the page under the running game); a reload does not open the same link twice */
    if (code) { try { if (window.sessionStorage.getItem('db-ch-open') === String(code)) code = null; else window.sessionStorage.setItem('db-ch-open', String(code)); } catch (e) { } }
    if (code) { this.setState({ start: false }, function () { self.playChallenge({ id: String(code).toUpperCase(), code: String(code).toUpperCase(), friend: 'Friend', dir: 'in', them: null }); }); }
    else this.netResume();
  }
  /* realtime hints on player:<profile id> */
  plHint(ev, p) {
    if (ev === 'matched') { if (this.lobby) this.lobby.pollAt = 0; }
    else if (ev === 'rematch') { if (this.result && this.lastId && this.lastId === p.match_id && !this.rematch) { this.sfx('ding'); this.toast((p.from || 'Your opponent') + ' wants a rematch. Tap Rematch to play again.'); } }
    else if (ev === 'followed') { this.socAt = 0; this.netSocial(); }
    else if (ev === 'live_invite') this.liveGot(p);
    else if (ev === 'live_cancel') { var LI = this.state.liveInv; if (LI && LI.code === p.code && !LI.busy) { this.setState({ liveInv: null }); this.toast(LI.from + ' stopped waiting. Their challenge is on Home.'); } }
    else if (ev === 'challenged') { if (this.state.screen === 'hub') { this.sfx('ding'); this.toast((p.from || 'A player') + ' challenged you. Play it from Home.'); } this.checkChallenges(true); }
  }
  dailyLoad() {
    var self = this, key = this.dailyKey(); if (this.preview || !this.netReady()) return;
    net.dailyBoard(key).then(function (rows) { var top = (rows || []).filter(function (x) { return !x.is_me; })[0]; self.dailyTop = top ? { key: key, name: top.username, hits: top.hits } : null; self.bump(); }, function () { });
  }
  /* friends are follows; the server keeps them, with who you blocked and who followed you since you last looked */
  netSocial(force) {
    var self = this, P = this.prof; if (this.preview || !this.netReady()) return; if (!force && Date.now() - (this.socAt || 0) < 60000) return; this.socAt = Date.now();
    net.social().then(function (r) {
      if (!r) return; self.soc = r;
      P.friends = (r.following || []).map(function (f) { return { name: f.username, cc: f.country || 'XX', pid: f.id, look: f.look || null, online: !!f.online, lvl: f.level || 1 }; });
      var bl = {}; (r.blocked || []).forEach(function (b) { bl[b.id] = 1; });
      P.ch = (P.ch || []).filter(function (c) { return !c.pid || !bl[c.pid]; });
      var nw = r.followers_new || []; if (nw.length && self.state.screen === 'hub') self.toast(nw.length > 1 ? nw[0] + ' and ' + (nw.length - 1) + ' more followed you.' : nw[0] + ' followed you.');
      self.save(); self.bump();
    }, function () { });
  }
  netLive() {
    var self = this; if (this.preview || !this.netReady()) return; if (Date.now() - (this.liveAt || 0) < 45000) return; this.liveAt = Date.now();
    net.playingNow().then(function (rows) { self.liveRows = rows || []; self.bump(); }, function () { });
  }
  netHall() {
    var self = this; if (this.preview || !this.netReady()) return; if (Date.now() - (this.hallAt || 0) < 600000) return; this.hallAt = Date.now();
    net.cupHall().then(function (rows) { self.hall = rows || []; self.bump(); }, function () { });
  }
  isBlocked(pid) { return !!pid && ((this.soc && this.soc.blocked) || []).some(function (b) { return b.id === pid; }); }
  /* a player's small sheet: follow, challenge, block, report */
  openPlayer(x, place) {
    var self = this; if (this.preview || !x || !x.name) return; this.sfx('open');
    var show = function (pid) { self.setState({ pl: { pid: pid, name: x.name, cc: x.cc || 'XX', look: x.look || null, place: place || 'profile', level: x.lvl || 0, league: '', ask: '', reason: '', busy: false } });
      net.playerCard(pid).then(function (c) { var s0 = self.state.pl; if (!c || !s0 || s0.pid !== pid) return; self.setState({ pl: Object.assign({}, s0, { level: c.level || s0.level, league: c.league || '', cc: c.country || s0.cc, look: c.look && Object.keys(c.look).length ? c.look : s0.look }) }); }, function () { }); };
    if (x.pid) return show(x.pid);
    net.searchPlayers(x.name).then(function (rows) { var hit = (rows || []).filter(function (r) { return r.username === x.name; })[0]; if (hit) show(hit.id); else self.toast(x.name + ' is not on DUELBOLT.'); }, function (e) { self.netFail(e); });
  }
  closePlayer() { this.sfx('close'); this.setState({ pl: null }); }
  plFollow() {
    var self = this, L = this.state.pl, P = this.prof; if (!L) return;
    var has = P.friends.some(function (f) { return f.pid === L.pid || f.name === L.name; });
    if (!has) { this.addFriend({ name: L.name, cc: L.cc, pid: L.pid, look: L.look }); return; }
    net.unfollow(L.pid).then(function () { P.friends = P.friends.filter(function (f) { return f.pid !== L.pid && f.name !== L.name; }); self.save(); self.boards = {}; self.toast('You no longer follow ' + L.name + '.'); self.bump(); }, function (e) { self.netFail(e); });
  }
  plChallenge() { var L = this.state.pl; if (!L || this.noLive()) return; this.setState({ pl: null }); this.challengeFriend({ name: L.name, cc: L.cc, pid: L.pid }, this.heroId()); }
  plBlock() {
    var self = this, L = this.state.pl, P = this.prof; if (!L || L.busy) return;
    if (this.isBlocked(L.pid)) { this.setState({ pl: Object.assign({}, L, { busy: true }) });
      net.unblockPlayer(L.pid).then(function () { if (self.soc) self.soc.blocked = (self.soc.blocked || []).filter(function (b) { return b.id !== L.pid; }); self.setState({ pl: null }); self.toast('Unblocked ' + L.name + '.'); }, function (e) { self.setState({ pl: Object.assign({}, L, { busy: false }) }); self.netFail(e); }); return; }
    if (L.ask !== 'block') { this.setState({ pl: Object.assign({}, L, { ask: 'block' }) }); return; }
    this.setState({ pl: Object.assign({}, L, { busy: true }) });
    net.blockPlayer(L.pid).then(function () {
      self.soc = self.soc || {}; self.soc.blocked = (self.soc.blocked || []).concat([{ id: L.pid, username: L.name }]);
      P.friends = P.friends.filter(function (f) { return f.pid !== L.pid && f.name !== L.name; }); P.recent = (P.recent || []).filter(function (r) { return r.name !== L.name; }); P.ch = (P.ch || []).filter(function (c) { return c.pid !== L.pid; });
      self.liveRows = (self.liveRows || []).filter(function (r) { return r.profile_id !== L.pid; }); self.fnd = null; self.boards = {}; self.save();
      self.setState({ pl: null }); self.toast('Blocked ' + L.name + '. You will not be matched with them.');
    }, function (e) { self.setState({ pl: Object.assign({}, L, { busy: false }) }); self.netFail(e); });
  }
  unblock(b) { var self = this; net.unblockPlayer(b.id).then(function () { if (self.soc) self.soc.blocked = (self.soc.blocked || []).filter(function (x) { return x.id !== b.id; }); self.toast('Unblocked ' + b.username + '.'); self.bump(); }, function (e) { self.netFail(e); }); }
  plReport() { var L = this.state.pl; if (!L) return; this.setState({ pl: Object.assign({}, L, { ask: L.ask === 'report' ? '' : 'report', reason: '' }) }); }
  plReportGo() {
    var self = this, L = this.state.pl; if (!L || L.busy || !L.reason) return; this.setState({ pl: Object.assign({}, L, { busy: true }) });
    net.reportPlayer(L.pid, L.reason, L.place).then(function () { self.setState({ pl: null }); self.toast('Thanks. We will take a look.'); }, function (e) { self.setState({ pl: Object.assign({}, L, { busy: false }) }); self.netFail(e); });
  }
  /* no live topic (fewer published questions than a topic needs): nothing can start, so say it calmly instead */
  noLive(tid) {
    if (this.preview) return false; var live = this.liveTopics();
    if (!live.length) { this.toast('New topics are on the way.'); return true; }
    if (tid && !live.some(function (t) { return t.id === tid; })) { this.toast('This topic is not open yet.'); return true; }
    return false;
  }
  /* a link challenge: send it on WhatsApp or Messenger (or copy it), then play your run */
  sendText(code, tid) { var t = topicById(tid); return 'Beat me in ' + (t ? t.name : 'a quiz') + ' on DUELBOLT'; }
  sendUrl(code) { return net.siteOrigin() + '/c/' + code; }
  sendWa() { this.track('share', { kind: 'link', via: 'whatsapp' }); }
  openSend(code, tid, go) { this.send = { code: code, tid: tid, go: go || null, msg: '' }; this.sfx('open'); this.bump(); }
  closeSend() { var d = this.send; this.send = null; this.bump(); if (d && d.go) d.go(); }
  sendPlay() { this.closeSend(); }
  sendCopy() {
    var self = this, d = this.send; if (!d) return; var text = this.sendText(d.code, d.tid) + ': ' + this.sendUrl(d.code);
    this.track('share', { kind: 'link', via: 'copy' });
    var ok = function () { d.msg = 'Link copied.'; self.bump(); }, no = function () { d.msg = "Couldn't copy here. The link is " + self.sendUrl(d.code); self.bump(); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, no); else no(); } catch (e) { no(); }
  }
  sendMsgr() {
    var d = this.send; if (!d) return; var url = this.sendUrl(d.code);
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) { this.track('share', { kind: 'link', via: 'messenger' }); try { window.location.href = 'fb-messenger://share/?link=' + encodeURIComponent(url); } catch (e) { } return; }
    this.sendCopy(); d.msg = 'Link copied. Paste it in Messenger.'; this.bump();
  }
  /* closed beta: one-field invite code sheet */
  onBetaCode(e) { var b = this.state.beta; if (!b) return; this.setState({ beta: Object.assign({}, b, { err: '', code: String(e && e.target ? e.target.value : '').slice(0, 24) }) }); }
  betaKey(e) { if (e && e.key === 'Enter') this.betaGo(); }
  betaGo() {
    var self = this, b = this.state.beta, bad = 'That code does not work. Check it and try again.'; if (!b || b.busy) return;
    var code = String(b.code || '').trim(); if (!code) { this.setState({ beta: Object.assign({}, b, { err: bad }) }); this.snd('bad'); return; }
    this.setState({ beta: Object.assign({}, b, { busy: true, err: '' }) });
    net.redeemBeta(code).then(function (ok) {
      if (!ok) { self.setState({ beta: Object.assign({}, self.state.beta, { busy: false, err: bad }) }); self.snd('bad'); return; }
      self.betaNeed = false; self.sfx('play'); self.setState({ beta: null }, function () { self.netName(0); });
    }, function (e) { self.setState({ beta: Object.assign({}, self.state.beta, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  /* Settings › Keep your progress: link an email to the anonymous account (Google linking is off on the backend for now) */
  keepEmail() { if (this.preview || !this.netOn) return; this.sfx('open'); var A = this.acct || {}; this.setState({ keep: { email: A.pendingEmail || A.email || '', err: '', busy: false } }); }
  signInEmail() { if (this.preview || !this.netOn) return; this.sfx('open'); this.setState({ keep: { email: '', err: '', busy: false, signIn: true } }); }
  closeKeep() { this.sfx('close'); this.setState({ keep: null }); }
  onKeepEmail(e) { var k = this.state.keep; if (!k) return; this.setState({ keep: Object.assign({}, k, { err: '', email: String(e && e.target ? e.target.value : '').slice(0, 120) }) }); }
  keepEmailKey(e) { if (e && e.key === 'Enter') this.keepEmailGo(); }
  keepEmailGo() {
    var self = this, k = this.state.keep; if (!k || k.busy) return; var em = String(k.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { this.setState({ keep: Object.assign({}, k, { err: 'Enter a valid email address.' }) }); this.snd('bad'); return; }
    this.setState({ keep: Object.assign({}, k, { busy: true, err: '' }) });
    if (k.signIn) { net.signInEmail(em).then(function () { self.setState({ keep: null }); self.toast('If an account uses ' + em + ', the link is on its way. Open it on this device.'); },
      function (e) { self.setState({ keep: Object.assign({}, self.state.keep, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); }); return; }
    net.linkEmail(em).then(function (a) { self.acct = a; self.setState({ keep: null }); self.toast('Check your inbox and open the link to confirm ' + em + '.'); },
      function (e) { self.setState({ keep: Object.assign({}, self.state.keep, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  setTheme(t) { var self = this; this.setState({ theme: t }, function () { self.saveSettings(); }); }
  openTerms() { this.sfx('open'); this.setState({ legal: 'terms' }); }
  openPrivacy() { this.sfx('open'); this.setState({ legal: 'privacy' }); }
  closeLegal() { this.sfx('close'); this.setState({ legal: null }); }
  toggleAdsP() { var self = this; if (this.state.under15) { this.toast('Ads stay off for players under 15.'); return; } this.setState({ adsP: !this.state.adsP }, function () { self.saveSettings(); self.netConsent(); }); }
  /* consent window on first launch: age, ads, analytics. Refusing is one tap, like agreeing. */
  consentAge15() { this.sfx('select'); this.setState({ cs: Object.assign({}, this.state.cs, { age: 'adult' }) }); }
  consentAgeUnder() { this.sfx('select'); this.setState({ cs: Object.assign({}, this.state.cs, { age: 'child', ads: false, ana: false }) }); }
  /* first start: the birth year decides the age band (under 13 cannot play, 13-14 no ads and no analytics, 15+). The year stays in this window only. */
  ageNo() { try { var t = +window.localStorage.getItem('db-age-no') || 0; return t > 0 && Date.now() - t < 864e5; } catch (e) { return false; } }
  ageBand(year, bday) { var y = parseInt(year, 10), now = new Date().getFullYear(); if (!(String(year).length === 4 && y >= 1900 && y <= now)) return { age: null, ask: false }; var d = now - y; if ((d === 13 || d === 15) && bday == null) return { age: null, ask: true }; if ((d === 13 || d === 15) && bday === false) d--; return { age: d < 13 ? 'no' : d < 15 ? 'child' : 'adult', ask: d === 13 || d === 15 || (bday === false) }; }
  ageSet(year, bday) { var c = this.state.cs || {}, b = this.ageBand(year, bday), kid = b.age !== 'adult', self = this; this.setState({ cs: Object.assign({}, c, { year: year, bday: bday, age: b.age, ask: b.ask, ads: kid ? false : c.ads, ana: kid ? false : c.ana, needAge: false }) });
    /* v5c: the year screen moves on by itself as soon as the age is clear */
    if (b.age && b.age !== 'no') { this.sfx('select'); this.haptic(20); setTimeout(function () { var c2 = self.state.cs || {}; if (c2.year === year && c2.age === b.age && !c2.step2) self.setState({ cs: Object.assign({}, c2, { step2: true }) }); }, 380); } }
  csBack() { this.sfx('close'); this.setState({ cs: Object.assign({}, this.state.cs, { step2: false }) }); }
  onBirthYear(e) { var y = String(e && e.target ? e.target.value : '').replace(/\D/g, '').slice(0, 4); this.ageSet(y, null); }
  bdayYes() { this.sfx('select'); this.ageSet((this.state.cs || {}).year || '', true); }
  bdayNo() { this.sfx('select'); this.ageSet((this.state.cs || {}).year || '', false); }
  /* under 13: nothing is kept. The guest account made at start-up is removed and no new one is opened for a day. */
  ageBlock() { try { window.localStorage.setItem('db-age-no', String(Date.now())); } catch (e) { } if (this.preview) return; if (this.netOn) { this.netOn = false; this.bootK = (this.bootK || 0) + 1; net.deleteAccount().catch(function () { }); } }
  /* usage events (app open, share, add to home screen): the server keeps them only for players who are 15+ and allowed analytics */
  track(name, props) { if (!this.live() || this.state.under15 || !this.state.ana) return; net.track(name, props || {}); }
  /* Profile > Help & support */
  openHelp() { if (this.preview) return; this.sfx('open'); var A = this.acct || {}; this.setState({ help: { topic: '', msg: '', email: A.email || '', err: '', busy: false } }); }
  closeHelp() { this.sfx('close'); this.setState({ help: null }); }
  helpSet(o) { var h = this.state.help; if (!h) return; this.setState({ help: Object.assign({}, h, { err: '' }, o) }); }
  onHelpMsg(e) { this.helpSet({ msg: String(e && e.target ? e.target.value : '').slice(0, 2000) }); }
  onHelpEmail(e) { this.helpSet({ email: String(e && e.target ? e.target.value : '').slice(0, 200) }); }
  helpGo() {
    var self = this, h = this.state.help; if (!h || h.busy) return; var msg = String(h.msg || '').trim(), em = String(h.email || '').trim(), bad = '';
    if (!h.topic) bad = 'Pick what it is about.'; else if (msg.length < 5) bad = 'Write a few words about what happened.'; else if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) bad = 'Enter a valid email address.';
    if (bad) { this.helpSet({ err: bad }); this.snd('bad'); return; }
    if (!this.live()) { this.helpSet({ err: 'No connection. Try again.' }); return; }
    this.helpSet({ busy: true });
    net.act('support', { topic: h.topic, message: msg, email: em }).then(function () { self.setState({ help: null }); self.toast('Thanks. We got your message.'); },
      function (e) { self.setState({ help: Object.assign({}, self.state.help, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  /* Profile > Settings > Download my data: everything the server holds about this player, as one JSON file */
  downloadData() {
    var self = this; if (this.preview || !this.live() || this.dataBusy) return; this.dataBusy = true; this.bump();
    net.myData().then(function (d) {
      self.dataBusy = false; self.bump(); var name = 'duelbolt-my-data.json', blob = new Blob([JSON.stringify(d || {}, null, 2)], { type: 'application/json' });
      var save = function () { try { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { try { URL.revokeObjectURL(u); } catch (x) { } }, 30000); self.toast('Your data file is saved.'); } catch (x) { self.toast("Couldn't save the file here. Write to " + LEGAL_MAIL + '.'); } };
      /* phones and app wrappers: the share sheet saves a file more reliably than a download link */
      try { var f = new File([blob], name, { type: 'application/json' }); if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'DUELBOLT' }).then(function () { }, function (x) { if (!x || x.name !== 'AbortError') save(); }); return; } } catch (x) { }
      save();
    }, function (e) { self.dataBusy = false; self.netFail(e); });
  }
  /* Add to Home Screen: offered after the 2nd finished duel, once; after "Not now" again in 7 days at the earliest */
  standalone() { try { return !!(window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } }
  iosSafari() { try { var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua); } catch (e) { return false; } }
  a2hsGet() { try { return JSON.parse(window.localStorage.getItem('db-a2hs') || 'null') || {}; } catch (e) { return {}; } }
  a2hsSet(o) { try { window.localStorage.setItem('db-a2hs', JSON.stringify(Object.assign(this.a2hsGet(), o))); } catch (e) { } }
  duelCount(add) { try { var n = (+window.localStorage.getItem('db-duels') || 0) + (add ? 1 : 0); if (add) window.localStorage.setItem('db-duels', String(n)); return n; } catch (e) { return 0; } }
  a2hsMaybe() {
    var self = this; if (this.preview || !this.live() || this.state.a2hs || this.standalone() || this.duelCount(false) < 2) return;
    var A = this.a2hsGet(), kind = this.bip ? 'prompt' : this.iosSafari() ? 'ios' : ''; if (!kind || A.done || (A.at && Date.now() - A.at < 7 * 864e5)) return;
    setTimeout(function () { var S = self.state; if (S.screen !== 'hub' || S.a2hs || S.keep || S.help || S.consent || S.beta || S.guest || S.delAsk || self.tour || self.send || self.lvUp) return; self.a2hsSet({ at: Date.now() }); self.setState({ a2hs: { kind: kind } }); self.track('a2hs_shown', { kind: kind }); }, 900);
  }
  a2hsAdd() { var self = this, b = this.bip; this.setState({ a2hs: null }); if (!b) return; this.bip = null; try { b.prompt(); b.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { self.a2hsSet({ done: true }); self.track('a2hs_accepted', { kind: 'prompt' }); } else self.track('a2hs_dismissed', { kind: 'prompt' }); }, function () { }); } catch (e) { } }
  a2hsOk() { this.sfx('close'); this.setState({ a2hs: null }); }
  a2hsLater() { var k = this.state.a2hs; this.sfx('close'); this.setState({ a2hs: null }); this.track('a2hs_dismissed', { kind: k ? k.kind : '' }); }
  consentChoose() { this.sfx('open'); this.setState({ cs: Object.assign({}, this.state.cs, { more: !this.state.cs.more }) }); }
  consentToggleAds() { var c = this.state.cs; if (c.age === 'child') return; this.setState({ cs: Object.assign({}, c, { ads: !c.ads }) }); }
  consentToggleAna() { var c = this.state.cs; if (c.age === 'child') return; this.setState({ cs: Object.assign({}, c, { ana: !c.ana }) }); }
  consentDone(ads, ana) { var c = this.state.cs || {}, self = this; if (c.locked) return; if (c.age === 'no') { this.ageBlock(); this.setState({ cs: Object.assign({}, c, { locked: true }) }); return; } if (!c.age) { this.setState({ cs: Object.assign({}, c, { needAge: true }) }); this.snd('bad'); return; } var kid = c.age === 'child';
    this.setState({ consent: false, adsP: kid ? false : !!ads, ana: kid ? false : !!ana, under15: kid, consentAt: this.now(), beta: this.betaNeed ? { code: '', err: '', busy: false } : null }, function () { self.saveSettings(); self.sfx('play'); self.netConsent(true); }); }
  consentAll() { this.consentDone(true, true); }
  consentNone() { this.consentDone(false, false); }
  consentSave() { var c = this.state.cs || {}; this.consentDone(!!c.ads, !!c.ana); }
  askDelete() { this.sfx('open'); this.setState({ delAsk: true }); }
  cancelDelete() { this.sfx('close'); this.setState({ delAsk: false }); }
  confirmDelete() {
    var self = this;
    /* also while the boot is still running: a local-only delete would be undone by the server state arriving a moment later */
    if (!this.preview && !this.delGo) { if (this.delBusy) return; this.delBusy = true; this.bootK = (this.bootK || 0) + 1;
      net.deleteAccount().then(function () { self.delBusy = false; self.netOn = false; self.srvName = ''; self.betaNeed = false; self.acct = null; self.went = false; self.myPid = null; self.netLeave(); self.roomDrop(); try { if (self.plUn) self.plUn(); } catch (e) { } self.plUn = null; self.delGo = true; self.confirmDelete(); self.delGo = false; self.netBoot(); },
        function (e) { self.delBusy = false; self.setState({ delAsk: false }); self.netFail(e); });
      return; }
    try { ['bb-profile', 'bb-settings', 'bb-reports', 'bb-adstats'].forEach(function (k) { window.localStorage.removeItem(k); }); } catch (e) { }
    this.clearTimers(); this.gid++; this.g = null; this.result = null; this.lobby = null;
    var PP = newProfile(), nk = randomNick(), lk = lookFromSeed(nk + Math.random()); PP.name = nk; PP.look = lk; PP.av = lk.bg; PP.cc = guessCC(); PP.created = true; PP.fresh = true; this.prof = PP; try { this.save(); } catch (e) { }
    this.setState({ delAsk: false, screen: 'hub', tab: 'play', start: true, consent: true, cs: { age: null, ads: false, ana: false, more: false }, adsP: false, ana: false, under15: false, consentAt: 0, beta: null, keep: null }, function () { });
    this.toast('Your account and its data are deleted.');
  }
  toggleAna() { var self = this; if (this.state.under15) { this.toast('Analytics stay off for players under 15.'); return; } this.setState({ ana: !this.state.ana }, function () { self.saveSettings(); self.netConsent(); }); }
  load(key, ms) { var self = this; this.busy = this.busy || {}; var tok = Date.now() + Math.random(); this.busy[key] = tok; this.bump(); setTimeout(function () { if (self.busy[key] === tok) { delete self.busy[key]; self.bump(); } }, ms); }
  isBusy(key) { return !!(this.busy && this.busy[key]); }
  toggleCb() { var self = this; this.setState({ cb: !this.state.cb }, function () { self.saveSettings(); }); }
  isLight() { var t = this.state.theme; if (t === 'light') return true; if (t === 'system') { try { return window.matchMedia('(prefers-color-scheme: light)').matches; } catch (e) { } } return false; }
  componentDidUpdate() {
    this.fitCheck();
    var g = this.g;
    if (!g || g.kind || this.state.screen !== 'game' || this.frozen) return; /* g.kind: quiz and floor duels have no card turn timer (a floor duel on your turn crashed here) */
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
      this.autoNote = chain ? 'No ' + (g.chain.kind === 'd2' ? '+2' : '+4') + ' to answer. Taking the chain…' : 'No match. Drawing for you…';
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
    try { window.localStorage.setItem('bb-profile', JSON.stringify(this.prof)); } catch (e) { }
    if (this.netOn) net.savePrefs({ favs: (this.prof.favs || []).slice(), tutDone: !!this.prof.tutDone, tourDone: !!this.prof.tourDone });
  }
  saveSettings() {
    if (this.preview) return;
    try { window.localStorage.setItem('bb-settings', JSON.stringify({ sound: this.state.sound, music: this.state.music, theme: this.state.theme, cb: this.state.cb, motion: this.state.motion, haptics: this.state.haptics, mode: this.state.mode, adsP: !!this.state.adsP, ana: !!this.state.ana, under15: !!this.state.under15, consentAt: this.state.consentAt || 0 })); } catch (e) { }
    if (this.netOn) net.savePrefs({ sound: this.state.sound, music: this.state.music, theme: this.state.theme, cb: this.state.cb, motion: this.state.motion, haptics: this.state.haptics, mode: this.state.mode });
  }
  refreshPeriods() {
    var P = this.prof, t = this.now(), dn = dayNum(t);
    if (P.quests.day !== dn) {
      var beg = levelInfo(P.xp || 0).level < BEGINNER_LEVEL, r = TW.rng(dn * 31 + 7), pool = QUEST_POOL.filter(function (q) { return !q.off && (beg ? q.beg || q.id === 'win1' : !q.beg); }), pick = shuffled(pool, r).slice(0, 3);
      if (beg && !pick.some(function (q) { return q.id === 'b_play2'; })) { var bp = QUEST_POOL.filter(function (q) { return q.id === 'b_play2' && !q.off; })[0]; if (bp) pick[2] = bp; }
      P.quests = { day: dn, list: pick.map(function (q) { return { id: q.id, progress: 0, claimed: false }; }) };
    }
    var sn = Math.floor((dn - SEASON_EPOCH) / 28) + 1;
    if (P.season.n !== sn) { P.season = { n: sn, xp: 0, lp: P.season.lp || 0, claimed: [] }; }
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
  league() { var P = this.prof; return typeof P.league === 'number' ? LEAGUES[Math.max(0, Math.min(LEAGUES.length - 1, P.league))] : leagueOf(P.season.lp || 0); } /* the league moves once a week on the server */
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
    P.eq = { back: 'sunset', table: 'midnight' };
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
    P.ch = [{ id: 'cs1', friend: 'mici_ns', cc: 'RS', tid: 'movies', pack: [], dir: 'in', state: 'play', them: { h: 6, s: 101 }, me: null, at: this.now() - 40 * 60000 }, { id: 'cs2', friend: 'luka_kranj', cc: 'SI', tid: 'space', pack: [], dir: 'out', state: 'done', res: 'won', me: { h: 7, s: 118 }, them: { h: 5, s: 96 }, at: this.now() - 5 * 3600000 }];
    P.owned.fx = ['confetti', 'fireworks']; P.eq.fx = 'confetti'; P.owned.back.push('flow');
    var r = TW.rng(dn * 31 + 7), pick = shuffled(QUEST_POOL.filter(function (q) { return !q.beg; }), r).slice(0, 3);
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
    if (pv === 'shoppv') { S.tab = 'shop'; S.shopTab = 'fx'; S.shopPv = { kind: 'fx', id: 'stars' }; return; }
    if (pv === 'start') { S.start = true; S.screen = 'hub'; return; }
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
    var self = this, mk = function (tid, n) { return shuffled(bankFor(CFG, tid), TW.rng(hashStr(tid) % 999 + 1)).slice(0, n).map(function (q) { var o = shuffled([q.a].concat(q.w), TW.rng(hashStr(q.id) % 999 + 1)); return { id: q.id, q: q.q || 'Photo question' + (q.alt ? ': ' + q.alt : ''), txt: q.qt === 'photo' ? '' : q.q, img: q.img || '', qt: q.qt || 'text', alt: q.alt || '', a: q.a, opts: o, right: o.indexOf(q.a), d: q.d, tune: q.tune }; }); };
    if (pv === 'guide') { this.guide = { open: true }; return; }
    if (pv === 'weeksum') { this.weekSum = { out: 'up', lgFrom: 'Silver', lgTo: 'Gold', lp: 412, coins: 150, xp: 1840, duels: 23, wins: 14, xpPct: 32, duelsPct: 15 }; return; }
    if (pv === 'liveinv') { S.liveInv = { code: 'K7Q2MX', from: 'luka_kranj', tid: 'tennis', exp: Date.now() + 18000, busy: false }; return; }
    if (pv === 'livewait') { S.liveWait = { name: 'mici_ns', tid: 'cars' }; this.liveW = { t0: Date.now() - 9000, ms: 25000, left: 16 }; return; }
    if (pv === 'consent') { S.consent = true; S.cs = { age: null, ads: false, ana: false, more: false }; return; }
    if (pv === 'terms' || pv === 'privacy') { S.tab = 'profile'; S.legal = pv; return; }
    if (pv === 'game' || pv === 'reveal' || pv === 'audio' || pv === 'group' || pv === 'vs' || pv === 'coach' || pv === 'bolt' || pv === 'photo' || pv === 'photo2' || pv === 'read') {
      var tid = pv === 'audio' ? 'classical' : pv === 'photo' || pv === 'photo2' ? 'flags' : 'movies', qs = mk(tid, 7), n = pv === 'group' ? 4 : 2;
      if (tid === 'flags') { var allF = mk('flags', 40), phF = allF.filter(function (q) { return q.img && (pv === 'photo' ? !q.txt : !!q.txt); }); qs = allF.filter(function (q) { return !q.img; }).slice(0, 2).concat(phF.slice(0, 5)); }
      if (n === 4) this.players = this.presetPlayers();
      var g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: pv === 'audio', qs: qs, i: pv === 'reveal' ? 6 : 2, phase: pv === 'reveal' ? 'reveal' : 'q', sec: pv === 'audio' ? 15 : 10, frozenLeft: pv === 'audio' ? 9.4 : 6.2,
        scores: n === 4 ? [34, 18, 29, 12] : [34, 18], picks: [], times: [], last: [], log: [{ ok: true }, { ok: false }], rights: n === 4 ? [2, 1, 2, 0] : [2, 1], winner: -1 };
      if (pv === 'reveal') { g.scores = [124, 92]; g.picks = [qs[6].right, (qs[6].right + 1) % 4]; g.times = [1.8, 2.6]; g.last = [36, 0]; g.log = [{ ok: true }, { ok: true }, { ok: false }, { ok: true }, { ok: true }, { ok: true }, { ok: true }]; }
      else { g.picks[1] = qs[g.i].right; g.times[1] = 2.1; if (n === 4) { g.picks[2] = 0; } }
      if (n === 4) { this.source = 'cup'; g.hits = [2, 1, 2, 0]; }
      this.g = g; S.screen = 'game'; S.tip = false; this.emo = n === 4 ? { 2: { text: 'Too easy' } } : {};
      if (pv === 'vs') { this.vs = { step: 'vs' }; this.source = 'online'; }
      if (pv === 'read') { g.phase = 'read'; g.picks = []; g.frozenLeft = null; }
      if (pv === 'coach') { g.i = 0; g.qs = qs.slice(0, 3); g.picks = []; g.times = []; g.scores = [0, 0]; g.rights = [0, 0]; g.log = []; g.sec = 15; g.frozenLeft = 12.4; this.tut2 = { said: 'x' }; this.source = 'tutorial'; }
      if (pv === 'bolt') { g.i = 3; g.phase = 'reveal'; g.picks = [qs[3].right, (qs[3].right + 1) % 4]; g.times = [1.2, 3.4]; g.last = [19, 0]; g.scores = [72, 34]; g.bolt = true; g.log = [{ ok: true }, { ok: true }, { ok: false }]; }
      return;
    }
    if (pv === 'floor') { var b = bankFor(CFG, 'europe'); this.players = [this.meProfile(), botProfile(0, 0, 'normal')]; this.source = 'cpu'; this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: 'europe', bank: b, bi: 3, clocks: [17.4, 9.8], turn: 0, q: mk('europe', 3)[2], phase: 'q', log: [], rights: [6, 5], scores: [6, 5], winner: -1 }; S.screen = 'game'; return; }
    if (pv === 'result' || pv === 'share' || pv === 'levelup' || pv === 'report') {
      var qs2 = mk('movies', 7);
      this.g = { kind: 'quiz', mode: 'classic', n: 2, tid: 'movies', qs: qs2, i: 6, phase: 'over', picks: [], times: [], last: [], scores: [112, 87], rights: [6, 5], hits: [7, 5], winner: 0, sec: 10,
        log: qs2.map(function (q, i) { var ok = i !== 3, MP = [18, 16, 15, 0, 17, 14, 32]; return { id: q.id, q: q.q, a: q.a, mine: ok ? q.a : q.opts[(q.right + 1) % 4], ok: ok, t: 1.2 + i * 0.4, mp: MP[i], dbl: i === 6 }; }) };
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
  clearTimers() { if (this.clk) this.clkStop(0.05); if (this.fm) this.fmStop(0.3); this.timers.forEach(function (t) { clearTimeout(t); }); this.timers = []; this.aiTimer = null; this.ticking = false; this.tm = null; this.tKey = null; }
  bump(cb) { this.setState({ v: this.state.v + 1 }, cb); }
  closeWeekSum() { this.sfx('close'); this.weekSum = null; this.bump(); }
  /* v5c: on a phone the answers go one per row, as big as the screen allows; only when the question does not fit that way they go 2 x 2 */
  fitCheck() {
    var g = this.g; if (!g || (g.kind !== 'quiz' && g.kind !== 'floor') || this.state.screen !== 'game' || typeof window === 'undefined') return;
    var key = (g.kind === 'floor' ? 'f' + (g.q ? g.q.id || g.q.txt || '' : '') : g.i) + ':' + (g.phase === 'intro' ? 'i' : 'q') + ':' + window.innerWidth + 'x' + window.innerHeight;
    if (key !== this.fitKey) { this.fitKey = key; var was = g.fit || 0; g.fit = 0; this.fitPending = g.phase !== 'intro'; if (was) { this.bump(); return; } }
    if (!this.fitPending) return;
    var q = window.innerWidth < 700 ? document.querySelector('.tw .qgame') : null;
    if (!q || q.scrollHeight <= q.clientHeight + 2) { this.fitPending = false; return; }
    /* too tall: first a smaller picture (photo questions), then lower answer rows, then answers 2 x 2 */
    if (!g.fit && document.querySelector('.tw .qgame .q-img')) { g.fit = 1; this.bump(); return; }
    if ((g.fit || 0) < 2) { g.fit = 2; this.bump(); return; }
    this.fitPending = false; if (g.fit < 3) { g.fit = 3; this.bump(); }
  }
  el(id) { return document.getElementById(id); }
  rootEl() { return document.querySelector('.tw'); }
  pf(p) { return (this.players && this.players[p]) || (p === 0 ? this.meProfile() : botProfile(p - 1, p - 1)); }
  nm(p) { return p === 0 ? 'You' : this.pf(p).name; }
  makeCode() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) { s += a[Math.floor(Math.random() * a.length)]; if (i === 2) s += '-'; }
    return s;
  }
  toast(t, mood) { var self = this, k = ++this.toastK; if (this.state.screen !== 'game') this.sfx('toast'); this.toastText = t; this.toastMood = mood || (this.state.screen !== 'game' ? 'happy' : ''); this.bump(); setTimeout(function () { if (self.toastK === k) { self.toastText = ''; self.bump(); } }, 2600); }
  haptic(p) { if (!this.state.haptics) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  toggleSound() { var self = this; this.setState({ sound: !this.state.sound }, function () { self.saveSettings(); if (self.state.sound) { self.audioUnlock(); self.sfx('on'); } }); }
  toggleMuteAll() { var S = this.state, self = this, any = S.sound || S.music;
    if (any) { this.sfx('off'); this.setState({ muteMem: { sound: !!S.sound, music: !!S.music }, sound: false, music: false }, function () { self.saveSettings(); self.syncMusic(true); }); }
    else { var m = S.muteMem && (S.muteMem.sound || S.muteMem.music) ? S.muteMem : { sound: true, music: true }; this.setState({ sound: m.sound, music: m.music, muteMem: null }, function () { self.saveSettings(); self.audioUnlock(); if (m.sound) self.sfx('on'); self.syncMusic(true); }); } }
  toggleMusic() { var self = this; this.setState({ music: !this.state.music }, function () { self.saveSettings(); self.audioUnlock(); self.sfx(self.state.music ? 'on' : 'off'); self.syncMusic(true); }); }
  toggleMotion() { var self = this; this.setState({ motion: !this.state.motion }, function () { self.saveSettings(); }); }
  toggleHaptics() { var self = this; this.setState({ haptics: !this.state.haptics }, function () { self.saveSettings(); self.haptic(30); }); }
  pickClassic() { var self = this; this.setState({ mode: 'classic' }, function () { self.saveSettings(); }); }
  pickExtreme() { var self = this; this.snd('twist'); var st = { mode: 'extreme' }; if (this.state.cpu && this.state.cpu.n > 2) st.cpu = Object.assign({}, this.state.cpu, { n: 2 }); if (this.state.room && this.state.room.size > 2) this.setRoom({ size: 2 }); this.setState(st, function () { self.saveSettings(); }); }
  goTab(t) { if (t !== this.state.tab) { this.sfx('tab'); if (t === 'ranks') { this.load('board', 500); this.netHall(); } if (t === 'play') this.netLive(); if (t === 'profile') this.netSocial(); if (this.live() && this.srvName && Date.now() - (this.syncAt || 0) > 60000) this.netSync(); } this.refreshPeriods(); this.setState({ screen: 'hub', tab: t }); }
  goProfile() { this.goTab('profile'); }
  goQuests() { this.goTab('quests'); }
  goShop() { this.goTab('shop'); }

  snd(type, x) { var k = SND_MAP[type] || type; if (SFX_DEF[k]) this.sfx(k); }
  /* ---------- audio engine ---------- */
  audio() {
    if (this.au) return this.au;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = this.ac || new AC(); this.ac = ctx;
    var master = ctx.createGain(), sfxBus = ctx.createGain(), musBus = ctx.createGain(), duck = ctx.createGain();
    sfxBus.connect(master); musBus.connect(duck); duck.connect(master); master.connect(ctx.destination);
    sfxBus.gain.value = 1; duck.gain.value = 1; musBus.gain.value = 0;
    this.au = { ctx: ctx, master: master, sfx: sfxBus, mus: musBus, duck: duck, buf: {}, loading: {}, el: [], cur: -1, want: null, ctxName: null, trackIdx: {}, unlocked: false };
    return this.au;
  }
  audioHide(hidden) {
    var A = this.au; if (!A) { this.auHidden = !!hidden; return; }
    if (hidden) {
      if (this.auHidden) return; this.auHidden = true;
      A.el.forEach(function (E) { try { if (E) E.audio.pause(); } catch (e) { } });
      try { if (this.fmEl) this.fmEl.audio.pause(); } catch (e) { }
      try { A.ctx.suspend(); } catch (e) { }
      return;
    }
    if (!this.auHidden) return; this.auHidden = false;
    try { A.ctx.resume(); } catch (e) { }
    var E = A.cur >= 0 ? A.el[A.cur] : null; if (E && A.ctxName) { var p = E.audio.play(); if (p && p.catch) p.catch(function () { }); }
    if (this.fm && this.fmEl) { var p2 = this.fmEl.audio.play(); if (p2 && p2.catch) p2.catch(function () { }); }
    this.syncMusic();
  }
  audioUnlock() {
    var A = this.audio(); if (!A) return;
    if (A.ctx.state !== 'running' && A.ctx.state !== 'closed') { try { A.ctx.resume(); } catch (e) { } } /* iOS can leave it 'interrupted' after a call or another app's sound */
    if (A.unlocked) return; A.unlocked = true;
    var self = this; SFX_PRELOAD.forEach(function (k) { self.sfxLoad(k); });
    this.syncMusic(true);
  }
  /* v5f: the sound pack and the loose sound files load in the background after start-up (not on data saver); decoding still waits for the first tap */
  audioPrefetch() {
    try { var cn = navigator.connection; if (cn && cn.saveData) return; } catch (e) { }
    var self = this; sfxPack().then(function (PK) { if (!PK) return; SFX_PRELOAD.forEach(function (k) { self.sfxFiles(k).forEach(function (f) { if (!PK.idx[f]) audPrefetch(f); }); }); });
  }
  sfxFiles(k) { var d = SFX_DEF[k]; if (!d) return []; return Array.isArray(d[0]) ? d[0] : [d[0]]; }
  sfxLoad(k) {
    var A = this.audio(); if (!A) return; var self = this;
    this.sfxFiles(k).forEach(function (f) {
      if (A.buf[f] || A.loading[f]) return; A.loading[f] = true;
      try { audBytes(f).then(function (ab) { return new Promise(function (res, rej) { A.ctx.decodeAudioData(ab, res, rej); }); }).then(function (b) { A.buf[f] = b; var w = A.wait && A.wait[f]; if (w) { delete A.wait[f]; if (Date.now() - w.t < 900) self.sfx(w.k, w.opt); } }).catch(function () { A.loading[f] = false; }); } catch (e) { A.loading[f] = false; }
    });
  }
  sfx(k, opt) {
    opt = opt || {}; if (!this.state.sound || this.preview || this.auHidden) return; var A = this.audio(); if (!A) return;
    if (A.ctx.state !== 'running' && A.ctx.state !== 'closed') { try { A.ctx.resume(); } catch (e) { } }
    var d = SFX_DEF[k]; if (!d) return; var files = this.sfxFiles(k), f = files[Math.floor(Math.random() * files.length)], b = A.buf[f];
    if (!b) { A.wait = A.wait || {}; A.wait[f] = { k: k, opt: opt, t: Date.now() }; this.sfxLoad(k); return; }
    try {
      var src = A.ctx.createBufferSource(), g = A.ctx.createGain(); src.buffer = b;
      var jit = opt.rate || (files.length > 1 || k === 'tap' || k === 'deal' || k === 'coin' || k === 'select' ? 1 + (Math.random() - 0.5) * 0.06 : 1);
      src.playbackRate.value = jit; g.gain.value = (opt.vol == null ? 1 : opt.vol) * d[1];
      src.connect(g); g.connect(opt.solo ? A.master : A.sfx); var t = A.ctx.currentTime + (opt.delay || 0); src.start(t);
      if (d[2]) this.duckFor(b.duration / jit + 0.2, 0.22, opt.delay || 0);
      /* a solo sound (the end sting) plays on its own line; the other sounds step back while its first seconds play */
      if (opt.solo) { var sg = A.sfx.gain; sg.cancelScheduledValues(t); sg.setTargetAtTime(0.45, t, 0.05); sg.setTargetAtTime(1, t + Math.min(2.4, b.duration / jit), 0.5); }
    } catch (e) { }
  }
  duckFor(sec, to, delay) {
    var A = this.au; if (!A) return; var t = A.ctx.currentTime + (delay || 0), gg = A.duck.gain;
    try { gg.cancelScheduledValues(t); gg.setTargetAtTime(to, t, 0.08); gg.setTargetAtTime(1, t + sec, 0.6); } catch (e) { }
  }
  musicVol() { return this.state.music && !this.preview ? 0.28 * (this.musLevel == null ? 1 : this.musLevel) : 0; }
  musicContext() {
    var S = this.state, g = this.g;
    if (this.preview || !S.music) return null;
    if (this.ad) return null;
    if (S.screen === 'game' && g) {
      if (this.result) return 'hub';
      if (g.audio) return null;
      if (g.kind === 'floor') return 'floor';
      if (this.tut2) return 'quiz';
      var opp = this.players && this.players[1];
      if ((this.source === 'cup' && this.cup && this.cup.stage === 'final') || (this.source === 'cpu' && this.botLevel === 'hard')) return 'hard';
      var strong = opp && opp.level && (opp.level - levelInfo(this.prof.xp).level >= 8);
      if (this.source === 'cup' || this.challengeGame || strong) return 'tense';
      return 'quiz';
    }
    if (S.screen === 'lobby' || S.screen === 'room') return 'lobby';
    if (S.screen === 'cup') return 'lobby';
    if (S.screen === 'hub' && (S.picker || S.challenge || (S.cpu && S.cpu.open))) return 'lobby';
    return 'hub';
  }
  syncMusic(force) {
    var A = this.au; if (!A || !A.unlocked || this.auHidden) return;
    var want = this.musicContext(), self = this, vol = this.musicVol();
    var target = this.result ? vol * 0.55 : vol;
    try { A.mus.gain.setTargetAtTime(want ? target : 0, A.ctx.currentTime, want ? 0.4 : 0.25); } catch (e) { }
    if (want === 'floor') { if (A.ctxName !== 'floor') { A.ctxName = 'floor'; this.musFadeOut(); } if (!this.fm && this.g && this.g.kind === 'floor' && !this.result) this.fmStart(); return; }
    if (want === A.ctxName && !force) return;
    if (!want) { A.ctxName = null; this.musFadeOut(); return; }
    if (want === A.ctxName && force) return;
    A.ctxName = want; this.musPlayNext(want);
    if (want === 'lobby') setTimeout(function () { if (self.au && self.au.ctxName === 'lobby') self.musPrep('quiz'); }, 2500);
  }
  /* v5f: loads the next track of a music context in the free slot, so it starts at once when that screen comes (the lobby prepares the duel music) */
  musPrep(name) {
    var A = this.au; if (!A || !A.unlocked || this.auHidden || !this.state.music) return; var list = MUSIC_DEF[name]; if (!list) return; var self = this, slot = A.cur === 0 ? 1 : 0;
    if (A.prep && A.prep.name === name && A.prep.slot === slot) return;
    if (!A.el[slot]) { var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous'; var gn = A.ctx.createGain(); try { A.ctx.createMediaElementSource(au).connect(gn); } catch (e) { } gn.connect(A.mus); gn.gain.value = 0; A.el[slot] = { audio: au, gain: gn }; au.addEventListener('ended', function () { if (A.el[A.cur] && A.el[A.cur].audio === au && A.ctxName) self.musPlayNext(A.ctxName); }); }
    var E = A.el[slot]; if (!E.audio.paused) return; var idx = A.trackIdx[name]; idx = idx == null ? Math.floor(Math.random() * list.length) : (idx + 1) % list.length;
    var url = audUrl(list[idx]); A.prep = { name: name, idx: idx, slot: slot }; if (E.url !== url) { E.audio.src = url; E.url = url; try { E.audio.load(); } catch (e) { } }
  }
  musFadeOut() {
    var A = this.au; if (!A || A.cur < 0) return; var el = A.el[A.cur]; if (!el) return; var gn = el.gain;
    try { gn.gain.setTargetAtTime(0, A.ctx.currentTime, 0.25); } catch (e) { }
    setTimeout(function () { try { el.audio.pause(); } catch (e) { } }, 1400); A.cur = -1;
  }
  musPlayNext(name) {
    var A = this.au; if (!A) return; var list = MUSIC_DEF[name]; if (!list) return; var self = this;
    var idx = A.trackIdx[name]; idx = idx == null ? Math.floor(Math.random() * list.length) : (idx + 1) % list.length; A.trackIdx[name] = idx;
    var old = A.cur >= 0 ? A.el[A.cur] : null, slot = A.cur === 0 ? 1 : 0;
    if (!A.el[slot]) {
      var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous';
      var node = null, gn = A.ctx.createGain(); try { node = A.ctx.createMediaElementSource(au); node.connect(gn); } catch (e) { }
      gn.connect(A.mus); A.el[slot] = { audio: au, gain: gn };
      au.addEventListener('ended', function () { if (A.el[A.cur] && A.el[A.cur].audio === au && A.ctxName) self.musPlayNext(A.ctxName); });
    }
    var E = A.el[slot], url = audUrl(list[idx]);
    /* v5f: a track prepared in this slot (musPrep) is already loading: keep it */
    if (A.prep && A.prep.name === name && A.prep.slot === slot) { idx = A.prep.idx; A.trackIdx[name] = idx; url = audUrl(list[idx]); }
    A.prep = null;
    if (E.url !== url) { E.audio.src = url; E.url = url; } try { E.audio.currentTime = 0; } catch (e) { }
    try { E.gain.gain.cancelScheduledValues(A.ctx.currentTime); E.gain.gain.setValueAtTime(0.0001, A.ctx.currentTime); E.gain.gain.setTargetAtTime(1, A.ctx.currentTime + 0.05, 0.35); } catch (e) { }
    var p = E.audio.play(); if (p && p.catch) p.catch(function () { });
    /* the old track fades out but is paused only once the new one is playing: on iPhones a moment with no music playing mutes the sound effects (silent switch) */
    if (old) { try { old.gain.gain.setTargetAtTime(0, A.ctx.currentTime, 0.3); } catch (e) { } var tries = 0, stopOld = function () { if (A.el[A.cur] === old) return; var nw = A.el[A.cur]; if (++tries < 10 && nw && (nw.audio.paused || nw.audio.readyState < 3)) { setTimeout(stopOld, 700); return; } try { old.audio.pause(); } catch (e) { } }; setTimeout(stopOld, 1800); }
    A.cur = slot;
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
    this.showEmote(0, t); this.sfx('esend');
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
    if (this.noLive(tid)) return; net.warm('match');
    this.clearTimers(); this.gid++; this.netLeave(); this.topicPick = tid || null;
    this.frozen = false; this.snd('deal');
    this.chaos = chaos === true; this.shuffleBots();
    var lvl = levelInfo(this.prof.xp).level;
    /* the server finds the opponent: it waits up to 10 s for a real player on this topic, then a world player takes the seat */
    this.lobby = { t0: this.now(), limit: 15000, slots: [null], done: false, full: false, withBots: false, scan: 0, lvl: lvl, plan: [], qid: null, found: null, pollAt: 0, busy: true };
    var self = this, L = this.lobby;
    /* asked once the screen has switched: the mode picked just before (Duel or Floor duel) is in the state by then */
    this.setState({ screen: 'lobby', v: this.state.v + 1 }, function () { self.later(function () { self.lobbyTick(); }, 200); self.showAd('pre'); if (!self.preview) self.netWhenReady(ask); });
    var ask = function () {
      if (self.lobby !== L) return; if (!self.topicPick) self.topicPick = self.randomTopic(self.state.mode === 'extreme'); if (self.state.mode === 'extreme') self.fmPrep();
      net.mm({ action: 'queue', topic_id: self.topicPick, mode: self.state.mode === 'extreme' ? 'floor' : 'duel', speed: self.chaos }).then(function (r) {
        if (self.lobby !== L) { if (r && r.status !== 'found') self.mmCancel(); else if (r && r.match_id) net.match({ action: 'forfeit', match_id: r.match_id }, 2).catch(function () { }); return; }
        L.busy = false; if (r.status === 'found') self.lobbyFound(r); else { L.qid = r.queue_id; L.pollAt = self.now() + Math.min(1000, r.fill_in_ms || 1000); }
      }, function (e) { if (self.lobby !== L) return; self.lobby = null; self.goHome(); self.netFail(e); });
    };
  }
  /* the server seated an opponent: show them in the seat, then the prototype's "found" beat */
  lobbyFound(r) {
    var L = this.lobby, self = this; if (!L || L.done) return;
    /* v5c: the globe searches for at least 3 s, so finding someone feels like a moment */
    var wait = 3000 - (this.now() - L.t0); if (wait > 0 && !L.waitFound) { L.waitFound = true; this.later(function () { L.waitFound = false; if (self.lobby === L) self.lobbyFound(r); }, wait); return; }
    L.found = r; var mine = null; (r.seats || []).forEach(function (s) { if (s.profile_id && self.myPid && s.profile_id === self.myPid) mine = s.seat; });
    var opp = (r.seats || []).filter(function (s) { return s.seat !== mine && !s.empty; })[0];
    L.slots[0] = this.srvProfile(opp || {}); this.snd('join'); this.sfx('pin', { delay: 0.12 }); this.lobbyFull();
  }
  lobbyTick() {
    var L = this.lobby, self = this;
    if (!L || this.state.screen !== 'lobby' || L.done) return;
    var el = this.now() - L.t0;
    if (L.qid && !L.busy && this.now() >= L.pollAt) {
      L.busy = true;
      net.mm({ action: 'poll', queue_id: L.qid }, 1).then(function (r) { if (self.lobby !== L) return; L.busy = false; L.pollAt = self.now() + 1000; if (r.status === 'found') { L.qid = null; /* found: stop asking, also while the globe finishes its 3 s */ self.lobbyFound(r); } },
        function (e) { if (self.lobby !== L) return; L.busy = false; L.pollAt = self.now() + 1500; if (e && e.code === 'queue') { self.lobby = null; self.goHome(); self.netFail(e); } });
    }
    var sc = Math.floor(el / 420) % SCAN.length; if (sc !== L.scan && !this.ad) this.sfx('scantick'); L.scan = sc;
    /* v5c: one sonar sweep per turn of the radar on the globe (2.8 s), the old ping in between */
    var pk = Math.floor(el / 2800); if (pk !== L.ping && !this.ad) { L.ping = pk; this.sfx('sweep'); this.sfx('ping', { vol: 0.5, delay: 1.4 }); }
    this.bump();
    this.later(function () { self.lobbyTick(); }, 200);
  }
  fillBots() { /* the server fills the seat (matchmaking poll) */ }
  lobbyFull() {
    var L = this.lobby, self = this;
    L.done = true; L.full = true;
    this.sfx('join'); this.haptic([30, 40, 30]); this.bump();
    var go = function () { self.later(function () { if (self.lobby !== L || !L.found) return; self.netEnter(L.found, 'online'); }, self.motionOn() ? 1900 : 900); };
    if (this.ad) this.adQueued = go; else go();
  }
  startNowBots() { this.fillBots(); }
  shuffleBots() { BOT_SHIFT = Math.floor(Math.random() * PERSONAS.length); }
  /* stop searching; if another player took us in that very moment, give that match up so they do not wait for nobody */
  mmCancel() { net.mm({ action: 'cancel' }, 2).then(function (r) { if (r && r.match_id) return net.match({ action: 'forfeit', match_id: r.match_id }, 2); }).catch(function () { }); }
  cancelLobby() { var L = this.lobby; if (L && !L.found && !this.preview) this.mmCancel(); if (L && L.found && !this.preview) net.match({ action: 'forfeit', match_id: L.found.match_id }, 2).catch(function () { }); this.lobby = null; this.ad = null; this.adQueued = null; this.goHome(); }
  /* ---------- game flow ---------- */
  startGame(n, source, profiles, mode) {
    var SV = this.srv; if (!SV) return; /* every match is created by the server: see netEnter */
    this.clearTimers(); this.gid++; this.stopTune();
    this.queue = []; this.banner = null; this.result = null; this.frozen = false; this.lvUp = null; this.share = null; this.rematch = null;
    this.source = source || 'cpu'; this.tut = null; if (this.source !== 'tutorial') this.tut2 = null; this.challengeGame = false; this.vs = null;
    if (this.source === 'online' || this.source === 'cup') this.botLevel = this.league().lvl;
    profiles[0] = this.meProfile(); n = profiles.length;
    this.players = profiles;
    var md = mode || (this.chaos ? 'classic' : this.state.mode); if (n !== 2) md = 'classic';
    var tid = SV.tid; this.topicPick = null;
    var t = topicById(tid); if (t.audio) md = 'classic'; this.prof.lastT = tid; if (source === 'online' || source === 'cpu') this.prof.lastMode = md;
    if (source === 'online' || source === 'cup') { var P0 = this.prof, tnow = this.now(); profiles.forEach(function (pr) { if (pr.kind !== 'human') return; P0.recent = (P0.recent || []).filter(function (r) { return r.name !== pr.name; }); P0.recent.unshift({ name: pr.name, cc: pr.cc || 'XX', at: tnow }); }); P0.recent = P0.recent.slice(0, 50); this.save(); }
    var self = this, R0 = SV.rules || {}, blank = function () { return { id: '', q: '', txt: '', img: '', qt: 'text', alt: '', a: '', opts: [], right: -1, d: 2 }; };
    if (source !== 'challenge') this.asyncCh = null;
    var sec = this.chaos ? CFG.events.chaosTimer : this.source === 'tutorial' ? 15 : (R0.qSec || CFG.rules.qSec);
    if (md === 'extreme') {
      this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: tid, bank: [], bi: 0, pack: {}, packTo: 0, qi: 0, out: [], inbox: [], peer: false, clocks: SV.order.map(function (seat) { return SV.floor && SV.floor.clocks ? SV.floor.clocks[seat] / 1000 : (R0.floorSec || CFG.rules.floorSec); }), turn: SV.floor ? (SV.pOf[SV.floor.turn] || 0) : 0, q: null, phase: 'q', log: [], lastT: Date.now(), flash: null, rights: [0, 0], winner: -1, scores: [0, 0] };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      this.g.phase = 'vs'; this.syncMusic(true); this.fmStart(); this.floorBoot(SV.resume ? 0 : this.vsLen()); this.vsIntro(function () { var g2 = self.g; if (!g2) return; g2.lastT = Date.now(); self.floorBegin(); });
    } else {
      var rounds = SV.total || CFG.rules.rounds, tot = SV.totals || {};
      this.g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: !!t.audio, qs: Array.apply(null, Array(rounds)).map(blank), i: SV.i0 || 0, baseSec: null, hits: SV.order.map(function (seat) { return (tot[seat] || {}).hits || 0; }), absent: SV.pending ? [false, true] : null, pending: !!SV.pending, phase: 'intro', log: [], sec: t.audio ? CFG.rules.audioSec : sec,
        scores: SV.order.map(function (seat) { return (tot[seat] || {}).score || 0; }), picks: [], times: [], last: [], winner: -1, rights: SV.order.map(function (seat) { return (tot[seat] || {}).rights || 0; }) };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      for (var bi = 0; bi < this.g.i; bi++) this.g.log.push({ ok: false, id: '', q: '', a: '', mine: null });
      /* the first question is asked for while the VS countdown runs (the server starts its clock when the intro ends) */
      if (!this.preview && !SV.resume) this.srvPre(this.g, this.g.i, this.vsLen() + 350 + QREAD);
      this.vsIntro(function () { self.nextQ(true); });
    }
  }
  vsIntro(cb) {
    var self = this, gid = this.gid; if (this.preview || (this.srv && this.srv.resume)) { cb(); return; }
    var at = function (ms, f) { self.later(function () { if (self.gid !== gid) return; f(); }, ms); };
    var quick = this.source === 'tutorial';
    this.vs = { step: 'vs' }; this.sfx('whoosh'); this.sfx('found', { delay: 0.12 }); at(380, function () { self.sfx('vszap'); }); this.bump();
    /* v5c: a longer face-off, then a slower 3-2-1 with a buzz on every number (the tutorial keeps the short one) */
    var t0 = quick ? 1500 : 2600, st = quick ? 650 : 800;
    if (!quick) { at(900, function () { self.sfx('heart', { vol: 0.6 }); }); at(1750, function () { self.sfx('heart', { vol: 0.8 }); }); }
    at(t0, function () { self.vs = { step: 'n', n: 3 }; self.sfx('count'); self.haptic(15); self.bump(); });
    at(t0 + st, function () { self.vs = { step: 'n', n: 2 }; self.sfx('count'); self.haptic(15); self.bump(); });
    at(t0 + 2 * st, function () { self.vs = { step: 'n', n: 1 }; self.sfx('count', { rate: 1.12 }); self.haptic(15); self.bump(); });
    at(t0 + 3 * st, function () { self.vs = { step: 'go' }; self.sfx('go'); self.haptic([40, 30, 60]); self.bump(); });
    at(this.vsLen(), function () { self.vs = null; self.bump(); cb(); });
  }
  vsLen() { return this.source === 'tutorial' ? 1500 + 2450 : 2600 + 3 * 800 + 600; }
  randomTopic(noAudio) {
    var P = this.prof, live = this.liveTopics().filter(function (t) { return !t.audio || !noAudio; }), favs = (P.favs || []).filter(function (id) { return live.some(function (t) { return t.id === id; }); });
    var pool = favs.length ? favs : live.map(function (t) { return t.id; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  liveTopics() { var need = Math.max(CFG.rules.rounds || 7, this.preview ? 0 : CFG.rules.minLive || 0); /* a topic shows once it has that many published questions */ return TOPICS.filter(function (t) { return !CFG.topics.off[t.id] && qCount(t.id) >= need; }); }
  topicOfDay() { var on = this.liveTopics(); if (CFG.topics.ofDay && (this.preview || on.some(function (t) { return t.id === CFG.topics.ofDay; }))) return CFG.topics.ofDay; return on.length ? on[dayNum(this.now()) % on.length].id : this.preview ? TOPICS[0].id : ''; }
  makeQ(raw) { var opts = shuffled([raw.a].concat(raw.w)); if (raw.img) this.preImg(raw.img); return { id: raw.id, q: (raw.qt === 'photo' || !raw.q) && raw.img ? 'Photo question' + (raw.alt ? ': ' + raw.alt : '') : raw.q, txt: raw.qt === 'photo' ? '' : raw.q, img: raw.img || '', qt: raw.qt || 'text', alt: raw.alt || '', a: raw.a, opts: opts, right: opts.indexOf(raw.a), d: raw.d || 2, tune: raw.tune }; }
  preImg(url) { this.imgs = this.imgs || {}; if (!url || this.imgs[url]) return this.imgs[url]; var im = new Image(); im.decoding = 'async'; im.src = url; this.imgs[url] = im; return im; }
  botQ(p) { var pr = this.pf(p), q = (pr.persona && pr.persona.q) || { skill: 0.65, speed: 4 }, lv = pr.lvl || this.botLevel || 'normal'; var sk = q.skill + (lv === 'easy' ? -0.15 : lv === 'hard' ? 0.1 : 0) + (CFG.bots.skillAdj || 0) / 100, sp = q.speed + (lv === 'easy' ? 1.2 : lv === 'hard' ? -0.8 : 0);
    if (pr.kind === 'human') { var r = TW.rng(hashStr(pr.name) % 9999 + 1); sk = 0.5 + r() * 0.32; sp = 2.6 + r() * 3; }
    if (this.source === 'tutorial') { sk = 0.45; sp = Math.max(sp, 6); }
    return { skill: Math.max(0.15, Math.min(0.96, sk)), speed: Math.max(1.2, sp) }; }
  nextQ(first) {
    var g = this.g, self = this, SV = this.srv; if (!g || !SV) return;
    g.phase = 'intro'; g.picks = []; g.times = []; g.last = []; g.lastTick = -1; g.bolt = false; g.sent = false; g.mine = null; g.pollN = (g.pollN || 0) + 1; this.bump();
    var lastQ = g.i === g.qs.length - 1 && CFG.rules.lastDouble; this.sfx(lastQ ? 'finalq' : first ? 'qin' : 'swap');
    if (g.baseSec == null) g.baseSec = g.sec;
    var qi = g.i, intro = SV.resume ? 300 : lastQ ? 1600 : first ? 350 : 1100; SV.resume = false;
    net.matchSave({ id: SV.id, i: qi, source: this.source });
    /* the question was asked for ahead (during the reveal of the last one, or the VS countdown) with the server clock set to start
       when this intro ends; one that was not (a resumed match, a call that failed) is asked for now */
    if (g.pre && g.pre.qi === qi && g.pre.e) g.pre = null;
    var resumed = !g.pre || g.pre.qi !== qi; if (resumed) this.srvPre(g, qi, intro + QREAD);
    var P = g.pre, t1 = Date.now() + intro, go = function () {
      if (self.g !== g || g.i !== qi || g.phase !== 'intro') return;
      if (P.e) { g.pre = null; self.netMatchFail(P.e, false, function () { SV.resume = true; self.nextQ(); }); return; }
      var r = P.r, Q = P.Q; g.qs[qi] = Q; g.sec = r.sec || g.baseSec; g.srvT0 = r.sent_at - SV.off; g.others = r.others || []; g.deadline = r.deadline;
      var show = function () {
        if (self.g !== g || g.i !== qi || g.phase !== 'intro') return;
        var im = Q.img ? self.preImg(Q.img) : null;
        if (im && !im.complete && !g.waitImg) { g.waitImg = true; g.imgLoading = true; self.bump(); var fin = function () { if (!g.waitImg) return; g.waitImg = false; g.imgLoading = false; read(); }; im.addEventListener('load', fin); im.addEventListener('error', fin); setTimeout(fin, 900); return; }
        read();
      };
      var d = Math.max(g.srvT0 - QREAD, resumed ? t1 : 0) - Date.now(); if (d > 8) self.later(show, d); else show();
    };
    if (P.r || P.e) go(); else P.cb = go;
    /* v5c: the question alone first (QREAD), then the answers are dealt when the server clock starts */
    function read() {
      var Q = g.qs[g.i]; if (!self.g || self.g !== g || g.i !== qi || g.phase !== 'intro') return; g.waitImg = false;
      if (Q.img) self.sfx('photo'); if (g.audio) self.playTune(Q.tune);
      var d = g.srvT0 - Date.now(); if (d <= 60) { start(); return; }
      g.phase = 'read'; self.bump(); self.later(start, d);
    }
    function start() {
      var Q = g.qs[g.i]; if (!self.g || self.g !== g || g.i !== qi || (g.phase !== 'read' && g.phase !== 'intro')) return; g.waitImg = false;
      g.phase = 'q'; g.t0 = g.srvT0; g.dealAt = Date.now(); self.bump();
      [0, 1, 2, 3].forEach(function (k) { self.later(function () { self.snd('deal'); }, k * 70); });
      /* the other seats: the server says when each tap lands (never what it is before the reveal) */
      g.others.forEach(function (o) {
        var p = SV.pOf[o.seat]; if (p == null || o.lands_at == null || o.lands_at >= g.deadline) return;
        var land = function () { if (self.g !== g || g.i !== qi || g.phase !== 'q' || g.picks[p] != null) return; g.picks[p] = -2; self.sfx('opp'); self.bump(); };
        var d = o.lands_at - SV.off - Date.now(); if (d <= 0) land(); else self.later(land, d);
      });
      self.tickLoop();
    }
  }
  /* ask for question qi before it is due: lead = ms until it should show. The photo loads meanwhile. */
  srvPre(g, qi, lead) {
    var SV = this.srv, self = this; if (!SV || !g || (g.pre && g.pre.qi === qi)) return;
    var asked = Date.now(), P = g.pre = { qi: qi, r: null, e: null, Q: null, cb: null };
    net.match({ action: 'next', match_id: SV.id, q_index: qi, start_in: Math.max(0, Math.round(lead - (SV.rtt == null ? 150 : SV.rtt * 0.7))) }).then(function (r) {
      /* most of a call's time passes before the server stamps its clock, the rest on the way back */
      if (self.srv !== SV) return; var took = Math.min(1500, Date.now() - asked); SV.rtt = SV.rtt == null ? took : Math.round((SV.rtt + took) / 2); SV.off = r.server_now - Date.now() + Math.min(400, SV.rtt * 0.25);
      P.r = r; P.Q = self.srvQ(r.question); if (P.Q.img) self.preImg(P.Q.img); if (P.cb) P.cb();
    }, function (e) { P.e = e; if (P.cb) P.cb(); });
  }
  tickLoop() { var g = this.g, self = this; if (!g || g.phase !== 'q') return; if (g.drop) { this.later(function () { self.tickLoop(); }, 200); return; } var left = g.sec - (Date.now() - g.t0) / 1000; if (left <= 0) { this.timeUp(); return; } var sl = Math.ceil(left); if (sl <= 3 && g.lastTick !== sl && g.picks[0] == null) { g.lastTick = sl; this.sfx('urgent', { rate: 1 + (3 - sl) * 0.06 }); this.haptic(8); } this.bump(); this.later(function () { self.tickLoop(); }, 100); }
  answer0() { this.answer(0); } answer1() { this.answer(1); } answer2() { this.answer(2); } answer3() { this.answer(3); }
  answer(k) {
    var g = this.g; if (!g || this.result || g.drop) return;
    if (g.kind === 'floor') { this.floorAnswer(k); return; }
    if (g.phase !== 'q' || g.picks[0] != null) return;
    g.picks[0] = k; g.times[0] = (Date.now() - g.t0) / 1000; this.sfx('lock'); this.haptic(15); this.bump(); this.srvAnswer(k);
  }
  /* the clock ran out: the server scores it as no answer (choice -1) and the reveal follows */
  timeUp() { var g = this.g; if (!g || g.phase !== 'q') return; g.phase = 'wait'; this.bump(); if (!g.sent) this.srvAnswer(-1); }
  srvAnswer(k) {
    var g = this.g, SV = this.srv, self = this, qi = g.i; if (!SV || g.sent) return; g.sent = true;
    net.match({ action: 'answer', match_id: SV.id, q_index: qi, choice: k }).then(function (r) { self.srvLanded(g, qi, r); },
      function (e) { if (self.g !== g || g.i !== qi) return; if (e && e.code === 'answered') { self.srvPoll(g, qi, 0); return; } self.netMatchFail(e, false, function () { g.sent = false; self.srvAnswer(k); }); });
  }
  /* reveal when every seat is in; otherwise wait for the slowest tap, the next realtime hint or the 3 s poll */
  srvLanded(g, qi, r) {
    if (this.g !== g || g.i !== qi || g.phase === 'reveal' || g.phase === 'over') return;
    if (r.mine) g.mine = r.mine;
    if (r.everyone_in) { this.reveal(r); return; }
    var w = 0, soon = !!r.totals_soon, self = this; (r.others || []).forEach(function (o) { if (!o.landed && !o.later) { w = Math.max(w, o.wait_ms || 0); if (!o.soon) soon = false; } });
    /* only computer seats are still out and their answers came along: show them when they land, without asking again */
    if (soon) {
      var n = g.pollN = (g.pollN || 0) + 1;
      this.later(function () {
        if (self.g !== g || g.i !== qi || g.pollN !== n || g.phase === 'reveal' || g.phase === 'over') return;
        self.reveal({ local: true, right: r.right, totals: r.totals_soon, everyone_in: true, finished: null, others: (r.others || []).map(function (o) { return o.soon ? Object.assign({ seat: o.seat, landed: true }, o.soon) : o; }) });
      }, w);
      return;
    }
    this.srvPoll(g, qi, Math.min(3000, w + 80));
  }
  srvPoll(g, qi, ms) {
    var self = this, SV = this.srv, n = g.pollN = (g.pollN || 0) + 1;
    this.later(function () {
      if (self.g !== g || g.i !== qi || g.pollN !== n || g.phase === 'reveal' || g.phase === 'over') return;
      net.match({ action: 'reveal', match_id: SV.id, q_index: qi }).then(function (r) { if (g.pollN === n) self.srvLanded(g, qi, r); },
        function (e) { if (self.g !== g || g.i !== qi || g.pollN !== n) return; if (e && e.code === 'early') { self.srvPoll(g, qi, 600); return; } self.netMatchFail(e, false, function () { self.srvPoll(g, qi, 0); }); });
    }, ms);
  }
  maybeReveal() { }
  qPts(t, sec) { var R0 = CFG.rules; return Math.round(R0.minPts + (R0.maxPts - R0.minPts) * Math.max(0, 1 - t / sec)); }
  reveal(r) {
    var g = this.g, self = this, SV = this.srv; if (!g || !r || !SV || (g.phase !== 'q' && g.phase !== 'wait')) return;
    g.phase = 'reveal'; this.stopTune();
    var Q = g.qs[g.i], mult = g.i === g.qs.length - 1 && CFG.rules.lastDouble ? 2 : 1, M = g.mine || {};
    Q.right = r.right; Q.a = Q.opts[r.right];
    if (M.choice == null || M.choice < 0) g.picks[0] = null; else g.picks[0] = M.choice;
    if (M.ms != null) g.times[0] = M.ms / 1000;
    g.last[0] = M.points || 0; g.lastHit = [M.correct ? mult : 0];
    (r.others || []).forEach(function (o) { var p = SV.pOf[o.seat]; if (p == null) return; if (o.later) { g.absent = g.absent || []; g.absent[p] = true; g.pending = true; } g.picks[p] = o.landed && o.choice >= 0 ? o.choice : null; g.times[p] = o.ms != null ? o.ms / 1000 : g.sec; g.last[p] = o.landed ? (o.points || 0) : 0; g.lastHit[p] = o.landed && o.correct ? mult : 0; });
    if (!g.hits) g.hits = g.scores.map(function () { return 0; });
    SV.order.forEach(function (seat, p) { var T = (r.totals || {})[seat]; if (!T) return; g.scores[p] = T.score || 0; g.hits[p] = T.hits || 0; g.rights[p] = T.rights || 0; });
    var okMe = !!M.correct;
    g.log.push({ id: Q.id, q: Q.q, a: Q.a, mine: g.picks[0] != null ? Q.opts[g.picks[0]] : null, ok: okMe, t: g.times[0], mp: g.last[0], dbl: mult > 1 });
    g.bolt = okMe && g.times[0] < (g.audio ? 3 : 2);
    this.sfx(okMe ? (g.bolt ? 'fast' : 'correct') : g.picks[0] == null ? 'timeup' : 'wrong'); if (okMe) this.later(function () { self.sfx('land'); }, 420);
    if (okMe) { var stk = 0; for (var li = g.log.length - 1; li >= 0 && g.log[li].ok; li--) stk++; if (stk >= 2) this.later(function () { self.sfx('combo', { rate: Math.min(1.5, 1 + (stk - 2) * 0.09) }); if (stk >= 3) self.sfx('sparkle', { delay: 0.12 }); }, 650); }
    this.haptic(okMe ? (g.bolt ? [20, 40, 60] : 20) : [40, 30, 40]);
    if (r.finished) { g.fin = r.finished; if (r.finished.dropped != null && SV.pOf[r.finished.dropped]) this.toast(this.pf(SV.pOf[r.finished.dropped]).name + ' lost the connection. The duel ended here.'); }
    this.bump();
    var hold = CFG.rules.revealMs + (this.tut2 ? 1600 : 0), nx = g.i + 1, lastN = nx === g.qs.length - 1 && CFG.rules.lastDouble;
    /* the next question is asked for now, with its clock set to start when this reveal and its intro are over */
    if (!r.finished && nx < g.qs.length && !this.preview) { this.srvPre(g, nx, hold + (lastN ? 1600 : 1100) + QREAD); net.matchSave({ id: SV.id, i: nx, source: this.source }); }
    /* the last question shown from answers that came ahead: the server closes the match (result and rewards) while the reveal is on screen */
    if (r.local && nx >= g.qs.length) net.match({ action: 'reveal', match_id: SV.id, q_index: g.i }).then(function (x) { if (self.g !== g || g.phase === 'over' || !x.finished) return; g.fin = x.finished; if (g.finCb) g.finCb(); }, function () { });
    this.later(function () {
      g.i++; if (g.fin) self.quizOver(); else if (g.i < g.qs.length) self.nextQ();
      else if (r.local) { g.finCb = function () { g.finCb = null; self.quizOver(); }; self.later(function () { if (!g.finCb) return; g.finCb = null; self.srvCheckDone(true); }, 2500); }
      else self.srvCheckDone(true);
    }, hold);
  }
  quizOver() {
    var g = this.g, best = 0, H = g.hits || g.rights, F = g.fin || {};
    for (var p = 1; p < g.n; p++) { if (H[p] > H[best] || (H[p] === H[best] && g.scores[p] > g.scores[best])) best = p; }
    var tied = H.filter(function (x, i) { return x === H[best] && g.scores[i] === g.scores[best]; }).length > 1;
    /* the server decides the result; the table above only says who to show as the winner */
    if (F.result === 'win') { best = 0; tied = false; } else if (F.result === 'draw') tied = true;
    else if (F.result === 'loss') { tied = false; if (best === 0) { best = 1; for (var p2 = 2; p2 < g.n; p2++) if (H[p2] > H[best] || (H[p2] === H[best] && g.scores[p2] > g.scores[best])) best = p2; } }
    g.tieBreak = !tied && H.filter(function (x) { return x === H[best]; }).length > 1;
    g.pending = !!F.pending; if (!g.pending) g.absent = null;
    g.draw = tied; g.winner = best; g.phase = 'over'; this.srvRw = F.rewards || null; this.lastMid = this.srv && this.srv.id; this.boards = {}; this.netLeave(); this.finishGame(); this.netSyncSoon(2500);
  }
  markSeen(g) { var P = this.prof, t = this.now(); P.seen = P.seen || {}; (g.log || []).forEach(function (l) { if (l.id) P.seen[l.id] = t; }); var ks = Object.keys(P.seen); if (ks.length > 4000) { ks.sort(function (a, b) { return P.seen[a] - P.seen[b]; }).slice(0, ks.length - 4000).forEach(function (k) { delete P.seen[k]; }); } }
  finishGame() { var self = this, g = this.g; this.markSeen(g); this.stopTune(); var win = g.winner === 0 && !g.draw, flaw = g.kind === 'quiz' && g.log.length && g.log.every(function (l) { return l.ok; }); /* v5f: the end sting is scheduled on the audio clock right away (a timer could be dropped), always WIN, LOSE or DRAW, and plays above the result sounds; a flawless win adds the perfect jingle after it */ var stD = g.kind === 'floor' ? 1.0 : 0.2; this.sfx(g.draw ? 'draw' : win ? 'win' : 'lose', { delay: stD, solo: true }); if (win && flaw) this.sfx('perfect', { delay: stD + 2.1, vol: 0.8 }); this.later(function () { self.showResult(); }, g.kind === 'floor' ? 1300 : 600); }
  /* floor duel v2 (Dec 2026, chess clock). The phone holds the questions ahead (floor_sync: 40 at a time, each with a light
     answer key), so a tap is answered at once, and it runs its own clock. Its answers go to the server in order (floorSend /
     floorFlush) with the time each took; the server keeps the clocks, plays the computer and decides the result. With a person
     on the other side both phones tell each other every step over the match channel (floorTell → 'fx'; floorPeer), so the
     other phone shows the same question, the pick and the clock live; a poll (floor_sync, about once a second) covers lost messages. */
  floorBoot(lead) {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || this.preview) return;
    g.boot = net.match({ action: 'floor_sync', match_id: SV.id, from: -1, since: -1, start_in: lead || 0 }).then(function (r) { if (self.g === g) self.floorTake(r, true); return r; });
    g.boot.catch(function () { });
  }
  /* everything a floor call brings: questions for the pack, the server clock offset, the computer's turn, the result */
  floorTake(r, boot) {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || !r) return;
    if (r.server_now) SV.off = r.server_now - Date.now();
    if (r.peer != null) g.peer = !!r.peer;
    (r.questions || []).forEach(function (q) {
      if (g.pack[q.qi]) return; var Q = self.srvQ(q); Q.right = (((q.k - hashStr(SV.id + '#' + q.qi)) % 4) + 4) % 4; Q.a = Q.opts[Q.right];
      g.pack[q.qi] = Q; if (q.qi + 1 > g.packTo) g.packTo = q.qi + 1; if (Q.img && q.qi < (g.qi || 0) + 4) self.preImg(Q.img);
    });
    if (boot && r.floor) g.qi = r.floor.qi || 0;
    if (r.events && r.events.length) { g.botEv = { list: r.events.slice(), from: r.bot_from }; if (!boot) this.floorBotGo(); }
    if (r.finished) { g.fin = r.finished; g.finF = r.floor; if (!boot && !g.botEv && g.phase !== 'flash') this.floorEnd(); }
  }
  /* after the VS countdown: start from what the server says (whose turn, which question) */
  floorBegin() {
    var g = this.g, self = this; if (!g || g.phase === 'over') return;
    g.phase = 'wait'; g.lastT = Date.now(); this.bump(); if (!g.looping) { g.looping = true; this.floorLoop(); }
    if (!g.boot) this.floorBoot(0);
    if (!g.boot) return;
    g.boot.then(function (r) {
      if (self.g !== g || g.phase === 'over') return;
      if (g.fin) { self.floorEnd(); return; }
      self.floorSync(r.floor); var SV = self.srv;
      if (g.botEv && g.botEv.list.length) { self.floorTheirs(g.botEv.list[0].q_index); return; }
      var who = r.floor && SV.pOf[r.floor.turn] != null ? SV.pOf[r.floor.turn] : 0;
      if (who === 0) self.floorMine(r.floor ? r.floor.qi || 0 : 0); else self.floorTheirs(r.floor ? r.floor.qi || 0 : 0);
    }, function (e) { if (self.g === g) { g.boot = null; self.netMatchFail(e, false, function () { self.floorBegin(); }); } });
  }
  floorSync(F) { var g = this.g, SV = this.srv; if (!g || !SV || !F || !F.clocks) return; SV.order.forEach(function (seat, p) { if (F.clocks[seat] != null) g.clocks[p] = Math.max(0, F.clocks[seat] / 1000); }); }
  floorShow(Q, theirs) { var g = this.g, self = this; g.q = Q; g.picked = null; if (Q.img) { this.preImg(Q.img); if (!theirs) this.sfx('photo'); } this.bump(); if (!theirs) [0, 1, 2, 3].forEach(function (k) { self.later(function () { self.snd('deal'); }, k * 60); }); }
  /* your turn on question qi: your clock runs from now */
  floorMine(qi) {
    var g = this.g, self = this; if (!g || g.phase === 'over' || g.phase === 'end') return;
    var Q = g.pack[qi]; g.turn = 0; g.qi = qi;
    if (!Q) { g.phase = 'wait'; this.bump(); this.floorMore(qi, function () { self.floorMine(qi); }); return; }
    g.phase = 'q'; g.picked = null; g.qStart = Date.now(); g.c0 = g.clocks[0]; g.lastT = g.qStart; g.hbAt = g.qStart;
    this.floorShow(Q);
    this.floorTell({ t: 'q', qi: qi, c: Math.round(g.clocks[0] * 1000) });
    this.floorMore();
  }
  /* the other side's turn on question qi: you see their question; their clock runs (corrected by their messages) */
  floorTheirs(qi) {
    var g = this.g; if (!g || g.phase === 'over' || g.phase === 'end') return;
    g.turn = 1; g.qi = qi; g.phase = 'q'; g.picked = null; g.lastT = Date.now(); g.theirAt = g.lastT; g.peerAt = g.lastT;
    g.theirLive = !g.peer;   /* a person's clock runs here once their phone says it runs (or after 1.2 s without a word) */
    this.floorShow(g.pack[qi] || { id: '', q: '', txt: '', img: '', opts: [], right: -1 }, true);
    if (g.botEv) this.floorBotGo();
    this.floorInbox();
    this.floorMore();
  }
  /* a tap: right or wrong is known here at once; the answer goes to the server in the background */
  floorAnswer(k) {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || g.phase !== 'q' || g.turn !== 0 || g.picked != null || g.drop || !g.q || g.q.right < 0) return;
    var ms = Date.now() - g.qStart, c = g.c0 - ms / 1000; if (c <= 0) { this.floorTimeout(); return; }
    var qi = g.qi, ok = k === g.q.right, after = ok ? c : Math.max(0, c - CFG.rules.floorPenalty);
    g.picked = k; g.clocks[0] = c; this.sfx('lock');
    g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: g.q.opts[k], ok: ok, t: 9 });
    this.floorSend({ qi: qi, choice: k, ms: ms });
    this.floorTell({ t: 'a', qi: qi, ch: k, ok: ok, c: Math.round(after * 1000) });
    this.floorFlash(0, ok, after, function () { if (ok) self.floorTheirs(qi + 1); else self.floorMine(qi + 1); });
  }
  floorPass() { this.floorSkip(); }
  /* pass: the penalty, the next question at once */
  floorSkip() {
    var g = this.g; if (!g || !this.srv || g.kind !== 'floor' || g.phase !== 'q' || g.turn !== 0 || g.picked != null || g.drop) return;
    var ms = Date.now() - g.qStart, c = g.c0 - ms / 1000; if (c <= 0) { this.floorTimeout(); return; }
    var qi = g.qi, after = Math.max(0, c - CFG.rules.floorPenalty);
    this.sfx('pass'); this.sfx('penalty', { delay: 0.14 });
    g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: 'Passed', ok: false, pass: true });
    this.floorSend({ qi: qi, choice: -1, ms: ms });
    this.floorTell({ t: 'a', qi: qi, ch: -1, ok: false, c: Math.round(after * 1000), pass: 1 });
    g.clocks[0] = after; if (after <= 0) { this.floorLost(0); return; } this.floorMine(qi + 1);
  }
  /* your clock ran out on this question */
  floorTimeout() {
    var g = this.g; if (!g || g.phase === 'over' || g.phase === 'end') return;
    if (g.picked == null) g.picked = -1;
    g.log.push({ id: g.q && g.q.id, q: g.q ? g.q.q : '', a: g.q ? g.q.a : '', mine: null, ok: false, pass: true });
    this.floorSend({ qi: g.qi, choice: -1, ms: Math.round(Math.max(0, g.c0) * 1000) + 60 });
    this.floorTell({ t: 'a', qi: g.qi, ch: -1, ok: false, c: 0 });
    this.floorLost(0);
  }
  /* the right / wrong flash (650 / 900 ms, the server waits the same); the clock stands still during it */
  floorFlash(who, ok, after, then) {
    var g = this.g, self = this; g.flash = { who: who, ok: ok, at: Date.now(), dur: ok ? 650 : 900 };
    if (ok) { g.rights[who]++; g.scores[who]++; }
    this.sfx(ok ? 'correct' : 'wrong'); if (!ok) this.later(function () { self.sfx('penalty'); }, 240); if (who === 0) this.haptic(ok ? 20 : [40, 30, 40]);
    g.phase = 'flash'; this.bump();
    this.later(function () {
      if (self.g !== g || g.phase === 'over' || g.phase === 'end') return;
      g.flash = null; g.phase = 'q'; g.clocks[who] = Math.max(0, after); g.lastT = Date.now();
      if (after <= 0) { self.floorLost(who); return; }
      if (g.fin) { self.floorEnd(); return; }
      if (ok) self.sfx('swap');
      then();
    }, ok ? 650 : 900);
  }
  /* a clock is at zero: the duel is over; the result (rewards) comes from the server */
  floorLost(who) {
    var g = this.g; if (!g || g.phase === 'over') return;
    g.phase = 'end'; g.loser = who; g.clocks[who] = 0; g.flash = null; g.botEv = null; g.botRun = false; this.clkStop(0.02); this.bump();
    if (g.fin) { this.floorEnd(); return; }
    this.floorFlush(); g.pollAt = Date.now();
  }
  floorEnd() {
    var g = this.g, SV = this.srv; if (!g || !SV || g.phase === 'over' || !g.fin) return;
    var F = g.finF, loser = F && F.loser != null && SV.pOf[F.loser] != null ? SV.pOf[F.loser] : g.loser != null ? g.loser : (g.fin.result === 'win' ? 1 : 0);
    if (F) this.floorSync(F);
    this.floorOver(loser);
  }
  /* your answers, in order, one call at a time (several at once if you were quick) */
  floorSend(a) { var g = this.g; if (!g) return; g.out.push(a); this.floorFlush(); }
  floorFlush() {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || g.sending || !g.out.length || g.fin) return;
    var batch = g.out.slice(0, 30); g.sending = true;
    net.match({ action: 'floor_answer', match_id: SV.id, answers: batch }).then(function (r) {
      g.sending = false; if (self.g !== g) return;
      var F = r.floor || {};
      g.out = F.over || r.finished ? [] : g.out.filter(function (a) { return a.qi >= (F.qi || 0); });
      if (r.wait_turn) g.waitN = (g.waitN || 0) + 1; else g.waitN = 0;
      self.floorTake(r);
      if (g.out.length && !g.fin) { if (g.waitN > 25) { g.waitN = 0; self.floorPoll(); } self.later(function () { self.floorFlush(); }, r.wait_turn ? 400 : 0); }
    }, function (e) {
      g.sending = false; if (self.g !== g) return;
      if (e && (e.code === 'sync' || e.code === 'over' || e.code === 'status')) { g.out = []; self.floorPoll(); return; }
      self.netMatchFail(e, false, function () { self.floorFlush(); });
    });
  }
  /* a message to the other player's phone (person vs person only) */
  floorTell(m) { var g = this.g, SV = this.srv; if (!g || !g.peer || !SV || !SV.un || !SV.un.send) return; g.tellS = (g.tellS || 0) + 1; m.s = g.tellS; m.w = Date.now() + (SV.off || 0); SV.un.send('fx', m); }
  floorPeer(p) {
    var g = this.g; if (!g || g.kind !== 'floor' || g.phase === 'over' || !p) return;
    if (p.s != null) { if (p.s <= (g.peerS || 0)) return; g.peerS = p.s; }
    g.peerAt = Date.now();
    /* w = when it was sent, on the server's clock as that phone sees it: a running clock is that much lower by now */
    var age = p.w ? Math.max(0, Math.min(1500, Date.now() + (this.srv ? this.srv.off || 0 : 0) - p.w)) : 50;
    g.inbox.push(p.t === 'q' ? { q: true, qi: p.qi, c: p.c - age } : { qi: p.qi, ch: p.ch, ok: !!p.ok, c: p.c, pass: !!p.pass });
    this.floorInbox();
  }
  /* the server's copy of the other player's answers (same as their phone's messages; whichever comes first counts) */
  floorSrvHint(p) {
    var g = this.g, SV = this.srv; if (!g || !SV || g.phase === 'over' || p.seat == null || SV.pOf[p.seat] !== 1) return;
    g.peerAt = Date.now();
    (p.answers || []).forEach(function (a) { g.inbox.push({ qi: a.qi, ch: a.choice, ok: !!a.ok, c: a.clock, pass: a.choice < 0 && a.clock > 0 }); });
    if (p.floor && p.floor.over) this.floorPoll();
    this.floorInbox();
  }
  /* play the other player's steps in order; one flash at a time */
  floorInbox() {
    var g = this.g, self = this; if (!g || g.turn !== 1 || g.phase !== 'q' || g.botEv) return;
    while (g.inbox.length) {
      var m = g.inbox.shift(); if (m.qi == null || m.qi < g.qi) continue;
      if (m.qi > g.qi) { g.qi = m.qi; this.floorShow(g.pack[m.qi] || g.q, true); }
      if (m.q) { var c = Math.max(0, m.c / 1000); if (!g.theirLive || Math.abs(g.clocks[1] - c) > 0.2) g.clocks[1] = c; g.theirLive = true; g.lastT = Date.now(); continue; }
      if (m.ch < 0 && !(m.c > 0)) { g.clocks[1] = 0; this.floorLost(1); return; }
      if (m.pass) { this.sfx('pass'); g.clocks[1] = Math.max(0, m.c / 1000); g.lastT = Date.now(); if (g.clocks[1] <= 0) { this.floorLost(1); return; } g.qi = m.qi + 1; this.floorShow(g.pack[g.qi] || g.q, true); continue; }
      g.picked = m.ch;
      (function (m2) { self.floorFlash(1, m2.ok, Math.max(0, m2.c / 1000), function () { if (m2.ok) self.floorMine(m2.qi + 1); else self.floorTheirs(m2.qi + 1); }); })(m);
      return;
    }
  }
  /* the computer's turn: its answers came with yours; each lands at its own time, counted from the end of your flash */
  floorBotGo() {
    var g = this.g, self = this; if (!g || !g.botEv || g.turn !== 1 || g.phase !== 'q' || g.botRun) return;
    var E = g.botEv, base = g.theirAt || Date.now(); g.botRun = true;
    var step = function () {
      if (self.g !== g || g.phase === 'over' || g.phase === 'end') return;
      var ev = E.list.shift();
      if (!ev) { g.botEv = null; g.botRun = false; if (g.fin) self.floorEnd(); return; }
      self.later(function () {
        if (self.g !== g || g.phase === 'over' || g.phase === 'end') return;
        if (ev.q_index !== g.qi) { g.qi = ev.q_index; self.floorShow(g.pack[ev.q_index] || g.q, true); }
        if (ev.choice == null || ev.choice < 0) { g.botEv = null; g.botRun = false; self.floorLost(1); return; }
        g.picked = ev.choice;
        self.floorFlash(1, !!ev.ok, Math.max(0, ev.clock / 1000), function () {
          if (ev.ok) { g.botEv = null; g.botRun = false; if (g.fin) { self.floorEnd(); return; } self.floorMine(ev.q_index + 1); }
          else { g.qi = ev.q_index + 1; g.picked = null; self.floorShow(g.pack[g.qi] || g.q, true); step(); }
        });
      }, Math.max(0, base + ((ev.at || 0) - (E.from || 0)) - Date.now()));
    };
    step();
  }
  /* the other phone is silent (or the result is due): ask the server where the duel stands */
  floorPoll() {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || g.polling || g.phase === 'over') return; g.polling = true; g.pollAt = Date.now();
    net.match({ action: 'floor_sync', match_id: SV.id, since: g.qi }, 1).then(function (r) {
      g.polling = false; if (self.g !== g || g.phase === 'over') return;
      self.floorTake(r); if (g.fin) { if (g.phase === 'end' || g.phase === 'q' || g.phase === 'wait') self.floorEnd(); return; }
      var F = r.floor; if (!F || !SV.order) return; var opp = SV.order[1];
      (r.theirs || []).sort(function (a, b) { return a.q_index - b.q_index; }).forEach(function (a) { g.inbox.push({ qi: a.q_index, ch: a.choice, ok: !!a.ok, c: F.clocks[opp], pass: a.choice < 0 && F.clocks[opp] > 0 }); });
      if (SV.pOf[F.turn] === 1 && g.turn === 1 && F.qi === g.qi && F.turnAt) g.clocks[1] = Math.max(0, F.clocks[opp] / 1000 - Math.max(0, Date.now() + SV.off - F.turnAt) / 1000);
      self.floorInbox();
    }, function () { g.polling = false; });
  }
  /* keep the pack 15 questions ahead (or fetch the one that is missing, then cb) */
  floorMore(need, cb) {
    var g = this.g, SV = this.srv, self = this; if (!g || !SV || this.preview) return;
    if (!cb && g.packTo - (g.qi || 0) >= 15) return;
    if (cb && g.pack[need]) { cb(); return; }
    if (g.packBusy) { if (cb) g.packCb = cb; return; }
    g.packBusy = true;
    net.match({ action: 'floor_sync', match_id: SV.id, from: g.packTo }).then(function (r) {
      g.packBusy = false; if (self.g !== g) return; self.floorTake(r); var c2 = cb || g.packCb; g.packCb = null; if (c2) c2();
    }, function (e) { g.packBusy = false; if (cb && self.g === g) self.netMatchFail(e, false, function () { self.floorMore(need, cb); }); });
  }
  /* 20 times a second: the clocks, the heartbeat to the other phone, the poll, the music; clocks are written straight into
     the page (floorPaint) and the whole view renders only when something else changes. Why: a full render 10 times a
     second made the duel stutter on phones */
  floorLoop() {
    var g = this.g, self = this; if (!g || g.kind !== 'floor' || g.phase === 'over' || this.result) return;
    var now = Date.now();
    if (g.drop) { if (!g.dropAt) g.dropAt = now; g.lastT = now; if (this.clk) this.clkStop(); this.fmTick(); this.later(function () { self.floorLoop(); }, 150); return; }
    if (g.dropAt) { if (g.turn === 0 && g.qStart) g.qStart += now - g.dropAt; g.dropAt = null; }
    var dt = Math.min(1, (now - g.lastT) / 1000); g.lastT = now;
    if (g.phase === 'q') {
      if (g.turn === 0 && g.qStart) {
        var was = g.clocks[0]; g.clocks[0] = Math.max(0, g.c0 - (now - g.qStart) / 1000);
        if (g.clocks[0] <= 0 && g.picked == null) this.floorTimeout();
        else { if (Math.floor(g.clocks[0]) !== Math.floor(was) && g.clocks[0] < 5) this.haptic(10); if (now - (g.hbAt || 0) > 1000) { g.hbAt = now; this.floorTell({ t: 'q', qi: g.qi, c: Math.round(g.clocks[0] * 1000) }); } }
      } else if (g.turn === 1 && (g.theirLive || now - (g.theirAt || 0) > 1200)) g.clocks[1] = Math.max(0, g.clocks[1] - dt);
    }
    if (g.peer && ((g.turn === 1 && g.phase === 'q' && now - (g.peerAt || 0) > 1500) || g.phase === 'end') && now - (g.pollAt || 0) > 1000) this.floorPoll();
    if (!g.peer && g.phase === 'end' && !g.fin && !g.sending && now - (g.pollAt || 0) > 2000) this.floorPoll();
    this.fmTick();
    var wantClk = g.phase === 'q' && !this.state.exit && this.state.sound && !this.preview;
    if (wantClk && (!this.clk || this.clk.who !== g.turn)) this.clkStart(g.turn, g.clocks[g.turn]); else if (!wantClk && this.clk) this.clkStop();
    this.floorPaint();
    this.later(function () { self.floorLoop(); }, 50);
  }
  floorPaint() {
    var g = this.g; if (!g || typeof document === 'undefined') return;
    var rows = document.querySelectorAll('.qgame .qplayers > .qp'); if (rows.length < 2) return;
    var low = [g.clocks[0] < 5, g.clocks[1] < 5];
    if (!g.lowP || g.lowP[0] !== low[0] || g.lowP[1] !== low[1]) { g.lowP = low; this.bump(); return; }
    for (var p = 0; p < 2; p++) {
      var b = rows[p].querySelector('.qp-cl'), f = rows[p].querySelector('.qp-bar .bar-f');
      if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.nodeValue = g.clocks[p].toFixed(1);
      if (f) f.style.width = Math.round(100 * g.clocks[p] / CFG.rules.floorSec) + '%';
    }
    var rt = g.clocks[0] + g.clocks[1], me = rt ? Math.round(100 * g.clocks[0] / rt) : 50, rm = document.querySelector('.qgame .race .race-me'), rs = document.querySelector('.qgame .race .race-spark');
    if (rm) rm.style.width = me + '%'; if (rs) rs.style.left = me + '%';
  }
  /* music: the original Floor track (bb_mus_hard) and its strong layer, as before v5g's experiment (Matic: "give the old music back").
     Two fixes: the track is bb_mus_floor, the same music with its light loop written out four times (225 s), so no duel reaches the
     loop jump (a media element seek, which was the audible stutter); and the strong layer re-enters only when the clock really jumps */
  fmPrep() { var A = this.audio(); if (!A || this.preview || !this.state.music || this.fmEl) return; var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous'; var gn = A.ctx.createGain(); try { A.ctx.createMediaElementSource(au).connect(gn); } catch (e) { } gn.connect(A.mus); gn.gain.value = 0.0001; this.fmEl = { audio: au, gain: gn, url: 'bb_mus_floor' }; try { au.src = audUrl('bb_mus_floor'); au.load(); } catch (e) { } this.sfxLoad('floorstrong'); }
  fmStart() {
    var A = this.audio(), g = this.g; if (!A || this.preview || this.auHidden || !this.state.music || !g || g.kind !== 'floor' || g.phase === 'over' || this.result) return;
    this.sfxLoad('floorstrong');
    if (!this.fmEl) { var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous'; var gn = A.ctx.createGain(); try { A.ctx.createMediaElementSource(au).connect(gn); } catch (e) { } gn.connect(A.mus); this.fmEl = { audio: au, gain: gn }; }
    var E = this.fmEl, t = A.ctx.currentTime; this.fm = { strong: null };
    try { if (E.url !== 'bb_mus_floor') { E.audio.src = audUrl('bb_mus_floor'); E.url = 'bb_mus_floor'; } E.audio.currentTime = 0; E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(0.0001, t); E.gain.gain.linearRampToValueAtTime(1, t + 0.8); var pr = E.audio.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
  }
  fmLight(on, fade) { var E = this.fmEl, A = this.au; if (!E || !A) return; var t = A.ctx.currentTime; try { E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(E.gain.gain.value, t); E.gain.gain.linearRampToValueAtTime(on ? 1 : 0.0001, t + fade); } catch (e) { } }
  fmStrongIn(pos, fade) {
    var A = this.au, fm = this.fm, b = A && A.buf.bb_mus_hard_strong; if (!fm || !b) { this.sfxLoad('floorstrong'); return false; }
    this.fmStrongOut(fade); var t = A.ctx.currentTime + 0.02, src = A.ctx.createBufferSource(), gn = A.ctx.createGain(); src.buffer = b;
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(1, t + fade); src.connect(gn); gn.connect(A.mus); src.start(t, Math.max(0, pos - FM.strongAt));
    fm.strong = { src: src, gain: gn, ctxT0: t, pos0: pos }; this.fmLight(false, fade); return true;
  }
  fmStrongOut(fade) { var A = this.au, fm = this.fm; if (!fm || !fm.strong || !A) return; var s = fm.strong, t = A.ctx.currentTime; fm.strong = null;
    try { s.gain.gain.cancelScheduledValues(t); s.gain.gain.setValueAtTime(s.gain.gain.value, t); s.gain.gain.linearRampToValueAtTime(0.0001, t + fade); s.src.stop(t + fade + 0.05); } catch (e) { } }
  fmTick() {
    var g = this.g, A = this.au; if (!g || g.kind !== 'floor' || !A) return;
    if (!this.state.music || this.preview) { if (this.fm) this.fmStop(0.4); return; }
    if (!this.fm) { if (g.phase !== 'over' && !this.result) this.fmStart(); return; }
    var fm = this.fm, E = this.fmEl;
    if (E && E.audio.currentTime >= FM.loopFrom - 0.03) { try { E.audio.currentTime = FM.loopTo + (E.audio.currentTime - FM.loopFrom); } catch (e) { } }
    // strong plays only while a player with 10 s or less is answering; each turn is a fresh, soft entry at 2:01 minus their clock
    var d = g.clocks[g.turn], live = g.phase === 'q' && !this.state.exit && d <= FM.trigger && d > 0.05;
    if (!live) { if (fm.strong) { this.fmStrongOut(0.45); this.fmLight(true, 0.6); } return; }
    var want = FM.climax - d;
    if (!fm.strong) { this.fmStrongIn(want, 0.45); return; }
    var p = fm.strong.pos0 + (A.ctx.currentTime - fm.strong.ctxT0); if (Math.abs(p - want) > 0.35) this.fmStrongIn(want, 0.25);
  }
  fmLand() { var A = this.au, fm = this.fm; if (!A || !fm) return 0; var lead = 0.35;
    if (fm.strong) { var p = fm.strong.pos0 + (A.ctx.currentTime - fm.strong.ctxT0); if (Math.abs(p - FM.climax) <= 0.15) return 0; }
    return this.fmStrongIn(FM.climax - lead, 0.05) ? lead + 0.02 : 0; }
  fmStop(fade) { var A = this.au, fm = this.fm; if (!A || !fm) { this.fm = null; return; } var f = fade == null ? 0.15 : fade; this.fmStrongOut(f); this.fm = null;
    var E = this.fmEl, t = A.ctx.currentTime; if (E) { try { E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(E.gain.gain.value, t); E.gain.gain.linearRampToValueAtTime(0.0001, t + f); } catch (e) { } setTimeout(function () { try { E.audio.pause(); } catch (e) { } }, (f + 0.1) * 1000); } }
  clkLead(b) { if (b.__lead != null) return b.__lead; var d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.3)), w = Math.max(1, Math.floor(b.sampleRate / 1000)), env = new Float32Array(n), acc = 0, mx = 0;
    for (var i = 0; i < n; i++) { acc += Math.abs(d[i]) - (i >= w ? Math.abs(d[i - w]) : 0); env[i] = acc / w; if (env[i] > mx) mx = env[i]; }
    var on = 0; for (i = 0; i < n; i++) { if (env[i] > mx * 0.25) { on = i / b.sampleRate; break; } } b.__lead = Math.max(0, on - FLOOR_LEAD); return b.__lead; }
  clkStart(who, remaining) {
    this.clkStop(0.03); var A = this.audio(); if (!A || !this.state.sound || this.preview) return; var b = A.buf.bb_sfx_floor_clock; if (!b) { this.sfxLoad('floorclock'); return; }
    try { var pre = this.clkLead(b), frac = remaining - Math.floor(remaining), pos = pre + FLOOR_LEAD + (frac > 0.04 ? FLOOR_TICK - frac : -frac); if (pos < pre) pos += FLOOR_TICK;
      var src = A.ctx.createBufferSource(), gn = A.ctx.createGain(), t = A.ctx.currentTime; src.buffer = b; src.loop = true; src.loopStart = pre; src.loopEnd = Math.min(b.duration, pre + FLOOR_LOOP);
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(SFX_DEF.floorclock[1], t + 0.03); src.connect(gn); gn.connect(A.sfx); src.start(t, pos); this.clk = { src: src, gain: gn, who: who }; } catch (e) { this.clk = null; } }
  clkStop(fade) { var c = this.clk, A = this.au; this.clk = null; if (!c || !A) return; try { var t = A.ctx.currentTime, f = fade == null ? 0.08 : fade; c.gain.gain.cancelScheduledValues(t); c.gain.gain.setValueAtTime(c.gain.gain.value, t); c.gain.gain.linearRampToValueAtTime(0, t + f); c.src.stop(t + f + 0.02); } catch (e) { } }
  floorOver(loser) { var g = this.g, self = this; this.clkStop(0.02); var lag = this.fmLand(); if (lag > 0) setTimeout(function () { self.fmStop(0.12); self.sfx('floorout'); }, lag * 1000); else { this.fmStop(0.12); this.sfx('floorout'); } g.phase = 'over'; var FR = g.fin || {}; if (FR.result === 'win') loser = 1; else if (FR.result === 'loss') loser = 0; g.clocks[loser] = 0; g.winner = 1 - loser; g.loser = loser; this.srvRw = FR.rewards || null; this.lastMid = this.srv && this.srv.id; this.boards = {}; this.netLeave(); this.bump(); this.finishGame(); this.netSyncSoon(2500); }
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
  quickPlay() { if (this.noLive()) return; this.snd('deal'); this.openLobby(false, this.randomTopic(this.state.mode === 'extreme')); }
  onTopicQuery(e) { this.setState({ tq: String(e && e.target ? e.target.value : '').slice(0, 30) }); }
  clearTopicQuery() { this.setState({ tq: '' }); }
  tabTopicsList() { if (this.state.topicsTab !== 'topics') this.sfx('tab'); this.setState({ topicsTab: 'topics' }); }
  tabTours() { if (this.state.topicsTab !== 'tours') this.sfx('tab'); this.setState({ topicsTab: 'tours' }); }
  playCategory(cat) { var ids = this.liveTopics().filter(function (t) { return cat === 'Popular' ? true : t.cat === cat; }).map(function (t) { return t.id; }); if (cat === 'Popular') ids = this.popularIds(); this.snd('deal'); this.openLobby(false, ids[Math.floor(Math.random() * ids.length)]); }
  popularIds() { return this.liveTopics().slice().sort(function (a, b) { return topicPlays(b.id) - topicPlays(a.id); }).slice(0, 6).map(function (t) { return t.id; }); }
  openChallenge() { if (this.noLive()) return; this.setState({ challenge: true }); }
  dailyKey() { var d = new Date(this.now()); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  /* today's Daily Duel: the server picks the topic the same way (UTC day, live topics in their order) and deals the same questions to everyone */
  dailyInfo() {
    var key = this.dailyKey(), live = this.liveTopics().filter(function (t) { return !t.audio; }), P = this.prof, t = live.length ? live[hashStr('daily:' + key) % live.length] : null;
    if (P.daily && P.daily.key === key && P.daily.tid && topicById(P.daily.tid)) t = topicById(P.daily.tid);
    if (!t) return null;
    var d = new Date(this.now()), left = Math.max(0, Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - this.now());
    return { key: key, tid: t.id, topic: t.name, n: CFG.rules.rounds || 7, top: this.dailyTop && this.dailyTop.key === key ? this.dailyTop : null, leftLabel: Math.floor(left / 36e5) + ' h ' + Math.floor(left % 36e5 / 6e4) + ' min' }; }
  playDaily() {
    var D = this.dailyInfo(), P = this.prof, self = this; if (!D || this.preview) return; if (P.daily && P.daily.key === D.key && P.daily.done) { this.toast('Today’s Daily Duel is done. New questions in ' + D.leftLabel + '.'); return; }
    if (this.isBusy('daily')) return; this.load('daily', 6000);
    this.netWhenReady(function () {
      net.mm({ action: 'daily' }).then(function (r) { self.asyncCh = { id: 'daily-' + D.key, daily: true, dir: 'in', state: 'play', them: null, me: null, at: self.now() }; self.chaos = false; self.snd('full'); self.netEnter(r, 'challenge', { after: function () { self.challengeGame = true; } }); },
        function (e) { if (e && e.code === 'daily_done') { P.daily = Object.assign({ streak: 1 }, P.daily && P.daily.key === D.key ? P.daily : {}, { key: D.key, done: true }); self.save(); self.bump(); } self.netFail(e); });
    });
  }
  playChallenge(ch) {
    var self = this; if (this.preview || this.isBusy('ch')) return; this.load('ch', 6000);
    this.netWhenReady(function () {
      net.mm({ action: 'challenge_open', code: ch.code || ch.id }).then(function (r) {
        if (r.own) { self.toast('That is your own challenge. Send the link to a friend.'); return; }
        self.asyncCh = ch; self.chaos = false; self.snd('full'); self.netEnter(r, 'challenge', { after: function () { self.challengeGame = true; } });
      }, function (e) { self.netFail(e); self.checkChallenges(true); });
    });
  }
  /* challenges live on the server: the list refreshes at start, back on Home, on a realtime hint and every 20 s while one is waiting for the other side */
  checkChallenges(force) {
    var self = this, P = this.prof, now = this.now(); if (this.preview || !this.netReady() || this.chBusy || this.state.screen !== 'hub') return;
    var waiting = (P.ch || []).some(function (c) { return c.state === 'wait'; });
    if (!force && now - (this.chAt || 0) < (waiting ? 20000 : 120000)) return;
    this.chAt = now; this.chBusy = true;
    net.mm({ action: 'challenges' }, 1).then(function (r) { self.chBusy = false; self.chApply((r && r.challenges) || []); }, function () { self.chBusy = false; });
  }
  chApply(list) {
    var P = this.prof, self = this, old = {}, hide = P.chHide || [], out = []; (P.ch || []).forEach(function (c) { old[c.id] = c; });
    list.forEach(function (c) {
      if (hide.indexOf(c.code) >= 0 || c.status === 'expired' || !topicById(c.topic_id)) return;
      var mySeat = -1; (c.seats || []).forEach(function (s) { if (s.profile_id && s.profile_id === self.myPid) mySeat = s.seat; });
      var os = (c.seats || []).filter(function (s) { return s.seat !== mySeat; })[0] || {}, th = (c.them || [])[0] || {}, my = c.my || {}, link = !!os.empty;
      var o = { id: c.code, code: c.code, pid: os.profile_id || null, friend: link ? 'Link challenge' : os.username || 'Player', cc: os.country || 'XX', look: os.look || null, tid: c.topic_id, dir: c.dir, link: link, at: Date.parse(c.created_at) || 0,
        them: th.finished ? { h: th.hits || 0, s: th.score || 0 } : null, me: my.finished ? { h: my.hits || 0, s: my.score || 0 } : null };
      if (!my.finished) { if (c.dir === 'out' || c.status === 'done') return; o.state = 'play'; }
      else if (c.status === 'done' && my.result && o.them) { o.state = 'done'; o.res = my.result === 'win' ? 'won' : my.result === 'draw' ? 'draw' : 'lost'; }
      else o.state = 'wait';
      var was = old[o.id];
      if (o.state === 'done' && was && was.state === 'wait' && self.state.screen === 'hub') { var won = o.res === 'won', tie = o.res === 'draw'; self.sfx(won ? 'ding' : 'toast'); self.toast(o.friend + ' played your ' + topicById(o.tid).name + ' challenge: ' + (tie ? 'a draw' : won ? 'you won' : 'they won') + ' ' + o.me.h + ' : ' + o.them.h + '.'); }
      out.push(o);
    });
    P.ch = out.slice(0, 8); this.save(); this.bump();
  }
  chSend(c) { this.openSend(c.code, c.tid, null); }
  chRematch(c) { this.challengeFriend({ name: c.friend, cc: c.cc, pid: c.pid, link: !c.pid }, c.tid); }
  chDismiss(c) { var P = this.prof; P.ch = (P.ch || []).filter(function (x) { return x.id !== c.id; }); P.chHide = (P.chHide || []).concat([c.id]).slice(-40); this.save(); this.sfx('close'); this.bump(); }
  closeChallenge() { this.setState({ challenge: false }); }
  /* v5g: Challenge a friend can be a live Floor duel (both play now; no async version) */
  challengeBg(e) { if (e && e.target === e.currentTarget) this.closeChallenge(); }
  chModeDuel() { this.sfx('select'); this.setState({ chFloor: false }); }
  chModeFloor() { this.sfx('select'); this.setState({ chFloor: true }); }
  challengeLink() { this.challengeFriend({ name: 'Link challenge', cc: 'XX', link: true }); }
  challengeFriend(f, tidIn) {
    var tid = tidIn || this.state.topic || this.heroId(), self = this; this.setState({ challenge: false, topic: null }); if (this.preview || this.noLive(tid) || this.isBusy('ch')) return; this.load('ch', 6000);
    /* the server creates the challenge; you play your run now, the other side plays the same questions later */
    var go = function (toId) {
      net.mm({ action: 'challenge_create', topic_id: tid, to_id: toId || undefined }).then(function (r) {
        var enter = function () {
          self.asyncCh = { id: r.code, code: r.code, friend: f.link ? 'Link challenge' : f.name, cc: f.cc || 'XX', tid: tid, dir: 'out', state: 'play', them: null, me: null, at: self.now(), link: !!f.link };
          self.chaos = false; self.snd('full'); self.netEnter(r, 'challenge', { pending: true, after: function () { self.challengeGame = true; } }); };
        /* a link challenge: first the sheet to send it (WhatsApp, Messenger, copy), then your own run */
        if (f.link) self.openSend(r.code, tid, enter); else enter();
      }, function (e) { self.netFail(e); });
    };
    /* v5g: a Floor duel with a friend is live only: no answer means no duel (there is no async Floor duel) */
    var floor = !!this.state.chFloor && !f.link && !(topicById(tid) || {}).audio, noFloor = function () { self.toast(f.name + ' can\u2019t play right now. Try the Floor duel again later.'); };
    this.netWhenReady(function () {
      /* v5c: a friend is first invited to play live; no answer in 25 s = the usual async challenge */
      if (f.link) return go(null); if (f.pid) return self.liveAsk(f.pid, f.name, tid, floor ? noFloor : function () { go(f.pid); }, floor);
      net.searchPlayers(f.name).then(function (rows) { var hit = (rows || []).filter(function (x) { return x.username === f.name; })[0]; if (!hit) { self.toast(f.name + ' is not on DUELBOLT yet. Send a link instead.'); return; } self.liveAsk(hit.id, f.name, tid, floor ? noFloor : function () { go(hit.id); }, floor); }, function (e) { self.netFail(e); });
    });
  }
  scrollRanks() { try { var el = document.getElementById('bb-trank'); if (el) el.scrollIntoView({ behavior: this.motionOn() ? 'smooth' : 'auto', block: 'start' }); } catch (e) { } }
  tPrev() { this.setState({ tPeriod: this.state.tPeriod === 'all' ? 'week' : 'prev' }); }
  tNext() { this.setState({ tPeriod: this.state.tPeriod === 'prev' ? 'week' : 'all' }); }
  closeInterests() { this.setState({ interests: null }); }
  finishInterests() { var I = this.state.interests; if (!I || I.length < 1) return; this.prof.favs = I.slice(); this.save(); this.sfx('reward'); this.setState({ interests: null }); if (!this.prof.tutDone) { var selfG = this; setTimeout(function () { selfG.guideOpen(); }, 500); return; } this.toast('Following ' + I.length + ' topics. Tap one to play.'); }
  toggleInterest(id) { var I = (this.state.interests || []).slice(), i = I.indexOf(id); if (i >= 0) I.splice(i, 1); else I.push(id); this.sfx(i >= 0 ? 'deselect' : 'select', { rate: i >= 0 ? 1 : 1 + Math.min(I.length, 8) * 0.04 }); this.setState({ interests: I }); }
  tours() {
    /* this week's tournaments, places and prizes come from the server; prizes are paid there when the week ends */
    if (this.live()) { var WK = this.wk, nowT = this.now(), endT = WK && WK.ends_at ? Date.parse(WK.ends_at) : weekEndAt(nowT), liveIds = this.liveTopics().map(function (t) { return t.id; });
      return ((WK && WK.tours) || []).filter(function (x) { return liveIds.indexOf(x.topic_id) >= 0; }).map(function (x, i) { var t = topicById(x.topic_id); return { tid: t.id, key: WK.week + ':' + t.id, name: t.name + ' ' + TOUR_KIND[i % TOUR_KIND.length], ends: endT - nowT, players: x.players || 0, prize: x.prize, best: x.best || 0, rank: x.rank || 0 }; }); }
    var wk = weekNum(this.now()), r = TW.rng(wk * 97 + 5), live = this.liveTopics().filter(function (t) { return !t.audio; }), pick = shuffled(live, r).slice(0, 4), P = this.prof;
    var nextMon = new Date(this.now()); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return pick.map(function (t, i) { var key = wk + ':' + t.id, best = (P.tours || {})[key] || 0, players = 300 + Math.floor(r() * 4000), prize = [300, 500, 400, 800][i];
      var rank = best ? Math.max(1, Math.round(players * Math.max(0.002, 1 - best / 150))) : 0;
      return { tid: t.id, key: key, name: t.name + ' ' + TOUR_KIND[i], ends: nextMon - this.now(), players: players, prize: prize, best: best, rank: rank }; }, this);
  }
  playTour(T) { this.tourKey = T.key; this.snd('deal'); this.openLobby(false, T.tid); }
  openTopic(id) { net.warm('matchmaking'); net.warm('match'); this.sfx('tap'); this.setState({ topic: id, tab: 'topics', screen: 'hub', tPeriod: 'week', tBoard: 'global', challenge: false }); try { var hm = document.querySelector('.tw .hub-main'); if (hm) hm.scrollTop = 0; } catch (e) { } }
  closeTopic() { this.setState({ topic: null, challenge: false }); }
  topicBg(e) { if (e && e.target === e.currentTarget) this.closeTopic(); }
  topicOnline() { this.sfx('play'); var id = this.state.topic; this.setState({ topic: null, mode: 'classic' }); this.topicPick = id; this.openLobby(false, id); }
  topicFloor() { this.sfx('play'); var id = this.state.topic; this.setState({ topic: null, mode: 'extreme' }); this.topicPick = id; this.openLobby(false, id); }
  topicCpu() { var id = this.state.topic; this.topicPick = id; this.setState({ topic: null, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  openPicker() { if (this.noLive()) return; net.warm('matchmaking'); net.warm('match'); this.sfx('open'); this.setState({ picker: true }); }
  navPlay() { var P = this.prof, live = this.liveTopics().map(function (t) { return t.id; }); if (P.tutDone && P.lastT && live.indexOf(P.lastT) >= 0) { this.sfx('play'); this.setState({ mode: P.lastMode === 'extreme' && !topicById(P.lastT).audio ? 'extreme' : 'classic' }); this.openLobby(false, P.lastT); } else this.openPicker(); }
  lobbyChange() { this.cancelLobby(); var self = this; setTimeout(function () { self.openPicker(); }, 60); }
  closePicker() { this.sfx('close'); this.setState({ picker: false }); }
  pickTopic(id) { this.sfx('play'); this.setState({ picker: false, topic: null, mode: 'classic' }); this.openLobby(false, id); }
  pickRandom() { var self = this; if (this.spinning) return; this.spinning = true; this.sfx('shuffle'); this.setState({ pickSpin: true }); setTimeout(function () { self.spinning = false; self.setState({ pickSpin: false }); self.pickTopic(self.randomTopic(false)); }, 1250); }
  pickAll() { this.setState({ picker: false }); this.goTopics(); }
  pickerRoom() { this.setState({ picker: false }); this.openRoom(); }
  pickerCpu() { if (this.noLive()) return; this.topicPick = null; this.setState({ picker: false, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  heroId() { var P = this.prof, live = this.liveTopics().map(function (t) { return t.id; }), tod = this.topicOfDay(); if (P.lastT && live.indexOf(P.lastT) >= 0) return P.lastT; var f = (P.favs || []).filter(function (id) { return live.indexOf(id) >= 0; }); return f.indexOf(tod) >= 0 ? tod : (f[0] || tod); }
  heroPlay() { if (this.noLive()) return; this.sfx('play'); var id = this.heroId(), P = this.prof; this.setState({ mode: id === P.lastT && P.lastMode === 'extreme' && !topicById(id).audio ? 'extreme' : 'classic' }); this.openLobby(false, id); }
  heroOpen() { if (this.noLive()) return; this.openTopic(this.heroId()); }
  toggleFav() { var P = this.prof, id = this.state.topic; P.favs = P.favs || []; var i = P.favs.indexOf(id); if (i >= 0) P.favs.splice(i, 1); else P.favs.push(id); this.save(); this.bump(); }
  showAllTopics() { this.setState({ allTopics: !this.state.allTopics }); }
  dismissTip() { this.setState({ tip: false }); }
  reportQ(id, text) { this.setState({ report: { id: id, text: text, reason: '' } }); }
  closeReport() { this.setState({ report: null }); }
  sendReport() {
    var R0 = this.state.report; if (!R0 || !R0.reason || this.isBusy('report')) return;
    var self = this; this.load('report', 700); setTimeout(function () { self.sendReportNow(); }, 700);
  }
  sendReportNow() {
    var R0 = this.state.report; if (!R0 || !R0.reason) return;
    var self = this; if (!this.preview) { if (this.myPid && R0.id) net.report(this.myPid, R0.id, R0.reason).catch(function (e) { self.netFail(e); }); }
    else try { var list = JSON.parse(window.localStorage.getItem('bb-reports') || '[]'); list.unshift({ id: R0.id, q: R0.text, reason: R0.reason, by: this.prof.name, t: Date.now(), status: 'open' }); window.localStorage.setItem('bb-reports', JSON.stringify(list.slice(0, 200))); } catch (e) { }
    if (this.result) { this.result.reported = this.result.reported || {}; this.result.reported[R0.id] = true; }
    this.setState({ report: null }); this.toast('Thanks. A moderator will check this question.');
  }
  openCpu() { var c = Object.assign({}, this.state.cpu, { open: true }); this.setState({ cpu: c }); }
  closeCpu() { this.setState({ cpu: Object.assign({}, this.state.cpu, { open: false }) }); }
  cpuBg(e) { if (e && e.target === e.currentTarget) this.closeCpu(); }
  playCpu() {
    var c = this.state.cpu, xm = this.state.mode === 'extreme', tid = this.topicPick || this.randomTopic(xm); if (this.preview) return;
    var fl = xm && !topicById(tid).audio; /* Floor duel vs Computer runs on the server too (solo, mode floor) */
    this.botLevel = c.lvl; this.chaos = false; this.shuffleBots();
    this.setState({ cpu: Object.assign({}, c, { open: false }), mode: fl ? 'extreme' : 'classic' });
    this.snd('deal');
    this.netSolo(tid, fl ? 'floor' : 'cpu', c.lvl);
  }
  /* vs Computer and the practice duel: the server seats a computer player (the only seats with a BOT tag) */
  netSolo(tid, mode, lvl, after) {
    var self = this; if (this.isBusy('solo')) return; this.load('solo', 6000);
    this.netWhenReady(function () { net.mm({ action: 'solo', topic_id: tid, mode: mode, level: lvl }).then(function (r) { self.netEnter(r, mode === 'tutorial' ? 'tutorial' : 'cpu', { level: lvl, after: after }); }, function (e) { if (self.state.start === 'busy') self.setState({ start: true }); self.netFail(e); }); });
  }
  startRoom() {
    var self = this, RM = this.room; if (this.preview) return;
    if (!RM) { this.roomMake(); return; } if (!RM.host) { this.toast('Only the host can start.'); return; } if (this.isBusy('room')) return; this.load('room', 6000);
    this.botLevel = 'normal'; this.chaos = false; this.shuffleBots();
    if (this.state.mode === 'extreme') { this.setState({ mode: 'classic' }); this.toast('Private rooms play a Duel.'); }
    /* empty seats get computer players; friends who joined are already seated */
    net.mm({ action: 'room_start', code: RM.code, fill: true }).then(function (r) { self.snd('full'); self.netEnter(r, 'room', { level: 'normal' }); }, function (e) { self.netFail(e); });
  }
  /* private room on the server: the host creates it and shares the code; friends join with it */
  roomMake(size) {
    var self = this, k = this.roomK = (this.roomK || 0) + 1, n = size || this.state.room.size, tid = this.topicPick || this.heroId(); if (this.preview) return;
    this.roomDrop(); this.setRoom({ code: '', guests: [], copied: '', size: n });
    this.netWhenReady(function () { net.mm({ action: 'room_create', topic_id: tid, seats: n }).then(function (r) { if (self.roomK !== k || self.state.screen !== 'room') return; self.roomSet(r, true); }, function (e) { if (self.roomK === k) self.netFail(e); }); });
  }
  roomGuests(seats) { var self = this; return (seats || []).filter(function (s) { return !s.empty && s.profile_id !== self.myPid; }).map(function (s) { return { name: s.username || 'Player', cc: s.country || 'XX', status: 'joined' }; }); }
  roomSet(r, host, more) {
    var self = this, code = String(r.code || ''), RM = this.room = { id: r.match_id, code: code, host: host };
    var patch = { guests: this.roomGuests(r.seats), k: this.state.room.k + 1 }; if (host) patch.code = code.slice(0, 3) + '-' + code.slice(3); this.setRoom(Object.assign(patch, more || {}));
    RM.un = net.listen('match:' + r.match_id, function (ev, p) { if (self.room !== RM) return; if (ev === 'room') self.setRoom({ guests: self.roomGuests((p || {}).seats) }); else if (ev === 'start' && !host) self.roomGo(RM); });
    this.roomPoll(RM);
  }
  /* 3 s fallback when a realtime hint is lost: who is seated, and for a guest: has the host started */
  roomPoll(RM) {
    var self = this;
    RM.t = setTimeout(function () {
      if (self.room !== RM) return;
      net.match({ action: 'state', match_id: RM.id }, 1).then(function (st) { if (self.room !== RM) return; if (st.status === 'live' && !RM.host) { self.roomGo(RM); return; } if (st.status === 'waiting') self.setRoom({ guests: self.roomGuests(st.seats) }); self.roomPoll(RM); }, function () { if (self.room === RM) self.roomPoll(RM); });
    }, 3000);
  }
  roomGo(RM) { if (this.room !== RM) return; clearTimeout(RM.giveUp); if (this.state.liveInv) this.setState({ liveInv: null }); this.botLevel = 'normal'; this.chaos = false; this.snd('full'); this.netEnter({ match_id: RM.id }, 'room', { level: 'normal' }); }
  roomDrop() { var RM = this.room; this.room = null; if (!RM) return; try { clearTimeout(RM.t); clearTimeout(RM.giveUp); if (RM.un) RM.un(); } catch (e) { } }
  /* ---------- live invite (v5c): you invite a friend; they get 25 s to say yes, then you both play at once ---------- */
  liveAsk(pid, name, tid, fallback, floor) {
    var self = this;
    net.mm({ action: 'live_invite', topic_id: tid, to_id: pid, mode: floor ? 'floor' : undefined }).then(function (r) {
      if (!r || r.status === 'async') { fallback(); return; }
      var LV = self.liveW = { code: r.code, id: r.match_id, pid: pid, name: name, tid: tid, t0: Date.now(), ms: r.expires_in_ms || 25000, fallback: fallback, starting: false, floor: !!floor };
      LV.un = net.listen('match:' + r.match_id, function (ev, p) { if (self.liveW !== LV) return; if (ev === 'room' && self.liveSeated((p || {}).seats)) self.liveStart(LV); else if (ev === 'declined') self.liveFall(LV, ((p || {}).by || name) + ' can\u2019t play right now.'); });
      self.sfx('open'); self.setState({ liveWait: { name: name, tid: tid, floor: !!floor } }); self.liveTick(LV);
    }, function () { fallback(); }); /* no live invite possible (older server, network): the async challenge as before */
  }
  liveSeated(seats) { var me = this.myPid; return (seats || []).some(function (x) { return !x.empty && x.profile_id && x.profile_id !== me; }); }
  liveTick(LV) {
    var self = this; if (this.liveW !== LV || LV.starting) return; var left = LV.ms - (Date.now() - LV.t0);
    if (left <= 0) { this.liveFall(LV, LV.name + ' did not answer.'); return; }
    LV.left = Math.ceil(left / 1000); if (LV.left <= 5) this.sfx('tick', { vol: 0.6 }); this.bump();
    /* every 3 s ask the server too, in case the realtime hint got lost */
    if (LV.left % 3 === 0) net.match({ action: 'state', match_id: LV.id }, 1).then(function (st) { if (self.liveW === LV && st && self.liveSeated(st.seats)) self.liveStart(LV); }, function () { });
    setTimeout(function () { self.liveTick(LV); }, 1000);
  }
  liveEnd(LV) { if (this.liveW === LV) this.liveW = null; try { if (LV.un) LV.un(); } catch (e) { } }
  liveStart(LV) {
    if (LV.starting) return; LV.starting = true; var self = this; this.sfx('join'); this.haptic([30, 40, 30]);
    net.mm({ action: 'room_start', code: LV.code, fill: false }).then(function (r) { self.liveEnd(LV); self.setState({ liveWait: null }); self.botLevel = 'normal'; self.chaos = false; self.snd('full'); self.netEnter(r, 'room', { level: 'normal' }); },
      function () { LV.starting = false; self.liveFall(LV, LV.name + ' could not join.'); });
  }
  liveFall(LV, msg) {
    var self = this; if (this.liveW !== LV || LV.starting) return; LV.starting = true;
    net.mm({ action: 'live_cancel', code: LV.code, to_id: LV.pid }).then(function (r) {
      if (r && r.closed === false) { LV.starting = false; self.liveStart(LV); return; }
      self.liveEnd(LV); self.setState({ liveWait: null }); if (msg) self.toast(LV.floor ? msg + ' Try the Floor duel again later.' : msg + ' Sent as a challenge instead: play your turn now.'); if (!LV.floor) LV.fallback();
    }, function () { self.liveEnd(LV); self.setState({ liveWait: null }); LV.fallback(); });
  }
  liveAsync() { if (this.liveW) { this.sfx('select'); this.liveFall(this.liveW, ''); } }
  liveStop() { var LV = this.liveW; if (!LV || LV.starting) return; LV.starting = true; this.sfx('close'); net.mm({ action: 'live_cancel', code: LV.code, to_id: LV.pid }).catch(function () { }); this.liveEnd(LV); this.setState({ liveWait: null }); }
  liveGot(p) {
    var S = this.state; if (!p || !p.code || Date.now() > (p.expires_at || 0) || !topicById(p.topic_id)) return;
    if (S.liveInv && S.liveInv.code === p.code) return; var self = this, LW = this.liveW;
    /* both invite each other at the same moment: one of the two takes the other's invite, the other keeps waiting */
    var each = !!(LW && !LW.starting && LW.pid === p.from_id); if (each) { if (String(this.myPid) < String(p.from_id)) return; this.liveStop(); }
    /* busy (in a duel, searching, another invite): no popup, and the inviter hears it at once instead of waiting 25 s for nobody */
    else if (S.consent || S.start || S.liveInv || S.liveWait || !this.liveFree()) { net.mm({ action: 'live_answer', code: p.code, accept: false }, 1).catch(function () { }); return; }
    this.sfx('ding'); this.haptic([40, 60, 40]);
    this.setState({ liveInv: { code: p.code, from: p.from || 'A player', tid: p.topic_id, exp: p.expires_at, busy: false, floor: p.mode === 'floor' } }, function () { if (each) self.liveAccept(); }); this.liveInvTick();
  }
  /* an invite can pop up on Home, Topics, Ranks, Profile and on the result of a finished duel (that is where a friend you just played is) */
  liveFree() { if (this.lobby || this.rematch) return false; if (this.g) return !!this.result && this.source !== 'cup' && this.source !== 'tutorial'; return this.state.screen === 'hub'; }
  liveInvTick() { var self = this, I = this.state.liveInv; if (!I || I.busy) return; if (Date.now() > I.exp) { this.setState({ liveInv: null }); return; } this.bump(); setTimeout(function () { self.liveInvTick(); }, 1000); }
  liveAccept() {
    var I = this.state.liveInv, self = this; if (!I || I.busy) return; this.sfx('play'); this.setState({ liveInv: Object.assign({}, I, { busy: true }) });
    net.mm({ action: 'live_answer', code: I.code, accept: true }).then(function (r) {
      self.lvUp = null; self.share = null; self.roomDrop(); var RM = self.room = { id: r.match_id, code: I.code, host: false };
      RM.un = net.listen('match:' + r.match_id, function (ev) { if (self.room === RM && ev === 'start') self.roomGo(RM); });
      self.roomPoll(RM);
      RM.giveUp = setTimeout(function () { if (self.room === RM) { self.roomDrop(); self.setState({ liveInv: null }); self.toast(I.from + ' is no longer waiting.'); } }, 15000);
    }, function () { self.setState({ liveInv: null }); self.toast('That invite has expired.'); });
  }
  liveDecline() { var I = this.state.liveInv; if (!I) return; this.sfx('close'); this.setState({ liveInv: null }); if (!I.busy) net.mm({ action: 'live_answer', code: I.code, accept: false }).catch(function () { }); }
  newTable() { var self = this; this.postAd(function () { self.openLobby(self.chaos); }); }
  goHome() {
    this.clearTimers(); this.gid++; this.netLeave(); this.roomDrop();
    this.g = null; this.result = null; this.queue = []; this.banner = null; this.lock = false; this.lobby = null; this.rematch = null; this.share = null; this.lvUp = null;
    this.refreshPeriods();
    this.setState({ screen: 'hub', picking: null, multi: null, exit: false, emoteOpen: false, v: this.state.v + 1 });
    this.netLive(); this.netSocial(); this.a2hsMaybe();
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
      this.flash(g.pending ? 'You can only play the card you just drew.' : g.chain ? 'Answer the chain with a ' + (g.chain.kind === 'd2' ? '+2' : '+4') + '. Or tap the deck to take it.' : c.kind === 'w4' ? '+4 only when you have no card of the active color.' : "That card doesn't match the top card.");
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
      this.pushBanner({ t: ev.card.kind === 'd2' ? '+2' : '+4', s: pv === 0 ? 'Take ' + plCards(k) + '. You lose your turn.' : this.nm(pv) + ' takes ' + plCards(k) + '.', k: 'pen' });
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
    if (this.tut && TW.legalIds(g, 0).length) { this.flash(g.chain ? 'Stack your +2 instead. Tap the raised card.' : 'You have a playable card. Tap it.'); return; }
    this.frozen = false; this.lock = true; this.autoNote = '';
    var snap = this.snapHand(), ev = TW.draw(g, 0);
    this.setState({ multi: null, v: this.state.v + 1 }, function () {
      var wait = self.afterTake(ev, snap, 0);
      if (ev.type === 'accept') { self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, wait); return; }
      if (!ev.cards.length) { self.flash('No cards left to draw. Turn passes.'); self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); }, 500); return; }
      if (ev.playable) {
        if (auto === true) { self.later(function () { self.lock = false; if (self.g === g && g.pending && g.turn === 0) TW.pass(g, 0); self.bump(function () { self.scheduleAI(); }); }, m ? 450 : 100); return; }
        self.later(function () {
          self.lock = false; self.bump();
          var b = document.querySelector('.tw .hc[data-cid="' + ev.cards[0].id + '"]');
          if (b && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: m ? 'smooth' : 'auto' }); } catch (e) { } }
        }, m ? 380 : 50);
        return;
      }
      if (auto !== true) self.flash("The drawn card doesn't fit. Turn passes.");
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
    this.pushBanner({ t: 'False TWIST!', s: p === 0 ? 'You didn’t end on one card. Draw 2.' : this.nm(p) + ' called TWIST! too early. Draws 2.', k: 'pen' });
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
    this.pushFrame({ p: catcher, card: null, chain: 0, big: 'Caught!', caption: (catcher === 0 ? 'You' : this.nm(catcher)) + ' caught ' + (target === 0 ? 'you' : this.nm(target)) + ' without TWIST!. Draw 2.', kind: 'catch' });
    var by = catcher > 0 ? this.nm(catcher) + ' caught you! ' : '';
    this.pushBanner({ t: 'Caught!', s: target === 0 ? by + 'No TWIST!. Draw 2.' : this.nm(target) + ' forgot TWIST! and draws 2.', k: 'pen' });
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
    this.flash(g.mode === 'extreme' ? 'TWIST! called. Now get down to one card, or it’s +2.' : (g.turn === 0 ? 'TWIST! called. Now play your card.' : 'TWIST! called. Now jump in.'));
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
  onFriendQuery(e) {
    var q = String(e && e.target ? e.target.value : '').slice(0, 24), self = this; this.setState({ fq: q });
    /* player search runs on the server */
    clearTimeout(this.fqT); if (this.preview || !this.netReady()) return; var qq = q.trim(); if (qq.length < 2) { this.fnd = null; return; }
    this.fqT = setTimeout(function () { net.searchPlayers(qq).then(function (rows) { if (String(self.state.fq || '').trim() !== qq) return; self.fnd = { q: qq.toLowerCase(), rows: rows || [] }; self.bump(); }, function () { }); }, 300);
  }
  toggleAllRecent() { this.setState({ allRecent: !this.state.allRecent }); }
  addFriend(r) {
    var P = this.prof, self = this; if (P.friends.some(function (f) { return f.name === r.name; })) return;
    if (this.preview) { P.friends.unshift({ name: r.name, cc: r.cc || 'XX' }); this.save(); this.snd('join'); this.toast('Added ' + r.name + ' as a friend.'); return; }
    /* a friend is a follow: no request, no accept; the server keeps the list */
    var go = function (id) {
      if (self.isBlocked(id)) { self.toast('Unblock ' + r.name + ' first.'); return; }
      net.follow(id).then(function () { if (!P.friends.some(function (f) { return f.name === r.name; })) P.friends.unshift({ name: r.name, cc: r.cc || 'XX', pid: id, look: r.look || null }); self.save(); self.snd('join'); self.toast('You follow ' + r.name + ' now.'); self.boards = {}; self.netSocial(true); }, function (e) { self.netFail(e); }); };
    if (r.pid) return go(r.pid);
    net.searchPlayers(r.name).then(function (rows) { var hit = (rows || []).filter(function (x) { return x.username === r.name; })[0]; if (hit) go(hit.id); else self.toast(r.name + ' is not on DUELBOLT.'); }, function (e) { self.netFail(e); });
  }
  isOnline(n) { if (!this.preview) { var f = (this.prof.friends || []).filter(function (x) { return x.name === n; })[0]; return !!(f && f.online); } return (hashStr(n) + new Date(this.now()).getHours()) % 3 !== 0; }
  inviteFriend(f) {
    /* live: an invite is a challenge on the server (they play when they are free) */
    if (!this.preview) { if (this.noLive()) return; this.challengeFriend({ name: f.name, cc: f.cc, pid: f.pid }, this.heroId()); return; }
    var self = this, R0 = this.state.room, on = this.isOnline(f.name), guests = [{ name: f.name, cc: f.cc, status: on ? 'invited' : 'notified' }], size = 2;
    this.setState({ screen: 'room', room: Object.assign({}, R0, { tab: 'host', guests: guests, size: size, copied: '', joinMsg: '' }) });
    this.toast(on ? 'Invite sent to ' + f.name + '.' : f.name + ' is offline. Notification sent. Empty seats go to bots when you start.');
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
  /* v5d: the picker stays up with a 'getting ready' state until the duel screen takes over (no flash of Home in between) */
  startPick(id) { var P = this.prof; P.favs = [id]; this.save(); this.sfx('play'); this.setState({ start: 'busy' }); this.startTutorial(); }
  startSurprise() { var ids = START_IDS.filter(function (x) { return !!topicById(x) && !topicById(x).audio; }); this.startPick(ids[Math.floor(Math.random() * ids.length)]); }
  startEdit() { this.setState({ start: false }); this.startEditing = true; this.editProfile(); }
  startTutorial() {
    var P = this.prof, tid = (P.favs && P.favs[0]) || this.topicOfDay();
    if (topicById(tid).audio) tid = (P.favs || []).filter(function (x) { return !topicById(x).audio; })[0] || 'capitals';
    this.chaos = false; this.topicPick = tid;
    var self = this; this.netSolo(tid, 'tutorial', 'easy', function () { self.tut2 = { said: '' }; });
  }
  skipTutorial() { this.finishTutorial(true); }
  finishTutorial(skipTour) {
    var tid = this.g ? this.g.tid : null; if (this.srv && this.g && this.g.phase !== 'over') { var lv = this.netLeave(true); if (lv) lv.catch(function () { }); } this.tut = null; this.tut2 = null; this.prof.tutDone = true; this.prof.tourDone = true; this.prof.fresh = false; this.save();
    this.result = null; this.g = null;
    if (skipTour === 'edit') { this.goHome(); this.afterTutEdit = true; this.editProfile(); return; }
    if (tid) { this.setState({ mode: 'classic' }); this.openLobby(false, tid); return; }
    this.goHome();
  }
  tutEdit() { this.finishTutorial('edit'); }
  /* guide intro sheet (new players, after interests) */
  guideOpen() { this.toastK++; this.toastText = ''; this.guide = { open: true }; this.sfx('volt'); this.bump(); }
  guideGo() { this.guide = null; this.sfx('play'); this.startTutorial(); }
  guideSkip() { this.guide = null; this.prof.tutDone = true; this.prof.tourDone = true; this.save(); this.sfx('close'); this.bump(); this.toast('You can replay the guide any time in Profile › Settings.'); }
  replayGuide() { this.prof.tourDone = false; this.goTab('play'); var self = this; setTimeout(function () { self.guideOpen(); }, 350); }
  voltCoach() {
    var g = this.g, T = this.tut2; if (!T || !g || g.kind !== 'quiz' || this.vs || this.result) return { show: false };
    var i = g.i, ph = g.phase, ok = g.picks[0] != null && g.picks[0] === (g.qs[i] || {}).right, opp = this.pf(1).name, n = g.qs.length, title = '', text = '', mood = 'happy';
    if (i === 0) {
      if (ph === 'intro') { title = 'Question 1 of ' + n; text = 'You have ' + g.sec + ' seconds per question. The faster you answer, the more points: up to 20.'; }
      else if (ph === 'q') { if (g.picks[0] == null) { title = 'Tap your answer'; text = 'Pick the one you think is right. No second chances, so trust your gut!'; mood = 'think'; } else { title = 'Locked in'; text = 'Now we wait for ' + opp + '. Their face lights up when they answer.'; } }
      else { title = ok ? 'Nice one!' : 'Not quite'; text = ok ? 'That’s one right. The points next to it (+' + g.last[0] + ') only matter in a tie, and speed earns more.' : 'The right answer glows teal. You’ll get the next one!'; mood = ok ? 'wow' : 'think'; }
    } else if (i === n - 1) {
      if (ph === 'intro') { title = 'Last question'; text = 'It counts as two right answers. A comeback is always possible!'; mood = 'wow'; }
      else if (ph === 'q') { title = 'Counts as two'; text = 'A right answer here is worth two. Make it count!'; mood = 'wow'; }
      else { title = 'That’s the game!'; text = 'Let’s see how you did.'; }
    } else {
      if (ph === 'intro' || ph === 'q') { title = 'Who’s ahead?'; text = 'The bar under your names shows who’s winning. Teal is you.'; }
      else { title = ok ? 'You’re getting it!' : 'Keep going'; text = ok ? 'Answering in under 2 seconds is Lightning fast: bonus feeling, max points.' : 'Every question is a new chance.'; mood = ok ? 'wow' : 'happy'; }
    }
    var key = i + ph + (g.picks[0] != null); if (T.said !== key) { T.said = key; var self = this; setTimeout(function () { self.sfx('volt'); }, 120); }
    return { show: true, title: title, text: text, cls: 'coach volt-' + mood };
  }
  /* ----- app tour (spotlight) ----- */
  tourSteps() {
    return [
      { sel: '.hero', t: 'Your fastest way in', s: 'One tap on Play starts a duel in this topic. It remembers what you played last.' },
      { sel: '.home .tgrid', t: 'Your topics', s: 'Tap a topic to see its leaderboard, your Mastery and more ways to play: Floor duel, Challenge, Practice.' },
      { sel: '.nav-play', t: 'The big Play button', s: 'Pick any topic, or hit Surprise me. Private rooms and games vs the computer are here too.' },
      { sel: '.nav-b[data-tab="topics"]', t: 'Topics', s: '22 topics, categories and weekly tournaments with coin prizes.' },
      { sel: '.nav-b[data-tab="ranks"]', t: 'Ranks', s: 'Climb the weekly league and the topic leaderboards: friends, your country, the world.' },
      { sel: '.nav-b[data-tab="profile"]', t: 'Your profile', s: 'Change your face, see your stats and find all settings, including sound and music.' },
      { sel: '.hub-stats', t: 'Streaks, quests & coins', s: 'Play daily to keep your streak. Quests give coins, and coins buy styles in the shop.' }
    ];
  }
  startTour() {
    if (this.state.screen !== 'hub') return; var self = this;
    this.setState({ tab: 'play', topic: null, picker: false });
    this.tour = { i: -1, rect: null }; setTimeout(function () { self.tourNext(); }, 250);
    if (!this.tourResize) { this.tourResize = function () { if (self.tour) self.tourMeasure(); }; try { window.addEventListener('resize', this.tourResize); } catch (e) { } }
  }
  tourEl(st) { var els = st.sel.split(',').map(function (x) { return document.querySelector('.tw ' + x.trim()); }).filter(Boolean); var el = els[0]; if (!el) return null; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? el : null; }
  tourNext() {
    var T = this.tour; if (!T) return; var steps = this.tourSteps(), i = T.i + 1;
    while (i < steps.length && !this.tourEl(steps[i])) i++;
    if (i >= steps.length) return this.tourEnd();
    T.i = i; var el = this.tourEl(steps[i]); try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    this.sfx(i === 0 ? 'volt' : 'tour'); var self = this; setTimeout(function () { self.tourMeasure(); }, 260); this.tourMeasure();
  }
  tourMeasure() { var T = this.tour; if (!T) return; var st = this.tourSteps()[T.i]; if (!st) return; var el = this.tourEl(st); if (!el) return; var r = el.getBoundingClientRect(); T.rect = { x: r.left, y: r.top, w: r.width, h: r.height }; this.bump(); }
  tourBg(e) { if (e && e.target === e.currentTarget) this.tourNext(); }
  tourSkip() { this.tourEnd(true); }
  tourEnd(skipped) {
    this.tour = null; var P = this.prof, first = !P.tourDone; P.tourDone = true;
    if (first && !P.welcomeGift && this.live()) { P.welcomeGift = true; this.sfx('bigreveal'); this.netAct('welcome_gift'); }
    else if (first && !P.welcomeGift) { P.welcomeGift = true; P.coins += 200; this.sfx('bigreveal'); this.later ? this.later(function () { }, 0) : 0; this.toast('Welcome gift: +200 coins. Have fun!'); }
    else if (!skipped) this.sfx('ding');
    this.save(); this.bump();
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
    if (TW.jumpIds(g, 0).length) { t = 'Jump-in!'; s = 'You hold the exact same card as the top one. Tap it now. Even though it’s not your turn.'; }
    else if (myTurn && g.chain) { t = 'Chain!'; s = 'A +2 is on you. Stack your own +2 to pass it on. The next player then takes 4.'; }
    else if (myTurn && TW.isArmed(g, 0)) { t = 'TWIST! called'; s = 'Now play one of your amber cards.'; }
    else if (myTurn && TW.canTwist(g, 0)) { t = 'Two cards left'; s = 'Press TWIST! first, then play. Forget it and anyone can catch you.'; }
    else if (myTurn && hand.length === 1) { t = 'Last card'; s = 'Play it to win!'; }
    else if (myTurn) { t = 'Your turn'; s = 'Match the top card by color or number. Playable cards are raised. Tap one.'; }
    else { t = 'Watch'; s = this.tut.note || (this.nm(g.turn) + ' is playing…'); }
    return { show: true, title: t, sub: s };
  }

  /* ---------- replay of the key moment ---------- */
  cardLabel(c) { if (!c) return ''; if (c.kind === 'num') return COLOR_NAME[c.color] + ' ' + c.value; if (c.kind === 'd2') return '+2'; if (c.kind === 'w4') return '+4'; if (c.kind === 'wild') return 'Wild'; return COLOR_NAME[c.color] + ' ' + KIND_NAME[c.kind].toLowerCase(); }
  pushFrame(f) { if (!this.frames) this.frames = []; this.frames.push(f); if (this.frames.length > 40) this.frames.shift(); }
  framePlay(ev) {
    var nm = ev.p === 0 ? this.prof.name || 'You' : this.nm(ev.p), lab = this.cardLabel(ev.card) + (ev.count > 1 ? ' ×' + ev.count : '');
    var cap = ev.win ? nm + ' plays the last card!' : nm + (ev.jump ? ' jumps in with ' : ' plays ') + lab + (ev.chainTotal ? '. Chain +' + ev.chainTotal : '') + (ev.twistCalled ? ' · TWIST!' : '');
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
    return { has: true, title: R0.title, cur: { name: f.p === 0 ? (this.prof.name || 'You') : pr.name, look: pr.look, avCls: pr.av, card: isCard ? cardView(f.card) : fakeCard('amber', 'num', 1), isCard: isCard, isText: !isCard, big: end ? R0.title : f.big || '', hasChain: isCard && f.chain > 0, chain: '+' + f.chain, caption: end ? 'Replay. Tap Share to post it' : f.caption, cls: 'rp-stage ' + (R0.k % 2 ? 'rp-a' : 'rp-b') + (f.kind === 'catch' || f.kind === 'take' ? ' rp-hit' : '') },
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
      this.pushFrame({ p: p, card: null, chain: 0, big: '+' + ev.total + ' taken', caption: (p === 0 ? (this.prof.name || 'You') : this.nm(p)) + ' can’t answer. Takes ' + plCards(ev.total) + '.', kind: 'take' });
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
      this.lvUp = { level: after, reward: labels.join(', '), at: Date.now() + 3900 }; var selfL = this; setTimeout(function () { if (selfL.lvUp) { selfL.sfx('lvlbig'); selfL.bump(); } }, 3950);
    }
  }
  adsLeftToday() { if (this.state.under15) return 0; var P = this.prof, dn = dayNum(this.now()); if (!P.ads || P.ads.day !== dn) P.ads = { day: dn, n: 0 }; return Math.max(0, REWARD_PER_DAY - P.ads.n); }
  adStats() { try { return JSON.parse(window.localStorage.getItem('bb-adstats') || '{}') || {}; } catch (e) { return {}; } }
  adCount(c, what) {
    if (this.frozen || !c) return; var S = this.adStats(), t = isoDay(Date.now()), x = S[c.id] || (S[c.id] = { d: {}, me: {}, clk: {} });
    if (what === 'imp') { x.d[t] = (x.d[t] || 0) + 1; x.me[t] = (x.me[t] || 0) + 1; } else x.clk[t] = (x.clk[t] || 0) + 1;
    try { window.localStorage.setItem('bb-adstats', JSON.stringify(S)); } catch (e) { }
    if (!this.preview) net.adHit(c.id, what === 'imp' ? 'imp' : 'click');
  }
  fillFor(place, topic, dry) { if (this.state.under15) return null; var f = pickAd(CFG, place, { today: isoDay(Date.now()), stats: this.adStats(), cc: this.prof.cc, topic: topic }); if (f && f.src === 'direct' && !dry) this.adCount(f.c, 'imp'); return f; }
  hasRewardAd() { return !!this.fillFor('reward', null, true); }
  sponsorClick(f) { if (!f || f.src !== 'direct') return; this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } }
  adClick() { var A = this.ad, f = A && A.fill; if (!f || f.src !== 'direct') return; this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } }
  bannerClick() { var f = this.adBanner; if (!f) return; if (f.src === 'direct') { this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } } else if (f.src === 'house') this.setState({ tab: 'shop' }); }
  showAd(kind, then, extra) {
    if (this.state.under15) { if (then) then(); return; }
    if (kind !== 'reward' && (this.prof.noAds || !CFG.ads.enabled || ((this.prof.stats && this.prof.stats.games) || 0) < (CFG.ads.freeGames == null ? 3 : CFG.ads.freeGames) || (kind === 'pre' && Date.now() - (this.lastAdAt || 0) < 60000))) { if (then) then(); return; }
    var secs = kind === 'pre' ? AD_PRE_S : kind === 'post' ? AD_POST_S : AD_REWARD_S;
    var fill = this.fillFor(kind === 'reward' ? 'reward' : 'inter');
    if (!fill) { if (kind === 'reward') this.toast('No video right now. Try again later.'); else if (then) then(); return; }
    var vid = fill.c && fill.c.video && (kind === 'reward' || !fill.c.img || fill.c.preferVideo !== false) ? fill.c.video : '';
    if (vid) secs = Math.max(3, Math.min(60, +fill.c.secs || 15));
    this.ad = Object.assign({ kind: kind, secs: secs, t0: Date.now(), done: false, then: then || null, fill: fill, video: vid, skip: kind === 'reward' ? 0 : Math.max(0, +(fill.c.skip == null ? 5 : fill.c.skip)) }, extra || {});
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
  claimAd() { var A = this.ad; if (!A || !A.done) return; if (A.kind === 'reward' && this.live()) { var thenA = A.then; A.then = null; this.netAct(A.mid ? 'double_coins' : 'reward_ad', A.mid ? { match_id: A.mid } : {}, null, function () { if (thenA) thenA(); }); } else if (A.kind === 'reward') { this.prof.coins += A.coins; this.prof.ads.n++; this.save(); this.toast('+' + A.coins + ' coins'); } this.finishAd(); }
  closeAd() { var A = this.ad; if (!A || A.kind !== 'reward') return; A.then = null; this.finishAd(); }
  skipAd() { var A = this.ad; if (!A || A.kind === 'reward' || !A.skip || (Date.now() - A.t0) / 1000 < A.skip) return; this.finishAd(); }
  watchRewardAd() { if (!this.adsLeftToday()) { this.toast('No more reward ads today. Come back tomorrow.'); return; } this.showAd('reward', null, { coins: REWARD_COINS }); }
  doubleCoins() {
    var r = this.result;
    if (!r || r.doubled || !this.adsLeftToday()) return;
    var self = this;
    this.showAd('reward', function () { r.doubled = true; self.bump(); }, { coins: r.coins, mid: this.live() ? this.lastMid : null });
  }
  toggleNoAds() { this.prof.noAds = !this.prof.noAds; this.save(); this.toast(this.prof.noAds ? 'Simulated purchase: ads removed.' : 'Ads are back (demo).'); }
  postAd(fn) {
    var P = this.prof;
    if (!P.noAds && (P.sinceAd || 0) >= CFG.ads.postEvery && CFG.ads.enabled && ((P.stats && P.stats.games) || 0) >= (CFG.ads.freeGames == null ? 3 : CFG.ads.freeGames)) { P.sinceAd = 0; this.save(); this.showAd('post', fn); } else fn();
  }

  /* ---------- rewards ---------- */
  computeRewards(dry) {
    var g = this.g, P = this.prof, win = g.winner === 0 && !g.draw && !g.pending, ev = this.events(), EC = CFG.econ, self = this;
    var correct = g.rights[0], fast = g.kind === 'quiz' ? g.log.filter(function (l) { return l.ok && l.t < 2; }).length : 0, perfect = g.kind === 'quiz' && correct === g.qs.length;
    var match = g.kind === 'floor' ? g.rights[0] * 15 : g.scores[0], finish = g.quit ? 0 : EC.xpBase, victory = win ? EC.xpWin : 0;
    var xp = match + finish + victory + correct * (EC.xpCorrect || 0);
    var ranked = this.source === 'online' || this.source === 'cup', practice = !ranked && this.source !== 'tutorial' && this.source !== 'challenge';
    var mult = (this.chaos ? CFG.events.chaosMult : 1) * (g.tid === this.topicOfDay() ? EC.topicDayMult : 1);
    xp *= mult;
    var coins = EC.coinBase + (win ? EC.coinWin : 0) + (perfect ? EC.perfectCoins : 0);
    if (practice) { xp = Math.round(xp * EC.practicePct / 100); coins = Math.round(coins * EC.practiceCoinPct / 100); }
    /* the server worked out and stored the rewards for this match (finishMatch): show and mirror exactly those */
    var SR = !dry && this.srvRw ? this.srvRw : null; this.srvRw = dry ? this.srvRw : null;
    if (SR) { xp = SR.xp || 0; coins = SR.coins || 0; mult = SR.mult || 1; match = SR.match || 0; finish = SR.finish || 0; victory = SR.victory || 0; ranked = !!SR.ranked; practice = !!SR.practice; }
    var order = g.scores.map(function (sc, p) { return { p: p, sc: sc }; }).sort(function (a, b) { return b.sc - a.sc; }), place = order.findIndex(function (o) { return o.p === 0; });
    var lp = 0, half = false, pts = g.scores[0];
    if (ranked) { lp = Math.max(0, win ? CFG.leagues.win : (place === 1 && g.n > 2 ? CFG.leagues.second : CFG.leagues.loss)); var bots = (this.players || []).filter(function (x) { return x.kind === 'bot'; }).length; if (bots >= 2 && CFG.leagues.botHalf) { lp = Math.round(lp / 2); half = true; } }
    if (SR) { lp = SR.lp || 0; half = !!SR.half; }
    P.played = P.played || {}; var dnp = dayNum(this.now()), newTopic = !(P.played[dnp] || []).some(function (x) { return x === g.tid; });
    var metrics = { games: 1, wins: win ? 1 : 0, correct: correct, fast: fast, fast5: g.kind === 'quiz' ? g.log.filter(function (l) { return l.ok && l.t < 5; }).length : 0, floor: g.kind === 'floor' ? 1 : 0, tune: g.audio ? 1 : 0, topics: newTopic ? 1 : 0, perfect: perfect ? 1 : 0 };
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
      if (ranked) { var lp0 = P.season.lp || 0; P.season.lp = Math.max(0, lp0 + lp); if (!SR) lp = P.season.lp - lp0; }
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
    if (SR) { if (SR.quests) done = SR.quests; if (SR.newQs != null) this.newQs = SR.newQs; if (SR.topicLevelUp) this.tUp = SR.topicLevelUp; }
    return { xp: xp, coins: coins, lp: lp, half: half, practice: practice, ranked: ranked, level: info.level, pct: info.pct, into: info.into, need: info.need, quests: done, mult: mult, perfect: perfect, correct: correct, match: match, finish: finish, victory: victory, newQs: this.newQs || 0, practiceMult: SR && SR.practiceMult != null ? SR.practiceMult : practice ? EC.practicePct : 100, daily: SR ? SR.daily : null, cup: SR ? SR.cup : null, chest: SR && SR.chest || (this.preview ? 14 : 0), goal: SR && SR.goal || (this.preview ? { n: 2, of: 3, bonus: 0, done: false } : null), mastery: SR && SR.mastery || (this.preview ? { tier: 1, n: 41, next: 100, prev: 25 } : null) };
  }
  makeResult(rw) {
    var g = this.g, w = g.winner, self = this, t = topicById(g.tid), opp = this.pf(1), me0 = this.pf(0), P = this.prof, total = qCount(g.tid), doneN = ((P.done || {})[g.tid] || []).length, lvlNow = levelInfo(P.xp + (this.frozen ? rw.xp : 0));
    var HH = g.hits || g.rights, order = g.scores.map(function (sc, p) { return { p: p, sc: sc, h: HH[p] }; }).sort(function (a, b) { return b.h - a.h || b.sc - a.sc; });
    var rows = order.map(function (o, i) { var pr = self.pf(o.p); return { rank: i + 1, name: o.p === 0 ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag,
      cardsLabel: g.kind === 'floor' ? g.rights[o.p] + ' right' + (o.p === g.loser ? ', clock ran out' : '') : o.sc + ' points', ptsLabel: g.kind === 'floor' ? '' : o.h + ' right', cls: o.p === w ? 'is-win' : '' }; });
    var wp = this.pf(w), unit = g.kind === 'floor' ? 'right answers' : 'points';
    return {
      w: g.draw ? -1 : w, draw: !!g.draw, name: wp.name, look: wp.look, coins: rw.coins, total: g.scores[0], totalLabel: String(g.scores[0]), unit: unit, rows: rows,
      title: g.pending ? 'Challenge sent' : w === 0 ? 'You win!' : wp.name + ' wins', daily: !!(this.asyncCh && this.asyncCh.daily), dailyLine: this.asyncCh && this.asyncCh.daily && P.daily ? 'Daily Duel: #' + P.daily.rank.toLocaleString('en-US') + ' of ' + P.daily.total.toLocaleString('en-US') + ' today' : '',
      sub: g.pending ? (this.asyncCh && this.asyncCh.link ? 'Whoever opens your link' : opp.name) + ' plays the same ' + g.qs.length + ' questions later. The winner shows up on Home.' : g.kind === 'floor' ? (w === 0 ? opp.name + '’s clock ran out first.' : 'Your clock ran out first.') : (rw.perfect ? 'Flawless! ' : '') + rw.correct + ' of ' + g.qs.length + ' right' + (g.log.length && g.log[g.log.length - 1].ok && g.log[g.log.length - 1].dbl ? '' : '') + ', +' + rw.xp + ' XP' + (g.tieBreak ? '. Speed decided it.' : ''),
      initial: wp.initial, avCls: wp.av,
      xpLabel: '+' + rw.xp + (rw.mult > 1 ? ' (×' + rw.mult + ')' : ''), coinLabel: '+' + rw.coins, hasLp: rw.ranked && rw.lp !== 0, lpLabel: (rw.lp >= 0 ? '+' : '') + rw.lp + (rw.half ? ' (½, bots)' : ''), practiceNote: rw.practice ? 'Practice vs computer: reduced XP and coins, no league points.' : '', hasPracticeNote: rw.practice,
      level: rw.level, lvlPct: rw.pct, canShare: !!this.makeShare(), quests: rw.quests, hasQuests: rw.quests.length > 0, canNewTable: this.source === 'online',
      tUp: this.tUp ? 'Mastery ' + this.tUp + ' in ' + t.name + '!' : '', hasTUp: !!this.tUp, log: g.log.slice(0, 12), reported: {},
      qu: { two: g.n === 2, multi: g.n > 2, title: g.pending ? 'SENT!' : g.draw ? 'DRAW!' : w === 0 ? 'YOU WIN!' : g.n === 2 ? 'YOU LOSE' : wp.name.toUpperCase() + ' WINS', titleCls: 'qu-t ' + (g.pending || g.draw ? 'draw' : w === 0 ? 'win' : 'lose'), topic: t.name,
        meName: me0.name, meLook: me0.look, meAv: me0.av, meSc: g.kind === 'floor' ? g.rights[0] : g.scores[0], mePts: g.kind === 'floor' ? 'right' : 'points', meLv: 'Level ' + lvlNow.level, meCls: 'qu-p ' + (g.draw ? 'drew' : w === 0 ? 'won' : 'lost'),
        opName: opp.name, opLook: opp.look, opAv: opp.av, opSc: g.pending ? '?' : g.kind === 'floor' ? g.rights[1] : g.scores[1], opPts: g.pending ? 'plays later' : g.kind === 'floor' ? 'right' : 'points', opLv: this.asyncCh && this.asyncCh.daily ? 'Played today' : this.source === 'challenge' ? (g.pending ? (this.asyncCh && this.asyncCh.link ? 'Your link' : 'Friend') : 'Friend, Level ' + (opp.level || 1)) : opp.kind === 'bot' ? 'Computer' : 'Level ' + (opp.level || 1), opCls: 'qu-p ' + (g.draw ? 'drew' : w === 1 ? 'won' : 'lost'),
        boxes: [{ k: 'Points', v: rw.match, c: 'b-amber' }, { k: 'Finish bonus', v: '+' + rw.finish, c: 'b-teal' }, { k: 'Victory bonus', v: '+' + rw.victory, c: 'b-sky' }].concat(Math.abs(rw.mult * rw.practiceMult / 100 - 1) > 0.01 ? [{ k: rw.practice ? 'Practice' : 'Bonus', v: '×' + ((rw.mult * rw.practiceMult) / 100).toFixed(1), c: 'b-violet' }] : []).concat([{ k: 'Total XP', v: rw.xp, c: 'b-coral' }]),
        me: { name: me0.name, avCls: me0.av, look: me0.look }, op: { name: opp.name, avCls: opp.av, look: opp.look }, lvlNext: lvlNow.level + 1,
        lvl: lvlNow.level, ringGain: Math.min(100, Math.round(100 * rw.xp / Math.max(1, lvlNow.need))), ringPct: lvlNow.pct, toNext: lvlNow.need - lvlNow.into, gained: rw.xp,
        /* v5c: chest, daily goal and mastery on every result */
        chest: rw.chest ? { coins: rw.chest } : null, hasChest: !!rw.chest,
        goal: rw.goal ? { n: rw.goal.n, of: rw.goal.of, pct: Math.round(100 * rw.goal.n / rw.goal.of), label: rw.goal.done ? (rw.goal.bonus ? 'Daily goal done! +' + rw.goal.bonus + ' coins' : 'Daily goal done') : rw.goal.n + ' of ' + rw.goal.of + ' duels today', pips: Array.from({ length: rw.goal.of }, function (_, i) { return { cls: 'gl-pip' + (i < rw.goal.n ? ' on' : '') }; }), done: !!rw.goal.done } : null, hasGoal: !!rw.goal,
        mast: rw.mastery ? { tier: rw.mastery.tier, stars: [1, 2, 3].map(function (k) { return { cls: 'ms-star' + (rw.mastery.tier >= k ? ' on t' + k : '') }; }), label: rw.mastery.next ? (rw.mastery.next - rw.mastery.n) + ' more right answers for the ' + ['bronze', 'silver', 'gold'][rw.mastery.tier] + ' star' : 'Gold star in ' + t.name + '!', pct: rw.mastery.next ? Math.round(100 * (rw.mastery.n - rw.mastery.prev) / (rw.mastery.next - rw.mastery.prev)) : 100, topic: t.name } : null, hasMast: !!rw.mastery,
        newQs: rw.newQs ? '+' + rw.newQs + (rw.newQs === 1 ? ' new question' : ' new questions') : 'No new questions this time', donePct: total ? Math.min(100, Math.round(100 * doneN / total)) : 0, doneLabel: (total ? Math.min(100, Math.round(100 * doneN / total)) : 0) + '% of ' + t.name + ' explored' }
    };
  }
  showResult() {
    if (this.source === 'tutorial') { var rw0 = this.computeRewards(false); this.tm = null; this.tUp = 0; this.result = this.makeResult(rw0); this.result.tutorial = true; this.share = null; this.bump(); this.resultFx(); return; }
    var rw = this.computeRewards(false);
    this.tm = null; this.tUp = this.tUp || 0;
    if (this.source === 'cup') this.cupAfterGame(rw.cup);
    if (this.source === 'challenge' && this.asyncCh && this.asyncCh.daily) { var gd = this.g, HD = gd.hits || gd.rights, Pd = this.prof, prev = Pd.daily || {}, RD = rw.daily || {}, kNow = this.dailyKey(), yKey = (function (t) { var d = new Date(t - 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); })(this.now());
      /* rank and how many played today come from the server */
      Pd.daily = { key: kNow, done: true, hits: HD[0], score: gd.scores[0], total: RD.total || 1, rank: RD.rank || 1, won: !gd.draw && gd.winner === 0, streak: prev.key === yKey ? (prev.streak || 0) + 1 : prev.key === kNow ? (prev.streak || 1) : 1, rival: this.pf(1).name, tid: gd.tid }; this.save(); this.dailyLoad(); }
    else if (this.source === 'challenge' && this.asyncCh) { var C1 = this.asyncCh, g1 = this.g, HH1 = g1.hits || g1.rights; C1.me = { h: HH1[0], s: g1.scores[0] }; if (!g1.pending) { C1.state = 'done'; C1.seen = true; C1.res = g1.draw ? 'draw' : g1.winner === 0 ? 'won' : 'lost'; } else C1.state = 'wait'; this.chAt = 0; }
    this.result = this.makeResult(rw); this.tUp = 0;
    if (!this.preview && this.source !== 'practice') { var wonW = this.result && this.result.w === 0, xpW = rw.xp || 0; weekTally(function (c) { c.duels++; if (wonW) c.wins++; c.xp += xpW; }); }
    this.share = null; if (!this.preview) this.duelCount(true);
    this.bump(); this.resultFx();
  }
  resultFx() {
    var self = this, gid = this.gid; if (this.preview) return;
    this.sfx('stamp', { delay: 0.05 }); var RQ = this.result && this.result.qu; if (RQ && / win/.test(RQ.titleCls || '')) this.sfx('pop', { delay: 0.35 });
    /* v5c: the chest, daily goal and mastery cards each get their sound, in time with their animation */
    if (RQ && RQ.hasChest) { this.sfx('chestshake', { delay: 0.3 }); this.sfx('chestopen', { delay: 1.28 }); this.sfx('coins', { delay: 1.5 }); }
    if (RQ && RQ.goal) { for (var gi = 0; gi < RQ.goal.n; gi++) this.sfx('goalpip', { delay: 0.55 + gi * 0.14, rate: 1 + gi * 0.12 }); if (RQ.goal.done && / \+\d+ coins$/.test(RQ.goal.label)) this.sfx('goaldone', { delay: 1.0 }); }
    if (RQ && RQ.mast && RQ.mast.tier > 0) this.sfx('star', { delay: 1.2 });
    if (!this.state.motion) return;
    setTimeout(function () {
      if (self.gid !== gid) return; var root = document.querySelector('.tw .sheet-res'); if (!root) return;
      var els = [].slice.call(root.querySelectorAll('.qu-sc, .qu-box b')), bi = 0;
      els.forEach(function (el) {
        var txt = el.textContent.trim(), m = txt.match(/^([+×]?)(\d+(?:\.\d+)?)$/); if (!m) return;
        var pre = m[1], target = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, isSc = el.classList.contains('qu-sc'), delay = isSc ? 250 : 700 + (bi++) * 280, dur = isSc ? 900 : 600;
        el.textContent = pre + (0).toFixed(dec);
        setTimeout(function () {
          var t0 = performance.now(), lastTick = 0;
          var step = function (now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + (target * e).toFixed(dec); if (now - lastTick > 75 && k < 1 && target > 0) { lastTick = now; self.sfx('point', { vol: 0.55 }); } if (k < 1) requestAnimationFrame(step); else { el.textContent = txt; if (!isSc) self.sfx('land', { vol: 0.45 }); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } };
          requestAnimationFrame(step);
        }, delay);
      });
      setTimeout(function () { if (self.gid === gid && self.result) self.sfx('ding', { vol: 0.6 }); }, 700 + bi * 280 + 900);
    }, 60);
  }
  closeLevelUp() { this.lvUp = null; this.snd('coin'); this.bump(); }
  resPrimary() {
    var self = this;
    if (this.source === 'tutorial') return this.finishTutorial();
    if (this.source === 'challenge') return this.resHome();
    this.postAd(function () {
      if (self.source === 'online') return self.startRematch();
      if (self.source === 'cup') return self.cupContinue();
      if (self.source === 'room') { self.topicPick = self.g ? self.g.tid : null; self.goHome(); self.openRoom(); return; }
      /* vs Computer again: a new match on the same topic and level */
      self.result = null; self.netSolo(self.g ? self.g.tid : self.randomTopic(false), self.g && self.g.mode === 'extreme' ? 'floor' : 'cpu', self.botLevel || 'normal');
    });
  }
  resHome() { if (this.source === 'tutorial') return this.tutEdit(); var self = this; this.postAd(function () { self.resHome2(); }); }
  resHome2() { if (this.source === 'challenge') { this.goHome(); this.setState({ tab: 'play' }); this.chAt = 0; var selfC = this; setTimeout(function () { selfC.checkChallenges(true); }, 300);
      /* somebody who came in through a link and played as a guest: offer to add an email, once */
      if (this.guestCh) { this.guestCh = false; setTimeout(function () { if (selfC.state.screen === 'hub' && !(selfC.acct && (selfC.acct.email || selfC.acct.pendingEmail))) selfC.keepEmail(); }, 900); }
      return; } if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup' }); return; } this.goHome(); }

  /* ---------- rematch: the same topic, and the same opponent when they accept within 10 s; otherwise the server seats a new one ---------- */
  startRematch() {
    var g = this.g, self = this, tid = g ? g.tid : null, id = this.lastId; if (this.rematch) return;
    var search = function () { self.rematch = null; self.result = null; self.setState({ mode: g && g.mode === 'extreme' ? 'extreme' : 'classic' }); self.openLobby(self.chaos, tid); };
    if (!id || !g || this.preview) { search(); return; }
    var R = this.rematch = { list: [{ p: 1, status: 'wait' }], t0: Date.now(), qid: null }; this.bump();
    var enter = function (r) {
      if (self.rematch !== R) { net.match({ action: 'forfeit', match_id: r.match_id }, 2).catch(function () { }); return; }
      R.list[0].status = r.rematch ? 'yes' : 'no'; self.sfx(r.rematch ? 'join' : 'swap'); self.bump();
      self.later(function () { if (self.rematch === R) self.netEnter(r, 'online'); }, r.rematch ? 800 : 1300);
    };
    var poll = function () {
      if (self.rematch !== R) return;
      net.mm({ action: 'poll', queue_id: R.qid }, 1).then(function (r) { if (self.rematch !== R) return; if (r.status === 'found') enter(r); else self.later(poll, 1000); },
        function (e) { if (self.rematch !== R) return; if (e && e.code === 'queue') search(); else self.later(poll, 1500); });
    };
    net.mm({ action: 'rematch', match_id: id }).then(function (r) {
      if (self.rematch !== R) { if (r.status === 'found') net.match({ action: 'forfeit', match_id: r.match_id }, 2).catch(function () { }); else self.mmCancel(); return; }
      if (r.status === 'found') self.later(function () { enter(r); }, Math.max(0, 900 - (Date.now() - R.t0)));
      else { R.qid = r.queue_id; self.later(poll, 1000); }
    }, function () { if (self.rematch === R) search(); });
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
  cancelRematch() { var R = this.rematch; this.rematch = null; if (R && R.qid && !this.preview) this.mmCancel(); this.goHome(); }

  /* ---------- share card ---------- */
  makeShare() {
    var g = this.g, P = this.prof; if (!g) return null; var win = g.winner === 0, t = topicById(g.tid), m;
    if (g.kind === 'quiz' && g.rights[0] === g.qs.length) m = { k: 'Flawless in ' + t.name, big: g.rights[0] + ' / ' + g.qs.length, cls: 'sc-amber', c1: qCard('amber', '!'), c2: qCard('teal', 'A') };
    else if (win) m = { k: 'Won in ' + t.name, big: g.kind === 'floor' ? 'Floor duel won' : g.scores[0] + ' points', cls: 'sc-teal', c1: qCard('teal', 'A'), c2: qCard('coral', '?') };
    else if (g.rights[0] >= 4) m = { k: t.name, big: g.rights[0] + ' right', cls: 'sc-violet', c1: qCard('violet', 'B'), c2: qCard('amber', '?') };
    else return null;
    m.tid = g.tid;
    m.sub = P.name + ', Level ' + levelInfo(P.xp).level;
    m.text = m.big + ' in ' + t.name + ' on DUELBOLT. Can you beat it?';
    return m;
  }
  openShare() { this.share = this.makeShare(); if (!this.share) return; this.setState({ shareMsg: '' }); }
  closeShare() { this.share = null; this.bump(); }
  shareBg(e) { if (e && e.target === e.currentTarget) this.closeShare(); }
  openStory(st) { this.share = st; this.setState({ shareMsg: '' }); }
  storyBase(k, big, cls, c1, c2) { brandImg(); var P = this.prof; return { k: k, big: big, cls: cls, c1: c1, c2: c2, sub: (P.name || 'Player') + ', Level ' + levelInfo(P.xp).level, text: big + ' in DUELBOLT! Know it first.' }; }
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
        x.fillText(c.big || '★', 0, 10); x.restore();
      };
      card(st.c1, W / 2 - 150, 620, -14); card(st.c2, W / 2 + 150, 650, 12);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '800 44px Archivo, Arial, sans-serif'; x.fillText(String(st.k).toUpperCase(), W / 2, 1120);
      x.fillStyle = '#FFFFFF'; var fs = 128, words = String(st.big).split(' '), lines = [], cur = '';
      x.font = '900 ' + fs + 'px Unbounded, "Arial Black", sans-serif';
      words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > 940 && cur) { lines.push(cur); cur = wd; } else cur = t; }); lines.push(cur);
      lines.slice(0, 3).forEach(function (ln, i) { x.fillText(ln, W / 2, 1270 + i * 140); });
      x.fillStyle = 'rgba(255,255,255,.78)'; x.font = '700 40px Archivo, Arial, sans-serif'; x.fillText(st.sub, W / 2, 1300 + lines.length * 140);
      var bi = brandImg(); if (bi && bi.complete && bi.naturalWidth) { var bh = 150, bw0 = bi.naturalWidth * bh / bi.naturalHeight; x.drawImage(bi, W / 2 - bw0 / 2, 1760 - 0.816 * bh, bw0, bh); } else {
      x.save(); x.font = '900 84px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'left'; var lw1 = x.measureText('DUEL').width, lw2 = x.measureText('BOLT').width, bs = 84 * 1.62 / 144, bw = 80 * bs, lx = W / 2 - (lw1 + bw - 0.18 * 84 + lw2) / 2; x.fillStyle = '#FFFFFF'; x.fillText('DUEL', lx, 1760); var bx = lx + lw1 - 0.1 * 84, by = 1760 - 0.36 * 84 - 72 * bs; x.save(); x.translate(bx + 40 * bs, by + 72 * bs); x.rotate(4 * Math.PI / 180); x.translate(-40 * bs, -72 * bs); x.scale(bs, bs); x.translate(8, 8); var bp = new Path2D('M44 2 6 72h24l-10 54 40-76H36L52 2z'); x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#0E1433'; x.stroke(bp); x.fillStyle = '#FFC447'; x.fill(bp); x.restore(); x.fillStyle = '#FF7A66'; x.fillText('BOLT', lx + lw1 + bw - 0.18 * 84, 1760); x.restore();
      }
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '700 36px Archivo, Arial, sans-serif'; x.fillText('Trivia duels in ' + TOPICS.length + ' topics', W / 2, 1820);
      cv.toBlob(function (b) { cb(b); }, 'image/png');
    } catch (e) { cb(null); }
  }
  doShare() {
    this.track('share', { kind: 'story' });
    var self = this, st = this.share;
    if (!st) return;
    this.drawStory(st, function (blob) {
      if (!blob) { self.setState({ shareMsg: "Couldn't create the image here. Take a screenshot of the card." }); return; }
      var file = null;
      try { file = new File([blob], 'duelbolt-story.png', { type: 'image/png' }); } catch (e) { }
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'DUELBOLT', text: st.text }).then(function () { self.setState({ shareMsg: 'Shared!' }); }, function () { }); return; }
      } catch (e) { }
      self.saveBlob(blob);
    });
  }
  saveBlob(blob) {
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'duelbolt-story.png'; document.body.appendChild(a); a.click(); a.remove(); this.setState({ shareMsg: 'Image saved. Post it from your gallery to your Story.' }); }
    catch (e) { this.setState({ shareMsg: "Couldn't save here. Take a screenshot of the card." }); }
  }
  copyShare() { var self = this, st = this.share; if (!st) return; this.drawStory(st, function (b) { if (b) self.saveBlob(b); else self.setState({ shareMsg: "Couldn't create the image here." }); }); }

  /* ---------- Saturday Night Cup (simulated) ---------- */
  makeCup(r) {
    r = r || Math.random;
    var pool = shuffled(WORLD, r), lv = levelInfo(this.prof.xp).level, me = this.meProfile(), tables = [];
    for (var t = 0; t < 4; t++) {
      var players = t === 0 ? [me] : [];
      while (players.length < 4) { var w = pool.shift(); players.push(worldProfile(w, players.length, lv)); }
      tables.push({ id: 'ABCD'.charAt(t), players: players, wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 });
    }
    return { stage: 'r1', tables: tables, final: null, champion: null, game: 1, live: this.events().cupLive };
  }
  /* Saturday Quiz Cup on the server: one table of four, three games, the best total score takes the cup */
  cupNew() { var me = this.meProfile(), tbd = function () { return { name: 'Finding a player', initial: '?', av: 'av-search', kind: 'tbd', flag: '' }; }; return { stage: 'r1', srv: true, tables: [{ id: 'A', players: [me, tbd(), tbd(), tbd()], wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 }], final: null, champion: null, game: 1, live: this.events().cupLive }; }
  cupSeat(profiles, r) { var C = this.cup; if (!C || !C.srv || C.stage === 'done') C = this.cup = this.cupNew(); var T = C.tables[0]; T.players = profiles; C.live = r.live != null ? !!r.live : C.live; if (r.game && r.game - 1 !== T.games) { T.games = r.game - 1; C.game = r.game; if (r.game === 1) { T.wins = [0, 0, 0, 0]; T.sc = [0, 0, 0, 0]; } } }
  /* after a game: the third one comes back with the champion */
  cupStep(RC, g0) {
    var C = this.cup, T = C && C.tables[0], self = this; if (!C || !T || C.stage === 'done') return;
    if (g0) { var HH = g0.hits || g0.rights; for (var i0 = 0; i0 < 4; i0++) { T.wins[i0] += HH[i0] || 0; T.sc[i0] += g0.scores[i0] || 0; } }
    T.games = (T.games || 0) + 1; C.game++;
    if (RC && RC.champion) { var w = 0; T.players.forEach(function (p, i) { if ((i === 0 ? self.myPid : p.id) === RC.champion) w = i; }); T.winner = w; C.stage = 'done'; C.champion = T.players[w]; this.recordChampion(C.champion, w === 0); }
  }
  openCup() { if (this.noLive()) return; if (this.preview) { if (!this.cup || this.cup.stage === 'done') this.cup = this.makeCup(); } else if (!this.cup || this.cup.stage === 'done') this.cup = this.cupNew(); this.setState({ screen: 'cup' }); }
  cupBack() { if (this.cup && this.cup.stage === 'done') { this.cup = null; return this.goHome(); } if (this.state.screen === 'cup') return this.goHome(); this.setState({ screen: 'cup' }); }
  cupTable() { var C = this.cup; return C.stage === 'final' ? C.final : C.tables[0]; }
  cupPlay() {
    var self = this; if (this.preview || this.isBusy('cup')) return; this.load('cup', 6000);
    this.chaos = false;
    this.netWhenReady(function () { net.mm({ action: 'cup' }).then(function (r) { self.netEnter(r, 'cup', { cup: r }); }, function (e) { self.netFail(e); }); });
  }
  simTable(T) {
    T.wins = [0, 1, 2, 3].map(function () { return 9 + Math.floor(Math.random() * 13); }); T.sc = T.wins.map(function (h) { return h * 14 + Math.floor(Math.random() * 60); }); T.games = 3;
    T.winner = this.groupWinner(T);
  }
  groupWinner(T) { var b = 0; for (var i = 1; i < 4; i++) if (T.wins[i] > T.wins[b] || (T.wins[i] === T.wins[b] && T.sc[i] > T.sc[b])) b = i; return b; }
  cupAfterGame(RC) { this.cupStep(RC, this.g); }
  recordChampion(pr, me) {
    var P = this.prof;
    if (!this.cup || !this.cup.live) { if (me) { this.toast('Practice cup won! Rewards and the Hall of Fame are for the live Saturday cup.'); this.snd('full'); } return; }
    P.hof.unshift({ dn: dayNum(this.now()), name: pr.name, me: !!me, flag: pr.flag || '', av: pr.av });
    P.hof = P.hof.slice(0, 8);
    if (me) { P.stats.cups++; P.coins += CFG.econ.cupCoins; this.addXp(CFG.econ.cupXp); this.toast('Cup champion! +' + CFG.econ.cupCoins + ' coins and +' + CFG.econ.cupXp + ' XP'); this.snd('full'); }
    this.save();
  }
  cupForfeit() { this.toast('You left the match. It counts as a lost game in the cup.'); }
  cupWatch() {
    var C = this.cup;
    if (!C || C.stage !== 'out') return;
    C.final = { id: 'F', players: C.tables.map(function (t) { return t.players[t.winner]; }), wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 };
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
    if (this.live()) return this.netAct('claim_quest', { id: q.id }, 'reward');
    q.claimed = true; this.prof.coins += def.r; this.addXp(CFG.econ.questXp); this.save(); this.sfx('reward'); this.toast('+' + def.r + ' coins and +' + CFG.econ.questXp + ' XP'); this.checkLevelUp();
  }
  checkLevelUp() { this.bump(); }
  claimStreak(ms) { var S = this.prof.streak; if (S.count < ms.day || S.claimed.indexOf(ms.day) >= 0) return; if (this.live()) return this.netAct('claim_streak', { day: ms.day }, 'reward'); S.claimed.push(ms.day); var l = this.grant(ms.r); this.save(); this.sfx('reward'); this.toast('Streak reward: ' + l); }
  claimTier(i) {
    var Sx = this.prof.season, tier = Math.floor(Sx.xp / PASS_STEP);
    if (i >= tier || Sx.claimed.indexOf(i) >= 0) return;
    if (this.live()) return this.netAct('claim_tier', { i: i }, 'promote');
    Sx.claimed.push(i); var l = this.grant(PASS_FREE[i]); this.save(); this.sfx('promote'); this.toast('Season reward: ' + l);
  }
  closeShopPv() { this.setState({ shopPv: null }); }
  shopAct(kind, it) {
    var P = this.prof, owned = P.owned[kind].indexOf(it.id) >= 0;
    if (owned) { if (kind !== 'emote' && this.live()) return this.netAct('equip', { kind: kind, id: it.id }, 'equip'); if (kind !== 'emote') { P.eq[kind] = it.id; this.save(); this.sfx('equip'); this.toast('Equipped: ' + it.name); } return; }
    if (it.price == null || it.locked) return;
    if (P.coins < it.price) { this.toast('Not enough coins yet. Finish quests to earn more.'); return; }
    if (this.live()) return this.netAct('buy', { kind: kind, id: it.id }, 'buy');
    P.coins -= it.price; P.owned[kind].push(it.id); if (kind !== 'emote') P.eq[kind] = it.id;
    this.save(); this.sfx('buy'); this.toast('Unlocked: ' + (it.name || it.t));
  }
  claimHoliday(id) {
    var P = this.prof, selfH = this;
    if (this.live()) return this.netAct('claim_holiday', { id: id }, null, function () { selfH.snd('coin'); });
    if (P.owned.table.indexOf(id) < 0) P.owned.table.push(id);
    P.eq.table = id; this.save(); this.snd('coin'); this.toast('Equipped: ' + itemOf('table', id).name);
  }
  editProfile() { var P = this.prof; this.setState({ ob: { open: true, edit: true, name: P.name, look: Object.assign({}, P.look), cc: P.cc } }); }
  obLook(patch) { var o = this.state.ob; this.setState({ ob: Object.assign({}, o, { look: Object.assign({}, o.look, patch) }) }); }
  usernameError(nm) {
    var P = this.prof;
    if (!/^[A-Za-z0-9_.]{3,16}$/.test(nm)) return 'Use 3–16 letters, numbers, _ or .';
    if (nameBlocked(nm)) return 'Please pick another name. This one is not allowed.';
    if (P.created && nm === P.name) return '';
    var taken = WORLD.some(function (w) { return w.user.toLowerCase() === nm.toLowerCase(); }) || SLO_NAMES.concat(FRIEND_NAMES).some(function (x) { return x.toLowerCase() === nm.toLowerCase(); }) || PERSONAS.some(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); });
    return taken ? 'That username is taken.' : '';
  }
  renameDaysLeft() { var P = this.prof; if (!P.created || !P.renamedAt) return 0; return Math.max(0, Math.ceil((P.renamedAt + 30 * 864e5 - this.now()) / 864e5)); }
  saveProfile() {
    var wasNew = !this.prof.created;
    this.afterSave = wasNew;
    var o = this.state.ob, P = this.prof, nm = this.obNm || String(o.name || '').trim().slice(0, 16) || randomNick();
    var locked = this.renameDaysLeft() > 0 && nm !== P.name;
    if (locked) nm = P.name;
    var err = this.usernameError(nm);
    if (err) { this.setState({ ob: Object.assign({}, o, { err: err }) }); this.snd('bad'); return; }
    if (!this.preview && this.netOn && !this.obNm) { var self = this; if (this.obBusy) return; this.obBusy = true;
      net.saveProfile(nm, Object.assign({}, o.look), o.cc).then(function (v) { self.obBusy = false;
        if (v !== 'ok') { self.setState({ ob: Object.assign({}, self.state.ob, { err: self.nameMsg(v) || 'Something went wrong. Try again.' }) }); self.snd('bad'); return; }
        self.srvName = nm; self.obNm = nm; self.saveProfile(); self.obNm = ''; }, function (e) { self.obBusy = false; self.netFail(e); });
      return; }
    if (P.created && nm !== P.name) P.renamedAt = this.now();
    P.name = nm; P.look = Object.assign({}, o.look); P.av = o.look.bg; P.cc = o.cc;
    var first = !P.created;
    P.created = true; this.save();
    var moreTopics = first || this.afterTutEdit || this.startEditing; this.afterTutEdit = false;
    this.setState({ ob: Object.assign({}, o, { open: false }), interests: moreTopics ? (P.favs || []).slice() : this.state.interests, start: this.startEditing && !P.tutDone ? true : this.state.start });
    if (this.startEditing) { this.startEditing = false; this.setState({ interests: null }); }
    else if (moreTopics) this.toast('Saved. Now pick the topics you like.');
  }
  copyInvite() {
    this.sfx('copy'); var self = this, text = 'Join me in DUELBOLT! Use my invite code ' + this.prof.invite.code + ' and we both get 250 coins.';
    var done = function (ok) { self.setState({ inviteCopied: ok ? 'ok' : 'fail' }); self.later(function () { self.setState({ inviteCopied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  simInvite() {
    var P = this.prof;
    if (P.invite.joined) return;
    P.invite.joined = true; P.coins += 250; this.save(); this.snd('full'); this.sfx('coins'); this.toast('Simulated: a friend joined. +250 coins for both of you!');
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
    if (live && this.srv) { var selfX = this, srcX = this.source, lvX = this.netLeave(true); if (lvX) lvX.then(function (r) { selfX.srvQuit(r, srcX); }, function () { }); }
    if (live && this.source === 'online') { this.toast(CFG.rules.exitLp ? 'Left early. Counted as a loss (−' + CFG.rules.exitLp + ' league points).' : 'Left early. Counted as a loss.'); }
    if (live && this.source === 'cup') this.cupForfeit();
    this.stopTune();
    if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup', exit: false }); return; } this.goHome(); }
  openRoom() { if (this.noLive()) return; var r = Object.assign({}, this.state.room, { copied: '', joinMsg: '', k: this.state.room.k + 1 }); this.setState({ screen: 'room', room: r }); if (!this.room) this.roomMake(); }
  setRoom(patch) { this.setState({ room: Object.assign({}, this.state.room, patch) }); }
  roomHostTab() { this.setRoom({ tab: 'host' }); }
  roomJoinTab() { this.setRoom({ tab: 'join', joinMsg: '' }); }
  newCode() { this.snd('deal'); this.roomMake(); }
  copyRoom() {
    if (!this.room && !this.preview) return; this.sfx('copy'); var self = this, text = 'Join my DUELBOLT room! Code: ' + this.state.room.code;
    var done = function (ok) { self.setRoom({ copied: ok ? 'ok' : 'fail' }); self.later(function () { self.setRoom({ copied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  onCode(e) { var v = String(e && e.target ? e.target.value : '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 7); this.setRoom({ joinCode: v, joinMsg: '' }); }
  codeKey(e) { if (e && (e.key === 'Enter' || e.keyCode === 13)) { if (e.preventDefault) e.preventDefault(); this.tryJoin(); } }
  tryJoin(e) {
    if (e && e.preventDefault) e.preventDefault();
    var raw = this.state.room.joinCode; try { var ce = document.getElementById('tw-code'); if (ce && ce.value) raw = ce.value; } catch (x) { }
    var c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length < 6) { this.setRoom({ joinMsg: 'Enter the full six-character code, e.g. K7Q-2MX.' }); return; }
    var self = this; if (this.preview || this.isBusy('join')) return; this.load('join', 6000);
    this.netWhenReady(function () { net.mm({ action: 'room_join', code: c }).then(function (r) { self.roomDrop(); self.roomSet(r, false, { joinMsg: 'You are in. The game starts when the host starts it.' }); self.snd('join'); },
      function (e) { self.setRoom({ joinMsg: (e && e.message) || 'Something went wrong. Try again.' }); }); });
  }

  /* ---------- view ---------- */
  renderVals() {
    if (this.au) this.syncMusic();
    var S = this.state, g = this.g, self = this, m = this.motionOn(), now = this.now(), P = this.prof;
    var V = {}, xm = S.mode === 'extreme', EV = this.events(), lg = this.league(), li = levelInfo(P.xp);
    var mp = this.meProfile();
    var gT = g ? topicById(g.tid) : null, gAct = g && S.screen === 'game' ? (g.kind === 'quiz' && g.phase === 'reveal' ? (g.last[0] > 0 ? 'teal' : 'coral') : HUE_CC[gT.hue]) : 'coral';
    V.rootCls = 'tw on-' + S.screen + (m ? '' : ' no-motion') + ' act-' + gAct + '' + (xm ? ' xm' : '') +
      ' bk-' + P.eq.back + ' tb-' + P.eq.table + (this.isLight() ? ' light' : '') + (S.cb ? ' cb' : '') + (this.slowmo ? ' slowmo' : '') + (this.chaos && S.screen === 'game' ? ' chaos' : '');
    V.partCls = 'snow ' + (TABLE_PARTS[P.eq.table] || ''); V.snow = !!TABLE_PARTS[P.eq.table] && m; V.snowFlakes = V.snow ? SNOW : [];
    V.isHub = S.screen === 'hub'; V.isGame = S.screen === 'game' && !!g; V.isRoom = S.screen === 'room'; V.isLobby = S.screen === 'lobby' && !!this.lobby; V.isCup = S.screen === 'cup' && !!this.cup;
    V.isExtreme = xm; V.isClassic = !xm;
    V.soundOn = !!S.sound; V.audioAny = !!(S.sound || S.music); V.soundD = V.audioAny ? IC.soundOn : IC.soundOff;
    V.soundText = V.audioAny ? 'Mute sound and music' : 'Turn sound and music on'; V.soundShort = V.audioAny ? 'Sound on' : 'Muted'; V.audioPressed = V.audioAny ? 'true' : 'false';
    V.motionOnFlag = m; V.hapticsOn = !!S.haptics;
    V.soundTogCls = 'tog' + (V.audioAny ? ' on' : ''); V.soundBtnCls = 'ibtn' + (V.audioAny ? '' : ' off');
    this.H.forEach(function (k) { V[k] = self[k]; });
    V.openLobby = function () { self.openLobby(false); };

    // me
    V.me = { name: mp.name, initial: mp.initial, avCls: mp.av, flag: mp.flag, country: mp.country, level: li.level, xpPct: li.pct, xpLabel: li.into + ' / ' + li.need + ' XP to Level ' + (li.level + 1),
      coins: fmtNum(P.coins), streak: P.streak.count, leagueName: lg.n, aria: mp.name + ', Level ' + li.level + '. Open profile', streakAria: P.streak.count + '-day streak. Open quests', coinsAria: P.coins + ' coins. Open shop' };

    // nav
    var qClaim = P.quests.list.some(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && !q.claimed && q.progress >= d.goal; });
    var mkTab = function (t) { var on = S.tab === t[0] || (t[0] === 'play' && (S.tab === 'quests' || S.tab === 'shop')); return { id: t[0], label: t[1], d: t[2], cls: 'nav-b' + (on ? ' on' : ''), current: on ? 'page' : 'false', dot: t[0] === 'play' && (qClaim || (P.ch || []).some(function (c) { return c.state === 'play' && topicById(c.tid); })), go: function () { self.goTab(t[0]); } }; };
    V.tabsL = [['play', 'Home', NAV_IC.home], ['topics', 'Topics', NAV_IC.topics]].map(mkTab);
    V.tabsR = [['ranks', 'Ranks', NAV_IC.ranks], ['profile', 'Profile', NAV_IC.profile]].map(mkTab);
    V.tabs = V.tabsL.concat(V.tabsR);
    V.tabTopics = S.tab === 'topics' && !S.topic; V.tabPlay = S.tab === 'play'; V.tabQuests = S.tab === 'quests'; V.tabRanks = S.tab === 'ranks'; V.tabShop = S.tab === 'shop'; V.tabProfile = S.tab === 'profile';

    // play tab
    V.mClassicCls = 'mode' + (xm ? '' : ' on'); V.mExtremeCls = 'mode xmode' + (xm ? ' on' : '');
    V.homeCards = [{ pos: 'd1', c: qCard('coral', '?') }, { pos: 'd2', c: qCard('amber', 'B') }, { pos: 'd3', c: qCard('teal', 'A') }, { pos: 'd4', c: qCard('violet', '?') }];
    var evs = [];
    var toFri = (5 - EV.dow + 7) % 7 || 7;
    evs.push({ cls: 'ev ev-chaos' + (EV.chaosLive ? ' live' : ''), live: EV.chaosLive, kicker: 'Weekend', title: 'Speed Weekend', sub: CFG.events.chaosTimer + ' seconds a question, double XP', cta: EV.chaosLive ? 'Play now' : 'Back on Friday', go: function () { if (EV.chaosLive) self.openLobby(true); else self.toast('Speed Weekend runs Friday to Sunday.'); } });
    evs.push({ cls: 'ev ev-cup' + (EV.cupLive ? ' live' : ''), live: EV.cupLive, kicker: 'Sat 20:00', title: 'Saturday Quiz Cup', sub: 'Four at a table. Win ' + CFG.econ.cupCoins + ' coins.', cta: EV.cupLive ? 'Enter the cup' : 'Practice the cup', go: function () { self.openCup(); } });
    evs.push({ cls: 'ev ev-season ' + lg.cls, live: false, kicker: 'This week', title: lg.n + ' league', sub: 'Resets in ' + fmtLeft(weekEndAt(now) - now), cta: 'View ranks', go: function () { self.goTab('ranks'); } });
    /* v5f: the December card: Volt in a beanie, a snowman and falling snow; the button says what happens next */
    if (EV.holiday === 'winter') { var wOwn = P.owned.table.indexOf('winter') >= 0, wOn = wOwn && P.eq.table === 'winter', wLeft = Math.max(1, 32 - new Date(now).getDate()), wDays = wLeft === 1 ? 'Last day!' : wLeft + ' days left';
      evs.unshift({ cls: 'ev ev-winter ev-xmas live' + (wOn ? ' on' : ''), live: true, xmas: true, art: voltWinter(), kicker: wOn ? 'Winter table on' : 'Free in December', title: wOn ? 'Snow day duels' : 'Let it snow!', sub: wOn ? 'Snow falls on your duel table until 31 December.' : (wOwn ? 'Your snowy duel table is waiting. ' : 'A snowy duel table, free for everyone. ') + wDays, cta: wOn ? 'Play a duel' : wOwn ? 'Put it on' : 'Get it free', go: function () { if (wOn) self.openPicker(); else self.claimHoliday('winter'); } }); }
    if (EV.holiday === 'summer') evs.unshift({ cls: 'ev ev-summer live', live: true, kicker: 'June', title: 'Summer theme', sub: 'A free sunny theme all month', cta: P.owned.table.indexOf('summer') >= 0 ? 'Equip' : 'Claim free theme', go: function () { self.claimHoliday('summer'); } });
    if (EV.holiday === 'valentine') evs.unshift({ cls: 'ev ev-valentine live', live: true, kicker: 'Valentine’s week', title: 'Play for Two', sub: 'Duels with a friend give double XP', cta: 'Challenge a friend', go: function () { self.openChallenge(); } });
    /* themed events stored on the server (double XP, double coins, a topic bonus); the server applies them to the rewards */
    ((!this.preview && this.wk && this.wk.events) || []).forEach(function (e) { var et = e.topic_id ? topicById(e.topic_id) : null, mu = '\u00d7' + (+e.mult || 2); if (e.kind === 'topic' && !et) return;
      evs.unshift({ cls: 'ev ev-chaos live', live: true, kicker: 'Ends in ' + fmtLeft(Date.parse(e.ends_at) - now), title: e.title, sub: e.kind === 'topic' ? et.name + ' gives ' + mu + ' XP' : e.kind === 'coins' ? mu + ' coins for every game' : mu + ' XP for every game', cta: 'Play now', go: function () { if (et) self.openTopic(et.id); else self.openLobby(false); } }); });
    var noTopics = !this.preview && !this.liveTopics().length;
    if (noTopics) evs = evs.filter(function (e) { return /ev-season|ev-winter|ev-summer/.test(e.cls); });
    V.events = evs; V.noTopics = noTopics; V.hasHero = !noTopics;
    // topics on the Play tab
    var liveT = this.liveTopics(), tod = this.topicOfDay(), favs = P.favs || [], spons = CFG.topics.sponsor || {};
    var tView = function (t) { var xp = (P.tx || {})[t.id] || 0, lv = tLvl(xp), lo = Math.pow(lv - 1, 2) * 40, hi = Math.pow(lv, 2) * 40, cc = tColor(t.id);
      return { id: t.id, name: t.name, d: TOPIC_ICON[t.ic], cls: 'tcard tc-' + cc + (t.id === tod ? ' tod' : ''), lvl: 'Mastery ' + lv, pct: Math.min(100, Math.round(100 * (xp - lo) / (hi - lo))), audio: !!t.audio, tod: t.id === tod, fav: favs.indexOf(t.id) >= 0, sponsored: !!(spons[t.id] && spons[t.id].name), sponsor: spons[t.id] && spons[t.id].name ? 'Sponsored by ' + spons[t.id].name : '', open: function () { self.openTopic(t.id); } }; };
    var ordered = liveT.slice().sort(function (a, b) { var fa = favs.indexOf(a.id) >= 0 ? 0 : 1, fb = favs.indexOf(b.id) >= 0 ? 0 : 1; if (a.id === tod) return -1; if (b.id === tod) return 1; return fa - fb; });
    V.topics = ordered.slice(0, S.allTopics ? 99 : 8).map(tView); V.topicsMore = ordered.length > 8; V.topicsMoreLabel = S.allTopics ? 'Show fewer' : 'All ' + ordered.length + ' topics';
    // home: followed topics + quest card
    var qDone = P.quests.list.filter(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && q.progress >= d.goal; }).length;
    V.events.unshift({ cls: 'ev ev-quests' + (qClaim ? ' live' : ''), live: qClaim, kicker: 'Daily quests', title: qDone + ' of 3 done', sub: (P.streak.count ? P.streak.count + '-day streak' : 'Play today to start a streak'), cta: qClaim ? 'Claim rewards' : 'Open quests', go: function () { self.goTab('quests'); } });
    // topics tab
    var tq = String(S.tq || '').trim().toLowerCase(), cats = [], card = function (t) { var v = tView(t); v.illu = illuView(t.id); v.count = v.lvl; v.cls = 'tbig ' + tcls(t.id) + (t.id === tod ? ' tod' : '') + (Math.max.apply(null, t.name.split(/\s+/).map(function (w) { return w.length; })) >= 10 ? ' long' : t.name.length > 18 ? ' long' : ''); return v; };
    var hid = this.heroId(), ht = topicById(hid) || { id: '', name: '', audio: false }, hv = ht.id ? tView(ht) : { pct: 0 };
    V.hero = { name: ht.name, illu: illuView(hid), cls: 'hero ' + tcls(hid), tod: hid === tod, kicker: P.lastT === hid ? 'Play again' + (hid === tod ? ', ×' + CFG.econ.topicDayMult + ' XP today' : '') : hid === tod ? 'Topic of the day, ×' + CFG.econ.topicDayMult + ' XP' : 'Start here', sub: ht.audio ? 'Name the tune, ' + CFG.rules.audioSec + ' s each' : P.lastT === hid && P.lastMode === 'extreme' ? 'Floor duel, ' + CFG.rules.floorSec + '\u00a0s clock' : CFG.rules.rounds + ' questions', pct: hv.pct };
    V.homeTopics = ordered.filter(function (t) { return (favs.indexOf(t.id) >= 0 || t.id === tod) && t.id !== hid; }).slice(0, 8).map(card);
    var NEW_IDS = ['flags', 'rivers', 'islands', 'mountains', 'usstates', 'landmarks', 'chemistry', 'physics', 'dinosaurs', 'weather', 'math', 'oceans', 'birds', 'plants', 'pets', 'tennis', 'basketball', 'f1', 'winter', 'cycling', 'animated', 'heroes', 'sitcoms', 'rock', 'hiphop', 'eurovision', 'instruments', 'egypt', 'rome', 'ww2', 'explorers', 'coffee', 'cars', 'fashion', 'desserts', 'myth', 'architecture', 'boardgames', 'chess', 'internet']; NEW_IDS = NEW_IDS.concat(TOPICS.filter(function (t) { return t.custom; }).map(function (t) { return t.id; }));
    var hcard = function (t) { var v = card(t); v.isNew = NEW_IDS.indexOf(t.id) >= 0 && !v.tod; return v; }, dn0 = dayNum(this.now());
    var rot = function (arr, k) { return arr.length ? arr.slice(k % arr.length).concat(arr.slice(0, k % arr.length)) : arr; };
    var row = function (title, sub, list, more, add) { /* v5c: every row is full: at least 8 topics, then a tile to all topics */
      var L = list.slice(), seenR = {}; L.forEach(function (t) { seenR[t.id] = 1; });
      if (!add) rot(liveT, dn0 + title.length).forEach(function (t) { if (L.length < 8 && !seenR[t.id]) { seenR[t.id] = 1; L.push(t); } });
      return { title: title, sub: sub || '', hasSub: false, items: L.map(hcard), hasMore: !!more, more: more || null, addTile: !noTopics, addLabel: add ? 'Add topics' : 'All topics' }; };
    var mineT = ordered.filter(function (t) { return (favs.indexOf(t.id) >= 0 || t.id === tod) && t.id !== hid; });
    var popT = liveT.slice().sort(function (a, b) { return topicPlays(b.id) - topicPlays(a.id); }).slice(0, 12);
    var lastTopic = P.lastT ? topicById(P.lastT) : null, sameCat = lastTopic ? liveT.filter(function (t) { return t.cat === lastTopic.cat && t.id !== lastTopic.id && favs.indexOf(t.id) < 0; }) : [];
    var newT = rot(liveT.filter(function (t) { return NEW_IDS.indexOf(t.id) >= 0; }), dn0 * 3).slice(0, 12);
    V.homeRowsA = noTopics ? [] : [row('Your topics', '', mineT.slice(0, 8), null, true)];
    // Daily Duel: the same questions for everyone today
    var DI = this.dailyInfo(), PD = P.daily && DI && P.daily.key === DI.key ? P.daily : null, mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dnow = new Date(this.now());
    V.hasDaily = !!DI;
    if (DI) { var dstreak = PD ? PD.streak : (P.daily && P.daily.key === (function (t) { var d = new Date(t - 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); })(this.now()) ? P.daily.streak : 0);
      V.daily = { cls: 'daily ' + tcls(DI.tid) + (PD ? ' done' : ''), illu: illuView(DI.tid), kicker: 'Daily Duel', topic: DI.topic, done: !!PD, todo: !PD,
        title: PD ? (PD.rank ? '#' + PD.rank.toLocaleString('en-US') + ' of ' + (PD.total || 1).toLocaleString('en-US') : 'Done for today') : DI.topic,
        sub: PD ? (PD.hits != null ? PD.hits + ' right in ' + DI.topic + (PD.rival ? (PD.won ? '. You beat ' + PD.rival + '.' : '. ' + PD.rival + ' won.') : '.') : 'Played today.') : 'Same ' + DI.n + ' questions for everyone today.' + (DI.top ? ' ' + DI.top.name + ' got ' + DI.top.hits + ' right.' : ''),
        meta: (PD ? 'New questions in ' : 'Ends in ') + DI.leftLabel, players: '', streak: dstreak > 0 ? dstreak + '-day streak' : '', hasStreak: dstreak > 0, cta: 'Play today’s duel' }; }
    // Playing now: friends first, then players in your topics (simulated until the server exists)
    var hourK = Math.floor(this.now() / 6e5), favL = (favs.length ? favs : liveT.map(function (t) { return t.id; })).filter(function (id) { return topicById(id) && !topicById(id).audio; }), seenN = {}, liveL = [];
    (P.friends || []).forEach(function (f) { if (self.isOnline(f.name)) liveL.push({ user: f.name, cc: f.cc || 'XX', friend: true }); });
    WORLD.forEach(function (w) { if ((hashStr(w.user + '|' + hourK) % 3) === 0) liveL.push({ user: w.user, cc: w.cc, friend: false }); });
    V.liveNow = liveL.filter(function (x) { if (seenN[x.user]) return false; seenN[x.user] = 1; return true; }).slice(0, 10).map(function (x) { var hh = hashStr(x.user + '|' + hourK), tid = favL.length ? favL[hh % favL.length] : hid, tt = topicById(tid), lk = lookFromSeed(x.user), qn = 1 + (hh >>> 3) % 7;
      return { name: x.user, look: lk, avCls: AVS[lk.bg], flag: FLAGS[x.cc] || '', hasFlag: !!FLAGS[x.cc], cls: 'lv-i' + (x.friend ? ' fr' : ''), tag: x.friend ? 'Friend' : '', isFriend: x.friend, topic: tt ? tt.name : '', status: (hh >>> 5) % 3 === 0 ? 'Just finished, ' + (3 + (hh >>> 7) % 5) + ' right' : 'Question ' + qn + ' of 7', go: function () { self.challengeFriend({ name: x.user, cc: x.cc }, tid); } }; });
    /* live: real players in a game now or a moment ago, from the server (people you follow first) */
    if (!this.preview) V.liveNow = (this.liveRows || []).filter(function (x) { return topicById(x.topic_id); }).slice(0, 10).map(function (x) { var lk = x.look && Object.keys(x.look).length ? Object.assign({}, newProfile().look, x.look) : lookFromSeed(x.username), tt = topicById(x.topic_id);
      return { name: x.username, look: lk, avCls: AVS[lk.bg] || AVS[1], flag: FLAGS[x.country] || '', hasFlag: !!FLAGS[x.country], cls: 'lv-i' + (x.is_friend ? ' fr' : ''), tag: x.is_friend ? 'Friend' : '', isFriend: !!x.is_friend, topic: tt.name, status: x.live ? 'Question ' + (x.q || 1) + ' of ' + (CFG.rules.rounds || 7) : 'Just finished, ' + (x.hits || 0) + ' right', go: function () { self.challengeFriend({ name: x.username, cc: x.country, pid: x.profile_id }, x.topic_id); } }; });
    /* v5c: a short "Playing now" is topped up with players who played a moment ago; Challenge starts a duel in that topic */
    if (V.liveNow.length < 6 && liveT.length) { var haveL = {}; V.liveNow.forEach(function (x) { haveL[x.name] = 1; });
      WORLD.filter(function (w) { return !haveL[w.user]; }).sort(function (a, b) { return hashStr(a.user + '|' + hourK) - hashStr(b.user + '|' + hourK); }).slice(0, 6 - V.liveNow.length).forEach(function (w) {
        var hh = hashStr(w.user + '|' + hourK), tt = liveT[hh % liveT.length], lk = lookFromSeed(w.user);
        V.liveNow.push({ name: w.user, look: lk, avCls: AVS[lk.bg] || AVS[1], flag: FLAGS[w.cc] || '', hasFlag: !!FLAGS[w.cc], cls: 'lv-i', tag: '', isFriend: false, topic: tt.name, status: 'Played ' + (2 + (hh >>> 4) % 40) + ' min ago', go: function () { if (self.noLive()) return; self.snd('deal'); self.openLobby(false, tt.id); } }); }); }
    V.hasLive = V.liveNow.length > 0;

    var pickIds = (CFG.topics.picks && CFG.topics.picks.length ? CFG.topics.picks : EDITOR_PICKS).concat(TOPICS.filter(function (t) { return t.custom; }).map(function (t) { return t.id; }));
    var picksT = rot(liveT.filter(function (t) { return pickIds.indexOf(t.id) >= 0 && favs.indexOf(t.id) < 0 && t.id !== hid; }), dn0 * 2).slice(0, 6);
    var usedR = {}; usedR[hid] = 1; (mineT.length >= 3 ? mineT.slice(0, 8) : []).forEach(function (t) { usedR[t.id] = 1; });
    var fresh = function (list, k) { var out = list.filter(function (t) { return !usedR[t.id]; }).slice(0, k); out.forEach(function (t) { usedR[t.id] = 1; }); return out; };
    var trendT = fresh(rot(popT, Math.floor(dn0 / 7)), 8), becT = lastTopic ? fresh(sameCat, 8) : [], newR = fresh(newT, 8), pickR = fresh(picksT.concat(rot(liveT, dn0)), 6);
    /* v5c: Trending and New sit right under the Daily Duel; Your topics only once there are 3+ */
    V.homeRowsA = [];
    if (trendT.length) V.homeRowsA.push(row('Trending this week', 'Most played by everyone right now', trendT, this.goTopics));
    if (newR.length) V.homeRowsA.push(row('New in DUELBOLT', '', newR, this.goTopics));
    if (!noTopics && mineT.length >= 3) V.homeRowsA.push(row('Your topics', '', mineT.slice(0, 8), null, true));
    V.homeRowsB = [];
    if (becT.length >= 2) V.homeRowsB.push(row('Because you played ' + lastTopic.name, 'More from ' + lastTopic.cat, becT, this.goTopics));
    if (pickR.length) V.homeRowsB.push(row('Editor’s picks', 'Chosen by the DUELBOLT team, new every day', pickR, this.goTopics));
    /* every category as its own row, so the whole catalogue is visible from Home (v5) */
    var catsH = {}; liveT.forEach(function (t) { if (!t.audio || true) (catsH[t.cat] = catsH[t.cat] || []).push(t); });
    Object.keys(catsH).sort(function (a, b) { return catsH[b].length - catsH[a].length || (a < b ? -1 : 1); }).forEach(function (c) { V.homeRowsB.push(row(c, catsH[c].length + ' topics', rot(catsH[c], dn0), function () { self.goTopics(); })); });
    // one spotlight instead of a wall of cards: live event > claimable quests > Floor duel intro > next event
    var live1 = evs.filter(function (e) { return e.live && !/ev-season|ev-quests/.test(e.cls); })[0], qEv = evs.filter(function (e) { return /ev-quests/.test(e.cls); })[0];
    var floorNew = !((P.stats && P.stats.floor) || 0) && !((P.tx && Object.keys(P.tx).length === 0));
    var floorEv = { cls: 'ev ev-floor', live: false, kicker: 'Try this', title: 'Floor duel', sub: 'Each player has a ' + CFG.rules.floorSec + '-second clock. A right answer passes the turn. First clock to zero loses.', cta: 'Play Floor duel', go: function () { self.setState({ mode: 'extreme' }); self.openLobby(false, self.heroId()); } };
    var next1 = evs.filter(function (e) { return /ev-cup|ev-chaos/.test(e.cls); })[0];
    V.spot = noTopics ? qEv : live1 || (qEv && qEv.live ? qEv : null) || (floorNew ? floorEv : null) || next1 || qEv; V.hasSpot = !!V.spot;
    if (V.spot && V.spot.xmas) { V.spot = Object.assign({}, V.spot, { cls: V.spot.cls + ' ev-big', snow: SNOW_FLAKES }); }
    // challenges (async, simulated until the server exists)
    var CH = (P.ch || []).filter(function (c) { return topicById(c.tid); }).slice(0, 4);
    V.chItems = CH.map(function (c) { var tn = topicById(c.tid).name, w = WORLD.filter(function (x) { return x.user === c.friend; })[0], lk = c.look && Object.keys(c.look).length ? Object.assign({}, newProfile().look, c.look) : lookFromSeed(c.friend);
      var o = { name: c.friend, look: lk, avCls: AVS[lk.bg] || AVS[1], flag: FLAGS[c.cc] || '', hasFlag: !!FLAGS[c.cc], topic: tn, cls: 'chi ch-' + c.state + (c.res ? ' r-' + c.res : ''), go: null, label: '', sub: '', hasGo: false, hasX: c.state === 'done', x: function () { self.chDismiss(c); }, hasMore: !!c.pid && !self.preview, more: function () { self.openPlayer({ name: c.friend, cc: c.cc, pid: c.pid, look: lk }, 'challenge'); } };
      if (c.state === 'play') { o.sub = c.dir === 'in' ? 'Challenged you in ' + tn : 'Your turn in ' + tn; o.label = 'Play'; o.hasGo = true; o.go = function () { self.playChallenge(c); }; o.cls += ' turn'; }
      else if (c.state === 'wait') { o.sub = (c.link ? 'Link sent, ' : 'Waiting for them, ') + 'you got ' + (c.me ? c.me.h : 0) + ' right'; if (c.link && !self.preview) { o.label = 'Send link'; o.hasGo = true; o.go = function () { self.chSend(c); }; } }
      else { o.sub = (c.res === 'won' ? 'You won ' : c.res === 'lost' ? 'They won ' : 'Draw ') + (c.me ? c.me.h : 0) + ' : ' + (c.them ? c.them.h : 0) + ' in ' + tn; o.label = 'Rematch'; o.hasGo = true; o.go = function () { self.chRematch(c); }; }
      return o; });
    V.hasCh = V.chItems.length > 0; V.chTurn = CH.filter(function (c) { return c.state === 'play'; }).length; V.chTitle = V.chTurn ? 'Your turn' : 'Challenges';
    /* v5d: Volt greets on Home with the one thing worth doing now (a challenge, the streak, the Daily Duel, or just a duel) */
    var dnH = dayNum(this.now()), stH = P.streak || { count: 0, last: -1 }, turnC = CH.filter(function (c) { return c.state === 'play'; })[0], DIh = this.dailyInfo(), dlTodo = !!DIh && !(P.daily && P.daily.key === DIh.key && P.daily.done);
    var hrH = new Date(this.now()).getHours(), hiW = hrH < 5 ? 'Still up' : hrH < 12 ? 'Good morning' : hrH < 18 ? 'Hi' : 'Good evening', nmH = P.name ? ', ' + P.name : '';
    var hvWeek = stH.count >= 1 ? streakWeek(stH, this.now()) : null;
    if (noTopics) V.homeVolt = null;
    else if (turnC) V.homeVolt = { mood: 'wow', prop: 'vs', title: turnC.friend + ' is waiting for you!', text: 'Your turn in ' + topicById(turnC.tid).name + '. Same 7 questions.', cta: 'Play', go: function () { self.playChallenge(turnC); } };
    else if (stH.count >= 1 && stH.last === dnH - 1) V.homeVolt = { mood: 'sad', prop: 'flame', title: 'Don\u2019t lose your ' + stH.count + '-day streak!', text: 'One duel today keeps it alive.', cta: 'Play', go: function () { self.heroPlay(); } };
    else if (dlTodo) V.homeVolt = { mood: 'happy', prop: 'calendar', title: hiW + nmH + '!', text: 'Today\u2019s Daily Duel: ' + DIh.topic + '. Ready?', cta: 'Play', go: function () { self.playDaily(); } };
    else V.homeVolt = { mood: 'happy', prop: stH.count >= 2 ? 'flame' : 'trophy', title: stH.count >= 2 ? stH.count + '-day streak. Nice!' : hiW + nmH + '!', text: 'Ready for another duel?', cta: 'Play', go: function () { self.heroPlay(); } };
    if (V.homeVolt && hvWeek) { V.homeVolt.week = hvWeek; V.homeVolt.hasWeek = true; }
    V.homeTopicsN = V.homeTopics.length;
    var pk = function (t) { var v = tView(t); v.illu = illuView(t.id); v.cls = 'pk-row ' + tcls(t.id); v.go = function () { self.pickTopic(t.id); }; return v; };
    V.showPicker = !!S.picker && S.screen === 'hub'; V.pickRandCls = 'pk-row pk-rand' + (S.pickSpin ? ' spinning' : '');
    V.pickMine = ordered.filter(function (t) { return favs.indexOf(t.id) >= 0 || t.id === tod; }).slice(0, 10).map(pk);
    V.pickPop = this.popularIds().filter(function (id) { return favs.indexOf(id) < 0 && id !== tod; }).slice(0, 4).map(topicById).map(pk); V.hasPickPop = V.pickPop.length > 0;
    if (!tq) cats.push({ name: 'Popular', sub: '', count: 8, items: (function (ids) { liveT.forEach(function (t) { if (ids.length < 8 && ids.indexOf(t.id) < 0) ids.push(t.id); }); return ids; })(this.popularIds().slice()).map(topicById).filter(Boolean).map(card), play: function () { self.playCategory('Popular'); } });
    liveT.forEach(function (t) { if (tq && (t.name + ' ' + t.cat).toLowerCase().indexOf(tq) < 0) return; var c = cats.filter(function (x) { return x.name === t.cat; })[0]; if (!c) cats.push(c = { name: t.cat, sub: '', count: 0, items: [], play: function () { self.playCategory(t.cat); } }); c.items.push(card(t)); c.count++; });
    V.tcats = cats; V.tq = S.tq || ''; V.hasTq = !!S.tq; V.noTopicHits = !cats.length; V.topicTotal = liveT.length;
    var TR = this.tours(); V.isTopicsList = S.topicsTab !== 'tours'; V.isTours = S.topicsTab === 'tours';
    V.topicsTabs = [['topics', 'Topics', 'tabTopicsList'], ['tours', 'Tournaments (' + TR.length + ')', 'tabTours']].map(function (x) { return { label: x[1], on: S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours'), cls: 'seg-b' + ((S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours')) ? ' on' : ''), go: self[x[2]] }; });
    V.tours = TR.map(function (T) { var t = topicById(T.tid); return { name: T.name, illu: illuView(T.tid), cls: 'tour ' + tcls(t.id), ends: 'Ends in ' + fmtLeft(T.ends), players: '', prize: T.prize + ' coins for the top 10', best: T.best ? 'Your best: ' + T.best + ' points (#' + fmtNum(T.rank) + ')' : 'Not played yet', hasBest: !!T.best, play: function () { self.playTour(T); } }; });
    // interests (first launch)
    V.hasInterests = !!S.interests && S.screen === 'hub' && !S.ob.open; var II = S.interests || [];
    V.intN = II.length; V.intCant = II.length < 1; V.intLabel = II.length < 1 ? 'Pick at least one' : 'Follow ' + II.length + (II.length === 1 ? ' topic' : ' topics');
    V.interestTiles = liveT.map(function (t) { var on = II.indexOf(t.id) >= 0; return { name: t.name, cat: t.cat, illu: illuView(t.id), on: on, cls: 'itile ' + tcls(t.id) + (on ? ' on' : ''), pick: function () { self.toggleInterest(t.id); } }; });
    var tsT = S.topic ? topicById(S.topic) : null; V.hasTopic = !!tsT && S.screen === 'hub';
    if (tsT) { var tv = tView(tsT); V.ts = Object.assign(tv, { cat: tsT.cat, desc: tsT.cat, playTitle: tsT.audio ? 'Play' : 'Play Duel', playSub: tsT.audio ? 'Hear a tune, name it. ' + CFG.rules.audioSec + ' s each.' : Math.min(CFG.rules.rounds, qCount(tsT.id)) + ' questions \u00b7 ' + CFG.rules.qSec + '\u00a0s each', floorSub: CFG.rules.floorSec + '\u00a0s on each clock', canFloor: !tsT.audio, best: P.best && P.best[tsT.id] ? 'Best: ' + P.best[tsT.id] + ' points' : 'Not played yet', count: qCount(tsT.id) + ' questions', xp: fmtNum((P.tx || {})[tsT.id] || 0) + ' XP', favLabel: tv.fav ? 'Following' : 'Follow topic', favCls: 'btn btn-s btn-sm' + (tv.fav ? ' on' : ''), todNote: tv.tod ? 'Topic of the day, ×' + CFG.econ.topicDayMult + ' XP' : '' }); }
    else V.ts = {};
    if (tsT) {
      var doneN = ((P.done || {})[tsT.id] || []).length, totalN = qCount(tsT.id);
      V.ts.illu = illuView(tsT.id); V.ts.bigCls = 'tp-art ' + tcls(tsT.id); V.ts.followers = fmtNum(topicFollowers(tsT.id) + (V.ts.fav ? 1 : 0)); V.ts.qcount = fmtNum((P.tx || {})[tsT.id] || 0); V.ts.lvlN = tLvl((P.tx || {})[tsT.id]);
      if (!this.topicSp || this.topicSp.tid !== tsT.id) this.topicSp = { tid: tsT.id, f: CFG.ads.enabled ? this.fillFor('topic', tsT.id) : null }; var tspF = this.topicSp.f; if (tspF) { V.ts.sponsored = true; V.ts.sponsor = 'Presented by ' + (tspF.c.adv || 'our partner'); V.ts.spLogo = tspF.c.img || ''; V.ts.hasSpLogo = !!tspF.c.img; V.ts.spGo = function () { self.sponsorClick(tspF); }; }
      V.ts.donePct = totalN ? Math.min(100, Math.round(100 * doneN / totalN)) : 0; V.ts.doneLabel = V.ts.donePct + '% of ' + tsT.name; /* v5f: never the number of questions a topic has */
      var dNow = new Date(now), mIdx = dNow.getFullYear() * 12 + dNow.getMonth(), per = S.tPeriod;
      /* rankings run by the week (Monday 00:00 UTC) */
      V.tr = { title: per === 'all' ? 'All time' : per === 'prev' ? 'Last week' : 'This week', left: per === 'week' ? 'Time left ' + fmtLeft(weekEndAt(now) - now) : per === 'prev' ? 'Final standings' : 'Since launch',
        prevLabel: per === 'all' ? 'This week' : per === 'prev' ? '' : 'Last week', hasPrev: per !== 'prev', nextLabel: per === 'prev' ? 'This week' : per === 'week' ? 'All time' : '', hasNext: per !== 'all',
        tabs: [['following', 'Following'], ['country', CC_NAME[P.cc] || 'Country'], ['global', 'Global']].map(function (x) { return { label: x[1], on: S.tBoard === x[0], cls: 'seg-b' + (S.tBoard === x[0] ? ' on' : ''), go: function () { if (S.tBoard !== x[0]) self.load('tboard', 450); self.setState({ tBoard: x[0] }); } }; }) };
      if (this.live()) {
        /* real rows from the server: world players look like everyone else */
        var tData = this.netBoard(tsT.id + '|' + S.tBoard + '|' + per, function () { return net.board(tsT.id, S.tBoard, per); }), tMe = (tData || []).filter(function (x) { return x.is_me; })[0];
        V.tr.loading = tData == null;
        V.trows = (tData || []).slice(0, 10).map(function (x) { var lkT = x.is_me ? P.look : x.look && Object.keys(x.look).length ? Object.assign({}, newProfile().look, x.look) : lookFromSeed(x.username); return { rank: x.rank, name: x.username + (x.is_me ? ' (you)' : ''), look: lkT, avCls: AVS[lkT.bg] || AVS[1], flag: FLAGS[x.country] || FLAGS.XX, xp: x.points >= 10000 ? (x.points / 1000).toFixed(1) + 'K' : fmtNum(x.points), cls: 'brow' + (x.is_me ? ' me' : '') + (x.rank <= 3 ? ' top' + x.rank : '') }; });
        V.trMine = !!tMe && !(tData || []).slice(0, 10).some(function (x) { return x.is_me; }); V.trMy = { rank: tMe ? tMe.rank : 0, xp: fmtNum(tMe ? tMe.points : 0) }; V.ts.rankN = tMe ? '#' + tMe.rank : '\u2013';
      } else {
  var rr = TW.rng(hashStr(tsT.id + S.tBoard + per) % 99999 + 1), rows = [], base = per === 'all' ? 60000 : 24000;
        var pool = S.tBoard === 'following' ? (P.friends.length ? P.friends.map(function (f) { return { user: f.name, cc: f.cc }; }) : FRIEND_NAMES.map(function (n) { return { user: n, cc: 'SI' }; })) : S.tBoard === 'country' ? SLO_NAMES.map(function (n) { return { user: n, cc: P.cc }; }) : WORLD;
        pool.slice(0, 14).forEach(function (w) { rows.push({ name: w.user, cc: w.cc, xp: Math.round(base * Math.pow(rr(), 2.2)) }); });
        var mineXp = per === 'all' ? (P.tx || {})[tsT.id] || 0 : per === 'prev' ? (P.txm || {})[(mIdx - 1) + ':' + tsT.id] || 0 : (P.txm || {})[mIdx + ':' + tsT.id] || 0;
        rows.push({ name: P.name, cc: P.cc, xp: mineXp, me: true }); rows.sort(function (a, b) { return b.xp - a.xp; });
        V.trows = rows.slice(0, 10).map(function (x, i) { return { rank: i + 1, name: x.name + (x.me ? ' (you)' : ''), look: x.me ? P.look : lookFromSeed(x.name), avCls: AVS[(x.me ? P.look : lookFromSeed(x.name)).bg], flag: FLAGS[x.cc] || FLAGS.XX, xp: x.xp >= 10000 ? (x.xp / 1000).toFixed(1) + 'K' : fmtNum(x.xp), cls: 'brow' + (x.me ? ' me' : '') + (i < 3 ? ' top' + (i + 1) : '') }; });
        var myI = rows.findIndex(function (x) { return x.me; }); V.trMine = myI >= 10; V.trMy = { rank: myI + 1, xp: fmtNum(mineXp) }; V.ts.rankN = mineXp > 0 ? '#' + (myI + 1) : '\u2013';
      }
      V.challengeList = P.friends.concat(P.recent.filter(function (r) { return !P.friends.some(function (f) { return f.name === r.name; }); }).slice(0, 4)).slice(0, 8).map(function (f) { var on = self.isOnline(f.name); return { name: f.name, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(f.name).bg], look: lookFromSeed(f.name), status: on ? 'Online' : 'Plays later', stCls: 'fr-st' + (on ? ' on' : ''), go: function () { self.challengeFriend(f); } }; });
      V.hasChallengeList = V.challengeList.length > 0; V.noChallengeList = !V.hasChallengeList; V.showChallenge = !!S.challenge;
      V.chCanFloor = !tsT.audio; V.chFloor = V.chCanFloor && !!S.chFloor; V.chDuel = !V.chFloor; V.chDuelCls = 'seg-b' + (V.chFloor ? '' : ' on'); V.chFloorCls = 'seg-b' + (V.chFloor ? ' on' : '');
    } else { V.trows = []; V.challengeList = []; V.showChallenge = false; V.tr = {}; }
    if (this.adBanner === undefined) this.adBanner = (CFG.ads.banner && CFG.ads.enabled) ? this.fillFor('banner') : null;
    if (S.under15) this.adBanner = null;
    var BF = this.adBanner; V.hasAdBanner = !!BF && !this.prof.noAds;
    V.bn = !BF ? {} : BF.src === 'direct' ? { isImg: true, img: BF.c.img, tag: 'Sponsored', label: 'Sponsored by ' + (BF.c.adv || 'partner') } : BF.src === 'google' ? { isG: true, tag: 'Ad', label: 'Google banner 320×50' + (BF.test ? ' · TEST MODE' : '') } : { isHouse: true, tag: 'DUELBOLT', label: 'New in the shop. Animated themes →' };
    V.hasAnnounce = !!(CFG.announce.on && CFG.announce.text); V.announce = CFG.announce.text; V.announceCls = 'announce an-' + (CFG.announce.kind || 'info');

    // quests tab
    var midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
    V.qs = { resetIn: fmtLeft(midnight - now), list: P.quests.list.map(function (q) {
      var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0] || { t: q.id, goal: 1, r: 0 }, full = q.progress >= d.goal;
      return { title: d.t, canStory: q.claimed || q.progress >= d.goal, story: function () { self.storyQuest(d.t); }, reward: '+' + d.r, pct: Math.round(100 * Math.min(q.progress, d.goal) / d.goal), progressLabel: Math.min(q.progress, d.goal) + ' / ' + d.goal, canClaim: full && !q.claimed, claimed: q.claimed, cls: 'quest' + (full ? ' full' : '') + (q.claimed ? ' claimed' : ''), claim: function () { self.claimQuest(q); } };
    }) };
    var STK = P.streak, dn = dayNum(now), playedToday = STK.last === dn;
    var week = streakWeek(STK, now);
    V.st = { voltMood: STK.count >= 2 ? 'happy' : STK.count === 1 ? 'wow' : 'sad', canStory: STK.count >= 2, count: STK.count, daysWord: STK.count === 1 ? 'day' : 'days', week: week,
      note: playedToday ? 'Today counts. See you tomorrow' : STK.count ? 'Play a game today to keep it' : 'Play a game to start a streak',
      freeze: STK.freezeWeek === weekNum(now) ? 'Your weekly freeze is used. Miss a day now and the streak resets.' : 'One free freeze per week: miss a single day and your streak survives.',
      miles: STREAK_MILES.map(function (ms) { var cl = STK.claimed.indexOf(ms.day) >= 0; return { day: ms.day, reward: rewardLabel(ms.r), canClaim: STK.count >= ms.day && !cl, claimed: cl, cls: 'ms' + (STK.count >= ms.day ? ' got' : ''), claim: function () { self.claimStreak(ms); } }; }) };
    var SX = P.season, tier = Math.floor(SX.xp / PASS_STEP);
    V.ss = { n: SX.n, daysLeft: this.seasonDaysLeft() + ' days left', tier: Math.min(tier, 10), tierPct: tier >= 10 ? 100 : Math.round(100 * (SX.xp % PASS_STEP) / PASS_STEP), tierXpLabel: tier >= 10 ? 'pass complete' : (SX.xp % PASS_STEP) + ' / ' + PASS_STEP + ' XP to next tier',
      tiers: PASS_FREE.map(function (r, i) { var cl = SX.claimed.indexOf(i) >= 0, got = i < tier; return { n: i + 1, free: rewardLabel(r), prem: 'Coming soon', canClaim: got && !cl, claimed: cl, cls: 'tier' + (got ? ' got' : ''), claim: function () { self.claimTier(i); } }; }) };

    // ranks tab
    var nextL = LEAGUES[LEAGUES.indexOf(lg) + 1];
    /* weekly promotion and relegation: enough points this week moves up a league on Monday 00:00 UTC, too few moves down */
    var lgUp = CFG.leagues.promote || 150, lgStay = CFG.leagues.stay || 50, lpW = SX.lp || 0, lgEnd = this.wk && this.wk.ends_at ? Date.parse(this.wk.ends_at) : weekEndAt(now);
    V.lg = { name: lg.n + ' league', cls: lg.cls, pct: Math.max(0, Math.min(100, Math.round(100 * lpW / lgUp))), left: 'Resets in ' + fmtLeft(lgEnd - now),
      sub: lpW >= lgUp ? (nextL ? lpW + ' league points this week. You move up to ' + nextL.n + ' on Monday.' : lpW + ' league points this week. You stay in the top league.') : lpW < lgStay && lg !== LEAGUES[0] ? lpW + ' league points this week. ' + (lgStay - lpW) + ' more to stay in ' + lg.n + '.' : nextL ? lpW + ' league points this week. ' + (lgUp - lpW) + ' more to move up to ' + nextL.n + '.' : lpW + ' league points this week. Top league.',
      ladder: LEAGUES.map(function (x) { return { name: x.n, min: '', cls: 'ld ' + x.cls + (x === lg ? ' on' : '') }; }) };
    V.lb2 = this.boardView(S.board, now);
    V.hof = this.hofView(now); V.hasHof = V.hof.length > 0;

    // shop tab
    var kinds = [['table', 'Themes'], ['fx', 'Win FX'], ['emote', 'Reactions']];
    V.shop = { tabs: kinds.map(function (k) { return { label: k[1], on: S.shopTab === k[0], cls: 'seg-b' + (S.shopTab === k[0] ? ' on' : ''), go: function () { self.setState({ shopTab: k[0] }); } }; }),
      items: CATALOG[S.shopTab].filter(function (it) { return !it.off; }).map(function (it) {
        var kind = S.shopTab, owned = P.owned[kind].indexOf(it.id) >= 0, eq = kind !== 'emote' && P.eq[kind] === it.id;
        var status, btn = '', can = false, dis = false, btnCls = 'btn btn-s btn-xs';
        if (eq) { status = 'Equipped'; }
        else if (owned) { status = 'Owned'; if (kind !== 'emote') { btn = 'Equip'; can = true; } }
        else if (it.locked) status = it.special;
        else if (it.price != null) { status = (it.lvl ? 'Level ' + it.lvl + ' or ' : '') + it.price + ' coins'; btn = 'Buy for ' + it.price; can = true; dis = P.coins < it.price; btnCls = 'btn btn-a btn-xs'; }
        else status = it.special;
        return { name: it.name || it.t, status: status, btn: btn, canAct: can, disabled: dis, btnCls: btnCls, isBack: kind === 'back', isTable: kind === 'table', isEmote: kind === 'emote', isFx: kind === 'fx', anim: !!it.anim,
          vcls: (kind === 'back' ? 'bk-' : kind === 'fx' ? 'fx-' : 'tb-') + it.id, cls: 'item' + (eq ? ' eq' : owned ? ' own' : '') + (it.locked ? ' lock' : '') + (it.anim ? ' anim' : ''), act: function () { self.shopAct(kind, it); }, pv: function () { self.sfx('open'); self.setState({ shopPv: { kind: kind, id: it.id } }); } };
      }) };
    var SPV = S.shopPv; V.hasShopPv = !!SPV;
    if (SPV) { var pit = CATALOG[SPV.kind].filter(function (x) { return x.id === SPV.id; })[0]; if (!pit) V.hasShopPv = false; else {
      var pOwned = P.owned[SPV.kind].indexOf(pit.id) >= 0, pEq = SPV.kind !== 'emote' && P.eq[SPV.kind] === pit.id, pv = { name: pit.name || pit.t, kindLabel: SPV.kind === 'table' ? 'Theme' : SPV.kind === 'fx' ? 'Win effect' : 'Reaction',
        stageCls: 'pv-stage tb-' + (SPV.kind === 'table' ? pit.id : P.eq.table), isFx: SPV.kind === 'fx', fxCls: 'pv-fx fx-' + (SPV.kind === 'fx' ? pit.id : 'confetti'), isEmote: SPV.kind === 'emote', emote: pit.t || pit.name, meO: { avCls: AVS[P.look.bg] || AVS[1], look: P.look }, look: lookFromSeed('aiko_rmx'), avCls: AVS[lookFromSeed('aiko_rmx').bg],
        close: function () { self.setState({ shopPv: null }); }, act: function () { self.shopAct(SPV.kind, pit); self.setState({ shopPv: null }); } };
      if (pEq) { pv.btn = 'Equipped'; pv.canAct = false; } else if (pOwned) { pv.btn = SPV.kind === 'emote' ? 'Owned' : 'Equip'; pv.canAct = SPV.kind !== 'emote'; }
      else if (pit.locked || pit.price == null) { pv.btn = pit.special || 'Not for sale'; pv.canAct = false; }
      else { pv.btn = P.coins < pit.price ? 'Need ' + (pit.price - P.coins) + ' more coins' : 'Buy for ' + pit.price + ' coins'; pv.canAct = P.coins >= pit.price; }
      pv.noAct = !pv.canAct; V.shopPv = pv; } }

    // profile tab
    var stt = P.stats;
    V.stats = [{ k: 'Games', v: stt.games }, { k: 'Wins', v: stt.wins }, { k: 'Win rate', v: stt.games ? Math.round(100 * stt.wins / stt.games) + '%' : '0%' }, { k: 'Accuracy', v: stt.answered ? Math.round(100 * (stt.correct || 0) / stt.answered) + '%' : '0%' },
      { k: 'Most points in a duel', v: stt.bestScore || 0 }, { k: 'Flawless games', v: stt.perfect || 0 }, { k: 'Floor duels won', v: stt.floorWins || 0 }, { k: 'Cups won', v: stt.cups || 0 }];
    (function (L) { var g = L.filter(function (x) { return x.k === 'Games'; })[0], w = L.filter(function (x) { return x.k === 'Wins'; })[0], r = L.filter(function (x) { return x.k === 'Win rate'; })[0];
      V.statHero = { v: r ? r.v : '0%', pct: parseInt(r && r.v, 10) || 0, note: (w ? w.v : 0) + ' wins in ' + (g ? g.v : 0) + ' games' };
      V.stats = L.filter(function (x) { return x !== g && x !== w && x !== r; }); })(V.stats);
    V.topicLevels = Object.keys(P.tx || {}).filter(function (k) { return P.tx[k] > 0 && topicById(k); }).sort(function (a, b) { return P.tx[b] - P.tx[a]; }).slice(0, 6).map(function (k) { var t = topicById(k), lv = tLvl(P.tx[k]); return { name: t.name, d: TOPIC_ICON[t.ic], cls: 'tlv ' + tcls(t.id), lvl: 'Mastery ' + lv, open: function () { self.setState({ tab: 'play' }); self.openTopic(k); } }; });
    V.hasTopicLevels = V.topicLevels.length > 0;
    V.inv = { status: P.invite.joined ? 'Unlocked. You both got the Friendship back.' : 'Your code: ' + P.invite.code + '. Waiting for a friend to join.', canSim: false,
      copyD: S.inviteCopied === 'ok' ? IC.check : IC.copy, copyLabel: S.inviteCopied === 'ok' ? 'Invite copied' : S.inviteCopied === 'fail' ? "Couldn't copy" : 'Copy invite' };
    V.set = { sound: 'set-row' + (S.sound ? ' on' : ''), motion: 'set-row' + (S.motion ? ' on' : ''), haptics: 'set-row' + (S.haptics ? ' on' : ''), cb: 'set-row' + (S.cb ? ' on' : '') };
    V.cbOn = !!S.cb;
    V.themes = [['dark', 'Dark'], ['light', 'Light'], ['system', 'System']].map(function (t) { return { label: t[1], on: S.theme === t[0], cls: 'seg-b' + (S.theme === t[0] ? ' on' : ''), go: function () { self.setTheme(t[0]); } }; });
    var lkOf = function (x) { return x.look && Object.keys(x.look).length ? Object.assign({}, newProfile().look, x.look) : lookFromSeed(x.name); }, liveS = !this.preview;
    V.friends = P.friends.map(function (f) { var on = self.isOnline(f.name), lk = lkOf(f); return { name: f.name, look: lk, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lk.bg] || AVS[1], online: on, status: on ? 'Online' : liveS ? 'Offline' : 'Last seen ' + (1 + hashStr(f.name) % 9) + 'h ago', stCls: 'fr-st' + (on ? ' on' : ''), invite: function () { self.inviteFriend(f); }, hasMore: liveS, more: function () { self.openPlayer(f, 'profile'); } }; });
    V.hasFriends = V.friends.length > 0;
    var isFr = function (n) { return P.friends.some(function (f) { return f.name === n; }); };
    var recAll = P.recent.filter(function (r) { return !isFr(r.name); });
    V.recentCount = recAll.length; V.recentMore = recAll.length > 6; V.recentMoreLabel = S.allRecent ? 'Show less' : 'Show all ' + recAll.length;
    var POOL = WORLD.map(function (w) { return { name: w.user, cc: w.cc }; }).concat(SLO_NAMES.map(function (n) { return { name: n, cc: 'SI' }; })).concat(P.recent.map(function (r) { return { name: r.name, cc: r.cc }; }));
    var seenN = {}; POOL = POOL.filter(function (x) { if (seenN[x.name] || x.name === P.name) return false; seenN[x.name] = 1; return true; });
    var fq = String(S.fq || '').trim().toLowerCase();
    var mkP = function (x, note) { var added = isFr(x.name), lk = lkOf(x); return { name: x.name, look: lk, flag: FLAGS[x.cc] || FLAGS.XX, avCls: AVS[lk.bg] || AVS[1], when: note, added: added, canAdd: !added, add: function () { self.addFriend(x); }, hasMore: liveS, more: function () { self.openPlayer(x, 'profile'); } }; };
    V.fq = S.fq || ''; V.hasQuery = fq.length >= 2;
    V.found = V.hasQuery ? POOL.filter(function (x) { return x.name.toLowerCase().indexOf(fq) >= 0; }).slice(0, 8).map(function (x) { return mkP(x, CC_NAME[x.cc] || ''); }) : [];
    /* live: the search and the suggestions are real players from the server */
    var FN = this.fnd; if (liveS) V.found = V.hasQuery && FN && FN.q === fq ? FN.rows.slice(0, 8).map(function (x) { return mkP({ name: x.username, cc: x.country || 'XX', pid: x.id, look: x.look, lvl: x.level }, CC_NAME[x.country] || ''); }) : [];
    V.noFound = V.hasQuery && !V.found.length && (!liveS || !!(FN && FN.q === fq));
    var sugg = [], sseen = {};
    P.friends.forEach(function (f) { for (var k = 0; k < 2; k++) { var x = POOL[(hashStr(f.name) + k * 7) % POOL.length]; if (x && !isFr(x.name) && !sseen[x.name] && x.name !== f.name) { sseen[x.name] = 1; sugg.push(mkP(x, 'Friend of ' + f.name)); } } });
    if (liveS) sugg = ((this.soc && this.soc.suggest) || []).filter(function (x) { return !isFr(x.username); }).map(function (x) { return mkP({ name: x.username, cc: x.country || 'XX', pid: x.id, look: x.look }, 'Friend of ' + x.via); });
    V.suggest = sugg.slice(0, 5); V.hasSuggest = V.suggest.length > 0;
    V.blocked = liveS ? ((this.soc && this.soc.blocked) || []).map(function (b) { return { name: b.username, un: function () { self.unblock(b); } }; }) : []; V.hasBlocked = V.blocked.length > 0;
    V.recent = recAll.slice(0, S.allRecent ? 50 : 6).map(function (r) { return { name: r.name, flag: FLAGS[r.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(r.name).bg], when: 'Played ' + fmtAgo(now - r.at), add: function () { self.addFriend(r); }, hasMore: liveS, more: function () { self.openPlayer(r, 'profile'); } }; });
    V.hasRecent = V.recent.length > 0;

    // onboarding
    var O = S.ob; if (!O.look) O.look = Object.assign({}, P.look);
    V.showOnboard = !!O.open;
    var obInitial = (String(O.name || '').trim().charAt(0) || '?').toUpperCase();
    V.ob = { title: O.edit ? 'Edit profile' : 'Trivia duels in ' + TOPICS.length + ' topics', sub: O.edit ? 'Change how others see you in duels.' : 'Pick a name and a face. Then play 7 quick questions against an opponent. No sign-up needed.', isNew: !O.edit,
      err: O.err || '', hasErr: !!O.err, nameLocked: O.edit && this.renameDaysLeft() > 0, nameHint: O.edit ? (this.renameDaysLeft() > 0 ? 'You can change your username again in ' + this.renameDaysLeft() + ' days.' : 'You can change your username once every 30 days.') : 'This is your username. Friends find you with it.',
      name: O.name, nameShown: String(O.name || '').trim() || 'Your name', initial: obInitial, avCls: AVS[O.look.bg], cta: O.edit ? 'Save' : 'Let’s play', canCancel: !!O.edit,
      onName: function (e) { if (O.edit && self.renameDaysLeft() > 0) return; self.setState({ ob: Object.assign({}, self.state.ob, { err: '', name: String(e && e.target ? e.target.value : '').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 16) }) }, function () { self.netNameCheck(); }); },
      shuffle: function () { self.setState({ ob: Object.assign({}, self.state.ob, { name: randomNick() }) }); },
      save: function () { self.saveProfile(); }, cancel: function () { self.setState({ ob: Object.assign({}, self.state.ob, { open: false }) }); },
      look: O.look, randomize: function () { var lk = lookFromSeed(Math.random()); self.setState({ ob: Object.assign({}, self.state.ob, { look: lk }) }); },
      parts: LOOK_KEYS.map(function (k) { var list = FACE[k[1]], cur = O.look[k[0]] || 0, n = list.length; var mk = function (d) { return function () { var pt = {}; pt[k[0]] = (cur + d + n) % n; self.obLook(pt); }; }; return { label: k[2], value: list[cur].n, prev: mk(-1), next: mk(1), prevAria: 'Previous ' + k[2].toLowerCase(), nextAria: 'Next ' + k[2].toLowerCase() }; }),
      swatchRows: [['skin', FACE.skins, 'Skin'], ['hc', FACE.hairColors, 'Hair color'], ['bg', AVS.map(function (a, i) { return { n: BG_NAMES[i], c: 'var(--' + a + ')' }; }), 'Background']].map(function (r) { return { label: r[2], items: r[1].map(function (it, i) { var on = (O.look[r[0]] || 0) === i; return { name: it.n, c: it.c, on: on, cls: 'swb' + (on ? ' on' : ''), pick: function () { var pt = {}; pt[r[0]] = i; self.obLook(pt); } }; }) }; }),
      countries: COUNTRIES.map(function (c) { return { name: c.name, flag: FLAGS[c.cc], on: O.cc === c.cc, cls: 'cc-opt' + (O.cc === c.cc ? ' on' : ''), pick: function () { self.setState({ ob: Object.assign({}, self.state.ob, { cc: c.cc }) }); } }; }) };

    // cpu sheet
    var C0 = S.cpu;
    V.showCpu = !!C0.open;
    V.cpu = { sizes: [2, 3, 4].map(function (n) { return { label: n + ' players', on: C0.n === n, cls: 'seg-b' + (C0.n === n ? ' on' : ''), pick: function () { var st = { cpu: Object.assign({}, self.state.cpu, { n: n }) }; if (n > 2 && self.state.mode === 'extreme') { st.mode = 'classic'; self.toast('Floor duel is 1 vs 1, so this is a Duel.'); } self.setState(st, function () { self.saveSettings(); }); } }; }),
      levels: ['easy', 'normal', 'hard'].map(function (l) { return { label: LEVEL_WORD[l], on: C0.lvl === l, cls: 'seg-b' + (C0.lvl === l ? ' on' : ''), pick: function () { self.setState({ cpu: Object.assign({}, self.state.cpu, { lvl: l }) }); } }; }),
      hint: (C0.lvl === 'easy' ? 'Easy computer players answer slowly and get about half right.' : C0.lvl === 'hard' ? 'Hard computer players answer fast and rarely miss.' : 'Normal computer players get about two in three right.') + (this.topicPick ? ' Topic: ' + topicById(this.topicPick).name + '.' : ' Random topic you follow.') + '', start: S.mode === 'extreme' ? 'Start Floor duel' : C0.n === 2 ? 'Start duel' : 'Start ' + C0.n + '-player game' };

    // lobby
    var L = this.lobby;
    V.gTopic = g && S.screen === 'game' ? topicById(g.tid).name : '';
    V.modeBadge = this.chaos ? 'Speed ×2 XP' : g && S.screen === 'game' && this.source === 'cup' ? 'Quiz Cup' : g && S.screen === 'game' && this.asyncCh && this.asyncCh.daily ? 'Daily Duel' : (g && S.screen === 'game' ? g.mode : S.mode) === 'extreme' ? 'Floor duel' : 'Duel';
    V.modeBadgeCls = this.chaos ? 'xm-badge chaos-badge' : V.modeBadge === 'Floor duel' ? 'xm-badge' : 'cl-badge';
    V.lb = { dots: GLOBE_DOTS, pins: [], seats: [], searching: false, full: false, reel: [], reelCls: 'rl-strip' };
    if (L) {
      var el = L.frozenEl != null ? L.frozenEl : Math.min(L.limit, now - L.t0), left = Math.max(0, L.limit - el);
      var filled = L.slots.filter(function (x) { return !!x; }).length, dots = GLOBE_DOTS.slice();
      L.slots.forEach(function (s) { if (s && s.kind === 'human') { if (s.gx === 50 && s.gy === 50 || s.gx == null) { var gd = GLOBE_DOTS[hashStr(s.name || '') % GLOBE_DOTS.length]; s.gx = gd.x; s.gy = gd.y; } dots.push({ x: s.gx, y: s.gy, dl: 0, cls: 'gdot hit' }); V.lb.pins.push({ x: s.gx, y: s.gy, label: s.name }); } });
      var seats = [{ cls: 'lseat you', avCls: mp.av, initial: mp.initial, name: mp.name, sub: 'Level ' + li.level, hasFlag: true, flag: mp.flag, isBot: false }];
      L.slots.forEach(function (s, i) {
        if (!s) seats.push({ cls: 'lseat search', avCls: 'av-search', initial: '', name: 'Searching…', sub: 'Seat ' + (i + 2), hasFlag: false, isBot: false });
        else if (s.kind === 'bot') seats.push({ cls: 'lseat bot', avCls: s.av, look: s.look, initial: s.initial, name: s.name, sub: (s.persona ? s.persona.title : 'Computer') + ', ' + LEVEL_WORD[s.lvl || 'normal'].toLowerCase(), hasFlag: false, isBot: true });
        else seats.push({ cls: 'lseat found', avCls: s.av, initial: s.initial, name: s.name, sub: 'Level ' + s.level, flag: s.flag, hasFlag: true, isBot: false });
      });
      V.lb = { dots: dots, pins: V.lb.pins, seats: seats, searching: !L.done, full: !!L.full,
        title: L.full ? 'Opponent found' : this.chaos ? 'Speed Weekend: finding an opponent' : 'Finding an opponent',
        sub: L.full ? 'Get ready. First question coming up.' : (this.chaos ? 'Speed duel' : xm ? 'Floor duel' : 'Duel') + ' in ' + (this.topicPick ? topicById(this.topicPick).name : 'a topic you follow'),
        scan: SCAN[L.scan % SCAN.length], secs: L.done ? '0' : String(Math.ceil(left / 1000)), dash: (163.4 * (1 - left / L.limit)).toFixed(1),
        filledLabel: filled ? 'Opponent found' : 'Searching…',
        cdText: L.done ? 'Your opponent is here.' : 'Matching you with a player near your Mastery.',
        fullSub: 'Your opponent is here. Let’s go!' };
      (function () { var opp = L.slots.filter(function (x) { return !!x; })[0], off = Math.floor((L.t0 || 0) / 997) % WORLD.length, rl = [];
        for (var ri = 0; ri < 8; ri++) { var w = WORLD[(off + ri * 7) % WORLD.length], wn = w.user || w.name; rl.push({ avCls: AVS[lookFromSeed(wn).bg], name: wn }); }
        V.lb.reel = opp ? [{ avCls: opp.av, look: opp.look, name: opp.name }] : rl.concat(rl);
        V.lb.reelCls = 'rl-strip ' + (opp ? 'rl-hit' : 'rl-spin'); })();
    }

    // cup
    var CU = this.cup;
    if (CU) {
      var pv2 = function (pr, wins, isW, meRow) { return { name: pr.kind === 'you' ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, flag: pr.flag, hasFlag: !!pr.flag, wins: pr.kind === 'tbd' ? '' : wins + ' right', cls: 'cp' + (pr.kind === 'tbd' ? ' tbd' : '') + (isW ? ' win' : '') + (meRow ? ' me' : '') }; };
      var stageTxt = { r1: CU.srv ? '3 quizzes at your table. Most points over the 3 quizzes takes the cup.' : 'Round 1: 3 quizzes in your group. Most right answers over the 3 quizzes goes to the final.', final: 'You’re in the final! 3 quizzes, most right answers takes the cup.', out: 'Knocked out in your group. The final is being played.', done: CU.champion ? (CU.champion.kind === 'you' ? (CU.live ? 'You are the champion! +500 coins and +300 XP' : 'You won the practice cup! Rewards are for the live Saturday cup.') : CU.champion.name + ' wins the cup.') : '' };
      V.cup = { hasFinal: !CU.srv, liveCls: EV.cupLive ? 'live-tag' : 'cl-badge', liveLabel: EV.cupLive ? 'Live tonight' : 'Practice cup', canStory: CU.stage === 'done' && CU.champion && CU.champion.kind === 'you', status: stageTxt[CU.stage],
        tables: CU.tables.map(function (t, ti) { return { id: t.id, cls: 'ctab' + (ti === 0 ? ' mine' : '') + (t.winner >= 0 ? ' done' : ''), state: t.winner >= 0 ? 'Winner: ' + t.players[t.winner].name : ti === 0 ? 'Game ' + ((t.games || 0) + 1) + ' of 3' : 'Playing…',
          players: t.players.map(function (p, i) { return pv2(p, t.wins[i], t.winner === i, p.kind === 'you'); }) }; }),
        finalCls: 'ctab final' + (CU.stage === 'final' ? ' mine' : '') + (CU.stage === 'done' ? ' done' : ''),
        finalState: CU.stage === 'done' ? 'Champion: ' + CU.champion.name : CU.final ? 'Game ' + ((CU.final.games || 0) + 1) + ' of 3' : 'Waiting for group winners',
        finalPlayers: CU.final ? CU.final.players.map(function (p, i) { return pv2(p, CU.final.wins[i], CU.final.winner === i, p.kind === 'you'); }) : [0, 1, 2, 3].map(function (i) { return { name: 'Winner of group ' + 'ABCD'.charAt(i), initial: '?', avCls: 'av-search', hasFlag: false, wins: '', cls: 'cp tbd' }; }),
        canPlay: CU.stage === 'r1' || CU.stage === 'final', playLabel: CU.stage === 'final' ? 'Play the final, game ' + ((CU.final.games || 0) + 1) + ' of 3' : (CU.srv ? 'Play game ' : 'Play group A, game ') + ((CU.tables[0].games || 0) + 1) + ' of 3',
        canWatch: CU.stage === 'out', isDone: CU.stage === 'done' };
    }

    // room
    var R = S.room, code = R.code, tiles = [];
    for (var ci = 0; ci < code.length; ci++) tiles.push(code[ci] === '-' ? { c: '–', cls: 'tile dash', d: 0 } : { c: code[ci], cls: 'tile ' + TILE_CC[tiles.length % 4], d: ci * 70 });
    var posBy = { 2: ['p-b', 'p-t'], 3: ['p-b', 'p-l', 'p-r'], 4: ['p-b', 'p-l', 'p-t', 'p-r'] }[R.size];
    V.rm = { demo: !!this.preview, host: R.tab === 'host', join: R.tab === 'join', hostCls: 'tab' + (R.tab === 'host' ? ' on' : ''), joinCls: 'tab' + (R.tab === 'join' ? ' on' : ''),
      tiles: tiles, codeAria: 'Room code: ' + code.split('').join(' '), copyD: R.copied === 'ok' ? IC.check : IC.copy, copyLabel: R.copied === 'ok' ? 'Invite copied' : 'Copy invite',
      copyHint: R.copied === 'fail' ? "Couldn't copy. Send the code to your friend yourself." : 'Send the code to a friend. They join your room with it.',
      seats: posBy.map(function (pz, i) { var gst = (R.guests || [])[i - 1]; if (i > 0 && gst) return { cls: 'rt-seat ' + pz + (gst.status === 'joined' ? ' ready' : ' invited'), empty: false, filled: true, name: gst.name, avCls: AVS[lookFromSeed(gst.name).bg], sub: gst.status === 'joined' ? 'Ready' : gst.status === 'notified' ? 'Notified' : 'Invited' }; return i === 0 ? { cls: 'rt-seat ' + pz + ' ready', empty: false, filled: true, name: mp.name, avCls: mp.av, look: mp.look, sub: 'Host' } : { cls: 'rt-seat empty ' + pz, empty: true, filled: false, name: 'Open seat', sub: 'Waiting for a friend' }; }),
      countLabel: (1 + Math.min(R.size - 1, (R.guests || []).length)) + ' of ' + R.size,
      sizes: [2, 3, 4].map(function (n) { return { label: String(n), on: R.size === n, cls: 'seg-b' + (R.size === n ? ' on' : ''), aria: n + ' players', pick: function () { self.setRoom({ size: n }); if (!self.preview && self.state.room.size !== n) self.roomMake(n); if (n > 2 && self.state.mode === 'extreme') { self.setState({ mode: 'classic' }); self.toast('Floor duel is 1 vs 1, so this is a Duel.'); } } }; }),
      clsClassic: 'seg-b' + (xm ? '' : ' on'), clsExtreme: 'seg-b' + (xm ? ' on xon' : ''), joinCode: R.joinCode, joinMsg: R.joinMsg, hasMsg: !!R.joinMsg };

    // overlays
    V.showShare = !!this.share;
    if (this.share) { var sh = this.share; V.share = { illu: illuView(sh.tid || this.prof.lastT || TOPICS[0].id), artCls: 'sc-art ' + tcls(sh.tid || this.prof.lastT || TOPICS[0].id), cls: 'scard ' + sh.cls, kicker: sh.k, big: sh.big, sub: sh.sub, c1: sh.c1, c2: sh.c2, hint: S.shareMsg || 'On your phone, pick Instagram or Facebook → Story. On a computer the image is saved.', copyLabel: 'Save image' }; }
    else V.share = { c1: fakeCard('coral', 'num', 1), c2: fakeCard('coral', 'num', 1) };
    V.showLevelUp = !!this.lvUp && !this.ad && (!this.lvUp.at || Date.now() >= this.lvUp.at || !this.result); V.lv = this.lvUp ? Object.assign({ prev: Math.max(1, (this.lvUp.level || 2) - 1) }, this.lvUp, { reward: String(this.lvUp.reward || '').replace(/^Unlocked:\s*/i, '') }) : {};
    V.hasToast = !!this.toastText; V.toast = this.toastText; V.toastMood = this.toastText ? this.toastMood || '' : '';
    V.hasAd = !!this.ad;
    if (this.ad) {
      var A = this.ad, aleft = A.frozenLeft != null ? A.frozenLeft : Math.max(0, A.secs - (Date.now() - A.t0) / 1000);
      V.ad = { pct: Math.round(100 * (1 - aleft / A.secs)), secsLabel: A.done ? 'Done' : Math.ceil(aleft) + ' s',
        kicker: A.kind === 'pre' ? 'While we find your opponent' : A.kind === 'post' ? 'Between games' : 'Reward ad',
        spec: '',
        note: A.kind === 'pre' ? 'The search keeps running in the background. Your seat is safe.' : A.kind === 'post' ? 'Both players watch at the same time, then the next game starts together.' : A.done ? 'Thanks for watching!' : 'Watch to the end to get +' + A.coins + ' coins.',
        canClaim: A.kind === 'reward' && A.done, claimLabel: 'Claim +' + A.coins + ' coins',
        canClose: A.kind === 'reward' && !A.done, closeLabel: 'No thanks' };
      var F = A.fill || { src: 'house' };
      V.ad.isDirect = F.src === 'direct' && !A.video; V.ad.isVideo = F.src === 'direct' && !!A.video; V.ad.video = A.video || ''; V.ad.isGoogle = F.src === 'google'; V.ad.isHouse = F.src === 'house';
      var sk = A.skip ? A.skip - (Date.now() - A.t0) / 1000 : 0; V.ad.canSkip = A.kind !== 'reward' && !!A.skip && sk <= 0 && !A.done; V.ad.skipWait = A.kind !== 'reward' && !!A.skip && sk > 0 ? 'Skip in ' + Math.ceil(sk) + ' s' : ''; V.ad.hasSkipWait = !!V.ad.skipWait;
      if (F.src === 'direct' && A.video) { V.ad.adv = 'Sponsored by ' + (F.c.adv || 'Partner'); V.ad.cta = (F.c.cta || 'Learn more') + ' ↗'; V.ad.tag = 'Sponsored'; V.ad.spec = ''; }
      if (F.src === 'direct') { V.ad.img = F.c.img; V.ad.adv = 'Sponsored by ' + (F.c.adv || 'Partner'); V.ad.cta = (F.c.cta || 'Learn more') + ' ↗'; V.ad.tag = 'Sponsored'; }
      else if (F.src === 'google') { V.ad.tag = 'Ad'; V.ad.gLabel = 'Google ' + (A.kind === 'reward' ? 'rewarded' : 'interstitial') + (F.test ? ' · TEST MODE' : ''); V.ad.gSlot = F.slot ? 'Slot ' + F.slot : 'No slot ID yet. Google picks a default'; }
      else { V.ad.tag = 'Sponsored'; V.ad.houseT = 'Your ad here'; V.ad.houseS = 'Preview: a sold campaign shows its image or video in this spot.'; }
    } else V.ad = {};
    V.set.music = 'set-row' + (S.music ? ' on' : ''); V.musicOn = !!S.music;
    var adsLeft = this.adsLeftToday(), rewardOn = !S.under15 && this.hasRewardAd();
    V.shopAds = { has: rewardOn, rewardSub: adsLeft ? adsLeft + ' of ' + REWARD_PER_DAY + ' left today' : 'Back tomorrow', canReward: adsLeft > 0, noReward: adsLeft <= 0,
      noAdsTitle: P.noAds ? 'Ads removed' : 'Remove ads', noAdsSub: P.noAds ? 'No ads before or between games. Reward ads stay optional.' : 'No ads before or between games · price set at launch',
      noAdsBtn: P.noAds ? 'Undo (demo)' : 'Simulate purchase' };
    V.exitText = this.source === 'online' ? (CFG.rules.exitLp ? 'Leaving counts as a loss: −' + CFG.rules.exitLp + ' league points.' : 'Leaving counts as a loss.') : this.source === 'cup' ? 'Leaving knocks you out of the cup.' : 'This game won’t count.';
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
    V.coach = this.voltCoach();
    V.showConsent = !!S.consent && (!this.preview || this.preview === 'consent'); var CS = S.cs || {};
    /* v5c: live invite sheets */
    var LW = S.liveWait, LVw = this.liveW, LI = S.liveInv;
    V.liveWait = LW ? { name: LW.name, topic: (topicById(LW.tid) || {}).name || '', illu: illuView(LW.tid), artCls: 'lv-art ' + tcls(LW.tid), secs: LVw && LVw.left != null ? LVw.left : 25, pct: LVw ? Math.max(0, Math.min(100, Math.round(100 * (Date.now() - LVw.t0) / LVw.ms))) : 0, starting: !!(LVw && LVw.starting), floor: !!LW.floor, duel: !LW.floor } : null;
    var liLeft = LI ? Math.max(0, Math.ceil((LI.exp - Date.now()) / 1000)) : 0;
    V.liveInv = LI && (LI.busy || this.liveFree()) ? { from: LI.from, topic: (topicById(LI.tid) || {}).name || '', illu: illuView(LI.tid), artCls: 'lv-art ' + tcls(LI.tid), secs: liLeft, pct: Math.max(0, Math.min(100, Math.round(100 * liLeft / 25))), busy: !!LI.busy, notBusy: !LI.busy, floor: !!LI.floor } : null;
    /* v5d: Monday summary sheet (weekNews) */
    var WS = this.weekSum && S.screen === 'hub' && !this.g ? this.weekSum : null;
    if (WS) {
      var dl = function (v) { return v == null || !isFinite(v) ? null : { txt: (v >= 0 ? 'up ' : 'down ') + Math.abs(v) + '%', cls: 'ws-d ' + (v >= 0 ? 'up' : 'dn') }; };
      V.weekSum = { scene: WS.out === 'up' ? { mood: 'wow', prop: 'up' } : WS.out === 'down' ? { mood: 'think', prop: 'down' } : { mood: 'happy', prop: 'bars' },
        title: WS.out === 'up' ? 'PROMOTED!' : WS.out === 'down' ? 'NEW WEEK, NEW CHANCE' : 'WHAT A WEEK!', titleCls: 'bigt ' + (WS.out === 'up' ? 'c-teal' : WS.out === 'down' ? 'c-white' : 'c-amber'),
        text: WS.out === 'up' ? 'You climbed to ' + WS.lgTo + ' League.' : WS.out === 'down' ? 'You dropped to ' + WS.lgTo + ' League. A couple of duels and you\u2019re back.' : 'You stay in ' + WS.lgTo + ' League. A few more wins and you\u2019re up.',
        week: streakWeek(P.streak, this.now()), streak: P.streak.count, hasStreak: P.streak.count > 0,
        stats: [{ ic: 'xp', v: WS.xp, k: 'XP', d: dl(WS.xpPct) }, { ic: 'duel', v: WS.duels, k: WS.duels === 1 ? 'duel' : 'duels', d: dl(WS.duelsPct) }, { ic: 'win', v: WS.wins, k: WS.wins === 1 ? 'win' : 'wins', d: null }].map(function (x) { return Object.assign(x, { hasD: !!x.d, dTxt: x.d ? x.d.txt : '', dCls: x.d ? x.d.cls : '' }); }),
        coins: WS.coins, hasCoins: WS.coins > 0, lp: WS.lp };
    } else V.weekSum = null;
    V.cs = { step2: !!CS.step2, step1: !CS.step2, digits: [0, 1, 2, 3].map(function (i) { var y = CS.year || ''; return { d: y.charAt(i) || '', cls: 'cs-dg' + (y.length === i ? ' cur' : '') + (y.charAt(i) ? ' on' : '') }; }), year: CS.year || '', askBday: !!CS.ask, bdYesCls: 'seg-b' + (CS.bday === true ? ' on' : ''), bdNoCls: 'seg-b' + (CS.bday === false ? ' on' : ''), bdYesOn: CS.bday === true ? 'true' : 'false', bdNoOn: CS.bday === false ? 'true' : 'false', tooYoung: !!CS.locked, notYoung: !CS.locked, adultCls: 'seg-b' + (CS.age === 'adult' ? ' on' : ''), childCls: 'seg-b' + (CS.age === 'child' ? ' on' : ''), adultOn: CS.age === 'adult' ? 'true' : 'false', childOn: CS.age === 'child' ? 'true' : 'false',
      needAge: !!CS.needAge && !CS.age, more: !!CS.more && CS.age === 'adult', kid: CS.age === 'child', notKid: CS.age !== 'child' && CS.age !== 'no', adsCls: 'set-row' + (CS.ads ? ' on' : '') + (CS.age === 'child' ? ' dis' : ''), anaCls: 'set-row' + (CS.ana ? ' on' : '') + (CS.age === 'child' ? ' dis' : ''), adsOn: CS.ads ? 'true' : 'false', anaOn: CS.ana ? 'true' : 'false',
      allLabel: CS.age === 'child' || CS.age === 'no' ? 'Continue' : 'Accept all', moreLabel: CS.more ? 'Hide choices' : 'Choose' };
    V.hasDelAsk = !!S.delAsk; V.under15 = !!S.under15;
    var HP = S.help; V.showHelp = !!HP && !this.preview; V.help = HP ? { msg: HP.msg, email: HP.email, err: HP.err || '', hasErr: !!HP.err, busy: !!HP.busy, mail: LEGAL_MAIL, topics: HELP_TOPICS.map(function (t) { return { label: t[1], cls: 'reason' + (HP.topic === t[0] ? ' on' : ''), on: HP.topic === t[0] ? 'true' : 'false', pick: function () { self.helpSet({ topic: t[0] }); } }; }) } : {};
    V.showA2hs = !!S.a2hs && !this.preview; V.a2hs = S.a2hs ? { isPrompt: S.a2hs.kind === 'prompt', isIos: S.a2hs.kind === 'ios' } : {};
    V.dataNote = this.dataBusy ? 'Getting your data' : 'a copy of everything we store about you'; V.helpMail = LEGAL_MAIL;
    var BT = S.beta; V.showBeta = false; V.beta = BT ? { code: BT.code, err: BT.err || '', hasErr: !!BT.err, busy: !!BT.busy } : {};
    /* hand-added sheets: a player's sheet (follow, challenge, block, report), the guest name, sending a challenge link */
    var PLS = S.pl; V.showPlayer = !!PLS && !this.preview;
    if (PLS) { var plLk = PLS.look && Object.keys(PLS.look).length ? Object.assign({}, newProfile().look, PLS.look) : lookFromSeed(PLS.name), plFol = P.friends.some(function (f) { return f.pid === PLS.pid || f.name === PLS.name; }), plBl = this.isBlocked(PLS.pid);
      V.pl = { name: PLS.name, look: plLk, avCls: AVS[plLk.bg] || AVS[1], flag: FLAGS[PLS.cc] || FLAGS.XX, sub: [PLS.level ? 'Level ' + PLS.level : '', PLS.league ? PLS.league + ' league' : '', CC_NAME[PLS.cc] || ''].filter(Boolean).join(', '),
        followLabel: plFol ? 'Following' : 'Follow', followCls: 'btn ' + (plFol ? 'btn-s' : 'btn-a'), canAct: !plBl, busy: !!PLS.busy, page: '/u/' + encodeURIComponent(PLS.name),
        blockLabel: plBl ? 'Unblock' : PLS.ask === 'block' ? 'Yes, block ' + PLS.name : 'Block', askBlock: PLS.ask === 'block' && !plBl, askReport: PLS.ask === 'report', cantReport: !PLS.reason || !!PLS.busy,
        reasons: [['name', 'Offensive name'], ['cheat', 'Cheating'], ['abuse', 'Rude reactions'], ['other', 'Something else']].map(function (x) { return { label: x[1], cls: 'reason' + (PLS.reason === x[0] ? ' on' : ''), on: PLS.reason === x[0], pick: function () { self.setState({ pl: Object.assign({}, self.state.pl, { reason: x[0] }) }); } }; }) }; }
    var GS = S.guest; V.showGuest = !!GS && !this.preview; V.guest = { name: GS ? GS.name : '', err: GS ? GS.err || '' : '', hasErr: !!(GS && GS.err), busy: !!(GS && GS.busy) };
    var SD = this.send; V.showSend = !!SD && !this.preview;
    if (SD) { var sdT = topicById(SD.tid), sdText = this.sendText(SD.code, SD.tid), sdUrl = this.sendUrl(SD.code);
      V.send = { title: 'Send your ' + (sdT ? sdT.name : '') + ' challenge', text: sdText, link: sdUrl.replace(/^https?:\/\//, ''), wa: 'https://wa.me/?text=' + encodeURIComponent(sdText + ': ' + sdUrl), msg: SD.msg || '', hasMsg: !!SD.msg, hasPlay: !!SD.go, noPlay: !SD.go }; }
    var KP = S.keep, AC = this.acct || {}; V.showKeep = !!KP && !this.preview; V.keep = { email: KP ? KP.email : '', err: KP ? KP.err || '' : '', hasErr: !!(KP && KP.err), busy: !!(KP && KP.busy),
      emailNote: AC.email ? AC.email : AC.pendingEmail ? 'Check your inbox for ' + AC.pendingEmail : '', canSignIn: !!AC.anon && !AC.email,
      title: KP && KP.signIn ? 'Sign in with email' : 'Add your email', text: KP && KP.signIn ? 'Already added an email on another device? We send you a link. Open it here to get that account back. The guest progress on this device is replaced.' : 'We send you a link. Open it to keep your progress on other devices.' };
    V.showStart = !!S.start && S.screen === 'hub' && !S.consent && !S.beta; V.startBusy = S.start === 'busy'; V.startReady = !V.startBusy; if (V.showStart) { var sids = START_IDS.filter(function (x) { var t = topicById(x); return t && !t.audio; }).slice(0, 9); V.startTiles = sids.map(function (id) { var t = topicById(id); return { name: t.name, illu: illuView(id), cls: 'itile ' + tcls(id), pick: function () { self.startPick(id); } }; }); V.startMe = { name: P.name, look: P.look, avCls: AVS[P.look.bg] || AVS[1] }; }
    V.booting = !!this.booting;
    V.busyBoard = this.isBusy('board') || !!(V.lb2 && V.lb2.loading); V.busyTBoard = this.isBusy('tboard') || !!(V.tr && V.tr.loading); V.busyReport = this.isBusy('report'); V.notBusyReport = !V.busyReport; V.boardCls = 'board' + (V.busyBoard ? ' is-hidden' : ''); V.skel = [1, 2, 3, 4, 5, 6];
    var LG = S.legal && LEGAL[S.legal]; V.hasLegal = !!LG; V.legal = LG ? { title: LG.title, updated: 'Last updated ' + LG.updated, intro: LG.intro, sections: LG.sections.map(function (x, i) { return { h: (i + 1) + '. ' + x.h, p: x.p.map(function (t) { return { t: t }; }) }; }), other: S.legal === 'terms' ? 'Privacy Policy' : 'Terms of Use', isTerms: S.legal === 'terms', isPriv: S.legal !== 'terms' } : {};
    V.set.adsP = 'set-row' + (S.adsP ? ' on' : ''); V.set.ana = 'set-row' + (S.ana ? ' on' : ''); V.adsPOn = !!S.adsP; V.anaOn = !!S.ana;
    V.guide = { show: !!(this.guide && this.guide.open) && S.screen === 'hub' };
    V.tour = { show: false };
    if (this.tour && this.tour.rect && S.screen === 'hub') {
      var TR0 = this.tour.rect, steps0 = this.tourSteps(), st0 = steps0[this.tour.i] || {}, vw = window.innerWidth || 390, vh = window.innerHeight || 844, pad0 = 8, bw = Math.min(340, vw - 24);
      var bx = Math.max(12, Math.min(vw - bw - 12, TR0.x + TR0.w / 2 - bw / 2)), below = TR0.y + TR0.h / 2 < vh * 0.55, shown = steps0.filter(function (x) { return !!self.tourEl(x); }).length, nIdx = steps0.slice(0, this.tour.i + 1).filter(function (x) { return !!self.tourEl(x); }).length;
      V.tour = { show: true, x: Math.round(TR0.x - pad0), y: Math.round(TR0.y - pad0), w: Math.round(TR0.w + pad0 * 2), h: Math.round(TR0.h + pad0 * 2), title: st0.t, text: st0.s, n: nIdx + ' / ' + shown, next: nIdx >= shown ? 'Finish' : 'Next',
        bx: Math.round(bx), bw: Math.round(bw), bt: below ? Math.round(TR0.y + TR0.h + pad0 + 14) + 'px' : 'auto', bb: below ? 'auto' : Math.round(vh - TR0.y + pad0 + 14) + 'px', bCls: 'gt-b ' + (below ? 'below' : 'above') + ' volt-happy' };
    }
    V.q = {}; V.opts = []; V.optsCls = 'opts'; V.qPlayers = []; V.fl = {}; V.vs = { show: false }; V.race = { show: false }; V.bolt = false;
    if (g) {
      if (this.vs) {
        var vsMe = this.pf(0), vsOp = this.pf(1), vt = topicById(g.tid), vstep = this.vs.step;
        V.vs = { show: true, cls: 'vs-ov step-' + vstep + ' ' + tcls(g.tid), artCls: 'vs-art ' + tcls(g.tid) + (vstep !== 'vs' ? ' counting' : ''), counting: vstep !== 'vs', topic: vt.name, illu: illuView(g.tid), mode: vstep !== 'vs' ? 'Get ready' : g.kind === 'floor' ? 'Floor duel, 30 s each' : g.audio ? g.qs.length + ' tunes' : g.qs.length + ' questions',
          me: { name: vsMe.name, avCls: vsMe.av, look: vsMe.look, sub: 'Level ' + levelInfo(this.prof.xp).level }, op: { name: vsOp.name, avCls: vsOp.av, look: vsOp.look, sub: g.pending ? 'Plays the same questions later' : this.asyncCh && this.asyncCh.them ? 'Got ' + this.asyncCh.them.h + ' right. Beat it!' : g.n > 2 ? '+' + (g.n - 2) + ' more' : vsOp.kind === 'bot' ? 'Computer' : 'Level ' + (vsOp.level || 1), isBot: vsOp.kind === 'bot', flag: vsOp.flag, hasFlag: !!vsOp.flag },
          n3: vstep === 'n' && this.vs.n === 3, n2: vstep === 'n' && this.vs.n === 2, n1: vstep === 'n' && this.vs.n === 1, go: vstep === 'go', tense: this.challengeGame || this.source === 'cup', tag: this.challengeGame ? (this.asyncCh && this.asyncCh.daily ? 'Daily Duel' : 'Challenge') : this.source === 'cup' ? (this.cup && this.cup.stage === 'final' ? 'Cup final' : 'Quiz Cup') : this.source === 'tutorial' ? 'Practice' : '' };
        V.vs.hasTag = !!V.vs.tag;
        if (!g._sp) { g._sp = { f: CFG.ads.enabled ? this.fillFor('duel') : null }; this.lastDuelSp = g._sp.f; } if (g._sp.f) { V.vs.hasSp = true; V.vs.spLogo = g._sp.f.c.img; V.vs.spName = g._sp.f.c.adv || ''; }
      }
      if (g.n === 2) { var HH = g.hits || g.rights, rs0 = g.kind === 'floor' ? g.clocks[0] : HH[0] * 1000 + g.scores[0], rs1 = g.kind === 'floor' ? g.clocks[1] : HH[1] * 1000 + g.scores[1], rt = rs0 + rs1; V.race = { show: !g.pending, me: rt ? Math.round(100 * rs0 / rt) : 50, cls: 'race' + (rs0 > rs1 ? ' lead' : rs1 > rs0 ? ' behind' : '') }; }
      V.bolt = g.kind === 'quiz' && g.phase === 'reveal' && !!g.bolt;
      V.gSim = this.source === 'online' || this.source === 'cup';
      if (this.source === 'cup' && this.cup) { var CT = this.cupTable(); V.gCupTag = true; V.cupTagLabel = (this.cup.stage === 'final' ? 'Final' : this.cup.srv ? 'Quiz Cup' : 'Group ' + CT.id) + ', game ' + Math.min(3, (CT.games || 0) + 1) + ' of 3'; }
      V.isQuiz = g.kind === 'quiz'; V.isFloor = g.kind === 'floor';
      var gt = topicById(g.tid);
      setTopicColour(g.tid);
      V.qPlayers = g.scores.map(function (sc, p) { var pr = self.pf(p), em = self.emo[p], answered = g.kind === 'quiz' && g.phase === 'q' && g.picks[p] != null, rev = g.kind === 'quiz' && g.phase === 'reveal';
        return { name: p === 0 ? pr.name : pr.name, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag && p > 0, isBot: pr.kind === 'bot', sCls: 'qp-s' + (g.phase === 'reveal' && g.last && g.last[p] > 0 ? ' bump' : ''), score: g.absent && g.absent[p] ? '?' : g.kind === 'floor' ? g.rights[p] : sc, unit: g.kind === 'floor' ? 'right' : 'points', pts: g.absent && g.absent[p] ? 'plays later' : (rev && g.last[p] > 0 ? '+' + g.last[p] : ''), ptsCls: 'qp-pts' + (rev && g.last[p] > 0 ? ' up' : ''), rightsLabel: g.rights[p] + ' right', clockCls: 'qp-cl' + (g.kind === 'floor' && g.clocks[p] < 5 ? ' low' : ''), state: g.kind === 'floor' && g.phase !== 'over' && g.turn !== p ? 'Paused' : '', cls: 'qp' + (p === 0 ? ' qme' : '') + (answered ? ' qdone' : '') + (g.kind === 'floor' && g.turn === p && g.phase !== 'over' ? ' qturn' : '') + (g.winner === p ? ' qwin' : ''),
          answered: answered, gain: rev && g.last[p] > 0 ? '+' + g.last[p] + ' points' : '', hasGain: false, miss: rev && !(g.last[p] > 0), hasEmote: !!em, emote: em ? em.text : '',
          clock: g.kind === 'floor' ? g.clocks[p].toFixed(1) : '', clockPct: g.kind === 'floor' ? Math.round(100 * g.clocks[p] / CFG.rules.floorSec) : 0, low: g.kind === 'floor' && g.clocks[p] < 5 }; });
      V.qPlayersCls = 'qplayers n' + g.n;
      if (g.kind === 'quiz') {
        var Q = g.qs[Math.min(g.i, g.qs.length - 1)], left = g.frozenLeft != null ? g.frozenLeft : g.phase === 'q' ? Math.max(0, g.sec - (Date.now() - g.t0) / 1000) : g.phase === 'intro' || g.phase === 'read' ? g.sec : 0, rev = g.phase === 'reveal', last = g.i === g.qs.length - 1 && CFG.rules.lastDouble;
        var streak = 0; for (var li2 = g.log.length - 1; li2 >= 0 && g.log[li2].ok; li2--) streak++;
        V.q = { introCls: 'qintro' + (last && g.phase === 'intro' ? ' lastq' : ''), lastIntro: !!(last && g.phase === 'intro'), topic: gt.name, round: 'Question ' + Math.min(g.i + 1, g.qs.length) + ' of ' + g.qs.length, intro: g.phase === 'intro', showQ: g.phase !== 'intro', last: last, introBig: last ? 'Last question' : 'Question ' + (g.i + 1), introSub: last ? 'Counts as two right answers' : gt.name, introCard: qCard(last ? 'amber' : OPT_C[g.i % 4], last ? '×2' : String(g.i + 1)),
          text: g.audio ? 'Which piece is this?' : Q.txt, hasText: g.audio || !!Q.txt, srText: Q.q, noText: !g.audio && !Q.txt, hasImg: !!Q.img, img: Q.img, bg: Q.img ? "url('" + Q.img + "')" : 'none', alt: Q.alt || 'Photo for this question', imgCls: 'q-img' + (g.imgLoading ? ' loading' : '') + (Q.qt === 'photo' ? ' solo' : ''), audio: !!g.audio, secs: Math.ceil(left), ring: (163.4 * (1 - left / g.sec)).toFixed(1), ringCls: 'ring-t' + (left < 3.5 && g.phase === 'q' ? ' low' : '') + (rev ? ' done' : ''),
          cardCls: 'qcard' + (rev ? (g.last[0] > 0 ? ' ok' : ' no') : '') + (last ? ' last' : '') + (Q.img ? (Q.txt ? ' photo' : ' photo solo') : ''), combo: rev && streak >= 2 && g.log.length && g.log[g.log.length - 1].ok, comboLabel: streak + ' in a row!',
          dots: g.qs.map(function (x, i) { var l = g.log[i]; return { cls: 'qdot' + (i === g.i && !rev ? ' cur' : '') + (l ? (l.ok ? ' ok' : ' no') : '') }; }),
          status: g.phase === 'q' ? (g.picks[0] != null ? 'Locked in. Waiting for ' + (g.n === 2 ? this.pf(1).name : 'the others') : g.i === 0 ? 'Most right answers wins. Speed breaks a tie.' : '') : rev ? (g.last[0] > 0 ? (g.bolt ? 'Lightning fast! +' : 'Right! +') + g.last[0] : g.picks[0] == null ? 'Time’s up' : 'Not this time') : '' };
        V.opts = Q.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (rev) { if (i === Q.right) cls += ' right'; else if (i === g.picks[0]) cls += ' wrong'; else cls += ' dim'; } else if (i === g.picks[0]) cls += ' picked'; else if (g.picks[0] != null) cls += ' dim';
          var who = []; if (rev) for (var p = 0; p < g.n; p++) if (g.picks[p] === i) { var pr = self.pf(p); who.push({ name: pr.name, avCls: pr.av, look: pr.look }); }
          return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: rev || g.picks[0] != null || g.phase !== 'q', who: who, hasWho: who.length > 0, aria: 'Answer ' + (i + 1) + ': ' + o }; });
        V.optsCls = 'opts' + (V.opts.length && V.opts.every(function (o) { return String(o.label || '').length <= 14; }) ? ' short' : '');
        V.optsCls += (g.phase === 'read' ? ' reading' : '') + (g.fit === 2 ? ' tight' : g.fit === 3 ? ' tight grid2' : ''); if (g.fit) V.q.cardCls += ' fitimg' + (g.fit === 3 ? ' fit3' : '');
        V.showTip = S.tip && g.i === 0 && g.phase === 'q' && this.source !== 'cup' && !this.tut2 && !this.prof.tutDone;
      } else {
        var myT = g.turn === 0, fl2 = g.flash, fq = g.q || { q: '', opts: [] };
        V.fl = { topic: gt.name, text: fq.txt != null ? fq.txt : fq.q, hasText: fq.txt == null || !!fq.txt, noText: fq.txt === '' , srText: fq.q, hasImg: !!fq.img, img: fq.img || '', bg: fq.img ? "url('" + fq.img + "')" : 'none', alt: fq.alt || 'Photo for this question', cardCls: 'qcard floorq' + (fq.img ? (fq.txt ? ' photo' : ' photo solo') : ''), myTurn: myT, turnLabel: g.phase === 'over' || g.phase === 'end' ? (g.loser === 0 ? 'Your clock ran out' : this.pf(1).name + '’s clock ran out') : g.phase === 'wait' || g.phase === 'vs' ? 'Get ready…' : myT ? 'Your turn. Answer!' : this.pf(1).name + ' is answering…',
          hasFlash: !!fl2, flashCls: fl2 ? 'fflash ' + (fl2.ok ? 'ok' : 'no') : '', flashT: fl2 ? (fl2.ok ? (fl2.who === 0 ? 'Correct. Over to ' + this.pf(1).name : this.pf(1).name + ' got it. Your turn') : (fl2.who === 0 ? 'Wrong. −' + CFG.rules.floorPenalty + ' s' : this.pf(1).name + ' missed. −' + CFG.rules.floorPenalty + ' s')) : '',
          canPass: myT && g.phase === 'q', passLabel: 'Pass (−' + CFG.rules.floorPenalty + ' s)', rule: 'A right answer hands the clock to your opponent. Wrong or pass costs ' + CFG.rules.floorPenalty + ' s. First clock to zero loses.' };
        V.opts = fq.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (fl2 && g.picked === i) cls += fl2.ok ? ' right' : ' wrong'; else if (!myT || fl2) cls += ' dim'; return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: !myT || g.phase !== 'q', who: [], hasWho: false, aria: 'Answer ' + (i + 1) + ': ' + o }; });
        V.optsCls = 'opts' + (V.opts.length && V.opts.every(function (o) { return String(o.label || '').length <= 14; }) ? ' short' : '');
        if (g.fit >= 2) V.optsCls += g.fit === 3 ? ' tight grid2' : ' tight';
      }
      V.meHasEmote = !!this.emo[0]; V.meEmote = this.emo[0] ? this.emo[0].text : '';
      V.hasResult = !!this.result;
      V.resVoltCls = 'res-volt ' + (this.result && this.result.w === 0 ? 'volt-wow win' : 'volt-think');
      var RQv = this.result && this.result.qu, rt = RQv ? RQv.titleCls || '' : ''; V.resScene = / draw/.test(rt) ? { mood: 'happy', prop: 'equals' } : this.result && this.result.w === 0 ? { mood: 'happy', prop: 'trophy' } : { mood: 'think', prop: 'rematch' };
      if (this.result) {
        V.res = this.result; V.res.canDouble = rewardOn && !this.result.doubled && adsLeft > 0 && this.result.coins > 0; V.res.doubleLabel = 'Watch a video for +' + this.result.coins + ' coins'; var rsp = this.lastDuelSp; V.res.hasSp = !!rsp; V.res.spLogo = rsp ? rsp.c.img : ''; V.res.spGo = function () { self.sponsorClick(rsp); }; var FXV = this.fxView(P.eq.fx || 'confetti', this.result.w === 0 && m); V.hasConfetti = FXV.hasConfetti; V.confetti = FXV.confetti; V.fireworks = FXV.fireworks; V.hasFireworks = FXV.hasFireworks; V.coinsFx = FXV.coins; V.hasCoinsFx = FXV.hasCoins;
        V.res.notTut = !this.result.tutorial;
        var RS = this.result; RS.reported = RS.reported || {};
        V.rlog = (RS.log || []).slice().sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); }).map(function (l) { return { q: l.q, a: l.a, mine: l.mine == null ? 'No answer' : l.mine, ok: !!l.ok, no: !l.ok, cls: 'rl' + (l.ok ? ' ok' : ' no'), pts: l.mp != null ? (l.mp ? '+' + l.mp + (l.dbl ? ' ×2' : '') : '0') : (l.ok ? '✓' : '✗'), reported: !!RS.reported[l.id], canReport: !RS.reported[l.id], report: function () { self.reportQ(l.id, l.q); } }; });
        V.hasRlog = V.rlog.length > 0; V.rlogTitle = (function () { var bad = (RS.log || []).filter(function (l) { return !l.ok; }).length; return bad ? 'Review answers (' + bad + ' wrong)' : 'Review answers'; })(); var sugg = (this.players || []).filter(function (pr) { return pr.kind === 'real' && !P.friends.some(function (f) { return f.name === pr.name; }); })[0];
        V.res.hasSuggest = !!sugg && !this.result.tutorial; if (sugg) { V.res.suggest = { name: sugg.name, look: sugg.look, avCls: sugg.av, text: 'You played with ' + sugg.name, add: function () { self.addFriend({ name: sugg.name, cc: sugg.cc || (WORLD.filter(function (w) { return w.user === sugg.name; })[0] || {}).cc, pid: sugg.id, look: sugg.look }); }, hasMore: !!sugg.id && !self.preview, more: function () { self.openPlayer({ name: sugg.name, cc: sugg.cc, pid: sugg.id, look: sugg.look, lvl: sugg.level }, 'result'); } }; }
        var CUx = this.cup, more = this.source === 'cup' && CUx && (CUx.stage === 'r1' || CUx.stage === 'final') && this.cupTable().winner < 0;
        V.resPrimaryLabel = this.source === 'tutorial' ? 'Play a real duel' : this.source === 'challenge' ? 'Back to Home' : this.source === 'online' ? 'Rematch' : this.source === 'cup' ? (more ? 'Next game' : 'View bracket') : 'Play again';
        V.hasResHome = this.source !== 'challenge'; V.resHomeLabel = this.source === 'cup' ? 'Back to the cup' : this.source === 'tutorial' ? 'Edit profile and topics' : 'Home';
      }
      V.hasRematch = !!this.rematch;
      if (this.rematch) V.rmList = this.rematch.list.map(function (it) { var pr = self.pf(it.p); return { name: pr.name, initial: pr.initial, avCls: pr.av, label: it.status === 'wait' ? 'Waiting…' : it.status === 'yes' ? 'Accepted' : 'Left. Finding someone new', cls: 'rm-st ' + it.status }; });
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
    var tabsB = [['friends', 'Friends'], ['slo', CC_NAME[P.cc] || 'Country'], ['world', 'World'], ['countries', 'Countries']].map(function (t) { return { label: t[1], on: which === t[0], cls: 'seg-b' + (which === t[0] ? ' on' : ''), go: function () { if (which !== t[0]) self.load('board', 450); self.setState({ board: t[0] }); } }; });
    if (this.live()) {
      /* real rows from the server, this week (Monday 00:00 UTC); Countries adds up the points of each country's players */
      var isC = which === 'countries', scope = which === 'friends' ? 'following' : which === 'slo' ? 'country' : 'global';
      var data = isC ? this.netBoard('countries|week', function () { return net.countryBoard('week'); }) : this.netBoard('|' + scope + '|week', function () { return net.board(null, scope, 'week'); });
      var all = (data || []).map(function (x) {
        if (isC) return { rank: x.rank, name: ccName(x.country), flag: FLAGS[x.country] || FLAGS.XX, hasFlag: true, noAv: true, score: x.points, me: !!x.is_mine };
        var lkB = x.is_me ? P.look : x.look && Object.keys(x.look).length ? Object.assign({}, newProfile().look, x.look) : lookFromSeed(x.username);
        return { rank: x.rank, name: x.username + (x.is_me ? ' (you)' : ''), flag: FLAGS[x.country] || FLAGS.XX, hasFlag: true, av: AVS[lkB.bg] || AVS[1], look: lkB, score: x.points, me: !!x.is_me };
      });
      var showL = all.slice(0, 10), mineL = all.filter(function (x) { return x.me; })[0];
      if (mineL && showL.indexOf(mineL) < 0) showL.push(mineL);
      if (!mineL && !isC && data) showL.push({ rank: '\u2013', name: mp.name + ' (you)', flag: mp.flag, hasFlag: true, av: mp.av, look: P.look, score: 0, me: true });
      return { resetIn: fmtLeft((this.wk && this.wk.ends_at ? Date.parse(this.wk.ends_at) : weekEndAt(now)) - now), loading: data == null, tabs: tabsB,
        rows: showL.map(function (x) { return { rank: x.rank, name: x.name, initial: x.name.charAt(0).toUpperCase(), avCls: x.noAv ? undefined : x.av, look: x.look, noAv: !!x.noAv, flag: x.flag, hasFlag: x.hasFlag, score: fmtNum(x.score) + ' points', cls: 'brow' + (x.me ? ' me' : '') + (x.rank <= 3 ? ' top' + x.rank : '') }; }) };
    }
    if (which === 'friends') (P.friends.length ? P.friends.map(function (f) { return f.name; }) : FRIEND_NAMES).forEach(function (n, i) { rows.push(mk(n, FLAGS.SI, AVS[(i + 2) % 8], Math.round((200 + r() * 1400) * frac))); });
    else if (which === 'slo') for (var i = 0; i < 24; i++) rows.push(mk(SLO_NAMES[i % SLO_NAMES.length], (FLAGS[P.cc] || FLAGS.XX), AVS[i % 8], Math.round((300 + 2600 * Math.pow(r(), 1.6)) * frac)));
    else for (var j = 0; j < 24; j++) { var w = WORLD[(j * 7) % WORLD.length]; rows.push(mk(w.user, FLAGS[w.cc], AVS[j % 8], Math.round((500 + 4200 * Math.pow(r(), 1.8)) * frac))); }
    rows.push({ name: mp.name + ' (you)', flag: mp.flag, hasFlag: true, av: mp.av, score: P.week.score, me: true });
    rows.sort(function (a, b) { return b.score - a.score; });
    var meIdx = rows.findIndex(function (x) { return x.me; });
    var show = rows.slice(0, 10).map(function (x, k) { return Object.assign({ rank: k + 1 }, x); });
    if (meIdx >= 10) show.push(Object.assign({ rank: meIdx + 1 }, rows[meIdx]));
    var nextMon = new Date(now); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return { resetIn: fmtLeft(nextMon - now),
      tabs: tabsB.slice(0, 3),
      rows: show.map(function (x) { return { rank: x.rank, name: x.name, initial: x.name.charAt(0).toUpperCase(), avCls: x.av, flag: x.flag, hasFlag: x.hasFlag, score: fmtNum(x.score) + ' points', cls: 'brow' + (x.me ? ' me' : '') + (x.rank <= 3 ? ' top' + x.rank : '') }; }) };
  }
  hofView(now) {
    /* live: the real winners of past Saturday cups, from the server (empty until a cup has been played) */
    if (!this.preview) { var meP = this.prof, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return (this.hall || []).map(function (h) { var d0 = new Date(h.day + 'T00:00:00Z'), lk0 = h.look && Object.keys(h.look).length ? Object.assign({}, newProfile().look, h.look) : lookFromSeed(h.username);
        return { when: d0.getUTCDate() + ' ' + MON[d0.getUTCMonth()], name: h.is_me ? meP.name + ' (you)' : h.username, look: h.is_me ? meP.look : lk0, initial: String(h.username || '?').charAt(0).toUpperCase(), avCls: AVS[(h.is_me ? meP.look : lk0).bg] || AVS[2], flag: FLAGS[h.country] || FLAGS.XX, hasFlag: true, cls: 'brow' + (h.is_me ? ' me' : '') }; }); }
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
