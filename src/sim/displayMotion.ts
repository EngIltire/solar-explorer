import type { PlanetId } from "@/data/bodies";
import { ELEMENTS } from "./kepler";

/**
 * Display-only orbit speeds, so every planet visibly moves.
 *
 * Real orbital periods range from 88 days (Mercury) to 165 years (Neptune),
 * so at any one speed the outer planets look frozen. On screen each planet
 * laps in P' = P_earth · (P / P_earth)^K instead of P. Earth keeps its real
 * speed (so the date and Earth's position agree), inner planets still move
 * faster than outer ones, and the spread is squeezed from 1 : 684 to 1 : 3.7.
 * The date, distances and facts in the UI stay real.
 */
export const DISPLAY_EXPONENT = 0.2;

/** Real sidereal period in days, from the JPL mean-longitude rate. */
export function realPeriodDays(id: PlanetId): number {
  const degPerCentury = ELEMENTS[id].L[1];
  return (360 * 36525) / degPerCentury;
}

/** On-screen period in days of simulated time. */
export function displayPeriodDays(id: PlanetId): number {
  const pe = realPeriodDays("earth");
  return pe * Math.pow(realPeriodDays(id) / pe, DISPLAY_EXPONENT);
}

/**
 * Extra mean anomaly (radians) to add per simulated day, on top of the real
 * motion, so the planet laps in its display period.
 */
export function extraRadiansPerDay(id: PlanetId): number {
  const TAU = Math.PI * 2;
  return TAU / displayPeriodDays(id) - TAU / realPeriodDays(id);
}

/** Keep an accumulated angle in (−π, π] so it never loses precision. */
export function wrapAngle(x: number): number {
  const t = Math.PI * 2;
  let r = (x + Math.PI) % t;
  if (r < 0) r += t;
  return r - Math.PI;
}
