/**
 * Every sound on the site is played from here, with the Web Audio API. All of it is made in the
 * browser except the music (public/sounds/music-beyond-the-silence.mp3) and the footsteps, which
 * are single steps cut from a recording (public/sounds/footsteps-hallway.mp3). Sound is off until
 * the visitor turns it on (and browsers only allow it after a click or key press anyway); the
 * choice and the two volumes are remembered.
 *
 * Three buses meet in a gentle limiter:
 * - music: "Beyond the Silence" by MeeGiStudio (Pixabay), looped with a crossfade, at the music volume.
 * - effects: the sounds of things you do (doors, footsteps, paper, pencil, keys, the elevator), at
 *   the effects volume, and always under the music.
 * - ambience: a quiet bed for the room you are in (see the end of this file), at the effects
 *   volume and lower still. It crossfades as you move between rooms.
 * Everything pauses while the tab is hidden.
 */

export const SOUND_KEY = "c2-sound";
export const SOUND_EVENT = "c2-sound";
export const MUSIC_VOL_KEY = "c2-sound-music";
export const FX_VOL_KEY = "c2-sound-fx";
export const VOLUME_EVENT = "c2-sound-volume";

/** Volumes on a first visit, 0–1. */
const DEFAULT_MUSIC = 0.8;
const DEFAULT_FX = 0.7;
/** Each bus at full volume: the effects and the room sit under the music. */
const MUSIC_LEVEL = 0.9;
const FX_LEVEL = 0.18;
const AMB_LEVEL = 0.3;

type Bus = "music" | "fx" | "amb";
let ctx: AudioContext | null = null;
let out: GainNode;
let musicBus: GainNode;
let fx: GainNode;
let ambBus: GainNode;
let noise: AudioBuffer;
const taps = {} as Record<Bus, AnalyserNode>;
let timer = 0;
let playing = false;

export function soundOn() {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
function readVol(key: string, dflt: number) {
  try {
    const s = localStorage.getItem(key);
    const v = s === null ? NaN : parseFloat(s);
    return Number.isFinite(v) ? clamp(v) : dflt;
  } catch {
    return dflt;
  }
}
/** The visitor's music and effects volumes, 0–1. */
export const volumes = () => ({ music: readVol(MUSIC_VOL_KEY, DEFAULT_MUSIC), fx: readVol(FX_VOL_KEY, DEFAULT_FX) });

/** Glide a level to `v` over `secs`, from wherever it is now (no clicks). */
function ramp(p: AudioParam, v: number, secs: number, c = ctx!) {
  const t = c.currentTime;
  p.cancelScheduledValues(t);
  p.setValueAtTime(p.value, t);
  p.linearRampToValueAtTime(v, t + secs);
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
    const v = volumes();
    const bus = (name: Bus, level: number) => {
      const g = ctx!.createGain();
      g.gain.value = level;
      g.connect(out);
      // a read-only tap, so the QA can hear each bus
      const a = ctx!.createAnalyser();
      a.fftSize = 2048;
      g.connect(a);
      taps[name] = a;
      return g;
    };
    musicBus = bus("music", MUSIC_LEVEL * v.music);
    fx = bus("fx", FX_LEVEL * v.fx);
    ambBus = bus("amb", AMB_LEVEL * v.fx);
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
  if (on) {
    loadSteps();
    music();
    startAmbience();
  } else {
    stopMusic();
    stopAmbience();
    stopSteps();
  }
  document.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: on }));
}

/** Set the music or effects volume (0–1), remembered. Music at 0 stops it (and its download). */
export function setVolume(kind: "music" | "fx", value: number) {
  const v = clamp(value);
  try {
    localStorage.setItem(kind === "music" ? MUSIC_VOL_KEY : FX_VOL_KEY, String(v));
  } catch {}
  if (ctx) {
    if (kind === "music") ramp(musicBus.gain, MUSIC_LEVEL * v, 0.25);
    else {
      ramp(fx.gain, FX_LEVEL * v, 0.25);
      ramp(ambBus.gain, AMB_LEVEL * v, 0.25);
    }
  }
  if (kind === "music") {
    if (v === 0) stopMusic();
    else music();
  }
  document.dispatchEvent(new CustomEvent(VOLUME_EVENT, { detail: volumes() }));
}

