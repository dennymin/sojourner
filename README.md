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
- **1 Samuel:** All 31 chapters, with 15 new places, among them Michmash, the valley of Elah, Adullam, En-gedi, Ziklag and Mount Gilboa. Two new routes follow the ark's journey through Philistia and David's flight from Saul. Aphek and Antipatris are now one card, and the Amalekites appear from Exodus onward. ([#28](https://github.com/dennymin/sojourner/pull/28))
- **Judges and Ruth:** All 25 chapters, with 15 new places and three walkable routes: Gideon's pursuit of Midian, the Danites' move to Laish, and Naomi and Ruth's journey between Bethlehem and Moab. A new `BOOKS.md` tracks which books are done and what was left out. ([#27](https://github.com/dennymin/sojourner/pull/27))
- **Joshua:** All 24 chapters, with 55 new places: the twelve tribes' lands, the crossing and conquest as a walkable route, the cities of refuge, Shiloh, the Philistine cities and the sites later books return to. Earlier books now highlight them too, such as Ai in Genesis 12 and the Arnon and Bashan in Numbers and Deuteronomy. Mount Hermon and Lebanon are now separate. ([#26](https://github.com/dennymin/sojourner/pull/26))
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
