import { describe, expect, it } from "vitest";
import { SHAPES } from "@/data/geometry";
import { ALL_KEYS, BOOKS, CHAPTERS, PLACES, boundsOf, describeSelection, keysFor, keysForSelection, toggleBook, toggleChapter } from "./atlas";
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
  it("has every chapter of each indexed book", () => {
    const counts = Object.fromEntries(Object.entries(CHAPTERS).map(([b, c]) => [b, Object.keys(c).length]));
    expect(counts).toEqual({ Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34, Matthew: 28, Mark: 16, Luke: 24, John: 21 });
  });
  it("combines chapters without duplicates", () => {
    const both = keysFor("Genesis", [2, 10]);
    expect(new Set(both)).toEqual(new Set([...keysFor("Genesis", [2]), ...keysFor("Genesis", [10])]));
    expect(both).toHaveLength(new Set(both).size);
  });
  it("lists places by chapter", () => {
    expect(keysFor("Exodus", [2])).toEqual(["egypt", "nile", "midian"]);
    expect(keysFor("Genesis", [1])).toEqual([]);
    expect(keysFor("John", [18])).toContain("kidron");
    expect(keysFor("John", [1])).toContain("bethany-beyond");
    expect(keysFor("John", [1])).not.toContain("bethany");
    expect(keysFor("Luke", [24])).toContain("emmaus");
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
  it("understands chapter spans, verse ranges and long book names", () => {
    const span = search("Gen 12-15")!;
    for (const c of [12, 13, 14, 15]) for (const k of keysFor("Genesis", [c])) expect(span).toContain(k);
    expect(search("Genesis 12:1-3")).toEqual(search("Genesis 12"));
    expect(search("Gen 11:31-12:20")).toEqual(search("Gen 11-12"));
    expect(search("GEN12")).toEqual(search("gen. 12"));
    expect(search("Song of Solomon 1")!.size).toBe(0);
  });
  it("treats single-chapter book references as verses", () => {
    expect(parseRefs("Obad 1–21")).toEqual([{ book: "obad", from: 1, to: 1 }]);
    expect(parseRefs("John 6:1; Judg 6–8")).toEqual([{ book: "john", from: 6, to: 6 }, { book: "judg", from: 6, to: 8 }]);
  });
});

describe("cards and chapters agree", () => {
  it("keeps places the text names that were once missed", () => {
    for (const [book, chapter, key] of [["Deuteronomy", 1, "ishmael"], ["Exodus", 17, "nile"], ["Numbers", 28, "mt-sinai"], ["Numbers", 34, "edom"], ["Deuteronomy", 9, "jordan"], ["Genesis", 44, "canaan"]] as const)
      expect(keysFor(book, [chapter]), `${book} ${chapter}`).toContain(key);
  });
  it("never lists a place twice in one chapter", () => {
    for (const chapters of Object.values(CHAPTERS))
      for (const keys of Object.values(chapters)) expect(new Set(keys).size).toBe(keys.length);
  });
  it("highlights a place in every indexed chapter its card cites", () => {
    for (const [key, place] of Object.entries(PLACES))
      for (const ref of parseRefs(place.refs))
        for (const [book, chapters] of Object.entries(CHAPTERS))
          if (book.toLowerCase().startsWith(ref.book))
            for (let c = ref.from; c <= ref.to; c++) expect(chapters[c] ?? [], `${key} in ${book} ${c}`).toContain(key);
  });
});

describe("storage", () => {
  it("falls back cleanly on missing or corrupt data", () => {
    for (const raw of [null, "{", "null", "[]", "3"]) expect(parseSaved(raw)).toMatchObject({ visible: [], tab: "books", selection: { Genesis: [12] } });
  });
  it("stays cleared once the reader clears the book", () =>
    expect(parseSaved('{"book":null,"chapters":[]}')).toMatchObject({ selection: {} }));
  it("drops unknown values and keeps good ones", () => {
    const s = parseSaved(JSON.stringify({ visible: ["ur", "nope"], selection: { constructor: [3], Exodus: [99, 2] }, view: { center: [1], zoom: 2 } }));
    expect(s).toMatchObject({ visible: ["ur"], view: null });
    expect(s.selection).toEqual({ Exodus: [2] });
  });
  it("carries over a choice saved before several books were possible", () =>
    expect(parseSaved('{"book":"Genesis","chapters":[10,2,2,99,"x"]}').selection).toEqual({ Genesis: [2, 10] }));
  it("respects hiding everything", () => expect(parseSaved('{"visible":[]}').visible).toEqual([]));
});

describe("choosing several books", () => {
  it("adds and removes books and chapters without touching the others", () => {
    let s = toggleChapter({ Genesis: [] }, "Genesis", 10);
    s = toggleBook(s, "Exodus");
    s = toggleChapter(s, "Exodus", 3);
    s = toggleChapter(s, "Genesis", 2);
    expect(s).toEqual({ Genesis: [2, 10], Exodus: [3] });
    expect(describeSelection(s)).toBe("Genesis 2, 10; Exodus 3");
    expect(toggleChapter(s, "Genesis", 10)).toEqual({ Genesis: [2], Exodus: [3] });
    expect(toggleBook(s, "Genesis")).toEqual({ Exodus: [3] });
  });
  it("combines places and lists books in Bible order", () => {
    const keys = keysForSelection({ John: [18], Exodus: [2] });
    expect(new Set(keys)).toEqual(new Set([...keysFor("Exodus", [2]), ...keysFor("John", [18])]));
    expect(describeSelection({ John: [], Exodus: [2] })).toBe("Exodus 2; John");
    expect(keysForSelection({})).toEqual([]);
  });
});
