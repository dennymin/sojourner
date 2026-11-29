import { describe, expect, it } from "vitest";
import { SHAPES } from "@/data/geometry";
import { ALL_KEYS, BOOKS, CHAPTERS, PLACES, boundsOf, keysFor } from "./atlas";
import { parseRefs, search } from "./search";
import { parseSaved } from "./storage";

describe("data", () => {
  it("gives every legend entry a description and a place on the map, and nothing extra", () => {
    expect(Object.keys(PLACES).sort()).toEqual([...ALL_KEYS].sort());
    expect(Object.keys(SHAPES).sort()).toEqual([...ALL_KEYS].sort());
  });
  it("only references known places from known books", () => {
    const books = BOOKS.flatMap((b) => b.books);
    expect(books).toHaveLength(66);
    for (const [book, chapters] of Object.entries(CHAPTERS)) {
      expect(books).toContain(book);
      for (const keys of Object.values(chapters)) for (const k of keys) expect(ALL_KEYS).toContain(k);
    }
  });
  it("keeps every coordinate inside the map's area (catches swapped lng/lat)", () => {
    for (const key of ALL_KEYS) {
      const [[w, s], [e, n]] = boundsOf([key])!;
      expect(w, key).toBeGreaterThan(25); expect(e, key).toBeLessThan(49);
      expect(s, key).toBeGreaterThan(21); expect(n, key).toBeLessThan(43);
    }
  });
  it("can draw and label every entry", () => {
    for (const [key, s] of Object.entries(SHAPES)) {
      expect(s.point || s.polygons || s.lines, key).toBeTruthy();
      if (s.polygons && !s.point) expect(s.labelAt, key).toBeTruthy();
    }
  });
  it("combines chapters without duplicates", () => {
    const both = keysFor("Genesis", [2, 10]);
    expect(new Set(both)).toEqual(new Set([...keysFor("Genesis", [2]), ...keysFor("Genesis", [10])]));
    expect(both).toHaveLength(new Set(both).size);
  });
  it("lists places by chapter", () => {
    expect(keysFor("Exodus", [2])).toEqual(["egypt", "nile", "midian"]);
    expect(keysFor("Genesis", [1])).toEqual([]);
    expect(keysFor(null, [])).toEqual([]);
  });
});

describe("search", () => {
  it("parses chapter spans and verse ranges", () => {
    expect(parseRefs("Gen 11:31–12:20; 25:9–10; 39–47; 2 Sam 2:1–4")).toEqual([
      { book: "gen", from: 11, to: 12 }, { book: "gen", from: 25, to: 25 },
      { book: "gen", from: 39, to: 47 }, { book: "2sam", from: 2, to: 2 },
    ]);
  });
  it("finds names, typos and references", () => {
    expect(search("Mahanaim")).toContain("mahanaim");
    expect(search("mahaniam")).toContain("mahanaim");
    expect(search("Genesis 32:2")).toContain("mahanaim");
    expect(search("gen 26")).toContain("gerar");
    expect(search("gen 26")).not.toContain("hattusa");
    expect(search("zzzzzz")!.size).toBe(0);
    expect(search("  ")).toBeNull();
  });
});

describe("storage", () => {
  it("falls back cleanly on missing or corrupt data", () => {
    for (const raw of [null, "{", "null", "[]", "3"]) expect(parseSaved(raw)).toMatchObject({ visible: [], tab: "books", book: "Genesis", chapters: [12] });
  });
  it("stays cleared once the reader clears the book", () =>
    expect(parseSaved('{"book":null,"chapters":[]}')).toMatchObject({ book: null, chapters: [] }));
  it("drops unknown values and keeps good ones", () => {
    const s = parseSaved(JSON.stringify({ visible: ["ur", "nope"], book: "constructor", chapters: [3], view: { center: [1], zoom: 2 } }));
    expect(s).toMatchObject({ visible: ["ur"], book: null, chapters: [], view: null });
  });
  it("keeps valid chapters only", () =>
    expect(parseSaved('{"book":"Genesis","chapters":[10,2,2,99,"x"]}').chapters).toEqual([2, 10]));
  it("respects hiding everything", () => expect(parseSaved('{"visible":[]}').visible).toEqual([]));
});
