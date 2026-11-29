import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Sheet } from "@/lib/storage";

const ORDER: Sheet[] = ["peek", "half", "full"];
const PEEK = 84;
const DRAG_START = 6;
/** A flick faster than this (px per ms) moves on a stop regardless of distance. */
const FLICK = 0.5;

/** Stop heights in px; keep in step with the .panel heights in globals.css. */
const heights = (viewport: number): Record<Sheet, number> => ({ peek: PEEK, half: viewport * 0.48, full: viewport - 96 });

/** Where a released drag should settle. Velocity is positive when moving up. */
export function settle(height: number, velocity: number, viewport: number): Sheet {
  const h = heights(viewport);
  if (velocity > FLICK) return ORDER.find((s) => h[s] > height) ?? "full";
  if (velocity < -FLICK) return ORDER.findLast((s) => h[s] < height) ?? "peek";
  return ORDER.reduce((a, b) => (Math.abs(h[b] - height) < Math.abs(h[a] - height) ? b : a));
}

/** Makes the phone layout's bottom panel draggable by its top edge. */
export function useSheet(sheet: Sheet, setSheet: (s: Sheet) => void) {
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const drag = useRef<{ id: number; startY: number; startHeight: number; y: number; t: number; velocity: number; active: boolean } | null>(null);
  const justDragged = useRef(false);

  const end = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.active) return;
    // A pause before letting go means the flick is over.
    const velocity = e.timeStamp - d.t > 80 ? 0 : d.velocity;
    setSheet(settle(d.startHeight + d.startY - d.y, velocity, window.innerHeight));
    setDragHeight(null);
  };

  return {
    dragHeight,
    zone: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        justDragged.current = false;
        if (!e.isPrimary || e.button !== 0 || !window.matchMedia("(max-width: 800px)").matches) return;
        if ((e.target as Element).closest("[role=switch]")) return;
        // Capture on the pressed element itself, so fast drags are followed and taps still click it.
        (e.target as Element).setPointerCapture(e.pointerId);
        const startHeight = e.currentTarget.parentElement!.getBoundingClientRect().height;
        drag.current = { id: e.pointerId, startY: e.clientY, startHeight, y: e.clientY, t: e.timeStamp, velocity: 0, active: false };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id) return;
        if (!d.active) {
          if (Math.abs(e.clientY - d.startY) < DRAG_START) return;
          d.active = true;
          justDragged.current = true;
        }
        const dt = e.timeStamp - d.t;
        if (dt > 0) d.velocity = (d.y - e.clientY) / dt;
        d.y = e.clientY;
        d.t = e.timeStamp;
        const h = heights(window.innerHeight);
        setDragHeight(Math.min(h.full, Math.max(h.peek, d.startHeight + d.startY - d.y)));
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
    grip: {
      onClick: () => {
        if (justDragged.current) { justDragged.current = false; return; }
        setSheet(sheet === "peek" ? "half" : "peek");
      },
      onKeyDown: (e: KeyboardEvent) => {
        const step = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        setSheet(ORDER[Math.min(2, Math.max(0, ORDER.indexOf(sheet) + step))]);
      },
    },
  };
}
