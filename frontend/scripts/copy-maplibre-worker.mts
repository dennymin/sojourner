// MapLibre loads its web worker by URL, so the files must be served as-is.
import { cpSync, mkdirSync } from "node:fs";
mkdirSync("public/maplibre", { recursive: true });
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"])
  cpSync(`node_modules/maplibre-gl/dist/${f}`, `public/maplibre/${f}`);
