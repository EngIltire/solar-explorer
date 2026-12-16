/**
 * Facts: NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet).
 * Orbital elements: mean longitude at J2000 (JPL approximate elements).
 * Display radius and distance are compressed so every body stays visible.
 */

export type BodyId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export type PlanetId = Exclude<BodyId, "sun">;

export interface Fact {
  label: string;
  value: string;
}

/**
 * A real recording made by a spacecraft. Most are radio or plasma waves
 * shifted into hearing range; `kind` says which, so nobody mistakes them
 * for sound travelling through air.
 */
export interface Recording {
  src: string;
  title: string;
  kind: "microphone" | "radio-waves" | "plasma-waves" | "sonification" | "orbit-data";
  /** One line on what you are hearing. */
  note: string;
  credit: string;
  sourceUrl: string;
}

const IOWA = "NASA / University of Iowa, CC BY 3.0";

/** One sound per body. Six are real spacecraft recordings; three are made from real data. */
export const RECORDINGS: Record<BodyId, Recording> = {
  sun: {
    src: "/sounds/sun.mp3",
    title: "The Sun's vibrations (SOHO)",
    kind: "sonification",
    note: "Sound waves bouncing inside the Sun, measured by SOHO and sped up about 42,000 times.",
    credit: "NASA Goddard / ESA–NASA SOHO",
    sourceUrl: "https://www.nasa.gov/feature/goddard/2018/sounds-of-the-sun",
  },
  mercury: {
    src: "/sounds/mercury.mp3",
    title: "Mercury's orbit, as sound",
    kind: "orbit-data",
    note: "Pitch follows Mercury's real speed: 59 km/s near the Sun, 39 km/s far away. Two orbits.",
    credit: "Made in this app from JPL orbital elements",
    sourceUrl: "https://ssd.jpl.nasa.gov/planets/approx_pos.html",
  },
  venus: {
    src: "/sounds/venus.mp3",
    title: "Radio waves at Venus (Parker Solar Probe, 2020)",
    kind: "radio-waves",
    note: "A natural radio emission Parker picked up while flying through Venus's upper atmosphere.",
    credit: "NASA Scientific Visualization Studio",
    sourceUrl: "https://svs.gsfc.nasa.gov/13847",
  },
  earth: {
    src: "/sounds/earth.mp3",
    title: "Whistlers around Earth (Van Allen Probes, 2016)",
    kind: "plasma-waves",
    note: "Lightning energy whistling along Earth's magnetic field, recorded in space.",
    credit: IOWA,
    sourceUrl: "https://space.physics.uiowa.edu/plasma-wave/rbsp/audio/201609/VanB-2016-09-20_2350.html",
  },
  mars: {
    src: "/sounds/mars.mp3",
    title: "Wind on Mars (Perseverance, 2021)",
    kind: "microphone",
    note: "Real sound through Mars's thin air: the first audio ever recorded on another planet.",
    credit: "NASA/JPL-Caltech/LANL/CNES/CNRS/ISAE-Supaero",
    sourceUrl: "https://mars.nasa.gov/resources/25713/first-audio-recording-of-sounds-on-mars/",
  },
  jupiter: {
    src: "/sounds/jupiter.mp3",
    title: "Jupiter's plasma (Juno, 2017)",
    kind: "plasma-waves",
    note: "Tones from charged particles near Jupiter, recorded by Juno's Waves instrument on its fourth close pass.",
    credit: IOWA,
    sourceUrl: "https://space.physics.uiowa.edu/plasma-wave/juno/audio/201702/jno-PJ4-nearEQ-plasmafreq-17-033-1246-1250-blk.html",
  },
  saturn: {
    src: "/sounds/saturn.mp3",
    title: "Saturn's radio emissions (Cassini)",
    kind: "radio-waves",
    note: "Saturn's kilometric radiation, produced near its auroras and recorded by Cassini.",
    credit: IOWA,
    sourceUrl: "https://space-audio.org/cassini/SKR1/",
  },
  uranus: {
    src: "/sounds/uranus.mp3",
    title: "Voyager 2 flies past Uranus (24 Jan 1986)",
    kind: "sonification",
    note: "Six hours of Voyager 2 magnetometer readings in 32 seconds: pitch rises as the magnetic field grows, from 47 to 410 nT.",
    credit: "Data: NASA PDS, Connerney (doi:10.17189/1520033); sound made in this app",
    sourceUrl: "https://doi.org/10.17189/1520033",
  },
  neptune: {
    src: "/sounds/neptune.mp3",
    title: "Neptune's orbit, as sound",
    kind: "orbit-data",
    note: "Pitch follows Neptune's real speed, a nearly circular 5.4–5.5 km/s, so the tone barely moves. Two orbits.",
    credit: "Made in this app from JPL orbital elements",
    sourceUrl: "https://ssd.jpl.nasa.gov/planets/approx_pos.html",
  },
};

