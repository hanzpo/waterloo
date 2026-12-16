import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { surveySurface } from "./survey-surface.ts";
import { hStations } from "./h-stations.ts";
import { stopStations } from "./sch-stop.ts";

// H runs at an angle to the rest of the site. Its short cross sections
// pick up the two stair banks and the high berm beside University Avenue.
const length = Math.hypot(13.44, 13.01);
const cos = 13.44 / length,
  sin = 13.01 / length;
export const hAngle = Math.atan2(sin, cos);
export function hPoint(u: number, v: number): [number, number] {
  return [123.82 + u * cos + v * sin, 413.4 - u * sin + v * cos];
}
export function hPosition(x: number, z: number): [number, number] {
  return [
    (x - 123.82) * cos - (z - 413.4) * sin,
    (x - 123.82) * sin + (z - 413.4) * cos,
  ];
}
export function southLocation(x: number, z: number) {
  if (x < -9.37 || x > 300.11 || z < 319 || z > 592) return;
  const [u, v] = hPosition(x, z);
  if (u > 41 && u < 66.6 && v > -11.55 && v < -6.25)
    return "Ring Road / South Campus Hall · 2515";
  if (u > 42.37 && u < 59.52 && v > 57.22 && v < 62.53)
    return "University Ave. / University of Waterloo · 2676";
  if (u > 115.2 && u < 153.27 && v > 88.282 && v < 94.723)
    return "University Ave. / University of Waterloo · 1090";
  const fall = 0.009 * u;
  if (
    u > -159.58 &&
    u < 62.8 &&
    v > 10.45 + fall &&
    v < 44.793 + fall &&
    (u < 56.77 || (v > 16 && v < 38.69))
  )
    return "Lot H";
  if (v > 61.341 + 0.022 * u && v < 84.61 + 0.022 * u)
    return "University Avenue West";
  if (u > 80.8 && u < 100.814 && v >= 86.04) return "Seagram Drive";
  if (v > 6 && v < 61.611 && u >= 72 && u <= 111.4) return "Seagram Drive";
  if (u >= -185.4 && u <= 72.74 && Math.abs(v - 0.008 * u) < 5.27)
    return "Ring Road";
  if (u > 72.74 && u < 157.67 && Math.abs(v - 0.92 - 0.39 * (u - 72.74)) < 5.18)
    return "Ring Road";
}

const strips = hStations.map(([us, rows]) => surveySurface(us, rows));
const terrace = stopStations.map(([us, rows]) => surveySurface(us, rows));
const [[lo, top], [hi]] = terrace[1].cut;
const bottom = terrace[2].cut[2][1];
export const stopCut = [
  hPoint(lo, top),
  hPoint(hi, top),
  hPoint(hi, bottom),
  hPoint(lo!, bottom!),
];
const [[left, north], [right]] = strips[1].cut;
const south = strips[2].cut[2][1];
export function hGrade(x: number, z: number) {
  const u = (x - 123.82) * cos - (z - 413.4) * sin;
  if (u < left! || u > right!) return;
  const v = (x - 123.82) * sin + (z - 413.4) * cos;
  if (v > south!) return;
  if (v < north! && (v < top! || v > bottom! || u < lo! || u > hi!)) return;
  for (const strip of v < north! ? terrace : strips) {
    const y = strip.height(u, v);
    if (y !== undefined) return y;
  }
}

// Split the original banks at their shared station. The extra strips
// end on both the old survey rows and their diagonal face boundaries.
export function besideH([nw, ne, se, sw]: number[][], west: boolean) {
  const seam = (v: number) =>
    hPoint(((west ? ne : nw)[0] - 123.82 - v * sin) / cos, v);
  return west
    ? [
        nw,
        ne,
        seam(north!),
        hPoint(left!, north!),
        hPoint(left!, south!),
        seam(south!),
        se,
        sw,
      ]
    : [
        nw,
        ne,
        se,
        sw,
        seam(south!),
        hPoint(right!, south!),
        hPoint(right!, north!),
        seam(north!),
      ];
}

export function hGround(b: Build, grass: MeshStandardMaterial) {
  for (const [stations, rows] of [...hStations, ...stopStations]) {
    const points: number[][] = [],
      uv: number[][] = [],
      faces: number[] = [];
    const n = stations.length;
    for (const [v, ...ys] of rows as number[][]) {
      for (let i = 0; i < n; i++) {
        const [x, z] = hPoint(stations[i] as number, v);
        const j = points.length;
        if (i && j >= n) faces.push(j - n - 1, j, j - n, j - n - 1, j - 1, j);
        points.push([x, ys[i] - 0.018, z]);
        uv.push([x, z]);
      }
    }
    b.face(points, grass, uv, faces);
  }
}
