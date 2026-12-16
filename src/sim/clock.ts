import { MS_PER_DAY } from "./orbits";
import { VALID_FROM_MS, VALID_TO_MS } from "./kepler";

/**
 * Simulation time, kept outside React so per-frame updates never
 * re-render components. Scene parts read it inside useFrame.
 */
export const simClock = {
  /** Simulated time in Unix ms. */
  epochMs: Date.now(),
  /** Days advanced in the most recent frame (negative when reversing). */
  lastStepDays: 0,
  /** Real seconds of the most recent frame. */
  lastFrameSeconds: 0,
  /** Counts date jumps, so the scene can drop display-only offsets. */
  jumps: 0,
};

export function clampEpoch(ms: number): number {
  return Math.min(Math.max(ms, VALID_FROM_MS), VALID_TO_MS);
}

/** Jump to a date (clamped to the range the orbital data is valid for). */
export function setEpoch(ms: number): number {
  simClock.epochMs = clampEpoch(ms);
  simClock.lastStepDays = 0;
  simClock.jumps++;
  return simClock.epochMs;
}

/**
 * Advance time. Returns true when the clock ran into the edge of the valid
 * date range, so the caller can pause.
 */
export function advanceClock(frameSeconds: number, daysPerSecond: number, paused: boolean): boolean {
  // Clamp long frames (tab switch, GC pause) so planets never jump.
  const dt = Math.min(Math.max(frameSeconds, 0), 0.1);
  const stepDays = paused ? 0 : dt * daysPerSecond;
  const next = simClock.epochMs + stepDays * MS_PER_DAY;
  const clamped = clampEpoch(next);
  simClock.lastStepDays = (clamped - simClock.epochMs) / MS_PER_DAY;
  simClock.lastFrameSeconds = dt;
  simClock.epochMs = clamped;
  return clamped !== next;
}
