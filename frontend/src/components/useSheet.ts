import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

/** How far up the phone layout's bottom panel is pulled. */
export type Sheet = "peek" | "half" | "full";

const ORDER: Sheet[] = ["peek", "half", "full"];
// Grip, title row and the line under it.
const PEEK = 72;
const DRAG_START = 6;
/** A flick faster than this (px per ms) moves on a stop regardless of distance. */
const FLICK = 0.5;
/** When the panel sits at the bottom: narrow windows, and phones on their side. A short desktop
    window (split screen) keeps the side panel. Matches the media query in globals.css. */
export const SHEET_QUERY = "(max-width: 800px), (max-height: 500px) and (pointer: coarse)";

/** Stop heights in px; keep in step with the .panel heights in globals.css. */
const heights = (viewport: number): Record<Sheet, number> => ({ peek: PEEK, half: viewport * 0.48, full: viewport - 96 });

/** How much of the map the panel covers when framing places; a raised panel counts as half. */
export function coveredHeight(sheet: Sheet): number {
  if (!window.matchMedia(SHEET_QUERY).matches) return 0;
  return heights(window.innerHeight)[sheet === "peek" ? "peek" : "half"];
}

/** Where a released drag should settle. Velocity is positive when moving up. */
export function settle(height: number, velocity: number, viewport: number): Sheet {
  const h = heights(viewport);
  if (velocity > FLICK) return ORDER.find((s) => h[s] > height) ?? "full";
  if (velocity < -FLICK) return ORDER.findLast((s) => h[s] < height) ?? "peek";
  return ORDER.reduce((a, b) => (Math.abs(h[b] - height) < Math.abs(h[a] - height) ? b : a));
}

interface Drag { startY: number; startHeight: number; y: number; t: number; velocity: number }
const begin = (y: number, t: number, startHeight: number): Drag => ({ startY: y, startHeight, y, t, velocity: 0 });
function track(d: Drag, y: number, t: number): number {
  if (t > d.t) d.velocity = (d.y - y) / (t - d.t);
  d.y = y;
  d.t = t;
  const h = heights(window.innerHeight);
  return Math.min(h.full, Math.max(h.peek, d.startHeight + d.startY - y));
}
// A pause before letting go means the flick is over.
const release = (d: Drag, t: number) =>
  settle(d.startHeight + d.startY - d.y, t - d.t > 80 ? 0 : d.velocity, window.innerHeight);

/** Makes the bottom panel draggable by its top edge, or by pulling down its list from the top. */
/** Whether the list under the finger, or the panel around it, is scrolled down from its top. */
function scrolledDown(target: EventTarget | null, root: HTMLElement): boolean {
  for (let n = target instanceof Element ? target : null; n; n = n.parentElement) {
    if (n.scrollTop > 0) return true;
    if (n === root) break;
  }
  return false;
}

export function useSheet(sheet: Sheet, setSheet: (s: Sheet) => void, body: RefObject<HTMLElement | null>) {
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const drag = useRef<{ id: number; active: boolean; d: Drag } | null>(null);
  const justDragged = useRef(false);
  const latest = useRef(setSheet);
  useEffect(() => { latest.current = setSheet; });

  // React's touch listeners are passive, and stopping the list from scrolling needs one that isn't.
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    let pull: { x: number; d: Drag; active: boolean } | null = null;
    const start = (e: TouchEvent) => {
      pull = null;
      if (e.touches.length !== 1 || scrolledDown(e.target, el) || !window.matchMedia(SHEET_QUERY).matches) return;
      const { clientX, clientY } = e.touches[0];
      pull = { x: clientX, d: begin(clientY, e.timeStamp, el.parentElement!.getBoundingClientRect().height), active: false };
    };
    const move = (e: TouchEvent) => {
      if (!pull) return;
      const { clientX, clientY } = e.touches[0];
      if (!pull.active) {
        const dy = clientY - pull.d.startY;
        if (Math.abs(dy) < DRAG_START && Math.abs(clientX - pull.x) < DRAG_START) return;
        // Anything but a downward pull is ordinary scrolling.
        if (dy <= Math.abs(clientX - pull.x) || !e.cancelable) { pull = null; return; }
        pull.active = true;
      }
      e.preventDefault();
      setDragHeight(track(pull.d, clientY, e.timeStamp));
    };
    const end = (e: TouchEvent) => {
      if (pull?.active) {
        latest.current(release(pull.d, e.timeStamp));
        setDragHeight(null);
      }
      pull = null;
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [body]);

  const end = (e: PointerEvent) => {
    const s = drag.current;
    if (!s || e.pointerId !== s.id) return;
    drag.current = null;
    if (!s.active) return;
    setSheet(release(s.d, e.timeStamp));
    setDragHeight(null);
  };
  const toggle = () => {
    if (justDragged.current) { justDragged.current = false; return; }
    setSheet(sheet === "peek" ? "half" : "peek");
  };

  return {
    dragHeight,
    toggle,
    zone: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        justDragged.current = false;
        if (!e.isPrimary || e.button !== 0 || !window.matchMedia(SHEET_QUERY).matches) return;
        if ((e.target as Element).closest("[role=switch]")) return;
        // Capture on the pressed element itself, so fast drags are followed and taps still click it.
        (e.target as Element).setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, active: false, d: begin(e.clientY, e.timeStamp, e.currentTarget.parentElement!.getBoundingClientRect().height) };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const s = drag.current;
        if (!s || e.pointerId !== s.id) return;
        if (!s.active) {
          if (Math.abs(e.clientY - s.d.startY) < DRAG_START) return;
          s.active = true;
          justDragged.current = true;
        }
        setDragHeight(track(s.d, e.clientY, e.timeStamp));
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
    onGripKey: (e: KeyboardEvent) => {
      const step = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      setSheet(ORDER[Math.min(2, Math.max(0, ORDER.indexOf(sheet) + step))]);
    },
  };
}
