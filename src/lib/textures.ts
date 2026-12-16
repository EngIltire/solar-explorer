import { SRGBColorSpace, type Texture, type WebGLRenderer } from "three";

/** Mark a colour texture as sRGB and give it the best filtering the GPU allows. */
export function prepareColorTexture(tex: Texture, gl: WebGLRenderer): Texture {
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

export function prepareDataTexture(tex: Texture, gl: WebGLRenderer): Texture {
  tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}
