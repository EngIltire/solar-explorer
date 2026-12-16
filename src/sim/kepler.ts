/**
 * Planet positions from JPL's "Keplerian Elements for Approximate Positions
 * of the Major Planets" (E. M. Standish, JPL/Caltech), Table 1, valid for
 * 1800 AD – 2050 AD. Heliocentric, J2000 ecliptic and equinox.
 * https://ssd.jpl.nasa.gov/planets/approx_pos.html
 */
import type { PlanetId } from "@/data/bodies";

export const J2000_JD = 2451545.0;
export const AU_KM = 149_597_870.7;
export const LIGHT_KM_S = 299_792.458;
/** Sun's gravitational parameter, km³/s². */
export const GM_SUN_KM3_S2 = 1.32712440018e11;

/** First and last day the elements are valid for. */
export const VALID_FROM_MS = Date.UTC(1800, 0, 1);
export const VALID_TO_MS = Date.UTC(2050, 11, 31, 23, 59, 59);

const DEG = Math.PI / 180;

/** [value at J2000, rate per Julian century] */
type Elem = readonly [number, number];

export interface OrbitalElements {
  /** Semi-major axis, AU. */
  a: Elem;
  /** Eccentricity. */
  e: Elem;
  /** Inclination, degrees. */
  I: Elem;
  /** Mean longitude, degrees. */
  L: Elem;
  /** Longitude of perihelion, degrees. */
  varpi: Elem;
  /** Longitude of the ascending node, degrees. */
  Omega: Elem;
}

export const ELEMENTS: Record<PlanetId, OrbitalElements> = {
  mercury: {
    a: [0.38709927, 0.00000037],
    e: [0.20563593, 0.00001906],
    I: [7.00497902, -0.00594749],
    L: [252.2503235, 149472.67411175],
    varpi: [77.45779628, 0.16047689],
    Omega: [48.33076593, -0.12534081],
  },
  venus: {
    a: [0.72333566, 0.0000039],
    e: [0.00677672, -0.00004107],
    I: [3.39467605, -0.0007889],
    L: [181.9790995, 58517.81538729],
    varpi: [131.60246718, 0.00268329],
    Omega: [76.67984255, -0.27769418],
  },
  // Earth–Moon barycentre, as in the JPL table.
  earth: {
    a: [1.00000261, 0.00000562],
    e: [0.01671123, -0.00004392],
    I: [-0.00001531, -0.01294668],
    L: [100.46457166, 35999.37244981],
    varpi: [102.93768193, 0.32327364],
    Omega: [0, 0],
  },
  mars: {
    a: [1.52371034, 0.00001847],
    e: [0.0933941, 0.00007882],
    I: [1.84969142, -0.00813131],
    L: [-4.55343205, 19140.30268499],
    varpi: [-23.94362959, 0.44441088],
    Omega: [49.55953891, -0.29257343],
  },
  jupiter: {
    a: [5.202887, -0.00011607],
    e: [0.04838624, -0.00013253],
    I: [1.30439695, -0.00183714],
    L: [34.39644051, 3034.74612775],
    varpi: [14.72847983, 0.21252668],
    Omega: [100.47390909, 0.20469106],
  },
  saturn: {
    a: [9.53667594, -0.0012506],
    e: [0.05386179, -0.00050991],
    I: [2.48599187, 0.00193609],
    L: [49.95424423, 1222.49362201],
    varpi: [92.59887831, -0.41897216],
    Omega: [113.66242448, -0.28867794],
  },
  uranus: {
    a: [19.18916464, -0.00196176],
    e: [0.04725744, -0.00004397],
    I: [0.77263783, -0.00242939],
    L: [313.23810451, 428.48202785],
    varpi: [170.9542763, 0.40805281],
    Omega: [74.01692503, 0.04240589],
  },
  neptune: {
    a: [30.06992276, 0.00026291],
    e: [0.00859048, 0.00005105],
    I: [1.77004347, 0.00035372],
    L: [-55.12002969, 218.45945325],
    varpi: [44.96476227, -0.32241464],
    Omega: [131.78422574, -0.00508664],
  },
};

