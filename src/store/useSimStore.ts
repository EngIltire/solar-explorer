import { create } from "zustand";
import type { BodyId } from "@/data/bodies";
import { DEFAULT_SPEED_ID } from "@/sim/speeds";
import { setEpoch } from "@/sim/clock";

interface SimState {
  selected: BodyId | null;
  /** Increments on every selection so the camera re-flies even to the same body. */
  flyToken: number;
  paused: boolean;
  /** Time runs backwards when true. */
  reverse: boolean;
  speedId: string;
  showOrbits: boolean;
  showLabels: boolean;
  sound: boolean;
  /** Throttled copy of the sim clock for the UI (4 Hz). */
  displayEpochMs: number;
  /** Set when time stopped at the edge of the supported date range. */
  hitRangeEdge: boolean;
  /** False until every texture has loaded; time holds still until then. */
  sceneReady: boolean;
  setSceneReady: () => void;
  select: (id: BodyId | null) => void;
  togglePaused: () => void;
  setPaused: (paused: boolean) => void;
  toggleReverse: () => void;
  setSpeed: (id: string) => void;
  toggleOrbits: () => void;
  toggleLabels: () => void;
  setSound: (on: boolean) => void;
  setDisplayEpoch: (ms: number) => void;
  /** Jump to a date and hold it there: time continues at real speed, forwards. */
  jumpTo: (ms: number) => void;
  stopAtRangeEdge: () => void;
}

export const useSimStore = create<SimState>()((set) => ({
  selected: null,
  flyToken: 0,
  paused: false,
  reverse: false,
  speedId: DEFAULT_SPEED_ID,
  showOrbits: true,
  showLabels: true,
  sound: false,
  displayEpochMs: Date.now(),
  hitRangeEdge: false,
  sceneReady: false,
  setSceneReady: () => set({ sceneReady: true, displayEpochMs: setEpoch(Date.now()) }),
  select: (id) => set((s) => ({ selected: id, flyToken: s.flyToken + 1 })),
  togglePaused: () =>
    set((s) =>
      // Resuming after time stopped at the edge of the data would stop again on
      // the very next frame, so start over from today at the same speed instead.
      s.hitRangeEdge && s.paused
        ? { paused: false, hitRangeEdge: false, reverse: false, displayEpochMs: setEpoch(Date.now()) }
        : { paused: !s.paused, hitRangeEdge: false },
    ),
  setPaused: (paused) => set({ paused }),
  toggleReverse: () => set((s) => ({ reverse: !s.reverse, hitRangeEdge: false })),
  setSpeed: (speedId) => set({ speedId }),
  toggleOrbits: () => set((s) => ({ showOrbits: !s.showOrbits })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  setSound: (sound) => set({ sound }),
  setDisplayEpoch: (displayEpochMs) => set({ displayEpochMs }),
  jumpTo: (ms) =>
    set({ displayEpochMs: setEpoch(ms), hitRangeEdge: false, speedId: "real", reverse: false }),
  stopAtRangeEdge: () => set({ paused: true, hitRangeEdge: true }),
}));
