"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { advanceClock, simClock } from "@/sim/clock";
import { getSpeed } from "@/sim/speeds";
import { useSimStore } from "@/store/useSimStore";

/** Advances simulated time once per frame, before anything reads it. */
export function SimulationDriver() {
  const sinceUi = useRef(0);
  useFrame((_, delta) => {
    const s = useSimStore.getState();
    const rate = getSpeed(s.speedId).daysPerSecond * (s.reverse ? -1 : 1);
    // Hold time still while the planets load, so the app opens on today.
    const hitEdge = advanceClock(delta, rate, s.paused || !s.sceneReady);
    if (hitEdge && !s.paused) {
      s.stopAtRangeEdge();
      s.setDisplayEpoch(simClock.epochMs);
      return;
    }
    sinceUi.current += delta;
    if (sinceUi.current >= 0.25) {
      sinceUi.current = 0;
      s.setDisplayEpoch(simClock.epochMs);
    }
  }, -3);
  return null;
}