// ---------------------------------------------------------------- music
// "Beyond the Silence" by MeeGiStudio (Pixabay, Pixabay Content License: free to use, no credit
// required), chosen by Arpit on 12 Dec 2026 for the "nostalgic cinematic" sound: piano, cello and
// soft strings. public/sounds/music-beyond-the-silence.mp3 is that file turned down to a
// background level (-24 LUFS) and re-encoded at 112 kb/s. It loops by crossfading its own ending
// (which fades out by itself) into its opening, so there is no gap or click at the seam.
const MUSIC_SRC = "/sounds/music-beyond-the-silence.mp3";
/** the track has faded to nothing by here */
const MUSIC_END = 146;
const MUSIC_XF = 5;
const MUSIC_FADE_IN = 3;
const MUSIC_FADE_OUT = 1.2;

let musicBytes: Promise<ArrayBuffer> | null = null;
let musicBuf: AudioBuffer | null = null;
let musicLoading: Promise<AudioBuffer | null> | null = null;
let voices: { src: AudioBufferSourceNode; g: GainNode }[] = [];
/** every pass of the track still making a sound, fading ones included */
const sounding = new Set<AudioBufferSourceNode>();

/** Download the track (no audio context needed). Only done once sound is on, or was on last visit. */
export function prefetchMusic() {
  if (!musicBytes && typeof window !== "undefined")
    musicBytes = fetch(MUSIC_SRC, { priority: "low" } as RequestInit)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .catch((e) => {
        musicBytes = null;
        throw e;
      });
  return musicBytes;
}

function loadMusic(c: AudioContext) {
  if (musicBuf) return Promise.resolve(musicBuf);
  if (!musicLoading)
    musicLoading = prefetchMusic()!
      .then((b) => c.decodeAudioData(b.slice(0)))
      .then((buf) => (musicBuf = buf))
      .catch(() => {
        musicLoading = null; // try again next time
        return null;
      });
  return musicLoading;
}

/** Start one pass of the track at time t, fading in over `fade` seconds, and queue the next pass. */
function pass(c: AudioContext, buf: AudioBuffer, t: number, fade: number) {
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + fade);
  const end = Math.min(MUSIC_END, buf.duration);
  const next = t + end - MUSIC_XF;
  g.gain.setValueAtTime(1, next);
  g.gain.linearRampToValueAtTime(0, t + end);
  src.connect(g).connect(musicBus);
  src.start(t, 0, end);
  const v = { src, g };
  voices.push(v);
  sounding.add(src);
  src.onended = () => {
    voices = voices.filter((x) => x !== v);
    sounding.delete(src);
  };
  // queue the next pass a little before it is due
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (playing && musicBuf) pass(c, musicBuf, next, MUSIC_XF);
  }, Math.max(0, (next - c.currentTime - 1) * 1000));
}

/** Start the music (if sound is on and the music volume is above 0). Never starts a second copy. */
export function music() {
  if (!soundOn() || volumes().music === 0) return;
  const c = audio();
  if (!c || playing) return;
  playing = true;
  loadMusic(c).then((buf) => {
    if (!buf || !playing || voices.length) return;
    pass(c, buf, c.currentTime + 0.05, MUSIC_FADE_IN);
  });
}

