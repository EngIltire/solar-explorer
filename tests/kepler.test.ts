import { describe, expect, it } from "vitest";
import {
  AU_KM,
  distanceAU,
  displayRadius,
  heliocentricAU,
  length,
  orbitalSpeedKmS,
  solveKepler,
  toScene,
} from "@/sim/kepler";

describe("Kepler solver", () => {
  it("satisfies M = E − e·sin E", () => {
    for (const e of [0, 0.0167, 0.2056, 0.6]) {
      for (const M of [-3, -1, 0.1, 1, 2.5, 3.1]) {
        const E = solveKepler(M, e);
        const back = E - e * Math.sin(E);
        expect(Math.cos(back)).toBeCloseTo(Math.cos(M), 9);
        expect(Math.sin(back)).toBeCloseTo(Math.sin(M), 9);
      }
    }
  });
});

describe("real-world checks (JPL approximate elements)", () => {
  it("Earth is nearest the Sun in early January and farthest in early July", () => {
    // 2024 perihelion: Jan 3, 0.98331 AU. Aphelion: Jul 5, 1.01672 AU.
    expect(length(heliocentricAU("earth", Date.UTC(2024, 0, 3)))).toBeCloseTo(0.9833, 3);
    expect(length(heliocentricAU("earth", Date.UTC(2024, 6, 5)))).toBeCloseTo(1.0167, 3);
  });

  it("finds the 2003 Mars close approach (55.76 million km on Aug 27)", () => {
    const t = Date.UTC(2003, 7, 27, 10);
    const d = distanceAU(heliocentricAU("mars", t), heliocentricAU("earth", t)) * AU_KM;
    expect(Math.abs(d - 55.76e6)).toBeLessThan(0.6e6);
  });

  it("keeps every planet between its perihelion and aphelion", () => {
    const ranges: Record<string, [number, number]> = {
      mercury: [0.307, 0.467],
      venus: [0.718, 0.729],
      mars: [1.381, 1.667],
      jupiter: [4.95, 5.46],
      saturn: [9.0, 10.12],
      uranus: [18.28, 20.1],
      neptune: [29.8, 30.33],
    };
    for (const [id, [lo, hi]] of Object.entries(ranges)) {
      for (let y = 1800; y <= 2050; y += 7) {
        const r = length(heliocentricAU(id as never, Date.UTC(y, 3, 1)));
        expect(r, `${id} ${y}`).toBeGreaterThan(lo);
        expect(r, `${id} ${y}`).toBeLessThan(hi);
      }
    }
  });

  it("gives Earth's orbital speed near 29.8 km/s", () => {
    expect(orbitalSpeedKmS(1, 1)).toBeCloseTo(29.78, 1);
  });
});

describe("scene mapping", () => {
  it("compresses distance but keeps direction", () => {
    const v: [number, number, number] = [3, 4, 0.5];
    const s = toScene(v);
    expect(Math.hypot(...s)).toBeCloseTo(displayRadius(Math.hypot(...v)));
    // ecliptic +Y maps to scene −Z, ecliptic north to scene +Y
    expect(Math.sign(s[2])).toBe(-1);
    expect(Math.sign(s[1])).toBe(1);
  });
});
