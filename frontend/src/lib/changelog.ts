/** The README shows the newest few changelog lines between these markers. */
export const START = "<!-- latest-changes:start -->";
export const END = "<!-- latest-changes:end -->";
export const SHOWN = 3;

/** The newest changelog entries, newest first, whatever day they fall on. */
export const latest = (changelog: string, count = SHOWN) =>
  changelog.split("\n").filter((line) => line.startsWith("- ")).slice(0, count);

/** The README with its latest-changes block refreshed from the changelog. */
export function withLatest(readme: string, changelog: string): string {
  const from = readme.indexOf(START);
  const to = readme.indexOf(END);
  if (from < 0 || to < from) throw new Error(`README.md needs ${START} and ${END}`);
  return `${readme.slice(0, from + START.length)}\n${latest(changelog).join("\n")}\n${readme.slice(to)}`;
}
