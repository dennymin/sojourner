import placesJson from "@/data/places.json";
import legendJson from "@/data/legend.json";
import chaptersJson from "@/data/chapters.json";
import booksJson from "@/data/books.json";
import { SHAPES, type LngLat } from "@/data/geometry";

export interface Place { name: string; description: string; refs: string }
export interface LegendItem { key: string; label: string; note: string; group: string | null }
export interface LegendSection { title: string; items: LegendItem[] }

export const PLACES: Record<string, Place> = placesJson;
export const LEGEND: LegendSection[] = legendJson;
export const CHAPTERS: Record<string, Record<string, string[]>> = chaptersJson;
export const BOOKS = booksJson;

export const ALL_KEYS = [...new Set(LEGEND.flatMap((s) => s.items.map((i) => i.key)))];

/** Places named in any of the given chapters, or in the whole book when none are given. */
export function keysFor(book: string | null, selected: number[]): string[] {
  const chapters = book ? CHAPTERS[book] : undefined;
  if (!chapters) return [];
  const lists = selected.length ? selected.map((c) => chapters[c] ?? []) : Object.values(chapters);
  return [...new Set(lists.flat())];
}

/** Chosen books and their chapters; a book with no chapters means the whole book. */
export type Selection = Record<string, number[]>;

/** Chosen books in Bible order. */
export const selectedBooks = (selection: Selection) =>
  BOOKS.flatMap((g) => g.books).filter((b) => Object.hasOwn(selection, b));

export const keysForSelection = (selection: Selection): string[] =>
  [...new Set(selectedBooks(selection).flatMap((b) => keysFor(b, selection[b])))];

export function toggleBook(selection: Selection, book: string): Selection {
  if (!Object.hasOwn(selection, book)) return { ...selection, [book]: [] };
  return Object.fromEntries(Object.entries(selection).filter(([b]) => b !== book));
}

export function toggleChapter(selection: Selection, book: string, chapter: number): Selection {
  const chapters = selection[book] ?? [];
  return {
    ...selection,
    [book]: chapters.includes(chapter) ? chapters.filter((c) => c !== chapter) : [...chapters, chapter].sort((a, b) => a - b),
  };
}

/** "Genesis 2, 10; Exodus" */
export const describeSelection = (selection: Selection) =>
  selectedBooks(selection).map((b) => (selection[b].length ? `${b} ${selection[b].join(", ")}` : b)).join("; ");

/** How close to zoom for these entries: near enough for the finest label to show. */
export const zoomFor = (keys: string[]) => Math.min(13, Math.max(9, ...keys.map((k) => (SHAPES[k]?.minZoom ?? 0) + 1)));

/** South-west and north-east corners around the given entries. */
export function boundsOf(keys: string[]): [LngLat, LngLat] | null {
  const pts = keys.flatMap((k) => {
    const s = SHAPES[k];
    if (!s) return [];
    return [...(s.point ? [s.point] : []), ...(s.polygons ?? []).flat(), ...(s.lines ?? []).flat()];
  });
  if (!pts.length) return null;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
}

/**
 * What the legend adds to the chosen chapters: extra places ticked on top of
 * them, and chapter places unticked to hide them while the chapter stays chosen.
 */
export interface Layers { visible: string[]; hidden: string[] }

/** Ticks or unticks legend entries on top of the places the chosen chapters name. */
export function setLayers({ visible, hidden }: Layers, chapterKeys: string[], keys: string[], on: boolean): Layers {
  const fromChapters = new Set(chapterKeys);
  const shown = new Set(visible);
  const off = new Set(hidden);
  for (const k of keys) {
    if (on) {
      off.delete(k);
      if (!fromChapters.has(k)) shown.add(k);
    } else {
      shown.delete(k);
      if (fromChapters.has(k)) off.add(k);
    }
  }
  return { visible: [...shown], hidden: [...off] };
}

/** Hidden chapter places after a new selection: newly chosen places come back, and places no longer chosen are forgotten. */
export function keepHidden(hidden: string[], chapterKeys: string[], added: string[]): string[] {
  const still = new Set(chapterKeys);
  return hidden.filter((k) => still.has(k) && !added.includes(k));
}
