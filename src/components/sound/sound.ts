/**
 * Every sound on the site is played from here, with the Web Audio API. All of them are made in
 * the browser except the footsteps, which are single steps cut from Arpit's own recording
 * (public/sounds/footsteps-hallway.mp3). Sound is off until the visitor turns it on (and
 * browsers only allow it after a click or key press anyway); the choice is remembered.
 *
 * - music(): an original, endless "vintage instrumental" piece: stride piano, brushed drums and
 *   a clarinet improvising over C6 → Am7 → Dm7 → G7 at 100 bpm. Fades in over 3 s, out over
 *   0.8 s, and pauses while the tab is hidden.
 * - step(): one real footstep from the recording (a synthesized one until it has loaded).
 * - latch(), creak(): a door's handle and hinges. paper(): a page or sheet. drawer(): wood on wood.
 * - tick(), ding(), whir(), clunk(): small mechanical sounds.
 */

export const SOUND_KEY = "c2-sound";
export const SOUND_EVENT = "c2-sound";

let ctx: AudioContext | null = null;
let out: GainNode;
let musicBus: GainNode;
let fx: GainNode;
let noise: AudioBuffer;
let timer = 0;
let playing = false;

export function soundOn() {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.9;
    // a gentle limiter so nothing ever clips
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    out.connect(comp).connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(out);
    fx = ctx.createGain();
    fx.gain.value = 0.8;
    fx.connect(out);
    // a second of soft noise, reused by the effects
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = 0.86 * b + 0.14 * (Math.random() * 2 - 1); // brownish: warmer than white noise
      d[i] = b * 3;
    }
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (soundOn()) ctx.resume();
    });
  }
  if (ctx.state === "suspended" && !document.hidden) ctx.resume();
  return ctx;
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {}
  if (on) loadSteps();
  if (on) music();
  else stopMusic();
  document.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: on }));
}

// ---------------------------------------------------------------- music
// "Vintage instrumental": an original stride-piano piece at 100 bpm in C, I–vi–ii–V
// (C6 → Am7 → Dm7 → G7, one bar each), with brushed drums and a clarinet that improvises a
// gentle tune from the chord tones, resting every eighth bar. It is generated bar by bar, so it
// loops forever without a seam.
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
// chords as MIDI notes: bass root first, then the right hand's chord
const CHORDS = [
  [36, 55, 60, 64, 69], // C6
  [33, 55, 60, 64, 67], // Am7
  [38, 57, 60, 62, 65], // Dm7
  [31, 55, 59, 62, 65], // G7
];
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const RHYTHMS = [
  [1, 1, 2],
  [0.5, 0.5, 1, 2],
  [1.5, 0.5, 2],
  [2, 1, 1],
  [1, 1, 1, 1],
];
const BEAT = 0.6;
const BAR = 4 * BEAT;
const LEVEL = 1.35;

let bar = 0;
let nextBar = 0;
let mel = 72;
let band: GainNode | null = null;
let white: AudioBuffer | null = null;
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** The band's own little chain: a soft top-end roll-off and a small room. */
function bandBus(c: AudioContext) {
  if (band) return band;
  band = c.createGain();
  band.gain.value = LEVEL;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 5000;
  band.connect(lp).connect(musicBus);
  const sr = c.sampleRate;
  const n = Math.floor(sr * 3.4);
  const ir = c.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6;
  }
  const room = c.createConvolver();
  room.buffer = ir;
  const send = c.createGain();
  send.gain.value = 0.125;
  lp.connect(send).connect(room).connect(musicBus);
  white = c.createBuffer(1, sr * 2, sr);
  const w = white.getChannelData(0);
  for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
  return band;
}

function piano(c: AudioContext, dst: AudioNode, t: number, midi: number, level: number, decay: number) {
  for (const [mult, lvl, type] of [
    [1, 1, "triangle"],
    [2, 0.3, "sine"],
    [3, 0.1, "sine"],
  ] as const) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = hz(midi) * mult;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level * lvl, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay / mult);
    o.connect(g).connect(dst);
    o.start(t);
    o.stop(t + decay / mult + 0.05);
  }
}

function clarinet(c: AudioContext, dst: AudioNode, t: number, midi: number, dur: number, level: number) {
  const o = c.createOscillator();
  o.type = "square";
  o.frequency.value = hz(midi);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1400;
  lp.Q.value = 0.6;
  // vibrato that grows in, as a player's would
  const vib = c.createOscillator();
  vib.frequency.value = 5.2;
  const vg = c.createGain();
  vg.gain.setValueAtTime(0, t);
  vg.gain.linearRampToValueAtTime(10, t + Math.min(0.4, dur));
  vib.connect(vg).connect(o.detune);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.06);
  g.gain.setValueAtTime(level * 0.85, t + Math.max(0.07, dur - 0.08));
  g.gain.linearRampToValueAtTime(0, t + dur + 0.12);
  o.connect(lp).connect(g).connect(dst);
  for (const x of [o, vib]) {
    x.start(t);
    x.stop(t + dur + 0.25);
  }
}

