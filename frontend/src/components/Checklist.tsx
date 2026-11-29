import { useEffect, useRef, useState } from "react";
import { selectedBooks, type Selection } from "@/lib/atlas";

interface Props {
  selection: Selection;
  onBook: (book: string) => void;
  onChapter: (book: string, chapter: number) => void;
  onClear: () => void;
  /** Called before opening, so a raised panel can make room. */
  onOpen: () => void;
}

/** A bubble on the map that lists the chosen books and chapters and lets them be unchecked. */
export default function Checklist({ selection, onBook, onChapter, onClear, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLElement>(null);
  const books = selectedBooks(selection);
  // A whole book counts once; otherwise each chapter counts.
  const count = books.reduce((n, b) => n + Math.max(1, selection[b].length), 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // The unchecked box disappears, so keep keyboard focus in the list.
  const remove = (action: () => void) => { action(); list.current?.focus(); };

  return (
    <div className="checklist">
      <button type="button" ref={button} className="checklist-bubble" aria-expanded={open} aria-controls="checklist" onClick={() => { if (!open) onOpen(); setOpen(!open); }}>
        <span aria-hidden>☑</span> Selected <b>{count}</b>
      </button>
      {open && (
        <section className="checklist-box" id="checklist" ref={list} tabIndex={-1} aria-label="Selected books and chapters">
          <h2>Selected{books.length > 0 && <button type="button" className="btn mini" onClick={() => remove(onClear)}>Clear all</button>}</h2>
          {!books.length && <p className="soft">Nothing is selected.</p>}
          <ul>
            {books.map((b) => (
              <li key={b}>
                <label><input type="checkbox" checked onChange={() => remove(() => onBook(b))} />{b}{selection[b].length === 0 && <span className="soft">whole book</span>}</label>
                {selection[b].length > 0 && (
                  <ul className="checklist-chapters">
                    {selection[b].map((c) => (
                      <li key={c}><label><input type="checkbox" checked aria-label={`${b} ${c}`} onChange={() => remove(() => onChapter(b, c))} />{c}</label></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
