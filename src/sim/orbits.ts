/** Spin helpers. Orbital positions live in kepler.ts. */

export const MS_PER_DAY = 86_400_000;
const TAU = Math.PI * 2;

/** Wrap an angle into [0, 2π). */
export function wrapAngle(rad: number): number {
  const r = rad % TAU;
  return r < 0 ? r + TAU : r;
}

/** Spin angle (radians) after `days`, for a rotation period in hours. */
export function spinAngle(rotationHours: number, days: number): number {
  return wrapAngle((TAU * days * 24) / rotationHours);
}

/**
 * Spin shown on screen. Real spin at high time speeds would strobe
 * (Earth would turn 7 times a second at one week per second), so the
 * visible angular speed is capped while keeping the true direction.
 */
export function visibleSpinStep(
  rotationHours: number,
  daysStep: number,
  frameSeconds: number,
  maxRadPerSecond = 1.6,
): number {
  const real = (TAU * daysStep * 24) / rotationHours;
  const cap = maxRadPerSecond * frameSeconds;
  if (Math.abs(real) <= cap) return real;
  return Math.sign(real) * cap;
}
