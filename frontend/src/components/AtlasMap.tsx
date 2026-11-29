"use client";

import { useEffect, useRef } from "react";
import { LngLatBounds, Map as MapLibre, NavigationControl, ScaleControl, setWorkerUrl, type MapMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LngLat } from "@/data/geometry";
import { buildStyle, dimming, HIT_LAYERS, layerFilters, nameOrder, type Theme } from "@/lib/mapStyle";
import { Walkers } from "./walkers";
import { coveredHeight, SHEET_QUERY, type Sheet } from "./useSheet";

/** Shown when nothing is highlighted. */
const HOME: [LngLat, LngLat] = [[29.5, 27.5], [47, 38.5]];

export interface Frame { bounds: [LngLat, LngLat]; maxZoom: number }
export interface Target extends Frame { id: number }
interface Props {
  theme: Theme;
  visible: string[];
  highlighted: string[];
  focus: string | null;
  target: Target | null;
  /** Framed on load. */
  initialFrame: Frame | null;
  sheet: Sheet;
  onHover: (key: string | null) => void;
  onSelect: (key: string | null) => void;
  onProblem: (message: string | null) => void;
}

export default function AtlasMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const walkers = useRef<Walkers | null>(null);
  const latest = useRef(props);
  const styledTheme = useRef(props.theme);
  useEffect(() => { latest.current = props; });

  useEffect(() => {
    setWorkerUrl(new URL(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/maplibre/maplibre-gl-worker.mjs`, window.location.origin).href);
    const p = latest.current;
    let m: MapLibre;
    try {
      m = createMap(container.current!, p);
    } catch {
      latest.current.onProblem("This browser can’t draw the map because WebGL2 is off or unsupported. Everything else still works.");
      return;
    }
    styledTheme.current = p.theme;
    map.current = m;
    m.touchZoomRotate.disableRotation();
    m.keyboard.disableRotation();
    m.addControl(new NavigationControl({ showCompass: false }), "top-left");
    walkers.current = new Walkers();
    m.addControl(walkers.current, "top-left");
    m.addControl(new ScaleControl({ unit: "imperial" }), "bottom-left");

    // On narrow screens start with the credits folded so they don't cover the scale.
    if (window.matchMedia(SHEET_QUERY).matches)
      m.once("load", () => container.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));

    const apply = () => applyState(m, latest.current);
    m.on("style.load", apply);

    const keyAt = (e: MapMouseEvent): string | null => {
      const pad = 5;
      const hits = m.queryRenderedFeatures(
        [[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]],
        { layers: HIT_LAYERS.filter((id) => m.getLayer(id)) },
      );
      if (!hits.length) return null;
      const rank = (id: string) => HIT_LAYERS.indexOf(id);
      return hits.sort((a, b) => rank(a.layer.id) - rank(b.layer.id))[0].properties.key as string;
    };
    let hovered: string | null = null;
    const hover = (key: string | null) => {
      if (key === hovered) return;
      hovered = key;
      m.getCanvas().style.cursor = key ? "pointer" : "";
      latest.current.onHover(key);
    };
    // Touch devices emit emulated mouse moves; only real pointers hover.
    if (window.matchMedia("(hover: hover)").matches) {
      m.on("mousemove", (e) => hover(keyAt(e)));
      m.on("mouseout", () => hover(null));
    }
    // Whatever was under the pointer moves away when the map does.
    m.on("movestart", () => hover(null));
    m.on("click", (e) => latest.current.onSelect(keyAt(e)));
    m.on("error", (e) => {
      if ("sourceId" in e && e.sourceId === "osm") latest.current.onProblem("The base map couldn’t load. Check your connection and refresh.");
    });
    m.on("sourcedata", (e) => {
      if (e.sourceId === "osm" && e.sourceDataType === "metadata") latest.current.onProblem(null);
    });
    m.on("moveend", () => {
      const c = m.getCenter();
      // Lets the browser tests see where the camera is.
      m.getContainer().dataset.camera = [c.lng, c.lat, m.getZoom()].join();
    });
    return () => { m.remove(); map.current = null; walkers.current = null; };
  }, []);

  const { theme, visible, highlighted, focus, target } = props;
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    walkers.current?.update({ theme, visible, highlighted, focus });
    if (styledTheme.current !== theme) {
      styledTheme.current = theme;
      m.setStyle(buildStyle(theme, visible, highlighted), { diff: false });
    } else applyState(m, { theme, visible, highlighted, focus });
  }, [theme, visible, highlighted, focus]);

  useEffect(() => {
    if (!target || !map.current) return;
    map.current.fitBounds(new LngLatBounds(...target.bounds), { padding: framePadding(latest.current.sheet), maxZoom: target.maxZoom });
  }, [target]);

  return <div ref={container} className="map" role="region" aria-label="Map" />;
}

/** Room around framed places, keeping them clear of the panel on a phone. */
function framePadding(sheet: Sheet) {
  const covered = coveredHeight(sheet);
  if (!covered) return 70;
  const space = window.innerHeight - covered;
  const edge = Math.min(50, space / 4);
  return { top: edge, left: 40, right: 40, bottom: covered + edge };
}

function createMap(container: HTMLElement, p: Props): MapLibre {
  return new MapLibre({
    container,
    style: buildStyle(p.theme, p.visible, p.highlighted),
    bounds: p.initialFrame?.bounds ?? HOME,
    fitBoundsOptions: { padding: framePadding(p.sheet), maxZoom: p.initialFrame?.maxZoom ?? 9 },
    minZoom: 3, maxZoom: 13,
    maxBounds: [[10, 10], [62, 50]],
    dragRotate: false, pitchWithRotate: false, touchPitch: false,
    attributionControl: { compact: true },
  });
}

function applyState(m: MapLibre, s: Pick<Props, "theme" | "visible" | "highlighted" | "focus">) {
  // Before the style has loaded there is nothing to update; style.load re-applies.
  if (!m.getLayer("a-fill")) return;
  for (const { id, filter } of layerFilters(s.theme, s.visible, s.highlighted)) m.setFilter(id, filter);
  m.setLayoutProperty("h-label", "symbol-sort-key", nameOrder(s.focus));
  for (const { id, property, value } of dimming(s.highlighted, s.focus)) m.setPaintProperty(id, property as "fill-opacity", value);
}
