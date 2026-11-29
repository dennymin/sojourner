import { ALL_KEYS, CHAPTERS, type Selection } from "./atlas";

export interface View { center: [number, number]; zoom: number }
/** How far up the phone layout's bottom panel is pulled. */
export type Sheet = "peek" | "half" | "full";
export interface Saved {
  visible: string[];
  /** The user's own default layers, if they saved one. */
  custom: string[] | null;
  tab: "legend" | "books";
  selection: Selection;
  theme: "light" | "dark" | null;
  view: View | null;
  sheet: Sheet;
  /** Last place looked at, shown in the info bubble. */
  place: string | null;
  infoOpen: boolean;
}

export const STORAGE_KEY = "sojourner:v3";
/** Where a first visit opens: God's promise to Abram and the start of his journey. */
const START: Selection = { Genesis: [12] };
const known = new Set(ALL_KEYS);
const keyList = (v: unknown): string[] | null =>
  Array.isArray(v) ? v.filter((k): k is string => typeof k === "string" && known.has(k)) : null;

const validChapters = (book: string, v: unknown): number[] =>
  Array.isArray(v)
    ? [...new Set(v.filter((c): c is number => typeof c === "number" && Object.hasOwn(CHAPTERS[book], String(c))))].sort((a, b) => a - b)
    : [];

function parseSelection(v: Record<string, unknown>): Selection {
  if (v.selection && typeof v.selection === "object" && !Array.isArray(v.selection))
    return Object.fromEntries(
      Object.entries(v.selection).filter(([b]) => Object.hasOwn(CHAPTERS, b)).map(([b, c]) => [b, validChapters(b, c)]),
    );
  // Saved before several books could be chosen; null meant the reader cleared the book.
  if (v.book === null) return {};
  if (typeof v.book === "string" && Object.hasOwn(CHAPTERS, v.book)) return { [v.book]: validChapters(v.book, v.chapters) };
  return START;
}

/** Turns whatever is in storage into a usable state, dropping anything invalid. */
export function parseSaved(raw: string | null): Saved {
  let v: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object") v = parsed as Record<string, unknown>;
  } catch {}
  const custom = keyList(v.custom);
  const w = v.view as Partial<View> | null | undefined;
  const view =
    w && typeof w === "object" && Array.isArray(w.center) && w.center.length === 2 &&
    [...w.center, w.zoom].every((n) => Number.isFinite(n)) &&
    Math.abs(w.center[0]) <= 180 && Math.abs(w.center[1]) <= 85
      ? (w as View) : null;
  return {
    visible: keyList(v.visible) ?? custom ?? [],
    custom,
    tab: v.tab === "legend" ? "legend" : "books",
    selection: parseSelection(v),
    theme: v.theme === "light" || v.theme === "dark" ? v.theme : null,
    view,
    sheet: v.sheet === "peek" || v.sheet === "full" ? v.sheet : "half",
    place: typeof v.place === "string" && known.has(v.place) ? v.place : null,
    infoOpen: v.infoOpen !== false,
  };
}

export function load(): Saved {
  try { return parseSaved(localStorage.getItem(STORAGE_KEY)); } catch { return parseSaved(null); }
}

export function save(state: Saved): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
