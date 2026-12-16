"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { getBody } from "@/data/bodies";
import { bodyRegistry } from "@/lib/bodyRegistry";
import { useSimStore } from "@/store/useSimStore";

const OVERVIEW_DISTANCE = 150;
const MAX_DISTANCE = 340;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Orbit, zoom and pan with the mouse or touch. When a body is selected the
 * camera glides to it, then follows it along its orbit until the visitor
 * picks something else or returns to the overview.
 */
export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const flyToken = useSimStore((s) => s.flyToken);
  const flying = useRef(true);
  const goal = useRef(new Vector3());
  const step = useRef(new Vector3());
  const dir = useRef(new Vector3());

  useEffect(() => {
    flying.current = true;
  }, [flyToken]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    // A drag or zoom by the visitor ends the automatic flight.
    const stop = () => {
      flying.current = false;
    };
    c.addEventListener("start", stop);
    return () => c.removeEventListener("start", stop);
  }, []);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const selected = useSimStore.getState().selected;

    const target = goal.current;
    const obj = selected ? bodyRegistry.get(selected) : undefined;
    if (obj) obj.getWorldPosition(target);
    else target.set(0, 0, 0);

    const radius = selected ? getBody(selected).radius : 0;
    c.minDistance = selected ? radius * 1.8 : 8;

    const instant = prefersReducedMotion();
    const k = instant ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 3.2);

    // Move target and camera together so the view offset is kept.
    step.current.subVectors(target, c.target);
    if (flying.current) step.current.multiplyScalar(k);
    c.target.add(step.current);
    camera.position.add(step.current);

    if (flying.current) {
      const desired = selected ? Math.max(radius * 5.5, 4) : OVERVIEW_DISTANCE;
      dir.current.subVectors(camera.position, c.target);
      const current = dir.current.length() || 1;
      const next = current + (desired - current) * k;
      dir.current.multiplyScalar(next / current);
      camera.position.copy(c.target).add(dir.current);
      const settled = c.target.distanceTo(target) < 0.01 && Math.abs(next - desired) < desired * 0.01;
      if (settled) flying.current = false;
    }
    // Runs after planets move (-2) and before OrbitControls updates (-1).
  }, -1.5);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.9}
      minDistance={8}
      maxDistance={MAX_DISTANCE}
      maxPolarAngle={Math.PI * 0.92}
    />
  );
}
