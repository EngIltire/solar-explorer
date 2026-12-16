"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, useTexture } from "@react-three/drei";
import { PLANETS } from "@/data/bodies";
import { ALL_TEXTURE_URLS, TEXTURES } from "@/data/textures";
import { Starfield } from "./Starfield";
import { Sun } from "./Sun";
import { Planet } from "./Planet";
import { Earth } from "./Earth";
import { SaturnRings } from "./SaturnRings";
import { Orbits } from "./Orbits";
import { CameraRig } from "./CameraRig";
import { SimulationDriver } from "./SimulationDriver";

// Start every texture download in parallel as soon as this module loads,
// instead of one by one as components mount.
if (typeof window !== "undefined") {
  for (const url of ALL_TEXTURE_URLS) useTexture.preload(url);
}

const SURFACE: Partial<Record<string, string>> = {
  mercury: TEXTURES.mercury,
  venus: TEXTURES.venus,
  mars: TEXTURES.mars,
  jupiter: TEXTURES.jupiter,
  saturn: TEXTURES.saturn,
  uranus: TEXTURES.uranus,
  neptune: TEXTURES.neptune,
};

function SolarSystem() {
  return (
    <>
      <Starfield />
      <Sun />
      {PLANETS.map((planet) =>
        planet.id === "earth" ? (
          <Earth key={planet.id} planet={planet} />
        ) : (
          <Planet
            key={planet.id}
            planet={planet}
            textureUrl={SURFACE[planet.id]}
            attachments={planet.id === "saturn" ? <SaturnRings planetRadius={planet.radius} /> : undefined}
          />
        ),
      )}
    </>
  );
}

function NoWebGL() {
  return (
    <div className="flex h-full items-center justify-center p-8 text-center text-starlight">
      <p className="max-w-sm text-base leading-relaxed">
        This explorer needs WebGL, which this browser has turned off or doesn&apos;t support. Try an up-to-date
        Chrome, Edge, Firefox or Safari.
      </p>
    </div>
  );
}

export default function Experience() {
  return (
    <Canvas
      className="!absolute inset-0"
      camera={{ position: [0, 72, 132], fov: 45, near: 0.1, far: 2500 }}
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      fallback={<NoWebGL />}
      aria-label="3D view of the solar system"
    >
      <color attach="background" args={["#000000"]} />
      <AdaptiveDpr pixelated={false} />
      <SimulationDriver />
      <Orbits />
      <Suspense fallback={null}>
        <SolarSystem />
      </Suspense>
      <CameraRig />
    </Canvas>
  );
}