/** A brush on the snare: a short swish of filtered noise. */
function brush(c: AudioContext, dst: AudioNode, t: number, type: BiquadFilterType, f: number, level: number, a: number, d: number) {
  const n = c.createBufferSource();
  n.buffer = white;
  const fl = c.createBiquadFilter();
  fl.type = type;
  fl.frequency.value = f;
  fl.Q.value = 0.6;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  n.connect(fl).connect(g).connect(dst);
  n.start(t, Math.random() * 1.5, a + d + 0.05);
}

/** One bar: stride left hand, chord stabs on 2 and 4, brushes, and the clarinet's phrase. */
function playBar(c: AudioContext, t: number, i: number) {
  const dst = bandBus(c);
  const ch = CHORDS[i % CHORDS.length];
  piano(c, dst, t, ch[0], 0.09, 0.6);
  piano(c, dst, t + 2 * BEAT, ch[0] + 7, 0.08, 0.6);
  for (const k of [1, 3]) {
    for (const n of ch.slice(1)) piano(c, dst, t + k * BEAT, n, 0.022, 0.5);
    brush(c, dst, t + k * BEAT, "bandpass", 3200, 0.035, 0.05, 0.22);
  }
  for (let k = 0; k < 4; k++) brush(c, dst, t + k * BEAT, "highpass", 5000, 0.015, 0.002, 0.05);
  // the tune: each note steps to one of the three nearest chord (or, now and then, scale) tones
  const rest = i % 8 === 7;
  const rhythm = rest ? [2, 2] : pick(RHYTHMS);
  const pcs = ch.slice(1).map((n) => n % 12);
  const pool: number[] = [];
  for (let m = 65; m <= 81; m++) if (pcs.includes(m % 12) || (SCALE.includes(m % 12) && Math.random() < 0.25)) pool.push(m);
  let x = 0;
  rhythm.forEach((d, j) => {
    if (!(rest && j === 1)) {
      const near = pool
        .filter((m) => m !== mel)
        .sort((p, q) => Math.abs(p - mel) - Math.abs(q - mel))
        .slice(0, 3);
      mel = pick(near);
      clarinet(c, dst, t + x * BEAT, mel, d * BEAT * 0.92, 0.045);
    }
    x += d;
  });
}

function schedule() {
  const c = ctx;
  if (!c || !playing) return;
  const ahead = c.currentTime + 0.8;
  while (nextBar < ahead) {
    playBar(c, nextBar, bar);
    bar++;
    nextBar += BAR;
  }
}

export function music() {
  if (!soundOn()) return;
  const c = audio();
  if (!c || playing) return;
  playing = true;
  nextBar = c.currentTime + 0.1;
  musicBus.gain.cancelScheduledValues(c.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, c.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.75, c.currentTime + 3);
  schedule();
  timer = window.setInterval(schedule, 250);
}

export function stopMusic() {
  if (!ctx || !playing) return;
  playing = false;
  clearInterval(timer);
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
}

export const musicPlaying = () => playing;

// ---------------------------------------------------------------- footsteps
/** Where each step starts in footsteps-hallway.mp3, in seconds (found by its loudness envelope). */
const STEP_ONSETS = [0.7, 1.28, 1.84, 2.42, 3.0, 3.62, 4.74, 5.28, 5.86, 6.32, 7.06, 7.58, 8.16, 8.62, 9.32, 9.88, 10.44];
type Cut = { at: number; len: number; gain: number };
let steps: AudioBuffer | null = null;
let cuts: Cut[] = [];
let loading: Promise<void> | null = null;
let lastCut = -1;
const live = new Set<{ src: AudioBufferSourceNode; g: GainNode }>();

let bytes: Promise<ArrayBuffer> | null = null;
/** Download the recording (no audio context needed, so this can run before the first click). */
export function prefetchSteps() {
  if (!bytes && typeof window !== "undefined")
    bytes = fetch("/sounds/footsteps-hallway.mp3")
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .catch((e) => {
        bytes = null;
        throw e;
      });
  return bytes;
}

