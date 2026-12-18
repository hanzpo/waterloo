import type { GroundTarget } from "./types.ts";
import type { Material, MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import { echCuts } from "./ech-frame.ts";
import { ec1Cuts } from "./ec1-frame.ts";
import { parkTerrain } from "./park-grade.ts";
import { pacVerges } from "./pac-grounds.ts";
import { nrbCuts } from "./nrb-grade.ts";
import { lesterLobbies } from "./lester-lobbies.ts";
import { artsCuts } from "./arts-grade.ts";
import { environmentPavingCuts } from "./environment-grade.ts";
import { gardenCuts } from "./rock-court-grade.ts";
import { alleyCut } from "./plaza-grade.ts";
import { pollockBanks, pollockLimit } from "./cph-grade.ts";
import { wrightCourt } from "./dwe-grade.ts";
import { pasPaving } from "./pas-grade.ts";
import { engineeringCuts, e2Limit } from "./e2-grade.ts";
import { physicsCut } from "./physics-grade.ts";
import { modernPaving } from "./modern-grade.ts";
import {
  avenueCut,
  gatewayCuts,
  southBanks,
  westRingX,
} from "./south-grade.ts";
import { phoOutline } from "./pho-floor.ts";
import { needlesCut } from "./needles-grade.ts";
import { eastGrade, eastCut } from "./east-grade.ts";
import { surveyLimit, universityEdge } from "./university-grade.ts";
import {
  carve,
  cutPlanes,
  type Cut,
  type Edge,
  faceArea,
  fan,
  halves,
  outside,
  outsideCut,
  reverseFan,
  triangles,
} from "./paving-clip.ts";
import {
  type Box,
  columbiaCells,
  locate,
  offSurvey,
  onColumbia,
  type Place,
  surveyCells,
  surveyJoin,
} from "./paving-survey.ts";
export { halves };

// The approach under the CPH bridge drops more than two metres. Split
// the walks and road on the same triangles as the lawn and walking surface.
const slopedBanks = [...southBanks, ...pollockBanks, wrightCourt];
const surveyedCourts = [
  // The vestibule, patio and broad steps sit on continuous brick paving.
  [[325, 205.36], null, [351.944, 227.54]],
  ...engineeringCuts,
  physicsCut,
  // New DWE foot court, between Engineering and the top of the drive.
  [[157, 234.5], null, [258, 242]],
  [[258, 227.54], null, [351.944, 242]],
  ...gatewayCuts,
  ...gardenCuts,
  ...pasPaving,
  ...modernPaving,
  needlesCut,
  ...environmentPavingCuts,
  ...artsCuts,
  [[128.4, 208.8], null, [176, 264.11]],
];
const nrbPlanes = cutPlanes(nrbCuts);
export const gatewayCurbCuts = [
  ...nrbPlanes.map((inside) => ({
    inside,
    bounds: [360, 270, 480, 379],
    asphalt: true,
  })),
  ...cutPlanes(gatewayCuts).map((inside, i) => ({
    inside,
    bounds: [...gatewayCuts[i][0], ...gatewayCuts[i][2]],
    asphalt: true,
  })),
  {
    inside: avenueCut,
    bounds: [westRingX, 400.36, 260.47, 592],
    asphalt: true,
  },
];
// The service lane is higher than the restaurant floor. Cut both the
// asphalt and the underlying bank at the masonry, preserving each survey
// triangle's slope right up to the wall. The rear extension makes the
// pavilion concave, so subtract it separately from the main footprint.
const hallCuts = cutPlanes(echCuts);
const ec1Bases = cutPlanes(ec1Cuts);
const lobbyCuts = cutPlanes(lesterLobbies.map(({ footprint }) => footprint));
const pavilionCuts = cutPlanes([
  [...phoOutline.slice(0, 5), ...phoOutline.slice(7, -1)],
  phoOutline.slice(4, 8),
]);
// The stage of EC5 1111 is below the lobby. Limit the lawn cut to
// inside the theatre walls, with the stair to 1813 beside the screen.
const theatreCuts = cutPlanes([
  [
    [451.97, -327.36],
    [466.692, -327.36],
    [466.692, -318.014],
    [451.97, -318.014],
  ],
]);
// G2N shares the taxi entrance level, beneath the grade of the lane. The
// setback at the northeast corner leaves the sidewalk beside 1160 intact.
const g2nCuts = cutPlanes([
  [
    [262.059, -10.002],
    [294.955, -10.002],
    [294.955, 7.83],
    [262.059, 7.83],
  ],
  [
    [294.955, -6.228],
    [299.367, -6.228],
    [299.367, 7.83],
    [294.955, 7.83],
  ],
]);
// An oblique excavation crosses the city lawn, east bank, south bank
// and Lot A strips. Clip those surfaces in XZ and interpolate each
// triangle's height exactly at the new edges.
export function outsideResidence(b: Build) {
  const base: Build = Object.create(b);
  base.face = (
    p: number[][],
    material: Material,
    uv: number[][],
    index = [0, 1, 2, 0, 2, 3],
  ) => {
    const away = (pts: number[][]) =>
      pts.every(([x]: number[]) => x < 360) ||
      pts.every(([x]: number[]) => x > 480) ||
      pts.every(([, , z]: number[]) => z < 270) ||
      pts.every(([, , z]: number[]) => z > 379);
    if (away(p)) return b.face(p, material, uv, index);
    const keep: number[] = [];
    for (let i = 0; i < index.length; i += 3) {
      const tri = index.slice(i, i + 3);
      const pts = tri.map((j) => p[j]);
      if (away(pts)) {
        keep.push(...tri);
        continue;
      }
      const ring = pts.map(([x, y, z]) => [x, z, y]);
      const pieces = carve(ring, nrbPlanes);
      if (pieces.length === 1 && pieces[0] === ring) {
        keep.push(...tri);
        continue;
      }
      for (const piece of pieces) {
        const faces = fan(piece);
        if (faces.length)
          b.face(
            piece.map(([x, z, y]) => [x, y, z]),
            material,
            piece,
            faces,
          );
      }
    }
    if (keep.length) b.face(p, material, uv, keep);
  };
  return base;
}
// Floors below the ground around them. Area is x from, x to, z from, z to.
const excavations: {
  area: [number, number, number, number];
  cuts: Edge[][];
  lawn?: boolean;
}[] = [
  // The eastern corner of EC1 meets parking at almost floor height.
  { area: [476, 560, -417, -331], cuts: ec1Bases },
  // The ground rises to the second floor at Phillip Street. Excavate
  // the office and studio footprint after triangulating both banks.
  { area: [453, 576, -118, -43], cuts: hallCuts },
  { area: [451.97, 466.692, -327.36, -318.014], cuts: theatreCuts, lawn: true },
  { area: [824, 837, 4, 103], cuts: lobbyCuts },
  { area: [262.059, 299.367, -10.002, 7.83], cuts: g2nCuts },
  { area: [387, 415, 40, 72], cuts: pavilionCuts },
];

function extent(p: number[][], z = 1): Box {
  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (const v of p) {
    minX = Math.min(minX, v[0]);
    maxX = Math.max(maxX, v[0]);
    minZ = Math.min(minZ, v[z]);
    maxZ = Math.max(maxZ, v[z]);
  }
  return { minX, maxX, minZ, maxZ };
}

export function gradeFace(
  b: GroundTarget,
  p: number[][],
  material: MeshStandardMaterial,
  uv: number[][],
  index: number[],
  terrain = false,
) {
  // The Engineering courts take over from the first whole transect
  // south of E3. Clip both triangles at the same x station to preserve
  // the original bank height and texture coordinates along the join.
  const station = terrain
    ? pollockLimit(Math.min(...p.map((v) => v[2])))
    : e2Limit[0];
  if (
    terrain &&
    p.every(([, , z]) => z >= e2Limit[1]) &&
    p.some(([x]) => x < station)
  ) {
    if (p.every(([x]) => x <= station)) return;
    for (let i = 0; i < index.length; i += 3) {
      const tri = index.slice(i, i + 3).map((k) => p[k]);
      const [q] = halves(tri, ([x]: number[]) => x - station);
      if (q.length >= 3)
        b.face(
          q,
          material,
          q.map(([x, , z]) => [x, z]),
          q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3],
        );
    }
    return;
  }
  const { minX, maxX, minZ, maxZ } = extent(p, 2);
  const cuts = excavations
    .filter(
      ({ area: [west, east, north, south], lawn }) =>
        (terrain || !lawn) &&
        maxX > west &&
        minX < east &&
        maxZ > north &&
        minZ < south,
    )
    .flatMap((e) => e.cuts);
  if (!cuts.length) return b.face(p, material, uv, index);
  for (let i = 0; i < index.length; i += 3) {
    const triangle = index.slice(i, i + 3).map((k) => [...uv[k], p[k][1]]);
    for (const piece of carve(triangle, cuts)) {
      const tris = fan(piece);
      if (tris.length)
        b.face(
          piece.map(([x, z, y]) => [x, y, z]),
          material,
          piece.map(([x, z]) => [x, z]),
          tris,
        );
    }
  }
}
// Cut a concave lot back to a surveyed, convex apron. Work triangle by
// triangle so that a single oblique edge can leave disconnected patches.
export function drapeOutside(
  b: GroundTarget,
  points: number[][],
  h: number,
  material: MeshStandardMaterial,
  apron: number[][],
) {
  const [planes] = cutPlanes([apron]);
  for (const tri of triangles(points)) {
    const patches = planes.some((d) => tri.every((p) => d(p) <= 0))
      ? [tri]
      : outside(tri, planes);
    for (const patch of patches) drape(b, patch, h, material);
  }
}

