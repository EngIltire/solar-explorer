"use client";

import { useEffect, useState } from "react";
import { MdPause, MdPlayArrow } from "react-icons/md";
import { RECORDINGS, type BodyId, type Recording } from "@/data/bodies";
import { currentVoice, onVoiceChange, playVoice, stopVoice } from "@/audio/spaceAudio";

const KIND_TEXT: Record<Recording["kind"], string> = {
  microphone: "Real sound, recorded by a microphone",
  "radio-waves": "Real radio waves, shifted into hearing range",
  "plasma-waves": "Real plasma waves, shifted into hearing range",
  sonification: "Real spacecraft data, turned into sound",
  "orbit-data": "No spacecraft recording exists here: made from its real orbit",
};

/** Plays a body's own sound, with an honest label of what it is. */
export function RecordingPlayer({ id }: { id: BodyId }) {
  const rec = RECORDINGS[id];
  const [playingId, setPlayingId] = useState<BodyId | null>(currentVoice());
  const [failed, setFailed] = useState(false);
  const playing = playingId === id;

  useEffect(() => onVoiceChange(setPlayingId), []);
  useEffect(() => setFailed(false), [id]);

  const toggle = () => {
    if (playing) stopVoice();
    else void playVoice(id).then((ok) => setFailed(!ok));
  };

  return (
    <div className="mt-4 rounded-xl bg-white/[0.04] px-3 py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Stop ${rec.title}` : `Play ${rec.title}`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sunlight text-[#1a1206] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunlight"
        >
          {playing ? <MdPause aria-hidden="true" className="size-6" /> : <MdPlayArrow aria-hidden="true" className="size-6" />}
        </button>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">{rec.title}</p>
          <p className="text-xs text-sunlight/90">{failed ? "This sound couldn't play. Try again." : KIND_TEXT[rec.kind]}</p>
        </div>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-mist">{rec.note}</p>
      <p className="mt-1 text-xs text-dust">
        Source:{" "}
        <a
          href={rec.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-white/25 underline-offset-2 hover:text-starlight"
        >
          {rec.credit}
        </a>
      </p>
    </div>
  );
}
