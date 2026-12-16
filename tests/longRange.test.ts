import { describe, expect, it } from "vitest";
import { TABLE1_FROM_MS, TABLE1_TO_MS, VALID_TO_MS, heliocentricAU, length } from "@/sim/kepler";
import { getSpeed } from "@/sim/speeds";
import { advanceClock, setEpoch, simClock } from "@/sim/clock";
import { useSimStore } from "@/store/useSimStore";
import { PLANETS } from "@/data/bodies";

const DAY = 86_400_000;

function angleDeg(a: number[], b: number[]): number {
  const dot = a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  const c = dot / (Math.hypot(a[0]!, a[1]!, a[2]!) * Math.hypot(b[0]!, b[1]!, b[2]!));
  return (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI;
}

describe("long-range orbits (JPL Table 2, 1000–2999)", () => {
  it("keeps every planet between its perihelion and aphelion", () => {
    const ranges: Record<string, [number, number]> = {
      mercury: [0.3, 0.475],
      venus: [0.71, 0.735],
      earth: [0.975, 1.025],
      mars: [1.37, 1.68],
      jupiter: [4.9, 5.5],
      saturn: [8.9, 10.2],
      uranus: [18.2, 20.2],
      neptune: [29.7, 30.4],
    };
    for (const [id, [lo, hi]] of Object.entries(ranges)) {
      for (let y = 1000; y <= 2999; y += 37) {
        const r = length(heliocentricAU(id as never, Date.UTC(y, 5, 1)));
        expect(r, `${id} ${y}`).toBeGreaterThan(lo);
        expect(r, `${id} ${y}`).toBeLessThan(hi);
        expect(Number.isFinite(r)).toBe(true);
      }
    }
  });

  it("has no visible jump where Table 1 hands over to Table 2", () => {
    for (const edge of [TABLE1_FROM_MS, TABLE1_TO_MS]) {
      for (const p of PLANETS) {
        const inside = heliocentricAU(p.id, edge);
        const outside = heliocentricAU(p.id, edge + (edge === TABLE1_FROM_MS ? -1 : 1));
        expect(angleDeg(inside, outside), `${p.id} at ${new Date(edge).toISOString()}`).toBeLessThan(1);
      }
    }
  });

  it("lets the fastest speed run for over 15 minutes from today before stopping", () => {
    const secondsToEdge = (VALID_TO_MS - Date.UTC(2026, 11, 17)) / DAY / getSpeed("year").daysPerSecond;
    expect(secondsToEdge).toBeGreaterThan(15 * 60);
  });
});

describe("play after stopping at the edge", () => {
  it("restarts from today instead of stopping again on the next frame", () => {
    setEpoch(VALID_TO_MS - 1000);
    expect(advanceClock(0.1, 365, false)).toBe(true);
    useSimStore.getState().stopAtRangeEdge();
    expect(useSimStore.getState().paused).toBe(true);

    useSimStore.getState().togglePaused();
    const s = useSimStore.getState();
    expect(s.paused).toBe(false);
    expect(s.hitRangeEdge).toBe(false);
    expect(Math.abs(simClock.epochMs - Date.now())).toBeLessThan(5000);
    // The next frame moves forward without hitting the edge.
    expect(advanceClock(0.016, 365.25, false)).toBe(false);
  });

  it("still pauses and resumes normally away from the edge", () => {
    setEpoch(Date.UTC(2026, 0, 1));
    useSimStore.setState({ paused: false, hitRangeEdge: false });
    useSimStore.getState().togglePaused();
    expect(useSimStore.getState().paused).toBe(true);
    const held = simClock.epochMs;
    useSimStore.getState().togglePaused();
    expect(useSimStore.getState().paused).toBe(false);
    expect(simClock.epochMs).toBe(held);
  });
});

describe("planets visibly move", () => {
  it("opens at a speed where Earth laps the Sun in under a minute", () => {
    const fresh = useSimStore.getInitialState();
    const days = getSpeed(fresh.speedId).daysPerSecond;
    expect(365.25 / days).toBeLessThan(60);
  });

  it("keeps the chosen speed when jumping to today", () => {
    useSimStore.getState().setSpeed("month");
    useSimStore.getState().jumpTo(Date.now());
    expect(useSimStore.getState().speedId).toBe("month");
    expect(useSimStore.getState().reverse).toBe(false);
  });
});