// PAC's outer lawn is a set of skewed triangles. Keep each cut on its
// supporting plane and pass the uncovered part back to the adjoining grid.
function verge(points: number[][]) {
  const [a, b, c] = points;
  const x = points.map((p) => p[0]),
    z = points.map((p) => p[1]);
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const ux = c[0] - a[0],
    uz = c[1] - a[1];
  const det = dx * uz - dz * ux;
  const sx = ((b[2] - a[2]) * uz - (c[2] - a[2]) * dz) / det;
  const sz = (dx * (c[2] - a[2]) - ux * (b[2] - a[2])) / det;
  return {
    l: Math.min(...x),
    r: Math.max(...x),
    n: Math.min(...z),
    s: Math.max(...z),
    planes: cutPlanes([det > 0 ? points : [a, c, b]])[0],
    height: (x: number, z: number) => a[2] + (x - a[0]) * sx + (z - a[1]) * sz,
  };
}
const verges = pacVerges.map(verge);
let approach: ReturnType<typeof verge>[];

// University Avenue continues across the park survey at the west end of Lot H.
function universityApproach() {
  if (approach) return approach;
  const {
    points,
    faces: { grass },
  } = parkTerrain();
  approach = [];
  for (let i = 0; i < grass.length; i += 3) {
    const a = points[grass[i]],
      b = points[grass[i + 1]],
      c = points[grass[i + 2]];
    if (a[0] >= 26 && b[0] >= 26 && c[0] >= 26) continue;
    if (a[1] >= 752.59 && b[1] >= 752.59 && c[1] >= 752.59) continue;
    approach.push(verge([a, b, c]));
  }
  return approach;
}

