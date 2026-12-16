# Solar System, in 3D

Explore the Sun and the eight planets in realistic 3D: https://solar.engabdalla.dev

Built with Next.js, TypeScript, three.js, React Three Fiber, Drei, Zustand and Tailwind CSS.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # simulation unit tests
npm run typecheck
npm run build && npm start
```

## Controls

Drag or two-finger swipe (touchpad) to orbit, pinch or mouse wheel to zoom, right-drag to pan. Orbit speeds on screen are compressed so every planet visibly moves (Earth keeps its real speed; the date and facts stay real). Click a planet, its name or its chip to fly to it.
Keys: Space pause, R reverse time, T today, O orbit lines, L names, F fullscreen, Esc back to the overview.

## Credits

- Planet, Sun and star textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0, based on NASA imagery.
- Earth specular map: three.js examples (MIT).
- Planet facts: [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).
- Planet positions: JPL [approximate orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) (E. M. Standish): Table 1 for 1800–2050, Tables 2a/2b for 1000–2999.
- Sounds (trimmed to 40 s and converted to MP3; copies obtained via the [Sound Probe](https://github.com/Boyquotes/sound-probe) project, CC BY-SA 4.0):
  - Sun: SOHO, NASA Goddard. Venus: Parker Solar Probe, NASA SVS. Mars: Perseverance, NASA/JPL-Caltech/LANL/CNES/CNRS/ISAE-Supaero.
  - Earth (Van Allen Probes), Jupiter (Juno), Saturn (Cassini): original space audio courtesy of NASA and the University of Iowa, CC BY 3.0.
  - Uranus: made in this app from Voyager 2 magnetometer data, NASA PDS, Connerney, doi:10.17189/1520033.
  - Mercury, Neptune: made in this app from their JPL orbital elements (pitch follows orbital speed). No spacecraft recording.

Design notes: [docs/system-design.md](docs/system-design.md).

## License

The code is released under the [MIT License](LICENSE.md). The textures and sounds in `public/` are not covered by it: they keep their own licenses, listed under Credits above (CC BY 4.0, CC BY 3.0, CC BY-SA 4.0 and NASA terms).
