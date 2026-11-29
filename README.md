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

## Changes

See [CHANGELOG.md](CHANGELOG.md). Each pull request adds its own line at the top.

## Where the content lives

In `frontend/src/data`: `places.json` (descriptions and references),
`chapters.json` (places per chapter), `legend.json` (legend order and defaults),
`geometry.ts` (coordinates and styling).

## Credits

Base map: [OpenFreeMap](https://openfreemap.org), © OpenMapTiles, data ©
OpenStreetMap contributors. Terrain: Mapzen/AWS Terrain Tiles. Rivers:
[Natural Earth](https://www.naturalearthdata.com) (public domain).

Regions, borders and routes are approximate reconstructions.
