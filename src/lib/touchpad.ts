/**
 * Tell a touchpad swipe from a mouse wheel. A mouse wheel scrolls in whole
 * notches (lines in Firefox, multiples of 120 in wheelDeltaY elsewhere) and
 * never sideways; a touchpad sends small pixel steps, often with deltaX.
 */
export function isTouchpadWheel(e: Pick<WheelEvent, "deltaMode" | "deltaX" | "deltaY">): boolean {
  if (e.deltaMode !== 0) return false;
  if (e.deltaX !== 0) return true;
  const legacy = (e as { wheelDeltaY?: number }).wheelDeltaY;
  if (typeof legacy === "number" && legacy !== 0) return legacy % 120 !== 0;
  return !Number.isInteger(e.deltaY) || Math.abs(e.deltaY) < 50;
}
