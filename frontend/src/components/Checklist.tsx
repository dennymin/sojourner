import { useRef, useState } from "react";
import { selectedBooks, type Selection } from "@/lib/atlas";
import MapBox from "./MapBox";

interface Props {
  selection: Selection;
  onBook: (book: string) => void;
  onChapter: (book: string, chapter: number) => void;
  onClear: () => void;
  /** Called before opening, so a raised panel can make room. */
  onOpen: () => void;
}

/** A bubble on the map that opens to list the chosen books and chapters and let them be unchecked. */
export default function Checklist({ selection, onBook, onChapter, onClear, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLElement>(null);
  const books = selectedBooks(selection);
  // A whole book counts once; otherwise each chapter counts.
  const count = books.reduce((n, b) => n + Math.max(1, selection[b].length), 0);

  // The unchecked box disappears, so keep keyboard focus in the list.
  const remove = (action: () => void) => { action(); list.current?.focus(); };

  return (
    <MapBox
      open={open} onToggle={() => { if (!open) onOpen(); setOpen(!open); }} pillClass="checklist-bubble" boxClass="checklist-box"
      closeLabel="Collapse selected"
      summary={
        <>
          <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 4l1.3 1.3L5 2.8M1.5 11.2l1.3 1.3L5 10M8 4.2h6.5M8 11.4h6.5" /></svg>
          Selected <b>{count}</b>
        </>
      }
    >
      {(toggle) => (
        <section ref={list} tabIndex={-1} aria-label="Selected books and chapters">
          <div className="checklist-head">
            <h2>Selected <b>{count}</b></h2>
            {books.length > 0 && <button type="button" className="btn mini" onClick={() => remove(onClear)}>Clear all</button>}
            {toggle}
          </div>
          {!books.length && <p className="soft">Nothing is selected.</p>}
          <ul>
            {books.map((b) => {
              const chapters = selection[b];
              return (
                <li key={b} className="checklist-book">
                  <label className="checklist-name">
                    <input type="checkbox" checked aria-label={b} onChange={() => remove(() => onBook(b))} />
                    {b}
                    <span className="soft">{chapters.length ? `${chapters.length} ${chapters.length === 1 ? "chapter" : "chapters"}` : "Whole book"}</span>
                  </label>
                  {chapters.length > 0 && (
                    <ul className="checklist-chapters">
                      {chapters.map((c) => (
                        <li key={c}><label><input type="checkbox" checked aria-label={`${b} ${c}`} onChange={() => remove(() => onChapter(b, c))} />{c}</label></li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </MapBox>
  );
}