function layVerge(
  b: GroundTarget,
  points: number[][],
  h: number,
  m: MeshStandardMaterial,
  panels: ReturnType<typeof verge>[],
) {
  for (const tri of triangles(points)) {
    let rest = [tri];
    for (const { planes, height } of panels) {
      rest = rest.flatMap((piece) => {
        if (planes.some((d) => piece.every((p) => d(p) <= 1e-8)))
          return [piece];
        let top = piece;
        for (const distance of planes) {
          [top] = halves(top, distance);
          if (top.length < 3) return [piece];
        }
        const indices = reverseFan(top);
        if (!indices.length) return [piece];
        b.face(
          top.map(([x, z]) => [x, height(x, z) + h, z]),
          m,
          top,
          indices,
        );
        return outside(piece, planes);
      });
    }
    for (const patch of rest) drape(b, patch, h, m, undefined, false, true);
  }
}

const overlapping = (panels: ReturnType<typeof verge>[], box: Box) =>
  panels.filter(
    ({ l, r, n, s }) =>
      box.minX < r && box.maxX > l && box.minZ < s && box.maxZ > n,
  );

// PAC's outer lawn and the west end of Lot H have their own panels.
function pacPanels(box: Box) {
  const { minX, maxX, minZ, maxZ } = box;
  return minX < 4 && maxX > -205 && minZ < -112 && maxZ > -314
    ? overlapping(verges, box)
    : [];
}
function lotPanels(box: Box) {
  const { minX, maxX, minZ, maxZ } = box;
  return minX < 26 && maxX > -106 && minZ < 752.59 && maxZ > 635
    ? overlapping(universityApproach(), box)
    : [];
}