/** Fade the music out (each pass on its own, so a quick restart crossfades instead of jumping). */
export function stopMusic() {
  if (!ctx || !playing) return;
  playing = false;
  clearTimeout(timer);
  const t = ctx.currentTime;
  for (const v of voices) {
    ramp(v.g.gain, 0, MUSIC_FADE_OUT);
    try {
      v.src.stop(t + MUSIC_FADE_OUT + 0.05);
    } catch {}
  }
  voices = [];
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

// ---------------------------------------------------------------- the Work room's studio
/** Soft keyboard clicks: `n` keys over `dur` seconds, a little uneven like real typing. */
export function keys(n = 8, dur = 1) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("keys");
  let t = c.currentTime + 0.01;
  const step = dur / n;
  for (let i = 0; i < n; i++) {
    const s = c.createBufferSource();
    s.buffer = noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2600 + Math.random() * 1400;
    bp.Q.value = 2.4;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16 + Math.random() * 0.06, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    s.connect(bp).connect(g).connect(fx);
    s.start(t, Math.random() * 0.8, 0.06);
    t += step * (0.6 + Math.random() * 0.8);
  }
}
/** A small desk-lamp switch: a click down and its spring back. */
export function lampSwitch() {
  if (!soundOn()) return;
  tick(1.9);
  window.setTimeout(() => tick(1.4), 55);
}
/** A pencil line being drawn: a short dry scratch. */
export function pencil(dur = 0.5) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  note("pencil");
  const t = c.currentTime + 0.005;
  const s = c.createBufferSource();
  s.buffer = noise;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2200;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.6;
  bp.frequency.setValueAtTime(3600, t);
  bp.frequency.linearRampToValueAtTime(5200, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.09, t + 0.06);
  g.gain.linearRampToValueAtTime(0.07, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(hp).connect(bp).connect(g).connect(fx);
  s.start(t, Math.random() * 0.4, dur + 0.02);
}

// ---------------------------------------------------------------- room ambience
/**
 * A quiet bed of sound for each room, made here (nothing to download), built only when sound is
 * on and you are in that room, and crossfaded as you move. Under the music and the effects.
 * - corridor: a soft draught along the hall, and now and then a far-off glint: something to find.
 * - work (and the toolbox): a warm studio, the low hush of a room and the odd creak of wood.
 * - about (and the journey and achievements): close and intimate, a page settling now and then.
 * - contact: warm and welcoming, a small fire crackling low.
 * The quick view has none: it is the plain page.
 */
export type Room = "corridor" | "work" | "about" | "contact" | "none";

export function roomFor(path: string): Room {
  const top = (path.replace(/\/+$/, "") || "/").split("/")[1] ?? "";
  if (top === "") return "corridor";
  if (top === "work" || top === "toolbox") return "work";
  if (top === "about" || top === "journey" || top === "achievements") return "about";
  if (top === "contact") return "contact";
  if (top === "quick") return "none";
  return "corridor"; // the 404 page is a corner of the corridor
}

type Bed = { room: Room; g: GainNode; srcs: AudioScheduledSourceNode[]; alive: boolean };
let room: Room = "none";
let bed: Bed | null = null;
/** beds still sounding, the one fading out included */
const beds = new Set<Bed>();
const AMB_XF = 2.5;
let bedNoiseBuf: AudioBuffer | null = null;

/** Seven seconds of soft stereo noise that loops without a seam (its end is faded into its start). */
function bedNoise(c: AudioContext) {
  if (bedNoiseBuf) return bedNoiseBuf;
  const sr = c.sampleRate;
  const len = Math.floor(sr * 7);
  const xf = Math.floor(sr * 0.5);
  const buf = c.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(len + xf);
    let b = 0;
    for (let i = 0; i < raw.length; i++) {
      b = 0.9 * b + 0.1 * (Math.random() * 2 - 1);
      raw[i] = b * 0.15; // a whisper: the room is felt more than heard
    }
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = raw[i];
    // the extra half second fades in over the opening, so the end runs into it
    for (let i = 0; i < xf; i++) {
      const k = i / xf;
      d[i] = raw[i] * Math.sqrt(k) + raw[len + i] * Math.sqrt(1 - k);
    }
  }
  return (bedNoiseBuf = buf);
}

