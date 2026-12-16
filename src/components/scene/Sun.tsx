"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, type Group, type Mesh } from "three";
import { SUN } from "@/data/bodies";
import { TEXTURES } from "@/data/textures";
import { prepareColorTexture } from "@/lib/textures";
import { getGlowTexture } from "@/lib/glowTexture";
import { bodyRegistry } from "@/lib/bodyRegistry";
import { useBodyPointer } from "@/lib/useBodyPointer";
import { simClock } from "@/sim/clock";
import { visibleSpinStep } from "@/sim/orbits";
import { BodyLabel } from "./BodyLabel";

export function Sun() {
  const gl = useThree((s) => s.gl);
  const raw = useTexture(TEXTURES.sun);
  const map = useMemo(() => prepareColorTexture(raw, gl), [raw, gl]);
  const glow = useMemo(() => getGlowTexture(), []);
  const group = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const pointer = useBodyPointer("sun");

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    bodyRegistry.set("sun", g);
    return () => {
      bodyRegistry.delete("sun");
    };
  }, []);

  useFrame(() => {
    if (!body.current) return;
    body.current.rotation.y += visibleSpinStep(
      SUN.rotationHours,
      simClock.lastStepDays,
      simClock.lastFrameSeconds,
    );
  }, -2);

  return (
    <group ref={group}>
      <mesh
        ref={body}
        onClick={pointer.onClick}
        onPointerOver={pointer.onPointerOver}
        onPointerOut={pointer.onPointerOut}
      >
        <sphereGeometry args={[SUN.radius, 64, 48]} />
        {/* Over-bright colour so the surface reads as glowing, not lit. */}
        <meshBasicMaterial map={map} color={[1.7, 1.35, 1.05]} toneMapped={false} />
      </mesh>
      <sprite scale={SUN.radius * 5.2} raycast={() => null}>
        <spriteMaterial map={glow} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.9} toneMapped={false} />
      </sprite>
      <sprite scale={SUN.radius * 13} raycast={() => null}>
        <spriteMaterial map={glow} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.28} toneMapped={false} />
      </sprite>
      {/* The only light in the system, so night sides face away from the Sun. */}
      <pointLight intensity={3.2} decay={0} color="#fff3e0" />
      <ambientLight intensity={0.035} />
      <BodyLabel id="sun" name={SUN.name} offset={SUN.radius + 1.4} selected={pointer.selected} />
    </group>
  );
}
