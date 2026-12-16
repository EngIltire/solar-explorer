import { describe, expect, it } from "vitest";
import { liveStats } from "@/lib/liveStats";
import { formatLightTime } from "@/sim/format";

describe("live stats", () => {
  it("puts the Sun about 8 light-minutes from Earth", () => {
    const s = liveStats("sun", Date.UTC(2026, 11, 17));
    expect(s.earthAU!).toBeGreaterThan(0.98);
    expect(s.earthAU!).toBeLessThan(1.02);
    expect(formatLightTime(s.lightFromEarthS!)).toMatch(/^8 min/);
  });

  it("gives Earth a distance and speed but no distance to itself", () => {
    const s = liveStats("earth", Date.UTC(2026, 0, 3));
    expect(s.earthAU).toBeUndefined();
    expect(s.speedKmS!).toBeGreaterThan(30);
    expect(s.speedKmS!).toBeLessThan(30.5);
  });

  it("puts Neptune about 4 light-hours from Earth", () => {
    const s = liveStats("neptune", Date.UTC(2026, 11, 17));
    expect(s.lightFromEarthS! / 3600).toBeGreaterThan(3.9);
    expect(s.lightFromEarthS! / 3600).toBeLessThan(4.4);
  });
});

import { RECORDINGS } from "@/data/bodies";
import { existsSync } from "node:fs";
import path from "node:path";

describe("planet sounds", () => {
  it("gives every body its own sound file, label and source", () => {
    const files = new Set<string>();
    for (const [id, rec] of Object.entries(RECORDINGS)) {
      expect(existsSync(path.join(__dirname, "..", "public", rec.src)), id).toBe(true);
      expect(rec.sourceUrl).toMatch(/^https:\/\//);
      expect(rec.note.length).toBeGreaterThan(20);
      files.add(rec.src);
    }
    expect(files.size).toBe(9);
  });
});
