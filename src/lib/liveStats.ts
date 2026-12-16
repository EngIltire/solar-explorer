import type { BodyId } from "@/data/bodies";
import {
  AU_KM,
  LIGHT_KM_S,
  distanceAU,
  elementsAt,
  heliocentricAU,
  length,
  orbitalSpeedKmS,
} from "@/sim/kepler";

export interface LiveStats {
  /** Distance from the Sun (planets only). */
  sunAU?: number;
  /** Distance from Earth (all bodies except Earth). */
  earthAU?: number;
  /** Orbital speed (planets only). */
  speedKmS?: number;
  /** Light travel time from Earth, seconds. */
  lightFromEarthS?: number;
  /** Light travel time from the Sun, seconds (planets only). */
  lightFromSunS?: number;
}


/** Where a body is on a given date, from the JPL elements. */
export function liveStats(id: BodyId, epochMs: number): LiveStats {
  const earth = heliocentricAU("earth", epochMs);
  if (id === "sun") {
    const d = length(earth);
    return { earthAU: d, lightFromEarthS: (d * AU_KM) / LIGHT_KM_S };
  }
  const pos = heliocentricAU(id, epochMs);
  const r = length(pos);
  const stats: LiveStats = {
    sunAU: r,
    speedKmS: orbitalSpeedKmS(r, elementsAt(id, epochMs).a),
    lightFromSunS: (r * AU_KM) / LIGHT_KM_S,
  };
  if (id !== "earth") {
    const d = distanceAU(pos, earth);
    stats.earthAU = d;
    stats.lightFromEarthS = (d * AU_KM) / LIGHT_KM_S;
  }
  return stats;
}
