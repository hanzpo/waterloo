import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { surveySurface } from "./survey-surface.ts";
import { e2Grade, westStations } from "./e2-grade.ts";
import { earthGrade, earthX } from "./earth-grade.ts";

// Physics Walk. Elevations in metres relative to the Davis datum. The
// apron continues under the bridge and under the offices beside 111.
// Keep the thresholds flat, including the turn from the covered walk.
const x = [
  95, 100, 107, 110.3, 117, 124, 132.4, 139, 143, 147.2, 153, 156, 174, 177.63,
  181, 185, 191.35,
];
const inner = -0.55;
const apron = -0.27;
// prettier-ignore
const stations = [
 [71.117, ...x.slice(0,-1).map(u=>earthGrade(u,71.117))],
 [76,0,-.84,-1.94,-1.72,-1.41,-1,-.76,-.56,-.47,-.38,-.39,-.42,inner,inner,-.32,-.22],
 [83.86,0,-.98,-1.59,-1.53,-1.37,-1.16,-.81,-.57,-.54,-.51,-.38,-.39,inner,apron,-.31,-.36],
 [92,0,-1.19,-1.78,-1.73,-1.6,-1,-.73,-.59,-.57,-.59,-.39,-.41,inner,-.34,-.36,-.41],
 [99.5,0,-1.17,-1.69,-1.47,-1.01,-.77,-.63,-.59,-.56,-.54,-.38,-.42,inner,-.34,-.33,-.28],
 [106,0,-1.12,-1,-.85,-.74,-.71,-.76,-.69,-.62,-.56,-.43,-.41,inner,inner,inner,inner],
 [110.31,0,-.96,-.76,-.73,-.71,-.67,-.68,-.65,-.62,-.53,-.44,-.4,inner,-.46,-.39,-.38],
 [114,0,-.78,-.59,-.64,-.73,-.62,-.61,-.67,-.57,-.52,-.45,-.41,inner,-.37,-.29,-.28],
 [118,0,-.76,-.51,-.59,-.65,-.66,-.64,-.63,-.56,-.54,-.44,-.45,inner,-.36,apron,apron],
 [119.68,0,-.74,-.52,-.58,-.65,-.66,-.64,-.63,-.56,-.54,-.46,-.45,inner,-.36,apron,apron],
 [124,0,-.68,-.56,-.48,inner,-.68,-.59,-.59,-.57,-.56,-.52,inner,inner,inner,inner,inner],
 [130.9,0,-.64,-.51,apron,inner,inner,inner,inner,inner,inner,inner,inner,inner,inner,inner,inner],
 [133.565,0,-.58,-.51,apron,-.5,-.53,-.57,-.51,apron,apron,-.48,-.47,inner,inner,inner,inner],
 [136.2,0,-.54,-.5,-.48,-.42,-.38,-.34,-.45,apron,apron,-.47,-.44,inner,inner,inner,inner],
 [140,0,-.53,-.52,-.35,.11,.07,-.23,-.47,-.49,-.51,-.48,-.38,inner,inner,inner,inner],
 [145.165,0,-.51,-.52,-.41,-.24,-.17,-.24,-.45,-.55,-.59,-.46,-.4,inner,inner,inner,inner],
 [151.32,0,-.33,-.37,-.41,-.43,-.42,-.46,-.52,-.54,-.55,-.39,-.38,inner,apron,apron,-.31],
 [154.88,0,-.22,-.29,-.31,-.37,-.47,-.34,-.43,-.49,-.44,-.38,-.42,inner,apron,-.32,-.36],
 [158.4,0,-.12,-.18,-.21,-.19,-.33,-.23,-.36,-.39,-.35,-.36,-.39,inner,-.23,-.22,-.25],
 [162.6, ...x.slice(0,-1).map(()=>0)]
];
const base = surveySurface(
  x,
  stations.map((row) => [...row, 0]),
);
// Include both sets of break points at the common edge. The two sections
// agree between samples as well as at the ten original laser stations.
const grid = [...new Set([...westStations, ...stations.map(([v]) => v)])].sort(
  (a, b) => a! - b!,
);
const yard = surveySurface(
  x,
  grid.map((z) => [
    z,
    ...x.slice(0, -1).map((u) => base.height(u, z!)),
    e2Grade(191.35, z!) ?? 0,
  ]),
);
// The north boundary follows the EIT survey, whose grade changes fall
// between the Physics stations. Subdivide just this one strip.
const turn = stations[1][0]!;
const rim = [
  ...new Set([...x, ...earthX.filter((u) => u > 95 && u < 191.35)]),
].sort((a, b) => a - b);
const top = stations[0][0]!;
const north = surveySurface(rim, [
  [top, ...rim.map((u) => earthGrade(u, top))],
  [turn, ...rim.map((u) => yard.height(u, turn))],
]);
const south = surveySurface(
  x,
  grid
    .filter((z) => z! >= turn)
    .map((z) => [z, ...x.map((u) => yard.height(u, z!))]),
);
export function physicsGrade(u: number, v: number) {
  return (v < turn ? north : south).height(u, v);
}
// Short fixtures (benches and bicycles) straddle the north grade break.
export function physicsFinish(
  b: any,
  points: number[][],
  lift: number,
  material: any,
) {
  north.draw(b, points, material, [], lift);
  south.draw(b, points, material, [], lift);
}
export const physicsCut = yard.cut;
export function joinPhysics(cut: number[][]) {
  return cut.flatMap(([u, v]) => {
    if (u === 191.35 && v === 162.6)
      return [yard.cut[3], yard.cut[0], yard.cut[1]];
    return [[u, v]];
  });
}

