/**
 * Sound for the app:
 * - a quiet space drone made with the Web Audio API (no file to download);
 * - each body's own recording, played through one shared <audio> element.
 * Nothing plays until the visitor turns sound on (browsers block autoplay).
 */
import { RECORDINGS, type BodyId } from "@/data/bodies";

type AudioCtor = typeof AudioContext;

interface DroneGraph {
  ctx: AudioContext;
  master: GainNode;
}

let drone: DroneGraph | null = null;
let droneOn = false;
let voiceId: BodyId | null = null;
const listeners = new Set<(id: BodyId | null) => void>();

const DRONE_LEVEL = 0.5;
const DRONE_DUCKED = 0.12;
const VOICE_LEVEL = 0.9;

function getCtor(): AudioCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function buildDrone(): DroneGraph | null {
  if (drone) return drone;
  const Ctor = getCtor();
  if (!Ctor) return null;
  const ctx = new Ctor();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 380;
  filter.Q.value = 4;
  filter.connect(master);

  const voices: Array<[number, OscillatorType, number, number]> = [
    [55, "sawtooth", 0.03, -7],
    [82.4, "sawtooth", 0.025, 5],
    [110, "sine", 0.05, 0],
  ];
  for (const [freq, type, level, detune] of voices) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const gain = ctx.createGain();
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(filter);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 220;
  lfo.connect(lfoDepth);
  lfoDepth.connect(filter.frequency);
  lfo.start();

  drone = { ctx, master };
  return drone;
}

function setDroneLevel(level: number, seconds = 0.5): void {
  if (!drone) return;
  const now = drone.ctx.currentTime;
  drone.master.gain.cancelScheduledValues(now);
  drone.master.gain.setTargetAtTime(level, now, seconds);
}

function emit(): void {
  for (const l of listeners) l(voiceId);
}

/** Subscribe to which body's sound is playing (null when none). */
export function onVoiceChange(fn: (id: BodyId | null) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function currentVoice(): BodyId | null {
  return voiceId;
}

/** One <audio> element per body, so switching never cuts a sound short. */
const players = new Map<BodyId, HTMLAudioElement>();
const fades = new Map<HTMLAudioElement, number>();

function getPlayer(id: BodyId): HTMLAudioElement {
  let el = players.get(id);
  if (el) return el;
  el = new Audio();
  el.preload = "auto";
  el.src = RECORDINGS[id].src;
  el.addEventListener("ended", () => {
    if (voiceId !== id) return;
    voiceId = null;
    if (droneOn) setDroneLevel(DRONE_LEVEL, 1);
    emit();
  });
  players.set(id, el);
  return el;
}

/** Fade one element's volume, then run `done`. */
function fade(el: HTMLAudioElement, to: number, ms: number, done?: () => void): void {
  window.clearInterval(fades.get(el));
  const from = el.volume;
  const steps = Math.max(1, Math.round(ms / 30));
  let i = 0;
  const timer = window.setInterval(() => {
    i++;
    el.volume = Math.min(1, Math.max(0, from + ((to - from) * i) / steps));
    if (i >= steps) {
      window.clearInterval(timer);
      fades.delete(el);
      done?.();
    }
  }, 30);
  fades.set(el, timer);
}

/** Start downloading a body's sound so it plays without delay when asked. */
export function preloadVoice(id: BodyId): void {
  if (typeof window === "undefined") return;
  const el = getPlayer(id);
  if (el.readyState === 0) el.load();
}

/** Play a body's own sound, fading out whatever was playing. */
export function playVoice(id: BodyId): Promise<boolean> {
  const prev = voiceId ? players.get(voiceId) : undefined;
  const el = getPlayer(id);
  if (prev && prev !== el) fade(prev, 0, 400, () => prev.pause());
  voiceId = id;
  emit();
  if (droneOn) setDroneLevel(DRONE_DUCKED, 0.4);
  el.currentTime = 0;
  el.volume = 0;
  return el
    .play()
    .then(() => {
      if (voiceId === id) fade(el, VOICE_LEVEL, 700);
      return true;
    })
    .catch(() => {
      if (voiceId === id) {
        voiceId = null;
        emit();
      }
      return false;
    });
}

export function stopVoice(): void {
  if (!voiceId) return;
  const el = players.get(voiceId);
  voiceId = null;
  if (droneOn) setDroneLevel(DRONE_LEVEL, 1);
  emit();
  if (el) fade(el, 0, 400, () => el.pause());
}

/** Turn all sound on or off. Returns false if audio isn't available. */
export function setSoundOn(on: boolean): boolean {
  if (on) {
    const g = buildDrone();
    if (!g) return false;
    void g.ctx.resume().catch(() => undefined);
    droneOn = true;
    setDroneLevel(voiceId ? DRONE_DUCKED : DRONE_LEVEL, 0.6);
  } else {
    droneOn = false;
    setDroneLevel(0, 0.3);
    stopVoice();
  }
  return true;
}
