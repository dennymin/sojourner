"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import notes from "@/data/notes.json";
import { SHAPES } from "@/data/geometry";
import { ALL_KEYS, BOOKS, boundsOf, CHAPTERS, describeSelection, keysFor, keysForSelection, LEGEND, PLACES, selectedBooks, toggleBook, toggleChapter, zoomFor, type Selection } from "@/lib/atlas";
import { COLORS, type Theme } from "@/lib/mapStyle";
import { search } from "@/lib/search";
import { load, parseSaved, save, STORAGE_KEY } from "@/lib/storage";
import AtlasMap, { type Frame, type Target } from "./AtlasMap";
import Checklist from "./Checklist";
import { useSheet } from "./useSheet";

const systemTheme = (): Theme => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

function frame(keys: string[]): Frame | null {
  const bounds = boundsOf(keys);
  return bounds && { bounds, maxZoom: zoomFor(keys) };
}

export default function Atlas() {
  const [initial] = useState(load);
  const [saved, setSaved] = useState(initial);
  const [system, setSystem] = useState<Theme>(systemTheme);
  const [query, setQuery] = useState("");
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [cardOpen, setCardOpen] = useState(true);
  const [note, setNote] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);

  const { visible, custom, tab, selection, sheet } = saved;
  const theme = saved.theme ?? system;
  const update = (patch: Partial<typeof saved>) => {
    setNote("");
    setSaved((s) => ({ ...s, ...patch }));
  };

  useEffect(() => {
    const ok = save(saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reports whether the browser accepted the write
    setStorageOk(ok);
  }, [saved]);
  // Follow changes made in another tab so the two don't overwrite each other.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue !== null) setSaved(parseSaved(e.newValue));
    };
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

  const bookKeys = useMemo(() => (tab === "books" ? keysForSelection(selection) : []), [tab, selection]);
  const highlighted = useMemo(
    () => [...new Set([...bookKeys, ...(hover ? [hover] : []), ...(selected ? [selected] : [])])],
    [hover, selected, bookKeys],
  );
  const focus = hover ?? selected;

  const books = selectedBooks(selection);
  const shown = new Set(visible);
  const setKeys = (keys: string[], on: boolean) => {
    const next = new Set(visible);
    for (const k of keys) if (on) next.add(k); else next.delete(k);
    update({ visible: [...next] });
  };
  const flyTo = (keys: string[]) => {
    const next = frame(keys);
    if (next) setTarget((t) => ({ ...next, id: (t?.id ?? 0) + 1 }));
  };
  const bodyRef = useRef<HTMLDivElement>(null);
  const { dragHeight, toggle, zone, onGripKey } = useSheet(sheet, (next) => update({ sheet: next }), bodyRef);
  const toggleLabel = sheet === "peek" ? "Expand panel" : "Collapse panel";
  const show = (key: string) => {
    setSelected(key);
    // On a phone a fully raised panel would hide what was just found.
    if (sheet === "full") update({ sheet: "half" });
    flyTo([key]);
  };
  // Removed list entries never send a pointer-leave, so drop the hover with them.
  const clearFocus = () => { setHover(null); setSelected(null); };
  const switchTab = (next: typeof tab) => { setHover(null); update({ tab: next }); };
  const choose = (next: Selection, adding: boolean) => {
    clearFocus();
    update({ selection: next });
    // Keep the map still when something is taken away.
    if (adding) flyTo(keysForSelection(next));
  };
  const pickBook = (book: string) => choose(toggleBook(selection, book), !Object.hasOwn(selection, book));
  const pickChapter = (book: string, c: number) => choose(toggleChapter(selection, book, c), !selection[book].includes(c));

  const matches = useMemo(() => search(query), [query]);
  const hoverProps = (key: string) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHover(key); },
    onPointerLeave: () => setHover(null),
  });

  return (
    <div className="app" data-sheet={sheet} data-dragging={dragHeight !== null || undefined} style={dragHeight === null ? undefined : { "--drag": `${dragHeight}px` } as React.CSSProperties}>
      <main className="stage">
        <AtlasMap
          theme={theme} visible={visible} highlighted={highlighted} focus={focus} target={target} initialView={initial.view}
          sheet={sheet}
          initialFrame={frame(keysForSelection(initial.selection))}
          onHover={setHover} onSelect={setSelected}
          onProblem={setProblem}
          onView={(view) => setSaved((s) => ({ ...s, view }))}
        />
        {problem && <p className="problem" role="alert">{problem}</p>}
        {focus && (
          <article className="card" aria-live="polite">
            <h2>{PLACES[focus].name}</h2>
            {cardOpen && (
              <>
                <p>{PLACES[focus].description}</p>
                {SHAPES[focus].uncertain && <p className="soft"><em>{SHAPES[focus].uncertain}</em></p>}
                {PLACES[focus].refs && <p className="soft refs">{PLACES[focus].refs}</p>}
              </>
            )}
            {selected === focus && (
              <div className="card-btns">
                <button type="button" className="btn" onClick={() => setCardOpen(!cardOpen)} aria-expanded={cardOpen} aria-label={cardOpen ? "Hide details" : "Show details"}><span aria-hidden>{cardOpen ? "–" : "+"}</span></button>
                <button type="button" className="btn" onClick={() => setSelected(null)} aria-label="Close">×</button>
              </div>
            )}
          </article>
        )}
        {tab === "books" && (
          <Checklist
            selection={selection} onBook={pickBook} onChapter={pickChapter} onClear={() => choose({}, false)}
            onOpen={() => { if (sheet === "full") update({ sheet: "half" }); }}
          />
        )}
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
          <button type="button" role="switch" aria-checked={theme === "dark"} aria-label="Dark mode" className="switch" onClick={() => update({ theme: theme === "dark" ? "light" : "dark" })}>
            <span aria-hidden>{theme === "dark" ? "☾" : "☀"}</span>
          </button>
        </header>
        </div>
        <div className="panel-body" ref={bodyRef}>
        <div className="tabs">
          <button type="button" aria-pressed={tab === "books"} onClick={() => switchTab("books")}>Books of the Bible</button>
          <button type="button" aria-pressed={tab === "legend"} onClick={() => switchTab("legend")}>Legend</button>
        </div>
        {!storageOk && <p className="soft">Your browser is blocking storage, so changes won’t be remembered.</p>}

        {tab === "legend" ? (
          <>
            <input type="search" className="search" value={query} onChange={(e) => { setHover(null); setQuery(e.target.value); }} placeholder="Search, e.g. Mahanaim or Gen 26" aria-label="Search the legend" />
            <div className="bar">
              <button type="button" className="btn" onClick={() => { update({ custom: visible }); setNote("Saved as your default in this browser."); }}>Save as default</button>
              <button type="button" className="btn" onClick={() => update({ visible: ALL_KEYS })}>Show all</button>
              <button type="button" className="btn" onClick={() => update({ visible: [] })}>Hide all</button>
              {custom && <button type="button" className="btn" onClick={() => update({ visible: custom })}>Reset to my default</button>}
              {custom && <button type="button" className="btn" onClick={() => { update({ custom: null }); setNote("Saved default forgotten."); }}>Forget my default</button>}
            </div>
            <p className="soft" role="status">{note}</p>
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
                          <input type="checkbox" checked={shown.has(item.key)} onChange={(e) => setKeys([item.key], e.target.checked)} />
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
            <p className="soft">Check one or more books to highlight every place they name, then pick chapters to narrow them down. Unchecking a book clears its chapters.</p>
            <div className="books">
              <nav aria-label="Books">
                {BOOKS.map((g) => (
                  <div key={g.testament}>
                    <h3>{g.testament}</h3>
                    {g.books.map((b) => (
                      <label key={b} className={`book${CHAPTERS[b] ? "" : " soon"}`} title={CHAPTERS[b] ? undefined : "Coming soon"}>
                        <input type="checkbox" disabled={!CHAPTERS[b]} checked={Object.hasOwn(selection, b)} onChange={() => pickBook(b)} />{b}
                      </label>
                    ))}
                  </div>
                ))}
              </nav>
              <div>
                {!books.length ? <p className="soft">Choose a book to see its chapters.</p> : (
                  <>
                    {books.map((book) => (
                      <section key={book} aria-label={`${book} chapters`}>
                        <h3 className="chapters-head">{book}{selection[book].length > 0 && <button type="button" className="btn mini" aria-label={`Clear ${book} chapters`} onClick={() => choose({ ...selection, [book]: [] }, false)}>Clear chapters</button>}</h3>
                        <div className="chapters">
                          {Object.keys(CHAPTERS[book]).map(Number).map((c) => {
                            const n = keysFor(book, [c]).length;
                            return <button type="button" key={c} className={n ? "has" : ""} aria-pressed={selection[book].includes(c)} aria-label={`${book} ${c}, ${n} ${n === 1 ? "place" : "places"}`} onClick={() => pickChapter(book, c)}>{c}</button>;
                          })}
                        </div>
                      </section>
                    ))}
                    <h3>Places in {describeSelection(selection)} ({bookKeys.length})</h3>
                    {!bookKeys.length && <p className="soft">No places on this map are named there.</p>}
                    <div className="bar">
                      {[...bookKeys].sort((a, b) => PLACES[a].name.localeCompare(PLACES[b].name)).map((k) => (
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
