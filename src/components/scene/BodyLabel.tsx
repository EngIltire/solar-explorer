"use client";

import { Html } from "@react-three/drei";
import type { BodyId } from "@/data/bodies";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";

interface Props {
  id: BodyId;
  name: string;
  offset: number;
  selected: boolean;
}

/** A clickable name tag that floats above a body. */
export function BodyLabel({ id, name, offset, selected }: Props) {
  const show = useSimStore((s) => s.showLabels);
  if (!show) return null;
  return (
    <Html position={[0, offset, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <button
        type="button"
        onClick={() => selectBody(id)}
        className={`pointer-events-auto whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] leading-5 [text-shadow:0_1px_4px_#000] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunlight ${
          selected ? "text-sunlight" : "text-starlight/80"
        }`}
      >
        {name}
      </button>
    </Html>
  );
}
