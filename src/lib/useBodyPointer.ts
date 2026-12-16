import { useCallback } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { BodyId } from "@/data/bodies";
import { useSimStore } from "@/store/useSimStore";
import { selectBody } from "@/lib/selectBody";

/** Click and hover handlers shared by every clickable body. */
export function useBodyPointer(id: BodyId) {
  const onClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      // Ignore the click that ends a camera drag.
      if (e.delta > 4) return;
      selectBody(id);
    },
    [id],
  );
  const onPointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
  }, []);
  const onPointerOut = useCallback(() => {
    document.body.style.cursor = "";
  }, []);
  return { onClick, onPointerOver, onPointerOut, selected: useSimStore((s) => s.selected === id) };
}
