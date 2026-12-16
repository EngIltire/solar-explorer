"use client";

import { MdOutlineZoomOutMap } from "react-icons/md";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";

export function TopBar() {
  const selected = useSimStore((s) => s.selected);
  return (
    <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-3 sm:left-7 sm:top-6">
      <div>
        <h1 className="font-display text-[26px] font-semibold leading-tight">Solar System</h1>
        <p className="text-sm text-dust">
          {selected
            ? "Drag or two-finger swipe to look around. Pinch or scroll to zoom."
            : "Click a planet to learn about it. Drag or two-finger swipe to look around."}
        </p>
        <p className="pointer-events-auto mt-1 hidden text-xs text-dust sm:block">
          Textures:{" "}
          <a
            href="https://www.solarsystemscope.com/textures/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/25 underline-offset-2 hover:text-starlight"
          >
            Solar System Scope
          </a>
          , CC BY 4.0. Facts: NASA.
        </p>
      </div>
      {selected && (
        <button
          type="button"
          onClick={() => selectBody(null)}
          className="pointer-events-auto flex h-10 items-center gap-2 rounded-[10px] border border-white/15 bg-glass px-3.5 text-sm font-medium backdrop-blur-md transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunlight"
        >
          <MdOutlineZoomOutMap aria-hidden="true" className="size-[18px]" />
          Overview
        </button>
      )}
    </div>
  );
}
