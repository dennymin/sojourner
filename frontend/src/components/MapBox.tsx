import { useLayoutEffect, useRef, type ReactNode } from "react";

interface Props {
  open: boolean;
  onToggle: () => void;
  /** Class of the folded pill and of the open box; both place it on the map. */
  pillClass: string;
  boxClass: string;
  /** Names for the toggle in each state. */
  openLabel?: string;
  closeLabel: string;
  /** What the folded pill shows, before its caret. */
  summary: ReactNode;
  /** The open contents, given the button that folds them away. */
  children: (toggle: ReactNode) => ReactNode;
}

const Caret = () => (
  <span className="caret" aria-hidden>
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
  </span>
);

/** Everything but the caret, which stays put and turns while the rest fades in. */
const allButCaret = (el: Element): Element[] =>
  el.matches(".caret") ? [] : el.querySelector(".caret") ? [...el.children].flatMap(allButCaret) : [el];

/** A pill on the map that grows into a box in place, and shrinks back. */
export default function MapBox({ open, onToggle, pillClass, boxClass, openLabel, closeLabel, summary, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const from = useRef<DOMRect | null>(null);

  const toggle = () => {
    from.current = box.current!.getBoundingClientRect();
    onToggle();
  };

  useLayoutEffect(() => {
    const start = from.current;
    from.current = null;
    if (!start) return;
    // The button pressed was swapped for its counterpart, so hand focus on.
    button.current?.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = box.current!;
    const content = inner.current!;
    const end = el.getBoundingClientRect();
    const radius = (r: DOMRect) => `${Math.min(r.height / 2, 19)}px`;
    // Hold the contents at their final width so text doesn't rewrap on the way.
    content.style.width = `${content.getBoundingClientRect().width}px`;
    el.dataset.animating = "";
    const size = el.animate(
      [
        { width: `${start.width}px`, height: `${start.height}px`, borderRadius: radius(start), transform: `translateY(${start.top - end.top}px)` },
        { width: `${end.width}px`, height: `${end.height}px`, borderRadius: getComputedStyle(el).borderRadius === "999px" ? radius(end) : getComputedStyle(el).borderRadius, transform: "none" },
      ],
      { duration: 280, easing: "cubic-bezier(.2, .8, .2, 1)" },
    );
    const fades = allButCaret(content).map((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" }));
    const settle = () => {
      content.style.width = "";
      delete el.dataset.animating;
    };
    size.onfinish = settle;
    return () => { size.cancel(); fades.forEach((f) => f.cancel()); settle(); };
  }, [open]);

  return (
    <div
      ref={box}
      className={`map-box ${open ? boxClass : pillClass}`}
      onKeyDown={(e) => { if (open && e.key === "Escape") toggle(); }}
    >
      <div ref={inner} className="map-box-in">
        {open
          ? children(<button type="button" ref={button} className="card-toggle" aria-expanded aria-label={closeLabel} onClick={toggle}><Caret /></button>)
          : <button type="button" ref={button} className="pill" aria-expanded={false} aria-label={openLabel} onClick={toggle}>{summary}<Caret /></button>}
      </div>
    </div>
  );
}
