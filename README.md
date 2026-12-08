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
- **1 and 2 Chronicles:** All 65 chapters. They mostly retell Samuel and Kings, so they light up places already on the map, from the Levite cities to Rehoboam's forts and the last kings' wars. Two new places: Tadmor and Mareshah. ([#32](https://github.com/dennymin/sojourner/pull/32))
- **2 Kings:** All 25 chapters, with 8 new places, among them Dothan, Kir-hareseth, Gozan, Riblah and the mountains of Ararat, which also appear in Genesis 8. Three new routes: Jehu's ride, Israel's exile to Assyria and Judah's exile to Babylon. ([#31](https://github.com/dennymin/sojourner/pull/31))
- **1 Kings:** All 22 chapters, with 8 new places, among them Tirzah, Jezreel, Ezion-geber, the brook Cherith and Abel-meholah. Elijah's journey from Cherith to Horeb is a new route. The town of Jezreel is now separate from its valley. ([#30](https://github.com/dennymin/sojourner/pull/30))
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
