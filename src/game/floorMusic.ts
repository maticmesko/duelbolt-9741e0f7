// Floor duel music (v5g, Dec 2026). Made live in Web Audio: no file to download, nothing to seek.
// A 4-bar loop in A minor (Am Am F E) whose tempo and layers follow the clock of whoever is answering:
//   above 20 s  a calm pulse (pad, soft kick, bass on the beat)
//   20 s to 10 s  four-on-the-floor kick, galloping bass, off-beat hats, clap
//   10 s to 5 s   + a 16th-note arpeggio, faster
//   last 5 s      + 16th hats, a rising noise sweep, fastest
// Notes are scheduled ahead on the audio clock, so a busy page never makes the music stutter. A turn change
// only moves volumes and a filter (the other player's turn sounds muffled); it never restarts the loop.

type Buf = AudioBuffer;
type Bus = 'kick' | 'bass' | 'hat' | 'clap' | 'arp' | 'pad' | 'rise';

const CHORDS = [
  { bass: 55.0, arp: [220.0, 261.63, 329.63, 440.0] },      // Am
  { bass: 55.0, arp: [220.0, 261.63, 329.63, 523.25] },     // Am
  { bass: 43.65, arp: [174.61, 220.0, 261.63, 349.23] },    // F
  { bass: 41.2, arp: [164.81, 207.65, 246.94, 329.63] },    // E (the leading tone pulls back to Am)
];
const PAD = [[220.0, 261.63, 329.63], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [164.81, 207.65, 246.94]];
const ARP_ORDER = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2];
const GALLOP = [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1];

function bufOf(ctx: BaseAudioContext, sec: number, fill: (t: number, i: number, sr: number) => number): Buf {
  const sr = ctx.sampleRate, n = Math.max(1, Math.floor(sec * sr)), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = fill(i / sr, i, sr);
  return b;
}
let seed = 1234567;
const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };

// additive tone: harmonics up to well below Nyquist, so nothing aliases on any phone
function tone(ctx: BaseAudioContext, f: number, sec: number, odd: boolean, decay: number, bright: number): Buf {
  const nyq = ctx.sampleRate / 2.3, hs: number[] = [];
  for (let h = 1; h * f < nyq && h <= 24; h++) if (!odd || h % 2 === 1) hs.push(h);
  return bufOf(ctx, sec, (t) => {
    let v = 0;
    for (const h of hs) v += Math.sin(2 * Math.PI * f * h * t) / Math.pow(h, bright);
    const a = Math.min(1, t / 0.004) * Math.exp(-t / decay);
    return v * a * 0.32;
  });
}

function bank(ctx: BaseAudioContext) {
  // kick: a sine falling from 156 Hz to 46 Hz (phase = integral of the frequency) with a tiny click
  const kick = bufOf(ctx, 0.42, (t) => {
    const ph = 2 * Math.PI * (46 * t + 110 * 0.045 * (1 - Math.exp(-t / 0.045)));
    return (Math.sin(ph) * Math.exp(-t / 0.16) + (t < 0.006 ? noise() * 0.35 * (1 - t / 0.006) : 0)) * 0.95;
  });
  const hat = bufOf(ctx, 0.06, (t) => noise() * Math.exp(-t / 0.012) * 0.5);
  const ohat = bufOf(ctx, 0.26, (t) => noise() * Math.exp(-t / 0.07) * 0.32);
  const clap = bufOf(ctx, 0.3, (t) => {
    const burst = (t0: number) => (t >= t0 ? Math.exp(-(t - t0) / 0.008) : 0);
    return noise() * (burst(0) * 0.7 + burst(0.011) * 0.6 + burst(0.022) * 0.5 + (t >= 0.03 ? Math.exp(-(t - 0.03) / 0.09) * 0.45 : 0));
  });
  const riser = bufOf(ctx, 2.0, () => noise() * 0.5);
  const bass: Record<string, Buf> = {}, arp: Record<string, Buf> = {};
  for (const c of CHORDS) {
    for (const f of [c.bass, c.bass * 2]) bass[f.toFixed(2)] ||= tone(ctx, f, 0.34, false, 0.12, 1.15);
    for (const f of c.arp) { arp[f.toFixed(2)] ||= tone(ctx, f, 0.3, true, 0.075, 1.0); arp[(f * 2).toFixed(2)] ||= tone(ctx, f * 2, 0.26, true, 0.06, 1.1); }
  }
  return { kick, hat, ohat, clap, riser, bass, arp };
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));

