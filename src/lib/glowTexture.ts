import { CanvasTexture, SRGBColorSpace } from "three";

let cached: CanvasTexture | null = null;

/** A soft radial glow drawn once on a canvas and reused for the Sun's halo. */
export function getGlowTexture(): CanvasTexture {
  if (cached) return cached;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,240,200,1)");
    g.addColorStop(0.2, "rgba(255,200,110,0.65)");
    g.addColorStop(0.45, "rgba(255,150,50,0.2)");
    g.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  cached = new CanvasTexture(canvas);
  cached.colorSpace = SRGBColorSpace;
  return cached;
}
