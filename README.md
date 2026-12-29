# Sojourner

An interactive Bible atlas: an inductive study reference on a real map. Browse by
place, journey, kingdom, or by book and chapter.

- `frontend/`: Next.js + MapLibre web app
- `backend/`: placeholder, not needed yet

## Run it

```bash
cd frontend
npm install
npm run dev      # http://localhost:4310
npm test         # data and search tests
npm run test:e2e # browser tests (needs Google Chrome; run after a build)
npm run check    # everything: types, lint, tests, build, browser tests
npm run build    # static site in frontend/out
```

No API keys are required. Only the light/dark choice is kept between visits (in
local storage); every visit opens on Genesis 12.

## Deploying

Merging to `main` runs the checks and publishes to
https://dennymin.github.io/sojourner/ (see `.github/workflows/deploy.yml`).

## Latest changes

<!-- latest-changes:start -->
- **The Exodus:** Two walkable routes: the Exodus from Rameses to Mount Sinai, and the wilderness years from Sinai by Kadesh and around Edom to the plains of Moab. Adds Goshen, Rameses, Pithom, Marah, Elim, Rephidim, Hazeroth, Mount Hor, the wilderness camps and the Brook Zered. ([#42](https://github.com/dennymin/sojourner/pull/42))
- **Split screen:** The books and chapters now scroll as two lists at every window size. A short desktop window, such as one split top and bottom, keeps the side panel instead of switching to the phone layout. On a phone turned sideways the panel is more compact, leaving more room for the lists. ([#41](https://github.com/dennymin/sojourner/pull/41))
- **Romans to Revelation:** All 260 chapters of the letters and Revelation, with Colossae, Laodicea, Hierapolis, Nicopolis, Illyricum, Patmos and Revelation's churches. A new route follows the letters to the seven churches. Every book of the Bible is now on the map. ([#40](https://github.com/dennymin/sojourner/pull/40))
<!-- latest-changes:end -->

See [CHANGELOG.md](CHANGELOG.md) for every change. Each pull request adds its own line at the top of it, then runs
`npm run readme` in `frontend/` to copy the newest three here.

## Where the content lives

In `frontend/src/data`: `places.json` (descriptions and references),
`chapters.json` (places per chapter), `legend.json` (legend order and defaults),
`geometry.ts` (coordinates and styling).

## Credits

Base map: [OpenFreeMap](https://openfreemap.org), © OpenMapTiles, data ©
OpenStreetMap contributors. Terrain: Mapzen/AWS Terrain Tiles. Rivers:
[Natural Earth](https://www.naturalearthdata.com) (public domain).

Regions, borders and routes are approximate reconstructions.