export class FloorMusic {
  ctx: AudioContext;
  out: GainNode;
  b: ReturnType<typeof bank>;
  tone: BiquadFilterNode;
  comp: DynamicsCompressorNode;
  bus = {} as Record<Bus, GainNode>;
  filt = {} as Record<Bus, BiquadFilterNode>;
  pad: { o: OscillatorNode[]; g: GainNode } | null = null;
  rise: { s: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode } | null = null;
  timer: ReturnType<typeof setInterval> | null = null;
  next = 0; step = 0; bpm = 118; I = 0; mine = true; live = false; on = false;

  constructor(ctx: AudioContext, dest: AudioNode) {
    this.ctx = ctx;
    this.b = bank(ctx);
    this.out = ctx.createGain(); this.out.gain.value = 0.0001;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -22; this.comp.knee.value = 8; this.comp.ratio.value = 5; this.comp.attack.value = 0.004; this.comp.release.value = 0.18;
    this.tone = ctx.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 18000; this.tone.Q.value = 0.5;
    this.comp.connect(this.tone); this.tone.connect(this.out); this.out.connect(dest);
    const mk = (k: Bus, vol: number, type?: BiquadFilterType, freq?: number, q?: number) => {
      const g = ctx.createGain(); g.gain.value = vol; this.bus[k] = g;
      if (type) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq || 1000; f.Q.value = q || 0.7; g.connect(f); f.connect(this.comp); this.filt[k] = f; }
      else g.connect(this.comp);
    };
    mk('kick', 0.0001); mk('bass', 0.5, 'lowpass', 800, 2.2); mk('hat', 0.0001, 'highpass', 6500); mk('clap', 0.0001, 'bandpass', 1700, 0.8);
    mk('arp', 0.12, 'lowpass', 1600, 2.5); mk('pad', 0.22, 'lowpass', 2600, 0.4); mk('rise', 0.0001, 'bandpass', 600, 4);
  }

  start(fade = 0.8) {
    if (this.on) return; this.on = true;
    const ctx = this.ctx, t = ctx.currentTime;
    this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), t); this.out.gain.linearRampToValueAtTime(0.65, t + fade);
    // the pad: three soft detuned saws per chord note, kept running; each bar only retunes them
    const g = ctx.createGain(); g.gain.value = 1; g.connect(this.bus.pad);
    const o: OscillatorNode[] = [];
    for (let k = 0; k < 3; k++) for (const det of [-7, 6]) { const x = ctx.createOscillator(); x.type = 'sawtooth'; x.frequency.value = PAD[0]![k]!; x.detune.value = det; const xg = ctx.createGain(); xg.gain.value = 0.11; x.connect(xg); xg.connect(g); x.start(t); o.push(x); }
    this.pad = { o, g };
    const s = ctx.createBufferSource(); s.buffer = this.b.riser; s.loop = true; s.connect(this.bus.rise); s.start(t);
    this.rise = { s, f: this.filt.rise, g: this.bus.rise };
    this.next = t + 0.06; this.step = 0;
    const tick = () => this.tick();
    this.timer = setInterval(tick, 30);
    this.tick();
  }

  // c = seconds left on the clock of whoever is answering; mine = it is this phone's turn; live = a question is open
  set(c: number, mine: boolean, live: boolean) {
    const I = !live ? Math.min(this.I, 1.2) : c > 20 ? 0.4 : c > 10 ? lerp(2, 1, (c - 10) / 10) : c > 5 ? lerp(2.6, 2, (c - 5) / 5) : 3;
    this.bpm = !live ? 118 : c > 20 ? 118 : c > 10 ? lerp(132, 118, (c - 10) / 10) : c > 5 ? lerp(144, 132, (c - 5) / 5) : 152;
    const t = this.ctx.currentTime, ramp = (p: AudioParam, v: number, d = 0.25) => { try { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + d); } catch (e) { /* ignore */ } };
    if (Math.abs(I - this.I) > 0.04) {
      // phone speakers play little below 200 Hz: the mids and highs carry the tension, the kick and bass only add weight
      ramp(this.bus.kick.gain, I < 0.5 ? 0.25 : 0.5);
      ramp(this.bus.hat.gain, I < 1 ? 0.0001 : 0.5);
      ramp(this.bus.clap.gain, I < 1.4 ? 0.0001 : 0.55);
      ramp(this.bus.arp.gain, I < 1 ? 0.12 : I < 1.9 ? 0.2 : lerp(0.32, 0.5, I - 2));
      ramp(this.filt.arp.frequency, I < 1.9 ? 1600 : lerp(2400, 6000, (I - 2) / 1));
      ramp(this.filt.bass.frequency, lerp(700, 2200, I / 3));
      ramp(this.bus.pad.gain, I >= 2.6 ? 0.14 : 0.22);
    }
    if (I >= 2.6 && live) {
      ramp(this.bus.rise.gain, lerp(0.05, 0.32, (5 - c) / 5), 0.15);
      ramp(this.filt.rise.frequency, lerp(500, 6000, (5 - c) / 5), 0.15);
    } else if (this.I >= 2.6) ramp(this.bus.rise.gain, 0.0001, 0.3);
    if (mine !== this.mine) { ramp(this.tone.frequency, mine ? 18000 : 3200, 0.3); this.mine = mine; }
    this.I = I; this.live = live;
  }

  private hit(buf: Buf | undefined, bus: Bus, at: number, vol = 1, rate = 1) {
    if (!buf) return;
    const s = this.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
    if (vol !== 1) { const g = this.ctx.createGain(); g.gain.value = vol; s.connect(g); g.connect(this.bus[bus]); } else s.connect(this.bus[bus]);
    s.start(at);
  }

  private tick() {
    if (!this.on) return;
    const ctx = this.ctx, ahead = ctx.currentTime + 0.22;
    if (this.next < ctx.currentTime - 0.3) this.next = ctx.currentTime + 0.02;   // the page slept: start again from now
    while (this.next < ahead) { this.play(this.step, this.next); this.next += 60 / this.bpm / 4; this.step = (this.step + 1) % 64; }
  }

  private play(st: number, at: number) {
    const I = this.I, s16 = st % 16, bar = Math.floor(st / 16), ch = CHORDS[bar]!, B = this.b;
    if (s16 === 0 && this.pad) this.pad.o.forEach((o, k) => { try { o.frequency.setValueAtTime(PAD[bar]![Math.floor(k / 2)]!, at); } catch (e) { /* ignore */ } });
    // kick: beats 1 and 3 when calm, every beat from 20 s
    if (s16 % 4 === 0 && (I >= 0.5 || s16 % 8 === 0)) this.hit(B.kick, 'kick', at);
    // bass: on the beat when calm, a gallop from 20 s; the octave on the last 16th of each beat
    if (I < 1 ? s16 % 4 === 0 : GALLOP[s16]!) this.hit(B.bass[(s16 % 4 === 3 ? ch.bass * 2 : ch.bass).toFixed(2)], 'bass', at, s16 % 4 === 0 ? 1 : 0.75);
    // hats: off-beat 8ths, 16ths in the last 5 s; an open hat before each new bar
    if (I >= 1 && (s16 % 4 === 2 || (I >= 2.6 && s16 % 2 === 1))) this.hit(s16 === 14 ? B.ohat : B.hat, 'hat', at, s16 % 4 === 2 ? 1 : 0.55);
    if (I >= 1.4 && (s16 === 4 || s16 === 12)) this.hit(B.clap, 'clap', at);
    // arpeggio: soft 8ths when calm, 16ths from 10 s, an octave up in the second half of each bar in the last 5 s
    if (I >= 1.9 || s16 % 2 === 0) { const f = ch.arp[ARP_ORDER[s16]!]! * (I >= 2.6 && s16 >= 8 ? 2 : 1); this.hit(B.arp[f.toFixed(2)], 'arp', at, s16 % 4 === 0 ? 1 : 0.7); }
  }

  // the end: one big hit, then the loop stops
  land() {
    if (!this.on) return;
    const t = this.ctx.currentTime + 0.01;
    this.hit(this.b.kick, 'kick', t, 1.4, 0.8); this.hit(this.b.ohat, 'hat', t, 1.2); this.hit(this.b.bass[CHORDS[0]!.bass.toFixed(2)], 'bass', t, 1.3);
    this.stop(0.9, 0.05);
  }

  stop(fade = 0.3, delay = 0) {
    if (!this.on) return; this.on = false;
    if (this.timer) clearInterval(this.timer); this.timer = null;
    const t = this.ctx.currentTime + delay;
    try { this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), t); this.out.gain.linearRampToValueAtTime(0.0001, t + fade); } catch (e) { /* ignore */ }
    const end = t + fade + 0.05, pad = this.pad, rise = this.rise; this.pad = null; this.rise = null;
    try { pad?.o.forEach((o) => o.stop(end)); rise?.s.stop(end); } catch (e) { /* ignore */ }
  }
}
