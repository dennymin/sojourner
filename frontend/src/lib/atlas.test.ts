import { describe, expect, it } from "vitest";
import { SHAPES } from "@/data/geometry";
import { ALL_KEYS, BOOKS, CHAPTERS, PLACES, boundsOf, describeSelection, keepHidden, keysFor, keysForSelection, setLayers, toggleBook, toggleChapter } from "./atlas";
import { layerFilters, middleOf } from "./mapStyle";
import { parseRefs, search } from "./search";
import { JOURNEYS, stepsOf } from "./walk";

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
      expect(w, key).toBeGreaterThan(11); expect(e, key).toBeLessThan(49);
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
    expect(counts).toEqual({ Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34, Joshua: 24, Judges: 21, Ruth: 4, "1 Samuel": 31, "2 Samuel": 24, "1 Kings": 22, "2 Kings": 25, "1 Chronicles": 29, "2 Chronicles": 36, Ezra: 10, Nehemiah: 13, Esther: 10, Job: 42, Psalms: 150, Proverbs: 31, Ecclesiastes: 12, "Song of Solomon": 8, Isaiah: 66, Jeremiah: 52, Lamentations: 5, Ezekiel: 48, Daniel: 12, Hosea: 14, Joel: 3, Amos: 9, Obadiah: 1, Jonah: 4, Micah: 7, Nahum: 3, Habakkuk: 3, Zephaniah: 3, Haggai: 2, Zechariah: 14, Malachi: 4, Matthew: 28, Mark: 16, Luke: 24, John: 21, Acts: 28, Romans: 16, "1 Corinthians": 16, "2 Corinthians": 13, Galatians: 6, Ephesians: 6, Philippians: 4, Colossians: 4, "1 Thessalonians": 5, "2 Thessalonians": 3, "1 Timothy": 6, "2 Timothy": 4, Titus: 3, Philemon: 1, Hebrews: 13, James: 5, "1 Peter": 5, "2 Peter": 3, "1 John": 5, "2 John": 1, "3 John": 1, Jude: 1, Revelation: 22 });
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
    expect(keysFor("Acts", [16])).toEqual(expect.arrayContaining(["troas", "philippi", "j-paul2"]));
    expect(keysFor("Acts", [28])).toEqual(expect.arrayContaining(["malta", "rome", "j-paul-rome"]));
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
    expect(search("Song of Solomon 1")!.has("en-gedi")).toBe(true);
    expect(search("Song of Solomon 3")!.has("lebanon")).toBe(true);
    expect(search("Proverbs 1")!.size).toBe(0);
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

describe("naming lines", () => {
  it("names a line halfway along its longest part", () => {
    expect(middleOf([[[0, 0], [1, 0]], [[0, 5], [1, 5], [10, 5]]])).toEqual([5, 5]);
    expect(middleOf([[[3, 4]]])).toEqual([3, 4]);
  });
  it("gives a highlighted name its own label instead of the plain one", () => {
    const filter = (id: string) => JSON.stringify(layerFilters("light", ["nile", "ur"], ["nile"]).find((f) => f.id === id)!.filter);
    for (const id of ["a-label", "a-line-label"]) expect(filter(id)).toContain('["literal",["ur"]]');
    expect(filter("h-label")).toContain('["literal",["nile"]]');
    expect(filter("h-label")).toContain("middle");
  });
});

describe("walking a journey", () => {
  it("takes one hop per short stretch and several over a long one, facing the way it goes", () => {
    const steps = stepsOf([[[0, 0], [0.5, 0], [2.1, 0]], [[2.1, 0], [2.1, 0.5], [2, 0.5]]]);
    expect(steps.map((s) => s.at.map((n) => +n.toFixed(2)))).toEqual([[0, 0], [0.5, 0], [1.3, 0], [2.1, 0], [2.1, 0.5], [2, 0.5]]);
    expect(steps.map((s) => s.west)).toEqual([false, false, false, false, false, true]);
  });
  it("starts and ends every journey where its line does", () => {
    expect(JOURNEYS).toEqual(["j-abraham", "j-isaac", "j-jacob", "j-exodus", "j-wilderness", "j-joshua", "j-gideon", "j-danites", "j-naomi", "j-ark", "j-david", "j-absalom", "j-census", "j-elijah", "j-jehu", "j-exile-israel", "j-exile-judah", "j-return", "j-jeremiah", "j-jonah", "j-paul1", "j-paul2", "j-paul3", "j-paul-rome", "j-churches"]);
    for (const key of JOURNEYS) {
      const lines = SHAPES[key].lines!;
      const steps = stepsOf(lines);
      expect(steps[0].at).toEqual(lines[0][0]);
      expect(steps.at(-1)!.at).toEqual(lines.at(-1)!.at(-1));
      // Each leg begins where the last one ended, so he never jumps.
      for (let i = 1; i < lines.length; i++) expect(lines[i][0]).toEqual(lines[i - 1].at(-1));
    }
  });
});

describe("legend on top of chosen chapters", () => {
  const chapter = ["edom", "seir"];
  it("adds extra places without touching the chapter's", () => {
    expect(setLayers({ visible: [], hidden: [] }, chapter, ["egypt"], true)).toEqual({ visible: ["egypt"], hidden: [] });
  });
  it("hides an unticked chapter place and brings it back when ticked", () => {
    const off = setLayers({ visible: [], hidden: [] }, chapter, ["edom"], false);
    expect(off).toEqual({ visible: [], hidden: ["edom"] });
    expect(setLayers(off, chapter, ["edom"], true)).toEqual({ visible: [], hidden: [] });
  });
  it("hides everything with Hide all, chapter places included", () => {
    expect(setLayers({ visible: ["egypt"], hidden: [] }, chapter, ["edom", "seir", "egypt"], false)).toEqual({ visible: [], hidden: ["edom", "seir"] });
  });
  it("shows a hidden place again when its chapter is chosen again, and forgets places no longer chosen", () => {
    expect(keepHidden(["edom", "seir"], ["edom", "seir"], ["edom"])).toEqual(["seir"]);
    expect(keepHidden(["edom", "seir"], ["seir"], [])).toEqual(["seir"]);
  });
});