const enters = (box: Box, cut: Cut, gap = 1e-7) => {
  const [[west, north], , [east, south]] = cut as number[][];
  return (
    box.maxX > west + gap &&
    box.minX < east - gap &&
    box.maxZ > north + gap &&
    box.minZ < south - gap
  );
};

// What is left of the outline beside a court that has its own paving.
function besideCourts(
  b: GroundTarget,
  points: number[][],
  h: number,
  m: MeshStandardMaterial | undefined,
  box: Box,
) {
  const court = surveyedCourts.find((cut) => enters(box, cut));
  if (court) return outsideCut(points, court);
  if (
    box.maxZ > 400.36 &&
    box.minZ < 592 &&
    avenueCut.every((f) => points.some((p) => f(p) > 1e-7))
  )
    return outside(points, avenueCut);
  const bank = slopedBanks.find(({ cut }) => enters(box, cut));
  if (!bank) return;
  bank.draw(b, points, m!, [], h);
  return outsideCut(points, bank.cut);
}

// Lay an outline on the ground, `h` above it.
export function drape(
  b: GroundTarget,
  points: number[][],
  h: number,
  m?: MeshStandardMaterial,
  cut?: Cut,
  clipped = false,
  offVerge = false,
) {
  if (cut) {
    for (const patch of outsideCut(points, cut)) drape(b, patch, h, m);
    return;
  }
  const place = locate(points),
    box = extent(points);
  const join = surveyJoin(place, box);
  if (join) {
    for (const part of halves(points, join))
      if (part.length >= 3) drape(b, part, h, m);
    return;
  }
  const lawn = offVerge ? [] : pacPanels(box);
  if (lawn.length) return layVerge(b, points, h, m!, lawn);
  const beside = besideCourts(b, points, h, m, box);
  if (beside) {
    for (const patch of beside) drape(b, patch, h, m, undefined, clipped);
    return;
  }
  const lot = offVerge ? [] : lotPanels(box);
  if (lot.length) return layVerge(b, points, h, m!, lot);
  if (!clipped && place.across && enters(box, alleyCut, 0)) {
    // Clip triangles individually. The parking outline wraps around three
    // retail blocks, so a single pass on the ring would join separate lots.
    for (const tri of triangles(points))
      for (const patch of outsideCut(tri, alleyCut))
        drape(b, patch, h, m, undefined, true);
    return;
  }
  if (offSurvey(place, box)) b.floor!(points, h, m!);
  else layOnSurvey(b, points, h, m!, place, box);
}

type Piece = [p: number[][], uv: number[][], index: number[]];

