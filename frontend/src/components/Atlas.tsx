"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import notes from "@/data/notes.json";
import { SHAPES } from "@/data/geometry";
import { ALL_KEYS, BOOKS, boundsOf, CHAPTERS, describeSelection, keepHidden, keysFor, keysForSelection, LEGEND, PLACES, selectedBooks, setLayers, toggleBook, toggleChapter, zoomFor, type Selection } from "@/lib/atlas";
import { COLORS, type Theme } from "@/lib/mapStyle";
import { search } from "@/lib/search";
import { loadTheme, parseTheme, saveTheme, THEME_KEY } from "@/lib/theme";
import AtlasMap, { type Frame, type Target } from "./AtlasMap";
import Checklist from "./Checklist";
import InfoBubble from "./InfoBubble";
import { useSheet, type Sheet } from "./useSheet";

const systemTheme = (): Theme => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

function frame(keys: string[]): Frame | null {
  const bounds = boundsOf(keys);
  return bounds && { bounds, maxZoom: zoomFor(keys) };
}

interface State {
  /** Places ticked in the legend on top of the chosen chapters' places. */
  visible: string[];
  /** Chosen chapters' places unticked in the legend. */
  hidden: string[];
  tab: "legend" | "books";
  selection: Selection;
  sheet: Sheet;
  /** Last place looked at, shown in the info bubble. */
  place: string | null;
  infoOpen: boolean;
}
/** Every visit opens here: God's promise to Abram and the start of his journey. */
const START: State = { visible: [], hidden: [], tab: "books", selection: { Genesis: [12] }, sheet: "half", place: null, infoOpen: true };

