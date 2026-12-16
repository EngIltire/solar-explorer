"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Spherical, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { getBody } from "@/data/bodies";
import { bodyRegistry } from "@/lib/bodyRegistry";
import { useSimStore } from "@/store/useSimStore";
import { isTouchpadWheel } from "@/lib/touchpad";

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
  const gl = useThree((s) => s.gl);
  const eventTarget = useThree((s) => s.events.connected) as HTMLElement | null | undefined;
  const flyToken = useSimStore((s) => s.flyToken);
  const flying = useRef(true);
  const goal = useRef(new Vector3());
  const step = useRef(new Vector3());
  const dir = useRef(new Vector3());
  const swipeOffset = useRef(new Vector3());
  const swipeSpherical = useRef(new Spherical());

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

  // Touchpad: a two-finger swipe rotates the view; a pinch (sent as a wheel
  // event with ctrlKey) and a real mouse wheel still zoom through OrbitControls.
  useEffect(() => {
    const el = eventTarget ?? gl.domElement;
    let lastTouchpadAt = -Infinity;
    const onWheel = (e: WheelEvent) => {
      const c = controls.current;
      // Pinch (ctrlKey) and line-based wheels (a real mouse) always zoom.
      if (!c || e.ctrlKey || e.deltaMode !== 0) return;
      // Inside one swipe, keep treating events as touchpad even if one looks like a notch.
      if (!isTouchpadWheel(e) && e.timeStamp - lastTouchpadAt > 200) return;
      lastTouchpadAt = e.timeStamp;
      // Keep OrbitControls from zooming, and the page from scrolling.
      e.preventDefault();
      e.stopImmediatePropagation();
      flying.current = false;
      const k = (Math.PI * 0.6) / Math.max(el.clientHeight, 1);
      // Turn the camera around the target directly; OrbitControls' setters
      // would only apply a damped fraction of each step.
      const offset = swipeOffset.current.subVectors(camera.position, c.target);
      const sph = swipeSpherical.current.setFromVector3(offset);
      sph.theta += e.deltaX * k;
      sph.phi = Math.min(Math.max(sph.phi + e.deltaY * k, 0.05), c.maxPolarAngle);
      offset.setFromSpherical(sph);
      camera.position.copy(c.target).add(offset);
      camera.lookAt(c.target);
      c.update();
    };
    // Capture phase, so this runs before OrbitControls' own wheel handler.
    el.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, [eventTarget, gl, camera]);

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