function layOnSurvey(
  b: GroundTarget,
  points: number[][],
  h: number,
  m: MeshStandardMaterial,
  place: Place,
  box: Box,
) {
  const lift = ([x, z]: number[]) => [x, (place.grade(x, z) ?? 0) + h, z];
  const pieces = (cells: number[][][]) => {
    const out: Piece[] = [];
    for (const cell of cells) {
      const index = reverseFan(cell);
      if (index.length) out.push([cell.map(lift), cell, index]);
    }
    return out;
  };
  // A convex road panel intersected with a triangle remains convex.
  // Clip it once against each surveyed cell. Splitting first creates a
  // redundant diagonal across every marking, curb ramp and lane.
  const panel = onColumbia(place, box) && convexPanel(points);
  if (panel) {
    for (const [p, uv, index] of pieces(columbiaCells(panel, box)))
      gradeFace(b, p, m, uv, index);
    return;
  }
  for (const tri of triangles(points)) {
    const parts = pieces(surveyCells(tri, place, box));
    const whole = tri.map(lift);
    if (parts.length > 1 && level(tri, whole, parts))
      gradeFace(b, whole, m, tri, [0, 2, 1]);
    else for (const [p, uv, index] of parts) gradeFace(b, p, m, uv, index);
  }
}

// A panel of four corners, clockwise, when it is convex.
function convexPanel(points: number[][]) {
  if (points.length !== 4) return;
  const [a, b, c, d] = points;
  const turns = [
    faceArea(a, b, c),
    faceArea(b, c, d),
    faceArea(c, d, a),
    faceArea(d, a, b),
  ];
  if (turns.every((t) => t > 0)) return points;
  if (turns.every((t) => t < 0)) return [a, d, c, b];
  return undefined;
}

// The survey includes sections which are level for many panels, in
// particular along the station apron and E7. If all the clipped vertices
// agree with one plane, keeping the original face is exact. Checking only
// its three corners could bridge an unseen grade break.
function level(tri: number[][], whole: number[][], parts: Piece[]) {
  const [[x, y, z], [u, v, w], [r, s, t]] = whole;
  const det = (u - x) * (t - z) - (w - z) * (r - x);
  if (det <= 1e-7 || faceArea(tri[0], tri[1], tri[2]) <= 0) return false;
  const dx = ((v - y) * (t - z) - (w - z) * (s - y)) / det;
  const dz = ((u - x) * (s - y) - (v - y) * (r - x)) / det;
  return parts.every(([p]) =>
    p.every(
      ([a, b, c]) => Math.abs(b - y - dx * (a - x) - dz * (c - z)) < 1e-7,
    ),
  );
}

// Subdivide curbs and painted lines where the lane changes slope.
// A single horizontal box would disappear into the uphill pavement.
export function roadLine(
  b: Build,
  a: number[],
  c: number[],
  y: number,
  w: number,
  h: number,
  colour: number,
) {
  if (
    Math.max(a[0], c[0]) < eastCut[0][0] ||
    Math.min(a[0], c[0]) > surveyLimit(Math.min(a[1], c[1])) ||
    Math.min(a[1], c[1]) > universityEdge[1] ||
    Math.max(a[1], c[1]) < eastCut[0][1]
  ) {
    b.line(a, c, y, w, h, colour);
    return;
  }
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    len = Math.hypot(dx, dz);
  const mx = (a[0] + c[0]) / 2,
    mz = (a[1] + c[1]) / 2;
  const l = eastGrade(...(a as [number, number])) ?? 0,
    r = eastGrade(...(c as [number, number])) ?? 0;
  if (
    len > 8 ||
    (len > 0.15 && Math.abs((eastGrade(mx, mz) ?? 0) - (l + r) / 2) > 0.004)
  ) {
    roadLine(b, a, [mx, mz], y, w, h, colour);
    roadLine(b, [mx, mz], c, y, w, h, colour);
  } else
    b.box(
      mx,
      y + (l + r) / 2,
      mz,
      Math.hypot(len, r - l) + 0.003,
      h,
      w,
      colour,
      -Math.atan2(dz, dx),
      0,
      Math.atan2(r - l, len),
    );
}