/** Decode the recording once (only after sound is turned on), and cut it into steps. */
export function loadSteps() {
  if (loading || typeof window === "undefined") return loading;
  const c = audio();
  if (!c) return null;
  loading = prefetchSteps()!
    .then((b) => c.decodeAudioData(b.slice(0)))
    .then((buf) => {
      const d = buf.getChannelData(0);
      const sr = buf.sampleRate;
      cuts = STEP_ONSETS.map((on, i) => {
        const at = Math.max(0, on - 0.05);
        const next = STEP_ONSETS[i + 1] ?? buf.duration;
        const len = Math.min(0.46, next - 0.06 - at, buf.duration - at);
        // level every step to the same peak, so none jumps out
        let peak = 0;
        for (let k = Math.floor(at * sr), e = Math.floor((at + len) * sr); k < e; k++) peak = Math.max(peak, Math.abs(d[k]));
        return { at, len, gain: peak > 0 ? Math.min(3, 0.55 / peak) : 1 };
      });
      steps = buf;
    })
    .catch(() => {
      loading = null; // try again next time
    });
  return loading;
}

/** Cut every footstep still sounding, at once (a short fade, so it doesn't click). */
export function stopSteps() {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const v of live) {
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setValueAtTime(v.g.gain.value, t);
    v.g.gain.linearRampToValueAtTime(0, t + 0.04);
    v.src.stop(t + 0.05);
  }
  live.clear();
}

// ---------------------------------------------------------------- effects
/** One footstep. `foot` alternates left/right; `far` (0–1) makes it quieter as you walk away. */
export function step(foot: 0 | 1, far = 0, when = 0) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  if (!steps) loadSteps();
  const t = c.currentTime + when;
  if (steps && cuts.length) {
    // a different step each time, never the same one twice running
    let i = Math.floor(Math.random() * cuts.length);
    if (i === lastCut) i = (i + 1) % cuts.length;
    lastCut = i;
    const cut = cuts[i];
    const src = c.createBufferSource();
    src.buffer = steps;
    src.playbackRate.value = 0.96 + Math.random() * 0.08; // no two quite alike
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 7000 - far * 4500; // further away: softer, duller
    const g = c.createGain();
    const lvl = cut.gain * (0.85 - far * 0.45);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(lvl, t + 0.008);
    g.gain.setValueAtTime(lvl, t + cut.len - 0.08);
    g.gain.linearRampToValueAtTime(0, t + cut.len);
    const pan = c.createStereoPanner();
    pan.pan.value = (foot ? 0.18 : -0.18) * (1 - far * 0.5);
    src.connect(lp).connect(g).connect(pan).connect(fx);
    const v = { src, g };
    live.add(v);
    src.onended = () => live.delete(v);
    src.start(t, cut.at, cut.len + 0.02);
    note("step");
  }
  // until the recording has loaded the step is silent: no stand-in sound
}

/** A small wooden "tok", higher for `pitch` > 1. */
export function tick(pitch = 1) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(760 * pitch, t);
  o.frequency.exponentialRampToValueAtTime(420 * pitch, t + 0.07);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(fx);
  o.start(t);
  o.stop(t + 0.15);
}

// read-only state for the QA scripts
if (typeof window !== "undefined")
  (window as unknown as { __c2Sound: object }).__c2Sound = {
    playing: () => playing,
    state: () => ctx?.state ?? "none",
    stepsReady: () => !!steps && cuts.length,
    liveSteps: () => live.size,
    log: [] as string[],
  };
const note = (what: string) => {
  if (typeof window !== "undefined") (window as unknown as { __c2Sound: { log: string[] } }).__c2Sound.log.push(what);
};

/** The elevator's arrival bell: one soft two-note ding. */
export function ding() {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + 0.01;
  [
    [1046.5, 0],
    [1318.5, 0.16],
  ].forEach(([f, d]) => {
    const t = t0 + d;
    for (const [mult, lvl] of [
      [1, 0.16],
      [2.76, 0.04],
    ]) {
      const o = c.createOscillator();
      o.frequency.value = f * mult;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(lvl, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(fx);
      o.start(t);
      o.stop(t + 1.7);
    }
  });
}

/** The machinery: a low hum and cable rumble that swells and fades over `dur` seconds. */
export function whir(dur = 1.6) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.01;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.5, t + dur * 0.25);
  g.gain.linearRampToValueAtTime(0.4, t + dur * 0.75);
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(fx);
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(52, t);
  o.frequency.linearRampToValueAtTime(74, t + dur * 0.5);
  o.frequency.linearRampToValueAtTime(48, t + dur);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 220;
  const og = c.createGain();
  og.gain.value = 0.22;
  o.connect(lp).connect(og).connect(g);
  o.start(t);
  o.stop(t + dur + 0.05);
  const n = c.createBufferSource();
  n.buffer = noise;
  n.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "lowpass";
  bp.frequency.value = 500;
  const ng = c.createGain();
  ng.gain.value = 0.35;
  n.connect(bp).connect(ng).connect(g);
  n.start(t);
  n.stop(t + dur + 0.05);
}

