"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { LoadingScreen } from "./LoadingScreen";
import { useSimStore } from "@/store/useSimStore";

/** Shows texture download progress, then fades away once the scene is ready. */
export function LoaderOverlay() {
  const { active, progress, total, loaded } = useProgress();
  const done = !active && total > 0 && loaded >= total;
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!done) return;
    useSimStore.getState().setSceneReady();
    // Give the GPU two frames to upload textures before revealing the scene.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setLeaving(true));
    });
    const timer = window.setTimeout(() => setGone(true), 900);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [done]);

  if (gone) return null;
  return <LoadingScreen progress={done ? 100 : progress} leaving={leaving} />;
}
