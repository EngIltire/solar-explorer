"use client";

import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { DoubleSide, RingGeometry, Vector3 } from "three";
import { TEXTURES } from "@/data/textures";
import { prepareColorTexture } from "@/lib/textures";

/**
 * Saturn's rings in the planet's equatorial plane. The ring texture runs
 * from the inner edge to the outer edge, so UVs are remapped radially.
 */
export function SaturnRings({ planetRadius }: { planetRadius: number }) {
  const gl = useThree((s) => s.gl);
  const raw = useTexture(TEXTURES.saturnRing);
  const map = useMemo(() => prepareColorTexture(raw, gl), [raw, gl]);

  const geometry = useMemo(() => {
    const inner = planetRadius * 1.24;
    const outer = planetRadius * 2.27;
    const geo = new RingGeometry(inner, outer, 160, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    if (pos && uv) {
      const v = new Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
      }
      uv.needsUpdate = true;
    }
    return geo;
  }, [planetRadius]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
      {/* Self-lit: sunlight grazes the ring plane, which would leave it nearly black. */}
      <meshBasicMaterial map={map} color={[2.1, 1.95, 1.75]} transparent side={DoubleSide} depthWrite={false} />
    </mesh>
  );
}
