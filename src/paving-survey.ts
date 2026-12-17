import { collegeGrade, collegeRows, collegeX } from "./college-grade.ts";
import { columbiaStart, columbiaWestGround } from "./columbia-west-grade.ts";
import { columbiaEnd } from "./columbia-ties.ts";
import { earthX, scienceGrade, scienceRows } from "./earth-grade.ts";
import {
  eastCut,
  eastGrade,
  transects as eastRows,
  tutteWest,
} from "./east-grade.ts";
import { lionsRows, lionsX } from "./lions-survey.ts";
import { northGrade, northRows, northSector, northX } from "./north-grade.ts";
import { halves } from "./paving-clip.ts";
import {
  cooperative,
  housingEnd,
  housingJoin,
  towerGround,
} from "./phillip-courts.ts";
import { phillipX } from "./phillip-grade.ts";
import {
  contours as porterRows,
  transects as porterX,
  westGrade,
} from "./porter-grade.ts";
import { resurrectionRows, resurrectionX } from "./resurrection-survey.ts";
import type { Transect } from "./types.ts";
import { surveyLimit, universityEdge } from "./university-grade.ts";

type Grade = (x: number, z: number) => number | undefined;
// One measured row: the x of each reading at this z.
interface Row {
  z: number;
  xs: number[];
}
interface Survey {
  rows: Row[];
  grade: Grade;
  west: number;
  east: number;
  north: number;
  south: number;
}

const regular = (xs: number[], rows: number[][], grade: Grade): Survey => ({
  rows: rows.map(([z]) => ({ z, xs })),
  grade,
  west: xs[0],
  east: xs.at(-1)!,
  north: rows[0][0],
  south: rows.at(-1)![0],
});
const oblique = (transects: Transect[]): Row[] =>
  transects.map(({ z, points }) => ({ z, xs: points.map(([x]) => x) }));

const lions = regular(lionsX, lionsRows, collegeGrade),
  resurrection = regular(resurrectionX, resurrectionRows, collegeGrade),
  colleges = regular(collegeX, collegeRows, collegeGrade),
  north = regular(northX, northRows, northGrade),
  science = regular(earthX, scienceRows, scienceGrade),
  porter = regular(porterX, porterRows, westGrade);
const eastern = oblique(eastRows as Transect[]),
  columbia = oblique(columbiaWestGround as Transect[]),
  coop = oblique(cooperative),
  towers = oblique(towerGround);

const touches = (points: number[][], s: Survey, dx = 0, dz = 0) =>
  points.some(([x]) => x < s.east - dx) &&
  points.some(([x]) => x > s.west) &&
  points.some(([, z]) => z < s.south - dz) &&
  points.some(([, z]) => z > s.north);

// The survey that a paving outline stands on. `across` marks the oblique
// rows of the east side, which replace the regular rows of `survey`.
export function locate(points: number[][]) {
  const chemistry = points.some(
    ([x, z]) => x >= 73 && x < 217 && z >= -142 && z <= 73,
  );
  const across =
    points.some(
      ([x, z]) =>
        x > eastCut[0][0] || (x > tutteWest && z > -211.84 && z < -153.76),
    ) &&
    points.some(([x, z]) => x < surveyLimit(z)) &&
    points.some(([, z]) => z > eastCut[0][1]) &&
    points.some(([, z]) => z < universityEdge[1]);
  const ring = points.some(([x, z]) => northSector(x, z));
  const west = !ring && !across && !chemistry;
  const onLions = west && touches(points, lions, 1e-7),
    onResurrection = west && touches(points, resurrection, 1e-7, 1e-7),
    onColleges = west && touches(points, colleges);
  const survey = onLions
    ? lions
    : onResurrection
      ? resurrection
      : onColleges
        ? colleges
        : ring
          ? north
          : chemistry
            ? science
            : porter;
  return {
    survey,
    across,
    grade: across ? eastGrade : survey.grade,
    // Two surveys that meet inside the outline.
    joins: {
      lions: onLions && onResurrection,
      chapel: onResurrection && onColleges,
      bank: across && ring,
    },
  };
}
export type Place = ReturnType<typeof locate>;

