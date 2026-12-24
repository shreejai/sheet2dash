// The body figures' drawing geometry, shared by the dashboard's body map and
// the wallpaper image. Pure: client-safe.

import { BODY_BACK, BODY_FRONT, type BodyPolygon } from "./body-outline";

export const FIGURE_WIDTH = 100;
export const FIGURE_HEIGHT = 220;
export const GAP = 14;

/**
 * A closed polygon as a smooth curve through the same corners (Catmull-Rom
 * turned into cubic Béziers). A lower `tension` keeps the curve closer to
 * the original edges, so neighbouring muscles don't swell into each other.
 */
function smooth(points: string, inset = 0, tension = 0.15) {
  const n = points.trim().split(/\s+/).map(Number);
  let p: [number, number][] = [];
  for (let i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]);
  if (inset > 0) {
    // Pull each corner a fixed distance towards the shape's centre, leaving
    // a thin strip of body colour between neighbouring muscles.
    const cx = p.reduce((t, [x]) => t + x, 0) / p.length;
    const cy = p.reduce((t, [, y]) => t + y, 0) / p.length;
    p = p.map(([x, y]) => {
      const len = Math.hypot(cx - x, cy - y);
      const k = len > inset * 2 ? inset / len : 0.4;
      return [x + (cx - x) * k, y + (cy - y) * k];
    });
  }
  const at = (i: number) => p[(i + p.length) % p.length];
  const r = (v: number) => Math.round(v * 10) / 10;
  let d = `M${r(p[0][0])} ${r(p[0][1])}`;
  for (let i = 0; i < p.length; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${r(p1[0] + (p2[0] - p0[0]) * tension)} ${r(p1[1] + (p2[1] - p0[1]) * tension)} ${r(p2[0] - (p3[0] - p1[0]) * tension)} ${r(p2[1] - (p3[1] - p1[1]) * tension)} ${r(p2[0])} ${r(p2[1])}`;
  }
  return `${d}Z`;
}

/** `outline` is the full shape (for the silhouette), `d` the inset muscle. */
export type Shape = { group: BodyPolygon["group"]; d: string; outline: string };
const MUSCLE_GAP = 0.7;
const toShapes = (polygons: BodyPolygon[]): Shape[] =>
  polygons.map(({ group, points }) => ({
    group,
    d: smooth(points, MUSCLE_GAP),
    outline: smooth(points),
  }));
export const FRONT = toShapes(BODY_FRONT);
export const BACK = toShapes(BODY_BACK);
