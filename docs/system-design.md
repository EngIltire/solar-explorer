# 3D Solar System — System Design (Lite)

Mode: **Lite**. A single-page, client-only 3D app with no accounts, no database, no payments and no personal data.

## 1. Summary and assumptions
- V1 is the realistic **explorer** (option C). The gravity sandbox (adding and launching bodies, N-body physics) is phase 2. The simulation layer is isolated (`src/sim`) so a physics integrator can replace the analytic orbits without touching the scene or UI.
- Orbits are circular in the ecliptic plane, timed from real periods and positioned from real J2000 mean longitudes, so planets sit roughly where they really are on today's date.
- Distances and sizes are compressed so every planet is visible and clickable. Spin rates and axial tilts are real.
- Facts come from the NASA Planetary Fact Sheet. Textures are Solar System Scope (CC BY 4.0, built from NASA mission imagery). The Earth specular map comes from the three.js examples (MIT).

## 2. Vision and success metrics
Anyone with a browser can explore the Sun and eight planets in realistic 3D and learn the key facts about each one.

| Metric | Target |
|---|---|
| First interactive frame (fast 4G, cold cache) | < 3 s |
| Total texture payload | < 1.6 MB (WebP) |
| Frame rate on a mid-range laptop / phone | 60 fps / ≥ 30 fps |
| JS errors in console during the core flow | 0 |

## 3. Requirements (V1, all Must)
| # | Story | Acceptance criteria |
|---|---|---|
| R1 | As a visitor, I see the Sun and eight planets in 3D | Given the page loads, when textures are ready, then 9 textured bodies render with the Sun lighting them |
| R2 | Planets spin and orbit | Given time is running, then each planet advances along its orbit at its real period ratio and spins on its tilted axis |
| R3 | Zoom and camera | Drag to orbit, scroll or pinch to zoom, right-drag to pan; zoom is clamped so the camera can't enter a planet or leave the system |
| R4 | Click a planet | Clicking a planet, its label or its chip selects it, flies the camera to it and keeps following it |
| R5 | Info panel | The selected body's kind, description and six facts show; Escape or "Overview" returns to the whole system |
| R6 | Speed | 4 presets (1 day, 1 week, 1 month, 3 months per second); the date readout follows |
| R7 | Pause and resume | Button and Space key |
| R8 | Orbit toggle | Button and O key hide or show orbit lines |
| R9 | Realistic textures | Photo textures; Earth has day/night lights, clouds, ocean glint and atmosphere; Saturn has rings |
| R10 | Fullscreen | Button and F key, hidden where the browser can't do it (iPhone Safari) |
| R11 | Responsive | Works from 360 px phones to wide desktops; the panel becomes a bottom sheet on phones |

Should (included): planet name labels toggle, space ambience and selection chimes (off by default), loading screen with progress.
Out of scope for V1: moons, dwarf planets, asteroid belt, true-scale mode, N-body sandbox, accounts, saving.

Non-functional: WCAG 2.2 AA for the UI (keyboard reachable, visible focus, 4.5:1 text contrast); `prefers-reduced-motion` starts paused and makes camera moves instant; latest two versions of Chrome, Edge, Firefox and Safari with WebGL 2.

## 4. Risks
| Risk | Mitigation |
|---|---|
| Large textures slow the first load | WebP at the smallest size that looks sharp; one-year immutable cache; textures preloaded in parallel at module load |
| Low-end GPUs stutter | DPR capped at 2 (1.5 on phones), adaptive DPR on drops, no post-processing pass; the Sun glow is a cheap additive sprite |
| Many concurrent users | No server work per user: the page is static, so any CDN or `next start` scales on cached assets |
| WebGL unavailable | A clear message explains what's needed, not a blank page |

## 5. Architecture
```mermaid
flowchart LR
  UI[React UI overlay<br/>Tailwind] -- actions --> Store[(Zustand store<br/>UI + sim settings)]
  Store -- selected, speed, toggles --> Scene
  Driver[SimulationDriver<br/>useFrame] -- advances --> Clock[(sim clock<br/>mutable, no re-render)]
  Clock --> Scene[R3F scene<br/>Sun, Planets, Orbits, Stars]
  Clock -- 4 Hz --> Store
  Scene -- planet refs --> Rig[CameraRig<br/>OrbitControls + fly-to]
  Data[data/bodies.ts<br/>NASA facts + elements] --> Scene & UI
  Sim[sim/orbits.ts<br/>pure functions] --> Scene
```

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js App Router | User's stack; static prerender of the shell |
| 3D | three.js + React Three Fiber + Drei | Declarative scene, OrbitControls, Html labels, texture loading |
| State | Zustand | Tiny, selector-based; the per-frame clock stays outside React state |
| Styling | Tailwind CSS v4 + React Icons | User's stack |
| Tests | Vitest | Fast unit tests for the simulation math |

ADR-001 Per-frame time lives in a mutable clock, not Zustand. (+) No 60 Hz React re-renders. (−) The UI reads a throttled copy (4 Hz).
ADR-002 No post-processing bloom. (+) Saves a full-screen pass and ~100 KB of JS. (−) The Sun glow is faked with additive sprites.
ADR-003 Earth uses a custom shader. (+) Real day/night terminator with city lights and ocean glint. (−) More code than a stock material.

## 6. Folder structure
```
src/app            layout, page, global CSS
src/data           bodies.ts (facts + orbital elements), textures.ts
src/sim            orbits.ts (pure math), clock.ts (mutable sim time), format.ts
src/store          useSimStore.ts
src/components/scene  Experience, Sun, Planet, Earth, SaturnRings, Orbits, Starfield, CameraRig, SimulationDriver
src/components/ui     Overlay, InfoPanel, BottomBar, Loader, TopBar
src/audio          space-audio.ts (Web Audio ambience + chimes)
tests              orbits.test.ts, format.test.ts
```

## 7. Security
Static client app with no user input sent anywhere. Security headers are set in `next.config.ts`. Dependencies are pinned to exact versions.

## 8. Test strategy and Definition of Done
Unit tests cover orbit angles, J2000 epoch maths, speed presets and formatting. Before release: `npm run typecheck`, `npm test` and `npm run build` must all pass, and the production server must render the scene in a real browser with no console errors.

## 9. Milestones
1. Foundation: project, data, sim math and tests. 2. Scene: Sun, planets, Earth, rings, stars, orbits. 3. Interaction: camera, selection, labels. 4. UI: panel, bar, speed, pause, toggles, fullscreen, sound, loader. 5. Verify: build, run, browser test.
Phase 2: N-body sandbox (add and launch bodies) behind the same `sim` interface.