export interface BodyInfo {
  id: BodyId;
  name: string;
  kind: string;
  description: string;
  facts: Fact[];
  /** Display radius in scene units. */
  radius: number;
  /** Sidereal rotation period in hours; negative means retrograde. */
  rotationHours: number;
  /** Axial tilt in degrees. */
  axialTiltDeg: number;
  /** Colour for chips and loading fallbacks. */
  swatch: string;
}

export interface PlanetInfo extends BodyInfo {
  id: PlanetId;
  /** Orbital period in Earth days (NASA fact sheet). */
  periodDays: number;
}

export const SUN: BodyInfo = {
  id: "sun",
  name: "Sun",
  kind: "Yellow dwarf star",
  description:
    "The star at the centre of our solar system. It holds about 99.8% of the system's mass.",
  facts: [
    { label: "Diameter", value: "1,392,700 km" },
    { label: "Mass", value: "1,988,500 × 10²⁴ kg" },
    { label: "Surface gravity", value: "274 m/s²" },
    { label: "Escape velocity", value: "617.6 km/s" },
    { label: "Density", value: "1,408 kg/m³" },
    { label: "Surface temp", value: "5,500 °C" },
    { label: "Core temp", value: "15 million °C" },
    { label: "Spin at equator", value: "25.4 days" },
    { label: "Axial tilt", value: "7.25°" },
    { label: "Age", value: "4.6 billion years" },
    { label: "Type", value: "G2V yellow dwarf" },
    { label: "Share of system mass", value: "99.86%" },
  ],
  radius: 5,
  rotationHours: 609.12,
  axialTiltDeg: 7.25,
  swatch: "#ffb347",
};

