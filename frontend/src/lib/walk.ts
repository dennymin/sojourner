import { SHAPES, type LngLat } from "@/data/geometry";

/** Where the walker stands at one moment, and which way he faces. */
export interface Step { at: LngLat; west: boolean }

export const JOURNEYS = Object.keys(SHAPES).filter((k) => k.startsWith("j-"));

/** Longest stride in degrees. Longer stretches of a route are walked in several. */
const STRIDE = 0.8;

/** A route as a series of hops: one for each straight stretch, more for long ones. */
export function stepsOf(lines: LngLat[][]): Step[] {
  const route = lines.flat().filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
  const steps: Step[] = route.length ? [{ at: route[0], west: false }] : [];
  for (let i = 1; i < route.length; i++) {
    const [a, b] = [route[i - 1], route[i]];
    const hops = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STRIDE));
    // Walking due north or south, he keeps facing the way he was.
    const west = b[0] === a[0] ? steps[steps.length - 1].west : b[0] < a[0];
    if (i === 1) steps[0].west = west;
    for (let n = 1; n <= hops; n++) steps.push({ at: [a[0] + ((b[0] - a[0]) * n) / hops, a[1] + ((b[1] - a[1]) * n) / hops], west });
  }
  return steps;
}
