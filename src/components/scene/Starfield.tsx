"use client";

import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { BackSide } from "three";
import { TEXTURES } from "@/data/textures";
import { prepareColorTexture } from "@/lib/textures";

/** The Milky Way on the inside of a huge sphere around everything. */
export function Starfield() {
  const gl = useThree((s) => s.gl);
  const raw = useTexture(TEXTURES.stars);
  const map = useMemo(() => prepareColorTexture(raw, gl), [raw, gl]);
  return (
    <mesh renderOrder={-1} raycast={() => null}>
      <sphereGeometry args={[900, 64, 32]} />
      <meshBasicMaterial map={map} side={BackSide} depthWrite={false} toneMapped={false} color="#9a9aa6" />
    </mesh>
  );
}
