"use client";

import { useCallback, useEffect, useState } from "react";

/** Fullscreen state for the whole page; `supported` is false on iPhone Safari. */
export function useFullscreen() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    setSupported(Boolean(document.fullscreenEnabled));
    const onChange = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    onChange();
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = useCallback(() => {
    if (!document.fullscreenEnabled) return;
    const run = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen({ navigationUI: "hide" });
    // A refused request (e.g. no user gesture) is harmless; ignore it.
    void run.catch(() => undefined);
  }, []);

  return { supported, active, toggle };
}
