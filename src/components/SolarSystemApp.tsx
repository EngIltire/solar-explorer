"use client";

import { useEffect } from "react";
import Experience from "@/components/scene/Experience";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoaderOverlay } from "@/components/ui/LoaderOverlay";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { TopBar } from "@/components/ui/TopBar";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { BottomBar, ToolButtons } from "@/components/ui/BottomBar";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";

/** Keyboard: Space pause, R reverse, T today, O orbits, L labels, F fullscreen, Esc overview. */
function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const s = useSimStore.getState();
      switch (e.key) {
        case " ":
          // Let Space still press a focused button.
          if (t?.tagName === "BUTTON") return;
          e.preventDefault();
          s.togglePaused();
          break;
        case "r":
        case "R":
          s.toggleReverse();
          break;
        case "t":
        case "T":
          s.jumpTo(Date.now());
          break;
        case "o":
        case "O":
          s.toggleOrbits();
          break;
        case "l":
        case "L":
          s.toggleLabels();
          break;
        case "f":
        case "F":
          if (document.fullscreenEnabled) {
            const run = document.fullscreenElement
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen();
            void run.catch(() => undefined);
          }
          break;
        case "Escape":
          if (s.selected && !document.fullscreenElement) selectBody(null);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** People who ask for less motion start with time paused. */
function useReducedMotionStart() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      useSimStore.getState().setPaused(true);
    }
  }, []);
}

export default function SolarSystemApp() {
  useShortcuts();
  useReducedMotionStart();

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-space select-none">
      <ErrorBoundary
        fallback={
          <LoadingScreen
            progress={0}
            error="The planets couldn't load. Check your internet connection, then reload the page."
          />
        }
      >
        <Experience />
        <TopBar />
        <ToolButtons className="absolute right-3 top-3 flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-glass p-1.5 backdrop-blur-md sm:hidden" />
        <InfoPanel />
        <BottomBar />
        <LoaderOverlay />
      </ErrorBoundary>
    </main>
  );
}