export function physicsGround(
  b: Build | { face: (p: any, m: any, u: any, I: any) => void },
  t: Record<string, MeshStandardMaterial>,
) {
  const cover = (
    ...args: (
      number[][] | MeshStandardMaterial | number | (number[] | undefined)[]
    )[]
  ) => {
    north.draw(
      b,
      ...(args as [
        number | MeshStandardMaterial | number[][] | (number[] | undefined)[],
        number | MeshStandardMaterial | number[][] | (number[] | undefined)[],
      ]),
    );
    south.draw(
      b,
      ...(args as [
        number | MeshStandardMaterial | number[][] | (number[] | undefined)[],
        number | MeshStandardMaterial | number[][] | (number[] | undefined)[],
      ]),
    );
  };
  // A separate pedestrian fork crosses the lawn south of the old library.
  // The grass island left of the stoop rises in the middle. The two paths
  // touch the edge of the paving only at their ends.
  const lawn = [
    [95, 71.117],
    [177.63, 71.117],
    [177.63, 162.6],
    [154.79, 162.6],
    [152.01, 157.98],
    [150.81, 139.85],
    [149.89, 137.83],
    [148.79, 136.53],
    [148.79, 133.55],
    [139.3, 133.55],
    [139.3, 140.23],
    [142.33, 141.54],
    [142.44, 143.56],
    [141.96, 145.17],
    [129.85, 154.22],
    [126.87, 155.05],
    [121.98, 155.44],
    [117.09, 154.74],
    [108.7, 149.26],
    [106.51, 147.52],
    [106.42, 138.58],
    [106.98, 136.71],
    [108.56, 135.38],
    [112.61, 134.95],
    [112.61, 130.81],
    [108.78, 130.81],
    [106.24, 132.48],
    [103.56, 135.05],
    [99.35, 135.91],
    [95, 135.47],
  ];
  const island = [
    [131.58, 159.62],
    [140, 152.95],
    [141.39, 152.41],
    [142.34, 152.98],
    [146.05, 162.6],
    [139.78, 162.6],
  ];
  const western = [
    [95, 143.28],
    [98.74, 144.24],
    [103.48, 148.06],
    [102.37, 151.51],
    [95, 155.31],
  ];
  // Use a single compound sheet for each continuous surface. No grass
  // underneath the central apron or over the covered passage.
  const way = [
    ...lawn.slice(1).reverse(),
    [191.35, 71.117],
    [191.35, 162.6],
    ...island.slice(0, -1).reverse(),
    island.at(-1),
    [95, 162.6],
    ...western.slice().reverse(),
  ];
  const fork = [
    [135.33, 71.117],
    [129.19, 79.87],
    [123.35, 85.33],
    [112.66, 91.56],
    [103.94, 94.67],
    [98.71, 96.16],
    [95, 97.24],
    [95, 92.85],
    [103.44, 91.98],
    [111.1, 88.68],
    [117.83, 84.86],
    [126, 78.53],
    [130.75, 71.117],
  ];
  // North path meets the EIT service court, splitting this lawn in two.
  cover([lawn[0], ...fork.slice(7)], t.grass, [], -0.019);
  cover([...fork.slice(0, 7).reverse(), ...lawn.slice(1)], t.grass, [], -0.019);
  cover(fork, t.path);
  for (const patch of [island, western]) cover(patch, t.grass, [], -0.019);
  cover(way, t.path);
}
