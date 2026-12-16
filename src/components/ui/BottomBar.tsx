"use client";

import type { ReactNode } from "react";
import { MdFullscreen, MdFullscreenExit, MdHistory, MdPause, MdPlayArrow, MdShortText, MdVolumeOff, MdVolumeUp } from "react-icons/md";
import { TbCircleDot } from "react-icons/tb";
import { BODIES } from "@/data/bodies";
import { SPEEDS, getSpeed } from "@/sim/speeds";
import { describeOffset, formatSimTime, fromDateInputValue, toDateInputValue } from "@/sim/format";
import { VALID_FROM_MS, VALID_TO_MS, VALID_YEARS_LABEL } from "@/sim/kepler";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";
import { playVoice, setSoundOn } from "@/audio/spaceAudio";
import { useFullscreen } from "@/lib/useFullscreen";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunlight";

function ToggleButton({
  pressed,
  label,
  shortcut,
  onClick,
  children,
}: {
  pressed: boolean;
  label: string;
  shortcut?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      onClick={onClick}
      className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-white/15 transition-colors hover:bg-white/10 ${focusRing} ${
        pressed ? "bg-white/12" : "bg-transparent"
      }`}
    >
      {children}
    </button>
  );
}

/** Sound, orbit, label and fullscreen toggles. */
export function ToolButtons({ className }: { className: string }) {
  const showOrbits = useSimStore((s) => s.showOrbits);
  const toggleOrbits = useSimStore((s) => s.toggleOrbits);
  const showLabels = useSimStore((s) => s.showLabels);
  const toggleLabels = useSimStore((s) => s.toggleLabels);
  const sound = useSimStore((s) => s.sound);
  const setSound = useSimStore((s) => s.setSound);
  const fullscreen = useFullscreen();

  const toggleSound = () => {
    const next = !sound;
    if (!setSoundOn(next)) return;
    setSound(next);
    // Turning sound on while a body is selected plays its own sound.
    const selected = useSimStore.getState().selected;
    if (next && selected) void playVoice(selected);
  };

  return (
    <div className={className}>
        <ToggleButton pressed={sound} label="Space sound" onClick={toggleSound}>
          {sound ? <MdVolumeUp aria-hidden="true" className="size-5" /> : <MdVolumeOff aria-hidden="true" className="size-5" />}
        </ToggleButton>
        <ToggleButton pressed={showOrbits} label="Orbit lines" shortcut="O" onClick={toggleOrbits}>
          <TbCircleDot aria-hidden="true" className="size-5" />
        </ToggleButton>
        <ToggleButton pressed={showLabels} label="Planet names" shortcut="L" onClick={toggleLabels}>
          <MdShortText aria-hidden="true" className="size-5" />
        </ToggleButton>
        {fullscreen.supported && (
          <ToggleButton
            pressed={fullscreen.active}
            label={fullscreen.active ? "Exit fullscreen" : "Fullscreen"}
            shortcut="F"
            onClick={fullscreen.toggle}
          >
            {fullscreen.active ? (
              <MdFullscreenExit aria-hidden="true" className="size-5" />
            ) : (
              <MdFullscreen aria-hidden="true" className="size-5" />
            )}
          </ToggleButton>
        )}
    </div>
  );
}

export function BottomBar() {
  const paused = useSimStore((s) => s.paused);
  const togglePaused = useSimStore((s) => s.togglePaused);
  const reverse = useSimStore((s) => s.reverse);
  const toggleReverse = useSimStore((s) => s.toggleReverse);
  const speedId = useSimStore((s) => s.speedId);
  const setSpeed = useSimStore((s) => s.setSpeed);
  const selected = useSimStore((s) => s.selected);
  const epoch = useSimStore((s) => s.displayEpochMs);
  const jumpTo = useSimStore((s) => s.jumpTo);
  const hitRangeEdge = useSimStore((s) => s.hitRangeEdge);
  const now = Date.now();
  const offset = describeOffset(epoch, now);
  const live = offset === "Now" && speedId === "real" && !reverse && !paused;

  return (
    <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-2xl border border-white/10 bg-glass px-3 py-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:px-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-4">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={togglePaused}
            aria-label={paused ? "Play" : "Pause"}
            title={`${paused ? "Play" : "Pause"} (Space)`}
            className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-starlight text-black transition-transform active:scale-95 ${focusRing}`}
          >
            {paused ? <MdPlayArrow aria-hidden="true" className="size-6" /> : <MdPause aria-hidden="true" className="size-6" />}
          </button>
          <ToggleButton pressed={reverse} label="Run time backwards" shortcut="R" onClick={toggleReverse}>
            <MdHistory aria-hidden="true" className="size-5" />
          </ToggleButton>
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <label className="min-w-0">
            <span className="sr-only">Simulated date</span>
            <input
              type="date"
              value={toDateInputValue(epoch)}
              min={toDateInputValue(VALID_FROM_MS)}
              max={toDateInputValue(VALID_TO_MS)}
              onChange={(e) => {
                const ms = fromDateInputValue(e.target.value);
                if (ms !== null) jumpTo(ms);
              }}
              className={`h-11 w-[150px] rounded-[10px] border border-white/15 bg-white/[0.04] px-2.5 font-display text-[19px] font-medium tabular-nums [color-scheme:dark] ${focusRing}`}
            />
          </label>
          <button
            type="button"
            onClick={() => jumpTo(Date.now())}
            title="Jump to today's date"
            className={`h-11 shrink-0 rounded-[10px] border border-white/15 px-3 text-sm font-medium transition-colors hover:bg-white/10 ${focusRing}`}
          >
            Today
          </button>
        </div>

        <p className="min-w-[132px] text-[13px] leading-snug text-dust">
          {hitRangeEdge ? (
            <span className="text-sunlight">
              Stopped at the end of the orbit data ({VALID_YEARS_LABEL}). Press play to restart from today.
            </span>
          ) : (
            <>
              <span className="flex items-center gap-1.5 text-starlight">
                {live && <span aria-hidden="true" className="size-2 rounded-full bg-[#5fd38d]" />}
                {offset}, {formatSimTime(epoch)}
              </span>
              {speedId === "real" && !reverse
                ? "Real time"
                : `${reverse ? "Backwards, " : ""}1 second = ${getSpeed(speedId).rate}`}
            </>
          )}
        </p>

        <label className="sm:hidden">
          <span className="sr-only">Simulation speed</span>
          <select
            value={speedId}
            onChange={(e) => setSpeed(e.target.value)}
            className={`h-11 rounded-[10px] border border-white/15 bg-white/[0.04] px-2 text-sm font-semibold [color-scheme:dark] ${focusRing}`}
          >
            {SPEEDS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <div role="group" aria-label="Simulation speed" className="hidden rounded-[10px] bg-white/6 p-[3px] sm:flex">
          {SPEEDS.map((s) => {
            const on = s.id === speedId;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                title={`1 second = ${s.rate}`}
                onClick={() => setSpeed(s.id)}
                className={`h-[38px] min-w-[52px] rounded-lg px-2 text-sm font-semibold transition-colors ${focusRing} ${
                  on ? "bg-starlight text-black" : "text-starlight hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <ToolButtons className="ml-auto hidden gap-1.5 sm:flex" />
      </div>

      <div
        role="group"
        aria-label="Planets"
        className="quiet-scroll -mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 xl:justify-center"
      >
        {BODIES.map((b) => {
          const on = b.id === selected;
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={on}
              onClick={() => selectBody(b.id)}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border pl-1.5 pr-3 text-sm font-medium transition-colors ${focusRing} ${
                on ? "border-sunlight/60 bg-white/10" : "border-transparent hover:bg-white/8"
              }`}
            >
              <span
                aria-hidden="true"
                className="size-6 rounded-full"
                style={{
                  background: `radial-gradient(circle at 35% 32%, rgba(255,255,255,0.45), transparent 42%), radial-gradient(circle at 50% 50%, ${b.swatch} 40%, rgba(0,0,0,0.75) 100%)`,
                }}
              />
              {b.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
