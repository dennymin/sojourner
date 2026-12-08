// Copies the newest changelog entries into the README's latest-changes block.
import { readFileSync, writeFileSync } from "node:fs";
import { withLatest } from "../src/lib/changelog.ts";

const readme = readFileSync("../README.md", "utf8");
const next = withLatest(readme, readFileSync("../CHANGELOG.md", "utf8"));
if (next !== readme) writeFileSync("../README.md", next);
console.log(next === readme ? "README.md is up to date." : "Updated the latest changes in README.md.");