export interface Box {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// The line where the outline crosses from one survey into the next.
export function surveyJoin({ survey, joins }: Place, box: Box) {
  const beyondEast = box.maxX > survey.east + 1e-7;
  const east = ([x]: number[]) => x - survey.east;
  if (joins.lions && beyondEast) return east;
  // The chapel lawn has denser, irregular survey stations. Split the
  // two shared edges so each side follows its own ground triangles.
  if (joins.chapel) {
    if (beyondEast) return east;
    if (box.maxZ > survey.south + 1e-7)
      return ([, z]: number[]) => z - survey.south;
  }
  // Split the long footway at the ridge / east bank join. A vertex on the
  // far bank mustn't flatten the rest of the path through the LHI lawn.
  if (joins.bank && box.minX < survey.east - 1e-7 && beyondEast) return east;
}

export const offSurvey = ({ survey, across }: Place, box: Box) =>
  !across &&
  (box.minX >= survey.east ||
    box.maxX <= survey.west ||
    box.minZ >= survey.south ||
    box.maxZ <= survey.north ||
    (box.minX >= 36.37 && box.minZ >= 163.803));

// A whole panel on the dense rows of Columbia Street West.
export const onColumbia = ({ across }: Place, box: Box) =>
  across && box.minX >= columbiaStart && box.maxZ <= columbiaEnd;

export const columbiaCells = (ring: number[][], box: Box) =>
  cells(ring, columbia, box);

// The co-op walk and the ICON garage have much denser survey rows
// than the street. Split at the back of the sidewalk so those breaks
// only subdivide the paving that actually crosses them.
function eastParts(ring: number[][], { maxX, minZ }: Box) {
  const parts: [number[][], Row[]][] = [];
  let rest = ring;
  if (maxX > columbiaStart && minZ < columbiaEnd) {
    const [lower, upper] = halves(ring, (p) => p[1] - columbiaEnd);
    const [street, west] = halves(upper, (p) => p[0] - columbiaStart);
    parts.push([street, columbia], [west, eastern]);
    rest = lower;
  }
  if (maxX > 604 && minZ < housingEnd) {
    const [south, north] = halves(rest, (p) => p[1] - housingEnd);
    const [court, street] = halves(north, (p) => p[0] - phillipX(p[1]));
    parts.push([south, eastern], [street, eastern]);
    if (court.length >= 3) {
      const [lower, upper] = halves(court, (p) => p[1] - housingJoin);
      parts.push([lower, coop], [upper, towers]);
    }
  } else parts.push([rest, eastern]);
  return parts.filter(([part]) => part.length >= 3);
}

// Cut a triangle of paving into the cells of the survey below it.
export function surveyCells(ring: number[][], place: Place, box: Box) {
  return place.across
    ? eastParts(ring, box).flatMap(([part, rows]) => cells(part, rows, box))
    : cells(ring, place.survey.rows, box);
}

// Each cell between two rows is two triangles, so it has a diagonal cut too.
function cells(ring: number[][], rows: Row[], { minX, maxX, minZ }: Box) {
  const out: number[][][] = [];
  let tail = ring;
  for (let j = 0; j < rows.length && tail.length >= 3; j++) {
    const { z, xs } = rows[j];
    if (z < minZ) continue;
    let row: number[][];
    [tail, row] = halves(tail, (p) => p[1] - z);
    if (j === 0) {
      out.push(row);
      continue;
    }
    const before = rows[j - 1],
      dz = z - before.z;
    for (let i = 0; i < xs.length && row.length >= 3; i++) {
      const x = xs[i],
        u = before.xs[i];
      if (Math.max(x, u) < minX) continue;
      if (i && Math.min(before.xs[i - 1], xs[i - 1]) > maxX) break;
      let slice: number[][];
      [row, slice] = halves(row, (p) => (p[0] - x) * dz - (p[1] - z) * (x - u));
      if (!i || slice.length < 3) {
        out.push(slice);
        continue;
      }
      const dx = x - before.xs[i - 1];
      out.push(...halves(slice, (p) => (p[0] - x) * dz - (p[1] - z) * dx));
    }
    out.push(row);
  }
  out.push(tail);
  return out;
}
