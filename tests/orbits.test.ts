import { describe, expect, it } from "vitest";
import { PLANETS } from "@/data/bodies";
import { spinAngle, visibleSpinStep, wrapAngle } from "@/sim/orbits";
import { advanceClock, setEpoch, simClock } from "@/sim/clock";
import { VALID_FROM_MS, VALID_TO_MS } from "@/sim/kepler";
import { SPEEDS, getSpeed } from "@/sim/speeds";
import { describeOffset, formatSimDate, fromDateInputValue, toDateInputValue } from "@/sim/format";

const TAU = Math.PI * 2;
const earth = PLANETS.find((p) => p.id === "earth")!;

describe("orbits", () => {
  it("wraps angles into [0, 2π)", () => {
    expect(wrapAngle(-0.5)).toBeCloseTo(TAU - 0.5);
    expect(wrapAngle(TAU + 1)).toBeCloseTo(1);
  });

  it("spins Earth once per sidereal day", () => {
    expect(spinAngle(earth.rotationHours, earth.rotationHours / 24)).toBeCloseTo(0, 6);
  });

  it("caps visible spin so fast time never strobes", () => {
    const step = visibleSpinStep(24, 1, 1 / 60, 1.6);
    expect(step).toBeCloseTo(1.6 / 60);
    expect(visibleSpinStep(-24, 1, 1 / 60, 1.6)).toBeCloseTo(-1.6 / 60);
    expect(visibleSpinStep(24, 0, 1 / 60)).toBe(0);
  });

});

describe("clock", () => {
  it("advances by speed and stands still when paused", () => {
    setEpoch(Date.UTC(2026, 0, 1));
    const start = simClock.epochMs;
    advanceClock(0.05, 30, false);
    expect(simClock.epochMs - start).toBeCloseTo(0.05 * 30 * 86_400_000);
    const mid = simClock.epochMs;
    advanceClock(0.05, 30, true);
    expect(simClock.epochMs).toBe(mid);
  });

  it("runs backwards and stops at the edges of the supported date range", () => {
    setEpoch(Date.UTC(2026, 0, 1));
    const start = simClock.epochMs;
    advanceClock(0.05, -30, false);
    expect(simClock.epochMs).toBeLessThan(start);
    setEpoch(VALID_TO_MS - 1000);
    expect(advanceClock(0.1, 365, false)).toBe(true);
    expect(simClock.epochMs).toBe(VALID_TO_MS);
    expect(setEpoch(Date.UTC(900, 0, 1))).toBe(VALID_FROM_MS);
  });

  it("clamps long frames so planets never jump", () => {
    setEpoch(Date.UTC(2026, 0, 1));
    const start = simClock.epochMs;
    advanceClock(5, 1, false);
    expect(simClock.epochMs - start).toBeCloseTo(0.1 * 86_400_000);
  });
});

describe("speeds and format", () => {
  it("falls back to the default speed for unknown ids", () => {
    expect(getSpeed("nope").id).toBe("real");
    expect(SPEEDS.map((s) => s.daysPerSecond)).toEqual([...SPEEDS.map((s) => s.daysPerSecond)].sort((a, b) => a - b));
  });

  it("describes how far the date is from today", () => {
    const now = Date.UTC(2026, 11, 17, 6);
    expect(describeOffset(now + 30_000, now)).toBe("Now");
    expect(describeOffset(now + 3600_000, now)).toBe("Today");
    expect(describeOffset(now + 3 * 86_400_000, now)).toBe("3 days ahead");
    expect(describeOffset(now - 4.5 * 365.25 * 86_400_000, now)).toBe("4 years 6 months ago");
  });

  it("round-trips the date input", () => {
    const ms = fromDateInputValue("2031-05-09")!;
    expect(toDateInputValue(ms)).toBe("2031-05-09");
    // Picking today's date keeps the current time of day.
    const now = Date.now();
    expect(Math.abs(fromDateInputValue(toDateInputValue(now), now)! - now)).toBeLessThan(1000);
    expect(fromDateInputValue("nope")).toBeNull();
  });

  it("formats the simulated date in UTC", () => {
    expect(formatSimDate(Date.UTC(2026, 11, 17))).toBe("17 Dec 2026");
    expect(formatSimDate(Number.NaN)).toBe("—");
  });
});