function loopOf(c: AudioContext, b: Bed) {
  const s = c.createBufferSource();
  s.buffer = bedNoise(c);
  s.loop = true;
  s.start(c.currentTime, Math.random() * 6);
  b.srcs.push(s);
  return s;
}
function filter(c: AudioContext, type: BiquadFilterType, f: number, q = 0.7) {
  const n = c.createBiquadFilter();
  n.type = type;
  n.frequency.value = f;
  n.Q.value = q;
  return n;
}
function gain(c: AudioContext, v: number) {
  const g = c.createGain();
  g.gain.value = v;
  return g;
}
/** A slow wobble of `param` by ±depth, `rate` times a second. */
function wobble(c: AudioContext, b: Bed, param: AudioParam, rate: number, depth: number) {
  const o = c.createOscillator();
  o.frequency.value = rate;
  const d = gain(c, depth);
  o.connect(d).connect(param);
  o.start(c.currentTime);
  b.srcs.push(o);
}
/** Every `min`–`max` seconds, while this bed is the room's and the tab is in view, call `fn`. */
function every(b: Bed, min: number, max: number, fn: (c: AudioContext) => void) {
  window.setTimeout(() => {
    if (!b.alive || !ctx) return;
    if (!document.hidden && ctx.state === "running") fn(ctx);
    every(b, min, max, fn);
  }, (min + Math.random() * (max - min)) * 1000);
}
/** A short burst of filtered noise into the bed: a page settling, wood creaking. */
function burst(c: AudioContext, to: AudioNode, opts: { f: [number, number]; q: number; dur: number; lvl: number; pan: number }) {
  const t = c.currentTime + 0.02;
  const s = c.createBufferSource();
  s.buffer = noise;
  const bp = filter(c, "bandpass", opts.f[0], opts.q);
  bp.frequency.setValueAtTime(opts.f[0], t);
  bp.frequency.linearRampToValueAtTime(opts.f[1], t + opts.dur);
  const g = gain(c, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(opts.lvl, t + opts.dur * 0.35);
  g.gain.linearRampToValueAtTime(0, t + opts.dur);
  const p = c.createStereoPanner();
  p.pan.value = opts.pan;
  s.connect(bp).connect(g).connect(p).connect(to);
  s.start(t, Math.random() * 0.5, opts.dur + 0.05);
}

const BUILD: Record<Exclude<Room, "none">, (c: AudioContext, b: Bed) => void> = {
  corridor(c, b) {
    // two draughts, one each side, drifting at their own pace
    for (const [pan, rate, f] of [
      [-0.55, 0.043, 360],
      [0.55, 0.061, 520],
    ]) {
      const bp = filter(c, "bandpass", f, 0.8);
      const amp = gain(c, 0.55);
      const p = c.createStereoPanner();
      p.pan.value = pan;
      loopOf(c, b).connect(bp).connect(amp).connect(p).connect(b.g);
      wobble(c, b, bp.frequency, rate, f * 0.35);
      wobble(c, b, amp.gain, rate * 1.7, 0.3);
    }
    // a far-off glint: one soft high note, slow to arrive and slow to go
    const NOTES = [1174.7, 1318.5, 1568, 1760, 2093];
    every(b, 12, 26, (c) => {
      const t = c.currentTime + 0.02;
      const f = NOTES[Math.floor(Math.random() * NOTES.length)];
      const p = c.createStereoPanner();
      p.pan.value = Math.random() * 1.2 - 0.6;
      p.connect(b.g);
      for (const [m, lvl] of [
        [1, 0.05],
        [2, 0.012],
      ]) {
        const o = c.createOscillator();
        o.frequency.value = f * m;
        const g = gain(c, 0);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(lvl, t + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
        o.connect(g).connect(p);
        o.start(t);
        o.stop(t + 4.1);
      }
    });
  },
  work(c, b) {
    // the low hush of a warm room, and a little air
    loopOf(c, b).connect(filter(c, "lowpass", 240)).connect(gain(c, 0.9)).connect(b.g);
    loopOf(c, b).connect(filter(c, "highpass", 3200)).connect(gain(c, 0.05)).connect(b.g);
    // now and then the wood of the desk or a shelf settles
    every(b, 18, 38, (c) => burst(c, b.g, { f: [320, 260], q: 4, dur: 0.35, lvl: 0.14, pan: Math.random() - 0.5 }));
  },
  about(c, b) {
    // a small, close room
    const lp = filter(c, "lowpass", 700);
    loopOf(c, b).connect(lp).connect(gain(c, 0.45)).connect(b.g);
    wobble(c, b, lp.frequency, 0.05, 120);
    // a page settling somewhere on the desk
    every(b, 16, 34, (c) => burst(c, b.g, { f: [1800, 3200], q: 0.9, dur: 0.5, lvl: 0.06, pan: Math.random() * 1.2 - 0.6 }));
  },
  contact(c, b) {
    // a low warm roar…
    const roar = gain(c, 0.7);
    loopOf(c, b).connect(filter(c, "lowpass", 170)).connect(roar).connect(b.g);
    wobble(c, b, roar.gain, 0.09, 0.2);
    // …and a fire's crackle: sparse little snaps, never quite repeating (a 5 s loop)
    const sr = c.sampleRate;
    const buf = c.createBuffer(1, sr * 5, sr);
    const d = buf.getChannelData(0);
    for (let t = 0; t < 5; t += 0.01 + Math.random() * 0.09) {
      const amp = Math.pow(Math.random(), 3) * (Math.random() < 0.08 ? 1 : 0.35);
      const k0 = Math.floor(t * sr);
      const len = 30 + Math.floor(Math.random() * 120);
      for (let k = 0; k < len && k0 + k < d.length; k++) d[k0 + k] += amp * Math.exp(-k / (len / 4)) * (Math.random() * 2 - 1);
    }
    const s = c.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start(c.currentTime, Math.random() * 4);
    b.srcs.push(s);
    s.connect(filter(c, "highpass", 500)).connect(filter(c, "lowpass", 3200)).connect(gain(c, 0.5)).connect(b.g);
  },
};

function fadeBed(secs: number) {
  if (!bed || !ctx) return;
  const b = bed;
  bed = null;
  b.alive = false;
  ramp(b.g.gain, 0, secs);
  const t = ctx.currentTime + secs + 0.1;
  for (const s of b.srcs)
    try {
      s.stop(t);
    } catch {}
  window.setTimeout(() => {
    b.g.disconnect();
    beds.delete(b);
  }, (secs + 0.3) * 1000);
}

function playRoom() {
  if (!soundOn()) return;
  const c = audio();
  if (!c || bed?.room === room) return;
  fadeBed(AMB_XF);
  if (room === "none") return;
  const b: Bed = { room, g: c.createGain(), srcs: [], alive: true };
  b.g.gain.value = 0;
  b.g.connect(ambBus);
  BUILD[room](c, b);
  ramp(b.g.gain, 1, AMB_XF, c);
  bed = b;
  beds.add(b);
  note("ambience:" + room);
}

/** Tell the sound which room you are in: its ambience crossfades in (if sound is on). */
export function setRoom(r: Room) {
  room = r;
  if (ctx) playRoom(); // before the first gesture there is no sound yet: it starts with it
}
/** Start the current room's ambience (after the first gesture, with sound remembered on). */
export function startAmbience() {
  playRoom();
}
export function stopAmbience() {
  fadeBed(1.2);
}

// ---------------------------------------------------------------- read-only state for the QA scripts
function rms(a?: AnalyserNode) {
  if (!a) return -Infinity;
  const d = new Float32Array(a.fftSize);
  a.getFloatTimeDomainData(d);
  let s = 0;
  for (const x of d) s += x * x;
  return 10 * Math.log10(s / d.length + 1e-12);
}
if (typeof window !== "undefined")
  (window as unknown as { __c2Sound: object }).__c2Sound = {
    playing: () => playing,
    state: () => ctx?.state ?? "none",
    stepsReady: () => !!steps && cuts.length,
    liveSteps: () => live.size,
    /** passes of the track sounding now (2 only while one crossfades into the next) */
    musicVoices: () => sounding.size,
    musicLoaded: () => !!musicBuf,
    room: () => room,
    ambience: () => bed?.room ?? "none",
    beds: () => beds.size,
    volumes,
    /** each bus's loudness right now, in dB (RMS over the last ~43 ms) */
    levels: () => ({ music: rms(taps.music), fx: rms(taps.fx), amb: rms(taps.amb) }),
    busGain: () => (ctx ? { music: musicBus.gain.value, fx: fx.gain.value, amb: ambBus.gain.value } : null),
    log: [] as string[],
  };
function note(what: string) {
  if (typeof window !== "undefined") (window as unknown as { __c2Sound: { log: string[] } }).__c2Sound.log.push(what);
}
