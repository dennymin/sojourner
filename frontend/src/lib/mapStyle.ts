import type { ExpressionSpecification, FilterSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import { SHAPES, type ColorName, type LngLat } from "@/data/geometry";

export type Theme = "light" | "dark";

const base = {
  light: { land: "#F3E7C6", water: "#9CC7E8", shadow: "#7A5A20", glow: "#FFFDF4", green: "#C9D3A0", ink: "#2C2C2A", halo: "#FBF7EC", hl: "#D9480F" },
  dark: { land: "#2E2818", water: "#17374F", shadow: "#0B0904", glow: "#5A4E2E", green: "#34381F", ink: "#EDE8D8", halo: "#1C1B16", hl: "#FFC857" },
};
export const COLORS: Record<Theme, Record<ColorName, string>> = {
  light: { ink: "#2C2C2A", earth: "#7A5A20", amber: "#BA7517", blue: "#185FA5", green: "#3B6D11", greenDeep: "#27500A", teal: "#0F6E56", purple: "#534AB7", purpleDeep: "#3C3489", red: "#A32D2D", rust: "#993C1D", magenta: "#9B2C6E", pink: "#D9668F", lime: "#6FA02C", sky: "#3F86C9", coral: "#D9605F", water: "#042C53" },
  dark: { ink: "#EDE8D8", earth: "#C9A227", amber: "#E3A93F", blue: "#6FB3F0", green: "#6FA83B", greenDeep: "#8FC55A", teal: "#4FBF9B", purple: "#9C8FE0", purpleDeep: "#8478D9", red: "#E2726B", rust: "#E08355", magenta: "#D6689F", pink: "#ED93B1", lime: "#97C459", sky: "#85B7EB", coral: "#F09595", water: "#BFE0FF" },
};

/** The point halfway along the longest of the lines. */
export function middleOf(lines: LngLat[][]): LngLat {
  const length = (a: LngLat, b: LngLat) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const total = (line: LngLat[]) => line.slice(1).reduce((sum, p, i) => sum + length(line[i], p), 0);
  const line = lines.reduce((best, l) => (total(l) > total(best) ? l : best));
  let left = total(line) / 2;
  for (let i = 1; i < line.length; i++) {
    const step = length(line[i - 1], line[i]);
    if (step > 0 && step >= left) {
      const t = left / step;
      return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t];
    }
    left -= step;
  }
  return line[0];
}

function features(theme: Theme): GeoJSON.FeatureCollection {
  const out: GeoJSON.Feature[] = [];
  for (const [key, s] of Object.entries(SHAPES)) {
    const props = { key, color: COLORS[theme][s.color], dash: s.dash ?? "none", fill: s.fill ?? 0, minZoom: s.minZoom ?? 0, marker: s.marker ?? "none", label: s.label ?? "", water: s.color === "water" || s.color === "blue" };
    const add = (role: string, geometry: GeoJSON.Geometry) => out.push({ type: "Feature", properties: { ...props, role }, geometry });
    if (s.polygons) add("area", { type: "MultiPolygon", coordinates: s.polygons.map((p) => [[...p, p[0]]]) });
    if (s.lines) add("line", { type: "MultiLineString", coordinates: s.lines });
    const at = s.point ?? s.labelAt;
    if (at) add("spot", { type: "Point", coordinates: at });
    // Names along a winding line often don't fit, so highlighted rivers and routes are named at one spot.
    else if (s.lines && s.label) add("middle", { type: "Point", coordinates: middleOf(s.lines) });
  }
  return { type: "FeatureCollection", features: out };
}

const get = (p: string): ExpressionSpecification => ["get", p];
const isRole = (role: string): ExpressionSpecification => ["==", get("role"), role];
const within = (keys: string[]): ExpressionSpecification => ["in", get("key"), ["literal", keys]];

interface AtlasLayer { layer: LayerSpecification; when: ExpressionSpecification[]; highlight?: boolean }