/** Doors meeting, or a button bottoming out: a short dull clunk. */
export function clunk(level = 1) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.005;
  const o = c.createOscillator();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.1);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.4 * level, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g).connect(fx);
  o.start(t);
  o.stop(t + 0.2);
}

/** A door handle turning and the latch letting go: two small metal clicks. */
export function latch() {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("latch");
  const t0 = c.currentTime + 0.005;
  [
    [0, 0.5, 2600],
    [0.11, 0.35, 1900],
  ].forEach(([d, lvl, f]) => {
    const t = t0 + d;
    const n = c.createBufferSource();
    n.buffer = noise;
    const hp = c.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = f;
    hp.Q.value = 3;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(lvl, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    n.connect(hp).connect(g).connect(fx);
    n.start(t, Math.random() * 0.5, 0.07);
    const o = c.createOscillator();
    o.frequency.value = f * 1.9;
    const og = c.createGain();
    og.gain.setValueAtTime(0, t);
    og.gain.linearRampToValueAtTime(lvl * 0.08, t + 0.002);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(og).connect(fx);
    o.start(t);
    o.stop(t + 0.1);
  });
}

/**
 * An old wooden door's hinges, over `dur` seconds: stick-slip pulses (the hinge catching and
 * letting go) whose rate wanders as the door speeds up and slows, through the resonances of the wood.
 */
export function creak(dur = 0.9, level = 1) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("creak");
  const sr = c.sampleRate;
  const buf = c.createBuffer(1, Math.ceil(sr * dur), sr);
  const d = buf.getChannelData(0);
  let t = 0.02;
  while (t < dur - 0.02) {
    const p = t / dur;
    // slow at the start, quick in the middle, slow again as the door stops
    const rate = 28 + 70 * Math.sin(Math.PI * p) + (Math.random() - 0.5) * 14;
    const amp = Math.sin(Math.PI * Math.min(1, p * 1.4)) * (0.6 + Math.random() * 0.4);
    const k0 = Math.floor(t * sr);
    for (let k = 0; k < 90 && k0 + k < d.length; k++) d[k0 + k] += amp * Math.exp(-k / 14) * (k % 2 ? -1 : 1) * (0.7 + Math.random() * 0.3);
    t += 1 / rate;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const out2 = c.createGain();
  out2.gain.value = 0.5 * level;
  for (const [f, q, l] of [
    [480, 9, 1],
    [1150, 7, 0.7],
    [2300, 5, 0.3],
  ]) {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(f * 0.94, c.currentTime);
    bp.frequency.linearRampToValueAtTime(f * 1.06, c.currentTime + dur); // the pitch bends as it opens
    bp.Q.value = q;
    const g = c.createGain();
    g.gain.value = l;
    src.connect(bp).connect(g).connect(out2);
  }
  out2.connect(fx);
  src.start(c.currentTime + 0.01);
}

/** A sheet of paper: a page turning, a note unfolding. */
export function paper(level = 1) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("paper");
  const t = c.currentTime + 0.005;
  const dur = 0.32;
  const n = c.createBufferSource();
  n.buffer = noise;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 900;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.8;
  bp.frequency.setValueAtTime(1600, t);
  bp.frequency.linearRampToValueAtTime(4200, t + dur * 0.6);
  bp.frequency.linearRampToValueAtTime(2400, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22 * level, t + 0.05);
  g.gain.linearRampToValueAtTime(0.12 * level, t + dur * 0.6);
  g.gain.linearRampToValueAtTime(0, t + dur);
  n.connect(hp).connect(bp).connect(g).connect(fx);
  n.start(t, Math.random() * 0.5, dur + 0.02);
}

/** A wooden drawer sliding (out or back) and coming to rest. */
export function drawer(dur = 0.4) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("drawer");
  const t = c.currentTime + 0.005;
  const n = c.createBufferSource();
  n.buffer = noise;
  n.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "bandpass";
  lp.frequency.value = 420;
  lp.Q.value = 1.2;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.5, t + 0.04);
  g.gain.linearRampToValueAtTime(0.3, t + dur * 0.8);
  g.gain.linearRampToValueAtTime(0, t + dur);
  n.connect(lp).connect(g).connect(fx);
  n.start(t);
  n.stop(t + dur + 0.05);
  window.setTimeout(() => clunk(0.45), dur * 1000);
}
