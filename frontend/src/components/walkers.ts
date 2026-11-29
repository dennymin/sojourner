import { Marker, type IControl, type Map as MapLibre } from "maplibre-gl";
import { SHAPES } from "@/data/geometry";
import { JOURNEYS, stepsOf, type Step } from "@/lib/walk";
import { COLORS, type Theme } from "@/lib/mapStyle";

const TICK = 500;
/** Ticks he rests at the end before setting out again. */
const REST = 3;

// A traveller facing right: o outline, h head cloth, s skin, b beard, r robe, c sash, w staff.
const BODY = [
  "....ooo.....",
  "...ohhho....",
  "..ohhhhho.o.",
  "..ohhssso.w.",
  "..ohhssso.w.",
  "..ohhbbbo.w.",
  "...ohbbo..w.",
  "..orrrrro.w.",
  ".orrrrrrroso",
  ".orrrrrrssso",
  ".orrrrrrroso",
  "..occccco.w.",
  "..orrrrro.w.",
  ".orrrrrro.w.",
  ".orrrrrrrow.",
];
const LEGS = [
  [".ossoossoow.", "ossoo.ossow.", "ooo....ooow."],
  ["..oossoo..w.", "...osso...w.", "...oooo...w."],
];
const FILL: Record<string, string> = { o: "#2A1F14", s: "#B97A4B", b: "#5A4632", r: "#EADFC6", w: "#7A5230" };

function drawing(legs: string[], color: string): string {
  const rects = [...BODY, ...legs].flatMap((row, y) =>
    [...row].map((c, x) => (c === "." ? "" : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${FILL[c] ?? color}"/>`)));
  return `<svg viewBox="0 0 12 18" shape-rendering="crispEdges" aria-hidden="true">${rects.join("")}</svg>`;
}

interface Walker { marker: Marker; el: HTMLElement; steps: Step[]; step: number }
interface State { theme: Theme; visible: string[]; highlighted: string[]; focus: string | null }

/** Travellers who walk the journeys on show, with a button to pause them. */
export class Walkers implements IControl {
  private map?: MapLibre;
  private box = document.createElement("div");
  private button = document.createElement("button");
  private walkers = new Map<string, Walker>();
  private timer?: ReturnType<typeof setInterval>;
  private playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  onAdd(map: MapLibre): HTMLElement {
    this.map = map;
    this.box.className = "maplibregl-ctrl maplibregl-ctrl-group walk-control";
    this.box.hidden = true;
    this.button.type = "button";
    this.button.addEventListener("click", () => { this.playing = !this.playing; this.refresh(); });
    this.box.append(this.button);
    return this.box;
  }

  onRemove() {
    clearInterval(this.timer);
    for (const { marker } of this.walkers.values()) marker.remove();
    this.walkers.clear();
    this.box.remove();
    this.map = undefined;
  }

  update({ theme, visible, highlighted, focus }: State) {
    if (!this.map) return;
    for (const key of JOURNEYS) {
      const shown = visible.includes(key) || highlighted.includes(key);
      let walker = this.walkers.get(key);
      if (!shown) {
        walker?.marker.remove();
        this.walkers.delete(key);
        continue;
      }
      if (!walker) {
        const el = document.createElement("div");
        el.className = "walker";
        el.dataset.journey = key;
        el.setAttribute("aria-hidden", "true");
        const steps = stepsOf(SHAPES[key].lines ?? []);
        walker = { el, steps, step: 0, marker: new Marker({ element: el, anchor: "bottom" }).setLngLat(steps[0].at).addTo(this.map) };
        this.walkers.set(key, walker);
      }
      // Ink would be lost against the outline.
      const name = SHAPES[key].color;
      const color = COLORS[theme][name === "ink" ? "rust" : name];
      if (walker.el.dataset.color !== color) {
        walker.el.dataset.color = color;
        walker.el.innerHTML = LEGS.map((legs) => drawing(legs, color)).join("");
      }
      const faded = focus ? focus !== key : highlighted.length > 0 && !highlighted.includes(key);
      walker.el.classList.toggle("faded", faded);
      this.place(walker);
    }
    this.refresh();
  }

  private place({ marker, el, steps, step }: Walker) {
    const { at, west } = steps[Math.min(step, steps.length - 1)];
    marker.setLngLat(at);
    el.classList.toggle("west", west);
    el.classList.toggle("stride", step % 2 === 1);
  }

  private refresh() {
    this.box.hidden = !this.walkers.size;
    this.button.className = this.playing ? "pause" : "play";
    this.button.title = this.playing ? "Pause the journey" : "Walk the journey";
    this.button.setAttribute("aria-label", this.button.title);
    const run = this.playing && this.walkers.size > 0;
    if (run && !this.timer) this.timer = setInterval(() => this.tick(), TICK);
    if (!run) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private tick() {
    for (const walker of this.walkers.values()) {
      const last = walker.steps.length - 1;
      walker.step = walker.step >= last + REST ? 0 : walker.step + 1;
      this.place(walker);
    }
  }
}