function atlasLayers(theme: Theme): AtlasLayer[] {
  const c = base[theme];
  const src = { source: "atlas" } as const;
  const list: AtlasLayer[] = [
    { when: [isRole("area")], layer: { id: "a-fill", type: "fill", ...src, paint: { "fill-color": get("color"), "fill-opacity": get("fill") } } },
    { highlight: true, when: [isRole("area")], layer: { id: "h-fill", type: "fill", ...src, paint: { "fill-color": c.hl, "fill-opacity": 0.14 } } },
    { highlight: true, when: [["in", get("role"), ["literal", ["area", "line"]]]], layer: { id: "h-line", type: "line", ...src, layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": c.hl, "line-width": 5, "line-opacity": 0.75, "line-blur": 1 } } },
  ];
  const dashes: [string, number[] | undefined][] = [["solid", undefined], ["dashed", [4, 2.5]], ["dotted", [1, 2]]];
  for (const [dash, pattern] of dashes)
    list.push({ when: [["in", get("role"), ["literal", ["area", "line"]]], ["==", get("dash"), dash]], layer: { id: `a-line-${dash}`, type: "line", ...src, layout: { "line-join": "round" }, paint: { "line-color": get("color"), "line-width": 2, ...(pattern ? { "line-dasharray": pattern } : {}) } } });
  const text = { "text-field": get("label"), "text-font": ["Noto Sans Regular"], "text-max-width": 9 } as const;
  const textPaint = { "text-color": get("color"), "text-halo-color": c.halo, "text-halo-width": 1.6 } as const;
  list.push(
    // Rivers and routes are labelled along their course unless given a spot.
    { when: [isRole("line"), ["!=", get("label"), ""], ["!", ["in", get("key"), ["literal", Object.entries(SHAPES).filter(([, s]) => s.point || s.labelAt).map(([k]) => k)]]], [">=", ["zoom"], get("minZoom")]], layer: { id: "a-line-label", type: "symbol", ...src, layout: { ...text, "symbol-placement": "line", "symbol-spacing": 320, "text-size": 13, "text-font": ["Noto Sans Italic"] }, paint: textPaint } },
    { when: [isRole("spot"), ["in", get("marker"), ["literal", ["city", "major"]]]], layer: { id: "a-dot", type: "circle", ...src, paint: { "circle-radius": ["case", ["==", get("marker"), "major"], 6, 3.5], "circle-color": get("color"), "circle-stroke-color": c.halo, "circle-stroke-width": 1.5 } } },
    { when: [isRole("spot"), ["in", get("marker"), ["literal", ["altar", "peak"]]]], layer: { id: "a-icon", type: "symbol", ...src, layout: { "text-field": ["case", ["==", get("marker"), "peak"], "▲", "■"], "text-font": ["Noto Sans Regular"], "text-size": 14, "text-allow-overlap": true, "text-ignore-placement": true }, paint: textPaint } },
    { highlight: true, when: [isRole("spot"), ["!=", get("marker"), "none"]], layer: { id: "h-ring", type: "circle", ...src, paint: { "circle-radius": 11, "circle-color": "transparent", "circle-stroke-color": c.hl, "circle-stroke-width": 2.5 } } },
    { when: [isRole("spot"), [">=", ["zoom"], get("minZoom")]], layer: { id: "a-label", type: "symbol", ...src, layout: { ...text, "text-size": ["case", ["==", get("marker"), "none"], 15, 13], "text-font": ["case", get("water"), ["literal", ["Noto Sans Italic"]], ["literal", ["Noto Sans Regular"]]], "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": ["case", ["==", get("marker"), "none"], 0, 0.75], "text-justify": "auto", "symbol-sort-key": ["case", ["==", get("marker"), "major"], 0, 1] }, paint: textPaint } },
    // Highlighted names always show, whatever the zoom.
    { highlight: true, when: [["any", isRole("spot"), isRole("middle")]], layer: { id: "h-label", type: "symbol", ...src, layout: { ...text, "text-size": 15, "text-font": ["Noto Sans Bold"], "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": 1, "text-justify": "auto" }, paint: { ...textPaint, "text-color": c.hl } } },
  );
  return list;
}

/** Filters that show the ticked layers plus whatever is highlighted. */
export function layerFilters(theme: Theme, visible: string[], highlighted: string[]): { id: string; filter: FilterSpecification }[] {
  const shown = [...new Set([...visible, ...highlighted])];
  return atlasLayers(theme).map(({ layer, when, highlight }) => {
    const keys = highlight ? highlighted : layer.id === "a-label" || layer.id === "a-line-label" ? shown.filter((k) => !highlighted.includes(k)) : shown;
    return { id: layer.id, filter: ["all", ...when, within(keys)] as FilterSpecification };
  });
}

/** Layers that respond to the pointer, most specific first. */
export const HIT_LAYERS = ["h-label", "a-dot", "a-icon", "a-label", "a-line-label", "a-line-solid", "a-line-dashed", "a-line-dotted", "a-fill"];

export function buildStyle(theme: Theme, visible: string[], highlighted: string[]): StyleSpecification {
  const c = base[theme];
  const filters = new Map(layerFilters(theme, visible, highlighted).map((f) => [f.id, f.filter]));
  const overlays = atlasLayers(theme).map(({ layer }) => ({ ...layer, filter: filters.get(layer.id) }) as LayerSpecification);
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      terrain: { type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"], encoding: "terrarium", tileSize: 256, maxzoom: 12, attribution: "Terrain: Mapzen, AWS" },
      atlas: { type: "geojson", data: features(theme), attribution: "Rivers: Natural Earth" },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      { id: "green", type: "fill", source: "osm", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass", "farmland"]]], paint: { "fill-color": c.green, "fill-opacity": 0.35 } },
      { id: "hills", type: "hillshade", source: "terrain", paint: { "hillshade-exaggeration": 0.35, "hillshade-shadow-color": c.shadow, "hillshade-highlight-color": c.glow, "hillshade-accent-color": c.shadow } },
      // Fills go under the water so simplified coastlines don't tint the sea.
      ...overlays.filter((l) => l.type === "fill"),
      { id: "water", type: "fill", source: "osm", "source-layer": "water", filter: ["!=", ["get", "class"], "swimming_pool"], paint: { "fill-color": c.water } },
      { id: "rivers", type: "line", source: "osm", "source-layer": "waterway", filter: ["==", ["get", "class"], "river"], paint: { "line-color": c.water, "line-width": 1 } },
      ...overlays.filter((l) => l.type !== "fill"),
    ],
  };
}

/** Puts the focused name first, so it shows even where names are crowded. */
export const nameOrder = (focus: string | null): ExpressionSpecification =>
  ["case", within(focus ? [focus] : []), 0, 1];

/**
 * Fades everything that isn't highlighted while something is, and softens the
 * other highlights while one place is in focus (hovered or selected).
 */
export function dimming(highlighted: string[], focus: string | null): { id: string; property: string; value: ExpressionSpecification }[] {
  const rows: [string, string, number | ExpressionSpecification][] = [
    ["a-fill", "fill-opacity", get("fill")],
    ["a-line-solid", "line-opacity", 1], ["a-line-dashed", "line-opacity", 1], ["a-line-dotted", "line-opacity", 1],
    ["a-dot", "circle-opacity", 1], ["a-dot", "circle-stroke-opacity", 1],
    ["a-icon", "text-opacity", 1], ["a-label", "text-opacity", 1], ["a-line-label", "text-opacity", 1],
  ];
  const highlights: [string, string, number][] = [
    ["h-fill", "fill-opacity", 0.14], ["h-line", "line-opacity", 0.75],
    ["h-ring", "circle-stroke-opacity", 1], ["h-label", "text-opacity", 1],
  ];
  const softened = highlights.map(([id, property, full]) => ({
    id, property,
    value: (focus ? ["case", within([focus]), full, full * 0.4] : ["*", full, 1]) as ExpressionSpecification,
  }));
  return [...softened, ...rows.map(([id, property, full]) => ({
    id, property,
    value: highlighted.length
      ? ["case", within(highlighted), full, ["*", full, 0.25]]
      : ["*", full, 1],
  } as { id: string; property: string; value: ExpressionSpecification }))];
}
