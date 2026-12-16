import { describe, expect, it } from "vitest";
import { PLANETS } from "@/data/bodies";
import { displayPeriodDays, extraRadiansPerDay, realPeriodDays, wrapAngle } from "@/sim/displayMotion";
import { heliocentricAU } from "@/sim/kepler";
import { getSpeed } from "@/sim/speeds";
import { isTouchpadWheel } from "@/lib/touchpad";

const week = getSpeed("week").daysPerSecond;

describe("display orbit speeds", () => {
  it("uses the real periods (Earth one year, Neptune about 165 years)", () => {
    expect(realPeriodDays("earth")).toBeCloseTo(365.25, 0);
    expect(realPeriodDays("neptune") / 365.25).toBeGreaterThan(160);
  });

  it("keeps Earth at its real speed", () => {
    expect(extraRadiansPerDay("earth")).toBeCloseTo(0, 12);
  });

  it("makes every planet lap within 3 minutes at the opening speed", () => {
    for (const p of PLANETS) {
      expect(displayPeriodDays(p.id) / week, p.id).toBeLessThan(180);
    }
  });

  it("keeps inner planets faster than outer ones", () => {
    const laps = PLANETS.map((p) => displayPeriodDays(p.id));
    for (let i = 1; i < laps.length; i++) expect(laps[i]!).toBeGreaterThan(laps[i - 1]!);
  });

  it("adds no offset when the extra angle is zero", () => {
    const t = Date.UTC(2026, 11, 17);
    expect(heliocentricAU("saturn", t, 0)).toEqual(heliocentricAU("saturn", t));
  });

  it("wraps accumulated angles without drifting", () => {
    expect(Math.cos(wrapAngle(Math.PI * 7))).toBeCloseTo(-1, 9);
    expect(wrapAngle(Math.PI * 4 + 1)).toBeCloseTo(1, 9);
    expect(Math.abs(wrapAngle(1e6))).toBeLessThanOrEqual(Math.PI);
  });
});

describe("touchpad detection", () => {
  const wheel = (deltaX: number, deltaY: number, deltaMode = 0, wheelDeltaY?: number) =>
    ({ deltaX, deltaY, deltaMode, wheelDeltaY }) as unknown as WheelEvent;

  it("treats sideways or small pixel scrolling as a touchpad swipe", () => {
    expect(isTouchpadWheel(wheel(4, 0))).toBe(true);
    expect(isTouchpadWheel(wheel(0, 3.5, 0, -9))).toBe(true);
  });

  it("treats mouse wheel notches as a mouse", () => {
    expect(isTouchpadWheel(wheel(0, 100, 0, -120))).toBe(false);
    expect(isTouchpadWheel(wheel(0, 125, 0, -240))).toBe(false);
    expect(isTouchpadWheel(wheel(0, 3, 1))).toBe(false); // Firefox lines
  });
});