export default function Atlas() {
  const [state, setState] = useState(START);
  /** Null follows the device. */
  const [chosenTheme, setChosenTheme] = useState(loadTheme);
  const [system, setSystem] = useState<Theme>(systemTheme);
  /** Chosen books whose chapter grids are folded away. */
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const { visible, hidden, tab, selection, sheet, place, infoOpen } = state;
  const theme = chosenTheme ?? system;
  const update = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));

  const switchTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setChosenTheme(next);
    saveTheme(next);
  };

  // Follow a switch made in another tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY) setChosenTheme(parseTheme(e.newValue)); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystem(systemTheme());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // The chosen chapters stay on the map whichever tab is open.
  const chapterKeys = useMemo(() => keysForSelection(selection), [selection]);
  const books = selectedBooks(selection);
  const highlighted = useMemo(() => {
    const fromChapters = chapterKeys.filter((k) => !hidden.includes(k));
    // Places added in the legend are highlighted along with the chapters', or they'd be dimmed beside them.
    const added = books.length ? visible : [];
    return [...new Set([...fromChapters, ...added, ...(hover ? [hover] : []), ...(selected ? [selected] : [])])];
  }, [chapterKeys, hidden, books.length, visible, hover, selected]);
  const focus = hover ?? selected;

  const ticked = new Set([...chapterKeys.filter((k) => !hidden.includes(k)), ...visible]);
  const setKeys = (keys: string[], on: boolean) => update(setLayers({ visible, hidden }, chapterKeys, keys, on));
  const flyTo = (keys: string[]) => {
    const next = frame(keys);
    if (next) setTarget((t) => ({ ...next, id: (t?.id ?? 0) + 1 }));
  };
  const bodyRef = useRef<HTMLDivElement>(null);
  const { dragHeight, toggle, zone, onGripKey } = useSheet(sheet, (next) => update({ sheet: next }), bodyRef);
  const toggleLabel = sheet === "peek" ? "Expand panel" : "Collapse panel";
  // Clearing the selection drops the highlight but keeps the place's details up.
  const select = (key: string | null) => {
    setSelected(key);
    if (key) update({ place: key });
  };
  const show = (key: string) => {
    select(key);
    // On a phone a fully raised panel would hide what was just found.
    if (sheet === "full") update({ sheet: "half" });
    flyTo([key]);
  };
  // Removed list entries never send a pointer-leave, so drop the hover with them.
  const clearFocus = () => { setHover(null); setSelected(null); };
  const switchTab = (next: typeof tab) => { setHover(null); update({ tab: next }); };
  /** `added`: places the new choice names, which come back if they were hidden. */
  const choose = (next: Selection, adding: boolean, added: string[] = []) => {
    clearFocus();
    update({ selection: next, hidden: keepHidden(hidden, keysForSelection(next), added) });
    // A book that is removed opens unfolded if it is chosen again.
    setCollapsed((c) => c.filter((b) => Object.hasOwn(next, b)));
    // Keep the map still when something is taken away.
    if (adding) flyTo(keysForSelection(next));
  };
  const pickBook = (book: string) => {
    const adding = !Object.hasOwn(selection, book);
    choose(toggleBook(selection, book), adding, adding ? keysFor(book, []) : []);
  };
  const pickChapter = (book: string, c: number) => {
    const adding = !selection[book].includes(c);
    choose(toggleChapter(selection, book, c), adding, adding ? keysFor(book, [c]) : []);
  };

  const matches = useMemo(() => search(query), [query]);
  const hoverProps = (key: string) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHover(key); },
    onPointerLeave: () => setHover(null),
  });

  return (
    <div className="app" data-sheet={sheet} data-dragging={dragHeight !== null || undefined} style={dragHeight === null ? undefined : { "--drag": `${dragHeight}px` } as React.CSSProperties}>
      <main className="stage">
        <AtlasMap
          theme={theme} visible={visible} highlighted={highlighted} focus={focus} target={target}
          sheet={sheet}
          initialFrame={frame(keysForSelection(START.selection))}
          onHover={setHover} onSelect={select}
          onProblem={setProblem}
        />
        {problem && <p className="problem" role="alert">{problem}</p>}
        <InfoBubble place={hover ?? place} open={infoOpen} onToggle={() => update({ infoOpen: !infoOpen })} />
        <Checklist
          selection={selection} onBook={pickBook} onChapter={pickChapter} onClear={() => choose({}, false)}
          onOpen={() => { if (sheet === "full") update({ sheet: "half" }); }}
        />
      </main>

      <aside className="panel" aria-label="Atlas controls" data-sheet={sheet}>
        <div className="panel-top" {...zone}>
        <button type="button" className="grip" aria-label={`${toggleLabel}, drag to resize`} onClick={toggle} onKeyDown={onGripKey}><span aria-hidden /></button>
        <header>
          <div>
            <h1>Sojourner</h1>
            <p className="soft">Where the patriarchs settled, and who came after</p>
          </div>
          <button type="button" className="btn collapse" aria-label={toggleLabel} aria-expanded={sheet !== "peek"} onClick={toggle}><span aria-hidden>{sheet === "peek" ? "▲" : "▼"}</span></button>
          <button type="button" role="switch" aria-checked={theme === "dark"} aria-label="Dark mode" className="switch" onClick={switchTheme}>
            <span aria-hidden>{theme === "dark" ? "☾" : "☀"}</span>
          </button>
        </header>
        </div>
        <div className="panel-body" ref={bodyRef}>
        <div className="tabs">
          <button type="button" aria-pressed={tab === "books"} onClick={() => switchTab("books")}>Books of the Bible</button>
          <button type="button" aria-pressed={tab === "legend"} onClick={() => switchTab("legend")}>Legend</button>
        </div>

        {tab === "legend" ? (
          <>
            <input type="search" className="search" value={query} onChange={(e) => { setHover(null); setQuery(e.target.value); }} placeholder="Search, e.g. Mahanaim or Gen 26" aria-label="Search the legend" />
            <div className="bar">
              <button type="button" className="btn" onClick={() => setKeys(ALL_KEYS, true)}>Show all</button>
              <button type="button" className="btn" onClick={() => setKeys(ALL_KEYS, false)}>Hide all</button>
            </div>
            {matches?.size === 0 && <p className="soft">No matches. Try fewer letters.</p>}
            {LEGEND.map((section) => {
              const items = section.items.filter((i) => !matches || matches.has(i.key));
              if (!items.length) return null;
              const keys = items.map((i) => i.key);
              return (
                <section key={section.title}>
                  <h2>
                    {section.title}
                    <span>
                      <button type="button" className="btn mini" aria-label={`Show all: ${section.title}`} onClick={() => setKeys(keys, true)}>All</button>
                      <button type="button" className="btn mini" aria-label={`Hide all: ${section.title}`} onClick={() => setKeys(keys, false)}>None</button>
                    </span>
                  </h2>
                  {items.map((item, i) => (
                    <div key={item.key}>
                      {item.group && item.group !== items[i - 1]?.group && <h3>{item.group}</h3>}
                      <div className={`row${hover === item.key || selected === item.key ? " hl" : ""}`} {...hoverProps(item.key)}>
                        <label>
                          <input type="checkbox" checked={ticked.has(item.key)} onChange={(e) => setKeys([item.key], e.target.checked)} />
                          <i className="swatch" style={{ background: COLORS[theme][SHAPES[item.key].color] }} aria-hidden />
                          <span>{item.label}{item.note && <small>{item.note}</small>}</span>
                        </label>
                        <button type="button" className="btn mini" onClick={() => show(item.key)} aria-label={`Find ${item.label} on the map`}>Find</button>
                      </div>
                    </div>
                  ))}
                </section>
              );
            })}
            <section className="notes">
              <h2>Notes</h2>
              {notes.map((n) => <details key={n.title}><summary>{n.title}</summary><p>{n.body}</p></details>)}
            </section>
          </>
        ) : (
          <>
            <p className="soft">Choose one or more books to highlight every place they name, then pick chapters to narrow them down. Choosing a book again removes it and its chapters.</p>
            <div className="books">
              <nav aria-label="Books">
                {BOOKS.map((g) => (
                  <div key={g.testament}>
                    <h3>{g.testament}</h3>
                    {g.books.map((b) => (
                      <button type="button" key={b} className="book" disabled={!CHAPTERS[b]} aria-pressed={Object.hasOwn(selection, b)} title={CHAPTERS[b] ? undefined : "Coming soon"} onClick={() => pickBook(b)}>{b}</button>
                    ))}
                  </div>
                ))}
              </nav>
              <div>
                {!books.length ? <p className="soft">Choose a book to see its chapters.</p> : (
                  <>
                    {books.map((book) => {
                      const chapters = selection[book];
                      // With one book there's nothing to make room for.
                      const canFold = books.length > 1;
                      const folded = canFold && collapsed.includes(book);
                      const id = `chapters-${book.replace(/\W/g, "-")}`;
                      return (
                        <section key={book} aria-label={`${book} chapters`}>
                          <div className="chapters-head">
                            <h3>
                              {canFold
                                ? <button type="button" className="fold" aria-expanded={!folded} aria-controls={id} onClick={() => setCollapsed(folded ? collapsed.filter((b) => b !== book) : [...collapsed, book])}><span aria-hidden>{folded ? "▸" : "▾"}</span>{book}</button>
                                : book}
                            </h3>
                            {folded
                              ? <span className="soft">{chapters.length ? `Ch. ${chapters.join(", ")}` : "Whole book"}</span>
                              : chapters.length > 0 && <button type="button" className="btn mini" aria-label={`Clear ${book} chapters`} onClick={() => choose({ ...selection, [book]: [] }, false)}>Clear chapters</button>}
                          </div>
                          <div className="chapters" id={id} hidden={folded}>
                            {Object.keys(CHAPTERS[book]).map(Number).map((c) => {
                              const n = keysFor(book, [c]).length;
                              return <button type="button" key={c} className={n ? "has" : ""} aria-pressed={chapters.includes(c)} aria-label={`${book} ${c}, ${n} ${n === 1 ? "place" : "places"}`} onClick={() => pickChapter(book, c)}>{c}</button>;
                            })}
                          </div>
                        </section>
                      );
                    })}
                    <h3>Places in {describeSelection(selection)} ({chapterKeys.length})</h3>
                    {!chapterKeys.length && <p className="soft">No places on this map are named there.</p>}
                    <div className="bar">
                      {[...chapterKeys].sort((a, b) => PLACES[a].name.localeCompare(PLACES[b].name)).map((k) => (
                        <button type="button" key={k} className={`btn chip${selected === k ? " hl" : ""}`} {...hoverProps(k)} onClick={() => show(k)}>{PLACES[k].name}</button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
        <footer className="soft">Regions, borders and routes are approximate. The base map shows today’s coastlines, lakes and reservoirs.</footer>
        </div>
      </aside>
    </div>
  );
}