export type Vec3 = [number, number, number];

export function julianDay(epochMs: number): number {
  return epochMs / 86_400_000 + 2440587.5;
}

/** Julian centuries since J2000. */
export function centuriesSinceJ2000(epochMs: number): number {
  return (julianDay(epochMs) - J2000_JD) / 36525;
}

function at([v0, rate]: Elem, T: number): number {
  return v0 + rate * T;
}

/** Angle in radians wrapped to (−π, π]. */
function wrapPi(x: number): number {
  const t = Math.PI * 2;
  let r = (x + Math.PI) % t;
  if (r < 0) r += t;
  return r - Math.PI;
}

/** Solve Kepler's equation M = E − e·sin E for E (radians), Newton's method. */
export function solveKepler(M: number, e: number): number {
  const m = wrapPi(M);
  let E = e < 0.8 ? m : Math.PI * Math.sign(m || 1);
  for (let i = 0; i < 30; i++) {
    const dE = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  return E;
}

export interface Elements {
  a: number;
  e: number;
  I: number;
  omega: number;
  Omega: number;
  M: number;
}

/** Elements at a date, angles in radians. */
export function elementsAt(id: PlanetId, epochMs: number): Elements {
  const el = ELEMENTS[id];
  const T = centuriesSinceJ2000(epochMs);
  const L = at(el.L, T);
  const varpi = at(el.varpi, T);
  const Omega = at(el.Omega, T);
  return {
    a: at(el.a, T),
    e: at(el.e, T),
    I: at(el.I, T) * DEG,
    omega: (varpi - Omega) * DEG,
    Omega: Omega * DEG,
    M: (L - varpi) * DEG,
  };
}

/** Heliocentric ecliptic position (AU) for a given eccentric anomaly. */
export function positionFromE(el: Elements, E: number): Vec3 {
  const xp = el.a * (Math.cos(E) - el.e);
  const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const cw = Math.cos(el.omega);
  const sw = Math.sin(el.omega);
  const cO = Math.cos(el.Omega);
  const sO = Math.sin(el.Omega);
  const cI = Math.cos(el.I);
  const sI = Math.sin(el.I);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ];
}

/** Heliocentric ecliptic position (AU) of a planet at a date. */
export function heliocentricAU(id: PlanetId, epochMs: number): Vec3 {
  const el = elementsAt(id, epochMs);
  return positionFromE(el, solveKepler(el.M, el.e));
}

export function length(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function distanceAU(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Orbital speed from the vis-viva equation, km/s. */
export function orbitalSpeedKmS(rAU: number, aAU: number): number {
  return Math.sqrt(GM_SUN_KM3_S2 * (2 / (rAU * AU_KM) - 1 / (aAU * AU_KM)));
}

/* ---------- Mapping real space to the on-screen model ---------- */

/** Distances are compressed so the whole system fits on screen. */
const SCALE_K = 16;
const SCALE_P = 0.5;

export function displayRadius(rAU: number): number {
  return SCALE_K * Math.pow(Math.max(rAU, 0), SCALE_P);
}

/**
 * Scene position for a heliocentric ecliptic vector. Direction is kept
 * exactly (so inclinations are true); only the distance is compressed.
 * Scene axes: +Y is ecliptic north; ecliptic +X → scene +X, +Y → scene −Z.
 */
export function toScene(v: Vec3): Vec3 {
  const r = length(v);
  if (r === 0) return [0, 0, 0];
  const s = displayRadius(r) / r;
  return [v[0] * s, v[2] * s, -v[1] * s];
}

/** Points along a planet's orbit at a date, in scene space. */
export function orbitPathScene(id: PlanetId, epochMs: number, segments = 360): Vec3[] {
  const el = elementsAt(id, epochMs);
  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    pts.push(toScene(positionFromE(el, (i / segments) * Math.PI * 2)));
  }
  return pts;
}
