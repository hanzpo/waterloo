import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { lionsX, lionsRows } from "./lions-survey.ts";
import * as campus from "./college-survey.ts";
import { joinWestmount } from "./westmount-grade.ts";
import { renisonGrade } from "./ren-grade.ts";
import { resurrectionRows, resurrectionX } from "./resurrection-survey.ts";
import { stjGrade } from "./stj-grade.ts";

const survey = joinWestmount(campus);
export const { collegeX, collegeCut, collegeBands } = survey;
export const collegeRows = survey.collegeRows.map(([z, ...row]) => [
  z,
  ...row.map((y, i) => stjGrade(collegeX[i], z, y)),
]);
renisonGrade(collegeX, collegeRows);

// The grid ends in short steps around Laurel Creek, leaving the existing
// bridge abutments, shoreline, and Westmount homes on their own surfaces.
function collegeSite(x: number, z: number) {
  if (
    x < collegeX[0] ||
    x > collegeX.at(-1)! ||
    z < collegeRows[0][0] ||
    z > collegeRows.at(-1)![0]
  )
    return false;
  for (const [w, n, e, s] of collegeBands)
    if (x >= w && x <= e && z >= n && z <= s) return true;
  return false;
}
export function collegeGrade(x: number, z: number) {
  if (x < resurrectionX[0]) {
    if (x >= lionsX[0] && z >= lionsRows[0][0] && z <= lionsRows.at(-1)![0])
      return gridHeight(x, z, lionsX, lionsRows);
    return;
  }
  if (
    x <= resurrectionX.at(-1)! &&
    z >= resurrectionRows[0][0] &&
    z <= resurrectionRows.at(-1)![0]
  )
    return gridHeight(x, z, resurrectionX, resurrectionRows);
  if (collegeSite(x, z)) return gridHeight(x, z, collegeX, collegeRows);
  return undefined;
}

function gridHeight(
  x: number,
  z: number,
  stations: number[],
  rows: number[][],
) {
  let i = 0,
    j = 0;
  while (stations[i + 1] < x) i++;
  while (rows[j + 1][0] < z) j++;
  const a = rows[j],
    c = rows[j + 1];
  const u = (x - stations[i]) / (stations[i + 1] - stations[i]),
    v = (z - a[0]) / (c[0] - a[0]);
  // Match the northwest to southeast split used by drape.
  return (
    a[i + 1] * (1 - Math.max(u, v)) +
    c[i + 2] * Math.min(u, v) +
    (u > v ? a[i + 2] * (u - v) : c[i + 1] * (v - u))
  );
}

export function collegeGround(b: Build, grass: MeshStandardMaterial) {
  drawGrid(b, grass, collegeX, collegeRows, collegeSite);
  drawGrid(b, grass, resurrectionX, resurrectionRows);
  drawGrid(b, grass, lionsX, lionsRows);
}

function drawGrid(
  b: Build,
  grass: MeshStandardMaterial,
  stations: number[],
  rows: number[][],
  inside?: (x: number, z: number) => boolean,
) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const a = rows[j],
      c = rows[j + 1];
    for (let i = 0; i + 1 < stations.length; i++) {
      const x = stations[i],
        u = stations[i + 1];
      if (inside && !inside((x + u) / 2, (a[0] + c[0]) / 2)) continue;
      const p = [
        [x, a[i + 1] - 0.018, a[0]],
        [u, a[i + 2] - 0.018, a[0]],
        [u, c[i + 2] - 0.018, c[0]],
        [x, c[i + 1] - 0.018, c[0]],
      ];
      b.face(
        p,
        grass,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
}
