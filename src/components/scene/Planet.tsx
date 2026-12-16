"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import type { Group } from "three";
import type { PlanetInfo } from "@/data/bodies";
import { prepareColorTexture } from "@/lib/textures";
import { bodyRegistry } from "@/lib/bodyRegistry";
import { useBodyPointer } from "@/lib/useBodyPointer";
import { simClock } from "@/sim/clock";
import { visibleSpinStep } from "@/sim/orbits";
import { heliocentricAU, toScene } from "@/sim/kepler";
import { extraRadiansPerDay, wrapAngle } from "@/sim/displayMotion";
import { BodyLabel } from "./BodyLabel";

const DEG = Math.PI / 180;

interface Props {
  planet: PlanetInfo;
  /** Colour map; omit when `surface` supplies its own material. */
  textureUrl?: string;
  /** Replaces the default textured sphere (used by Earth). */
  surface?: ReactNode;
  /** Extra objects that tilt with the planet but don't spin (rings). */
  attachments?: ReactNode;
  /** Objects that spin with the surface (clouds). */
  spinning?: ReactNode;
}

function TexturedSurface({ url, radius }: { url: string; radius: number }) {
  const gl = useThree((s) => s.gl);
  const raw = useTexture(url);
  const map = useMemo(() => prepareColorTexture(raw, gl), [raw, gl]);
  return (
    <>
      <sphereGeometry args={[radius, 64, 48]} />
      <meshStandardMaterial map={map} roughness={0.92} metalness={0} />
    </>
  );
}

export function Planet({ planet, textureUrl, surface, attachments, spinning }: Props) {
  const orbitGroup = useRef<Group>(null);
  const spinGroup = useRef<Group>(null);
  const pointer = useBodyPointer(planet.id);
  // Obliquity above 90° already encodes retrograde spin, so spin uses |period|.
  const spinHours = Math.abs(planet.rotationHours);
  // Display-only extra orbit angle, so slow outer planets visibly move.
  const boostPerDay = useMemo(() => extraRadiansPerDay(planet.id), [planet.id]);
  const phase = useRef(0);
  const seenJumps = useRef(simClock.jumps);

  useEffect(() => {
    const g = orbitGroup.current;
    if (!g) return;
    bodyRegistry.set(planet.id, g);
    return () => {
      bodyRegistry.delete(planet.id);
    };
  }, [planet.id]);

  useFrame(() => {
    const g = orbitGroup.current;
    if (g) {
      // A date jump shows true positions again.
      if (seenJumps.current !== simClock.jumps) {
        seenJumps.current = simClock.jumps;
        phase.current = 0;
      }
      phase.current = wrapAngle(phase.current + simClock.lastStepDays * boostPerDay);
      // JPL elements for the date, plus the display speed-up; distance compressed.
      const [x, y, z] = toScene(heliocentricAU(planet.id, simClock.epochMs, phase.current));
      g.position.set(x, y, z);
    }
    if (spinGroup.current) {
      spinGroup.current.rotation.y += visibleSpinStep(
        spinHours,
        simClock.lastStepDays,
        simClock.lastFrameSeconds,
      );
    }
  }, -2);

  return (
    <group ref={orbitGroup}>
      <group rotation={[0, 0, -planet.axialTiltDeg * DEG]}>
        <group ref={spinGroup}>
          <mesh
            onClick={pointer.onClick}
            onPointerOver={pointer.onPointerOver}
            onPointerOut={pointer.onPointerOut}
          >
            {surface ?? (textureUrl ? <TexturedSurface url={textureUrl} radius={planet.radius} /> : null)}
          </mesh>
          {spinning}
        </group>
        {attachments}
      </group>
      <BodyLabel id={planet.id} name={planet.name} offset={planet.radius + 1} selected={pointer.selected} />
    </group>
  );
}

