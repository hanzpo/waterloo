import type { SurveyTarget } from "./survey-surface.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { courtBase } from "./coutts-grade.ts";
import { e2Grade } from "./e2-grade.ts";
import { eastGrade } from "./east-grade.ts";
import { southGrade } from "./south-grade.ts";
import { xStations } from "./south-stations.ts";
import { surveySurface } from "./survey-surface.ts";

// The Engineering court continues beneath the two E2 decks. Stitch
// elevations from both neighbouring courts and the south drive at z242.
// Keep the crest at x=378 where the Pollock walk meets Ring Road.
const stations = [
  157, 165, 176, 180, 190, 195.54, 198.05, 201.81, 204.13, 205.19, 210.1, 219,
  234.2, 246, 251, 258, 259.83, 265.5, 267.31, 269.13, 274, 280, 286, 292, 302,
  316, 325, 330, 335, 342, 348, 353, 359, 364, 369, 376, 378, 383, 390, 396,
];
const xs = [
  ...new Set([...stations, ...xStations.filter((x) => x >= 157 && x <= 396)]),
].sort((a, b) => a - b);
const north = (x: number) => e2Grade(x, 227.54) ?? eastGrade(x, 227.54) ?? 0;
const south = (x: number) => southGrade(x, 242)!;
const through = (x: number) =>
  x <= 258
    ? courtBase(x, 234.5)!
    : x >= 345
      ? south(x)
      : x >= 316
        ? -2.25
        : x >= 291
          ? -2.21
          : x >= 269
            ? -2.15
            : -2.135;
export const wrightCourt = surveySurface(xs, [
  [227.54, ...xs.map(north)],
  [
    229.83,
    ...xs.map((x) =>
      x > 290 && x < 303 ? -2.28 : (north(x) * 2 + through(x)) / 3,
    ),
  ],
  [234.5, ...xs.map(through)],
  [
    238,
    ...xs.map((x) =>
      x >= 265.5 && x <= 269.13 ? -2.135 : (through(x) + south(x)) / 2,
    ),
  ],
  [242, ...xs.map(south)],
]);

export function dweGrade(x: number, z: number) {
  if (x < 157 || x > 396 || z > 242 || z < (x < 258 ? 234.5 : 227.54)) return;
  return wrightCourt.height(x, z);
}

// One cut through all three adjacent surfaces keeps the flat default
// turf from being visible through any part of the sunken passage.
export function joinWright(ring: number[][], southCut: number[][]) {
  return ring.flatMap(([x, z]) => {
    if (x === 258 && z === 227.54)
      return [
        [396, z],
        ...southCut.slice(1),
        southCut[0],
        [128.4, 242],
        [128.4, 208.8],
        [157, 208.8],
      ];
    if ((x === 157 || x === 258) && z === 234.5) return [];
    return [[x, z]];
  });
}

export function dweGround(b: Build, t: Record<string, MeshStandardMaterial>) {
  const grass = [
    [176, 234.5],
    [184.184, 234.5],
    [184.35, 236.271],
    [186.744, 237.17],
    [188.08, 239.153],
    [188.464, 242],
    [176, 242],
  ];
  wrightCourt.draw(b, grass, t.grass);
  wrightCourt.draw(
    b,
    [
      ...grass.slice(1, -1),
      [192.295, 242],
      [192.295, 235.243],
      [265.887, 235.243],
      [265.887, 239.946],
      [268.159, 239.946],
      [268.159, 237.944],
      [271.269, 237.944],
      [271.269, 239.632],
      [279.159, 239.632],
      [279.159, 242],
      [290.016, 242],
      [290.016, 234.78],
      [294.104, 234.78],
      [294.104, 230.89],
      [295.641, 230.89],
      [295.641, 227.54],
      [258, 227.54],
      [258, 234.5],
    ],
    t.path,
  );
  // The fire stair court and bridge lawn meet the lower grass at
  // the south edge. Carry the same 18 mm recess to the shared row.
  const verge: SurveyTarget = {
    face(points, ...rest) {
      b.face(
        points.map(([x, y, z]) => [x, z === 242 ? y - 0.018 : y, z]),
        ...rest,
      );
    },
  };
  wrightCourt.draw(
    verge,
    [
      [298.943, 227.54],
      [298.943, 234.22],
      [344.208, 234.22],
      [344.208, 242],
      [351.944, 242],
      [351.944, 227.54],
    ],
    t.path,
  );
  wrightCourt.draw(
    verge,
    [
      [351.944, 227.54],
      [396, 227.54],
      [396, 242],
      [351.944, 242],
    ],
    t.grass,
  );
}
