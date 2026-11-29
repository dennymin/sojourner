import type { Theme } from "./mapStyle";

/** The only thing kept between visits. */
export const THEME_KEY = "sojourner:theme";

export const parseTheme = (raw: string | null): Theme | null => (raw === "light" || raw === "dark" ? raw : null);

/** The chosen theme, or null to follow the device. */
export function loadTheme(): Theme | null {
  try { return parseTheme(localStorage.getItem(THEME_KEY)); } catch { return null; }
}

/** Browsers can block storage; the choice then lasts until the page is reloaded. */
export function saveTheme(theme: Theme) {
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
}