export const PLANETS: PlanetInfo[] = [
  {
    id: "mercury",
    name: "Mercury",
    kind: "Terrestrial planet",
    description:
      "The smallest planet and the closest to the Sun. Its days are scorching and its nights freezing.",
    facts: [
      { label: "Diameter", value: "4,879 km" },
      { label: "Mass", value: "0.330 × 10²⁴ kg" },
      { label: "Surface gravity", value: "3.7 m/s²" },
      { label: "Escape velocity", value: "4.3 km/s" },
      { label: "Density", value: "5,429 kg/m³" },
      { label: "Average distance", value: "57.9 million km" },
      { label: "Year", value: "88 days" },
      { label: "Day (sunrise to sunrise)", value: "176 Earth days" },
      { label: "Axial tilt", value: "0.03°" },
      { label: "Orbit eccentricity", value: "0.206" },
      { label: "Orbit inclination", value: "7.0°" },
      { label: "Moons", value: "0" },
      { label: "Average temp", value: "167 °C" },
    ],
    radius: 0.38,
    rotationHours: 1407.6,
    axialTiltDeg: 0.03,
    swatch: "#9c958c",
    periodDays: 87.969,
  },
  {
    id: "venus",
    name: "Venus",
    kind: "Terrestrial planet",
    description:
      "Wrapped in thick clouds of sulfuric acid, Venus is the hottest planet, and it spins backwards.",
    facts: [
      { label: "Diameter", value: "12,104 km" },
      { label: "Mass", value: "4.87 × 10²⁴ kg" },
      { label: "Surface gravity", value: "8.9 m/s²" },
      { label: "Escape velocity", value: "10.4 km/s" },
      { label: "Density", value: "5,243 kg/m³" },
      { label: "Average distance", value: "108.2 million km" },
      { label: "Year", value: "224.7 days" },
      { label: "Day (sunrise to sunrise)", value: "116.8 Earth days" },
      { label: "Axial tilt", value: "177.4°" },
      { label: "Orbit eccentricity", value: "0.007" },
      { label: "Orbit inclination", value: "3.4°" },
      { label: "Moons", value: "0" },
      { label: "Average temp", value: "464 °C" },
    ],
    radius: 0.95,
    rotationHours: -5832.5,
    axialTiltDeg: 177.4,
    swatch: "#e2c48a",
    periodDays: 224.701,
  },
  {
    id: "earth",
    name: "Earth",
    kind: "Terrestrial planet",
    description:
      "Our home, and the only world known to have liquid water on its surface and life.",
    facts: [
      { label: "Diameter", value: "12,756 km" },
      { label: "Mass", value: "5.97 × 10²⁴ kg" },
      { label: "Surface gravity", value: "9.8 m/s²" },
      { label: "Escape velocity", value: "11.2 km/s" },
      { label: "Density", value: "5,514 kg/m³" },
      { label: "Average distance", value: "149.6 million km" },
      { label: "Year", value: "365.25 days" },
      { label: "Day (sunrise to sunrise)", value: "24 hours" },
      { label: "Axial tilt", value: "23.4°" },
      { label: "Orbit eccentricity", value: "0.017" },
      { label: "Orbit inclination", value: "0.0°" },
      { label: "Moons", value: "1" },
      { label: "Average temp", value: "15 °C" },
    ],
    radius: 1,
    rotationHours: 23.934,
    axialTiltDeg: 23.44,
    swatch: "#2f7ad8",
    periodDays: 365.256,
  },
  {
    id: "mars",
    name: "Mars",
    kind: "Terrestrial planet",
    description:
      "A cold desert world, home to Olympus Mons, the tallest volcano in the solar system.",
    facts: [
      { label: "Diameter", value: "6,792 km" },
      { label: "Mass", value: "0.642 × 10²⁴ kg" },
      { label: "Surface gravity", value: "3.7 m/s²" },
      { label: "Escape velocity", value: "5.0 km/s" },
      { label: "Density", value: "3,934 kg/m³" },
      { label: "Average distance", value: "228.0 million km" },
      { label: "Year", value: "687 days" },
      { label: "Day (sunrise to sunrise)", value: "24 h 40 min" },
      { label: "Axial tilt", value: "25.2°" },
      { label: "Orbit eccentricity", value: "0.094" },
      { label: "Orbit inclination", value: "1.8°" },
      { label: "Moons", value: "2" },
      { label: "Average temp", value: "−65 °C" },
    ],
    radius: 0.53,
    rotationHours: 24.623,
    axialTiltDeg: 25.19,
    swatch: "#c1502e",
    periodDays: 686.98,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "Gas giant",
    description: "The largest planet. Its Great Red Spot is a storm wider than Earth.",
    facts: [
      { label: "Diameter", value: "142,984 km" },
      { label: "Mass", value: "1,898 × 10²⁴ kg" },
      { label: "Cloud-top gravity", value: "23.1 m/s²" },
      { label: "Escape velocity", value: "59.5 km/s" },
      { label: "Density", value: "1,326 kg/m³" },
      { label: "Average distance", value: "778.5 million km" },
      { label: "Year", value: "11.86 years" },
      { label: "Day", value: "9 h 56 min" },
      { label: "Axial tilt", value: "3.1°" },
      { label: "Orbit eccentricity", value: "0.049" },
      { label: "Orbit inclination", value: "1.3°" },
      { label: "Moons", value: "95+" },
      { label: "Average temp", value: "−110 °C" },
    ],
    radius: 2.8,
    rotationHours: 9.925,
    axialTiltDeg: 3.13,
    swatch: "#c9a27a",
    periodDays: 4332.59,
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "Gas giant",
    description: "A gas giant famous for its bright rings, made mostly of ice and rock.",
    facts: [
      { label: "Diameter", value: "120,536 km" },
      { label: "Mass", value: "568 × 10²⁴ kg" },
      { label: "Cloud-top gravity", value: "9.0 m/s²" },
      { label: "Escape velocity", value: "35.5 km/s" },
      { label: "Density", value: "687 kg/m³" },
      { label: "Average distance", value: "1.43 billion km" },
      { label: "Year", value: "29.46 years" },
      { label: "Day", value: "10 h 33 min" },
      { label: "Axial tilt", value: "26.7°" },
      { label: "Orbit eccentricity", value: "0.052" },
      { label: "Orbit inclination", value: "2.5°" },
      { label: "Moons", value: "274+" },
      { label: "Average temp", value: "−140 °C" },
    ],
    radius: 2.35,
    rotationHours: 10.656,
    axialTiltDeg: 26.73,
    swatch: "#e3cf9a",
    periodDays: 10759.22,
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "Ice giant",
    description: "An ice giant that rolls around the Sun on its side, tilted about 98 degrees.",
    facts: [
      { label: "Diameter", value: "51,118 km" },
      { label: "Mass", value: "86.8 × 10²⁴ kg" },
      { label: "Cloud-top gravity", value: "8.7 m/s²" },
      { label: "Escape velocity", value: "21.3 km/s" },
      { label: "Density", value: "1,270 kg/m³" },
      { label: "Average distance", value: "2.87 billion km" },
      { label: "Year", value: "84 years" },
      { label: "Day", value: "17 h 14 min" },
      { label: "Axial tilt", value: "97.8°" },
      { label: "Orbit eccentricity", value: "0.047" },
      { label: "Orbit inclination", value: "0.8°" },
      { label: "Moons", value: "28+" },
      { label: "Average temp", value: "−195 °C" },
    ],
    radius: 1.6,
    rotationHours: -17.24,
    axialTiltDeg: 97.77,
    swatch: "#9fd8e0",
    periodDays: 30688.5,
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "Ice giant",
    description: "The farthest planet, with the fastest winds measured in the solar system.",
    facts: [
      { label: "Diameter", value: "49,528 km" },
      { label: "Mass", value: "102 × 10²⁴ kg" },
      { label: "Cloud-top gravity", value: "11.0 m/s²" },
      { label: "Escape velocity", value: "23.5 km/s" },
      { label: "Density", value: "1,638 kg/m³" },
      { label: "Average distance", value: "4.5 billion km" },
      { label: "Year", value: "164.8 years" },
      { label: "Day", value: "16 h 6 min" },
      { label: "Axial tilt", value: "28.3°" },
      { label: "Orbit eccentricity", value: "0.010" },
      { label: "Orbit inclination", value: "1.8°" },
      { label: "Moons", value: "16" },
      { label: "Average temp", value: "−200 °C" },
    ],
    radius: 1.55,
    rotationHours: 16.11,
    axialTiltDeg: 28.32,
    swatch: "#4b6fe0",
    periodDays: 60195,
  },
];

export const BODIES: BodyInfo[] = [SUN, ...PLANETS];

const byId = new Map<BodyId, BodyInfo>(BODIES.map((b) => [b.id, b]));

export function getBody(id: BodyId): BodyInfo {
  const body = byId.get(id);
  if (!body) throw new Error(`Unknown body: ${id}`);
  return body;
}

export function isPlanet(body: BodyInfo): body is PlanetInfo {
  return body.id !== "sun";
}
