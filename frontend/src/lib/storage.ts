import { ALL_KEYS, CHAPTERS } from "./atlas";

export interface View { center: [number, number]; zoom: number }
/** How far up the phone layout's bottom panel is pulled. */
export type Sheet = "peek" | "half" | "full";
export interface Saved {
  visible: string[];
  /** The user's own default layers, if they saved one. */
  custom: string[] | null;
  tab: "legend" | "books";
  book: string | null;
  chapters: number[];
  theme: "light" | "dark" | null;
  view: View | null;
  sheet: Sheet;
  /** Last place looked at, shown in the info bubble. */
  place: string | null;
  infoOpen: boolean;
}

export const STORAGE_KEY = "sojourner:v3";
/** Where a first visit opens: God's promise to Abram and the start of his journey. */
const START = { book: "Genesis", chapters: [12] };
const known = new Set(ALL_KEYS);
const keyList = (v: unknown): string[] | null =>
  Array.isArray(v) ? v.filter((k): k is string => typeof k === "string" && known.has(k)) : null;

/** Turns whatever is in storage into a usable state, dropping anything invalid. */
export function parseSaved(raw: string | null): Saved {
  let v: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object") v = parsed as Record<string, unknown>;
  } catch {}
  // A saved null means the reader cleared the book, so only fill in when it's absent.
  if (v.book === undefined) v = { ...v, ...START };
  const custom = keyList(v.custom);
  const book = typeof v.book === "string" && Object.hasOwn(CHAPTERS, v.book) ? v.book : null;
  const chapters = book && Array.isArray(v.chapters)
    ? [...new Set(v.chapters.filter((c): c is number => typeof c === "number" && Object.hasOwn(CHAPTERS[book], String(c))))].sort((a, b) => a - b)
    : [];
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
    book, chapters,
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
