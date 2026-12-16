# CLAUDE.md

Solar System, in 3D: a client-only Next.js + React Three Fiber app. Design notes: `docs/system-design.md`.

## Rules (from the project owner)

1. **Do not use a browser to test this project.** No Chrome automation, no screenshots, no opening the site in a browser. Verify with the command-line checks below only.
2. **Do not add yourself as co-author.** Never add `Co-Authored-By`, `Claude-Session` or any other Claude/AI attribution lines to commits, pull requests or GitHub. Commits are authored by the owner only.

## Checks before every commit or deploy

```bash
npm run typecheck   # tsc --noEmit, must be clean
npm test            # vitest, simulation unit tests
npm run build       # production build must succeed
```

Optional server smoke test without a browser: `npm start`, then `curl -I http://localhost:3000/` and a texture such as `/textures/sun.webp` should return 200.

## Project layout

- `src/app` layout, page, icon, robots, sitemap, global CSS
- `src/components/scene` 3D scene (Sun, planets, Earth shader, rings, orbits, camera)
- `src/components/ui` overlay UI (top bar, info panel, bottom bar, loader)
- `src/sim` pure orbital math and the mutable sim clock (no React state per frame)
- `src/store` Zustand store
- `src/data` body facts, orbital elements, texture list
- `public/textures`, `public/sounds` static assets (long cache headers in `next.config.ts`)
- `tests` Vitest unit tests

## Conventions

- Per-frame values live in `simClock`, never in React state.
- Every new texture goes in `src/data/textures.ts` so it is preloaded with the rest.
- Dependencies are pinned to exact versions.
