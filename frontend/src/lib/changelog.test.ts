import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { END, latest, START, withLatest } from "./changelog";

const changelog = "# Changelog\n\n## 2026-12-07\n\n- d\n- c\n\n## 2026-11-28\n\n- b\n- a\n";

describe("latest changes in the README", () => {
  it("takes the newest entries across days", () => {
    expect(latest(changelog)).toEqual(["- d", "- c", "- b"]);
  });
  it("replaces only what is between the markers", () => {
    const readme = `# Title\n\n${START}\n- old\n${END}\n\nMore below.\n`;
    expect(withLatest(readme, changelog)).toBe(`# Title\n\n${START}\n- d\n- c\n- b\n${END}\n\nMore below.\n`);
  });
  it("matches CHANGELOG.md (run `npm run readme` to update it)", () => {
    const readme = readFileSync("../README.md", "utf8");
    expect(readme).toBe(withLatest(readme, readFileSync("../CHANGELOG.md", "utf8")));
  });
});
