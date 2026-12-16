/** Every texture the scene needs, preloaded together at startup. */
export const TEXTURES = {
  stars: "/textures/stars.webp",
  sun: "/textures/sun.webp",
  mercury: "/textures/mercury.webp",
  venus: "/textures/venus.webp",
  earthDay: "/textures/earth_day.webp",
  earthNight: "/textures/earth_night.webp",
  earthClouds: "/textures/earth_clouds.webp",
  earthSpecular: "/textures/earth_specular.webp",
  mars: "/textures/mars.webp",
  jupiter: "/textures/jupiter.webp",
  saturn: "/textures/saturn.webp",
  saturnRing: "/textures/saturn_ring.png",
  uranus: "/textures/uranus.webp",
  neptune: "/textures/neptune.webp",
} as const;

export const ALL_TEXTURE_URLS: string[] = Object.values(TEXTURES);
