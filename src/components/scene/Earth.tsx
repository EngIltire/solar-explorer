"use client";

import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, BackSide, ShaderMaterial } from "three";
import type { PlanetInfo } from "@/data/bodies";
import { TEXTURES } from "@/data/textures";
import { prepareColorTexture, prepareDataTexture } from "@/lib/textures";
import { Planet } from "./Planet";

const surfaceVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPosW = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Day side lit by the Sun at the origin, city lights on the night side,
// sun glint on the oceans and a thin blue rim at the edge.
const surfaceFragment = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform sampler2D specMap;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(-vPosW);
    vec3 V = normalize(cameraPosition - vPosW);
    float ndl = dot(N, L);
    float dayMix = smoothstep(-0.12, 0.22, ndl);

    vec3 day = texture2D(dayMap, vUv).rgb;
    vec3 night = texture2D(nightMap, vUv).rgb * 1.8;
    float water = texture2D(specMap, vUv).r;

    vec3 H = normalize(L + V);
    float glint = pow(max(dot(N, H), 0.0), 90.0) * water * 0.35 * step(0.0, ndl);
    vec3 lit = day * (max(ndl, 0.0) * 1.15 + 0.02) + vec3(1.0, 0.95, 0.85) * glint;
    vec3 color = mix(night, lit, dayMix);

    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    color += vec3(0.30, 0.55, 1.0) * rim * 0.3 * smoothstep(-0.1, 0.5, ndl);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormalV;
  void main() {
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragment = /* glsl */ `
  varying vec3 vNormalV;
  void main() {
    float intensity = pow(max(0.62 - dot(vNormalV, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    gl_FragColor = vec4(0.32, 0.6, 1.0, 1.0) * intensity * 0.9;
  }
`;

export function Earth({ planet }: { planet: PlanetInfo }) {
  const gl = useThree((s) => s.gl);
  const raw = useTexture({
    day: TEXTURES.earthDay,
    night: TEXTURES.earthNight,
    clouds: TEXTURES.earthClouds,
    spec: TEXTURES.earthSpecular,
  });

  const { surface, clouds } = useMemo(() => {
    const day = prepareColorTexture(raw.day, gl);
    const night = prepareColorTexture(raw.night, gl);
    const spec = prepareDataTexture(raw.spec, gl);
    const cloudTex = prepareDataTexture(raw.clouds, gl);
    const material = new ShaderMaterial({
      uniforms: { dayMap: { value: day }, nightMap: { value: night }, specMap: { value: spec } },
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
    });
    return { surface: material, clouds: cloudTex };
  }, [raw, gl]);

  const atmosphere = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        blending: AdditiveBlending,
        side: BackSide,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const r = planet.radius;

  return (
    <Planet
      planet={planet}
      surface={
        <>
          <sphereGeometry args={[r, 96, 64]} />
          <primitive object={surface} attach="material" />
        </>
      }
      spinning={
        <mesh scale={1.012} raycast={() => null}>
          <sphereGeometry args={[r, 96, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            alphaMap={clouds}
            transparent
            opacity={0.9}
            depthWrite={false}
            roughness={1}
          />
        </mesh>
      }
      attachments={
        <mesh scale={1.06} raycast={() => null}>
          <sphereGeometry args={[r, 64, 48]} />
          <primitive object={atmosphere} attach="material" />
        </mesh>
      }
    />
  );
}
