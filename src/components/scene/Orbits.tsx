"use client";

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { PLANETS } from "@/data/bodies";
import { orbitPathScene } from "@/sim/kepler";
import { useSimStore } from "@/store/useSimStore";

const DAY = 86_400_000;
/** Orbits change very slowly, so their shape is redrawn once per simulated decade. */
const DECADE = 3652.5 * DAY;

export function Orbits() {
  const show = useSimStore((s) => s.showOrbits);
  const selected = useSimStore((s) => s.selected);
  const decade = useSimStore((s) => Math.round(s.displayEpochMs / DECADE));
  const paths = useMemo(
    () => PLANETS.map((p) => ({ id: p.id, points: orbitPathScene(p.id, decade * DECADE) })),
    [decade],
  );
  if (!show) return null;
  return (
    <group>
      {paths.map(({ id, points }) => {
        const active = id === selected;
        return (
          <Line
            key={id}
            points={points}
            color={active ? "#F6B44E" : "#8FB4E8"}
            lineWidth={active ? 1.6 : 1}
            transparent
            opacity={active ? 0.75 : 0.22}
            depthWrite={false}
            raycast={() => null}
          />
        );
      })}
    </group>
  );
}
