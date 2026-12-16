import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";

// The eastern row of 140 University. The tea shop faces the market
// parking court. The black double doors beside it lead into the arcade.
const west = -Math.PI / 2;
export const arcadeLevel = 6.001,
  diningLevel = 5.755;
export const arcadeFrontZ = 155.65;
const grid = axes(0, 0, 0);
export const arcadeRooms: Record<string, number[]> = {
  machi: [744.93, 750.2, arcadeLevel],
  uniclaw: [750.2, 766.69, arcadeLevel],
  bbq: [766.69, 800.18, diningLevel],
};
export const arcadeDoors = (
  [
    ["machi", 744.93, 153.55, west, 1.132, 0x93897a],
    ["uniclaw", 753.31, arcadeFrontZ, 0, 1.952, 0x232127],
    ["uniclaw", 759.75, arcadeFrontZ, 0, 1.119, 0x232127],
    ["bbq", 769.93, arcadeFrontZ, 0, 1.129, 0x192c29],
    ["bbq", 774.79, arcadeFrontZ, 0, 1.129, 0x192c29],
    ["bbq", 780.42, arcadeFrontZ, 0, 1.921, 0x293c37],
  ] as [string, number, number, number, number, number][]
).map(([id, x, z, a, width, finish]) => ({
  ...grid.door(id, x, z, a, width, arcadeRooms[id][2]),
  kind: "shop",
  head: 2.12,
  single: width < 1.5,
  finish,
}));

export function arcadeFront(id: string) {
  const d = arcadeDoors.find((p) => p.building === id);
  if (!d) return;
  const { x, z, y, angle } = d;
  const [l, r] = arcadeRooms[id];
  return {
    x,
    z,
    angle,
    width: r - l,
    walkHeight: y,
    walkIn: axes(x, z, angle).point(0, -1.52),
  };
}
export function arcadeAt(x: number, z: number) {
  if (x < 744.93 || x > 800.18 || z < 139.75 || z > arcadeFrontZ) return;
  return x < 750.2 ? "machi" : x < 766.69 ? "uniclaw" : "bbq";
}

// Each pair of stations defines a concrete panel. The west sidewalk
// falls to University. The fenced terrace stays level beside the drop.
const edge = (x: number) => eastGrade(x, 160.38) + 0.035;
const line = (xs: number[], y: number) => xs.map((x) => [x, y, edge(x)]);
export const apronBands = [
  line([742.78, 745, 750, 755, 760, 765.55], arcadeLevel).concat(
    line([767.83, 775], diningLevel),
    [[777.68, diningLevel, diningLevel]],
  ),
  [
    [777.68, diningLevel, diningLevel],
    [793.94, diningLevel, diningLevel],
  ],
  [
    [793.94, diningLevel, diningLevel],
    ...line([796.41, 798, 800.96], diningLevel),
  ],
];
export const apronTop = 157.17,
  apronEnd = 160.38;
export function arcadeSlab(x: number, z: number) {
  if (x < 742.78 || x > 800.96 || z < 139.75 || z > apronEnd) return;
  if (z < apronTop) {
    if (x < 744.93 && z < 145.76)
      return arcadeLevel + 0.204 * Math.min(1, (145.76 - z) / 1.26);
    if (z <= arcadeFrontZ) return x < 766.69 ? arcadeLevel : diningLevel;
  }
  const t = Math.max(0, (z - apronTop) / (apronEnd - apronTop));
  for (const band of apronBands) {
    if (x < band[0][0] || x > band.at(-1)![0]) continue;
    for (let i = 1; i < band.length; i++) {
      const [a, h, l] = band[i - 1],
        [b, k, r] = band[i];
      if (x > b) continue;
      const s = (x - a) / (b - a);
      // Diagonal from the left landing to the right foot of the panel.
      return h + (k - h) * s + (l - h) * t + (r - k - l + h) * Math.min(s, t);
    }
  }
}

export const arcadeRegisters = {
  machi: [748.91, 151.98, west, arcadeLevel],
  bbq: [771.63, 148.79, 0, diningLevel],
};
export const frontPiers = [743.14, 755.26, 766.69, 778.03, 789.41, 800.56];
export const archPiers = [768.79, 771.07, 773.65, 775.93];
export const diningTables = [
  [746.21, 149.85],
  [746.21, 151.57],
  [748.74, 154.46],
  [768.13, 148.88],
  [768.13, 151.38],
  [768.13, 153.88],
  [777.33, 148.84],
  [777.33, 151.34],
  [777.33, 153.84],
  [780.57, 148.84],
  [780.57, 151.34],
  [784.2, 148.84],
  [784.2, 151.34],
  [784.2, 153.84],
  [787.48, 148.84],
  [787.48, 151.34],
  [787.48, 153.84],
  [792.93, 144.57],
  [792.93, 147.21],
  [792.93, 149.85],
  [792.93, 152.49],
  [796.66, 144.57],
  [796.66, 147.21],
  [796.66, 149.85],
  [796.66, 152.49],
  [783.21, 158.12],
  [786.7, 158.12],
  [791.85, 158.12],
];
// Centre, rotation and number of cabinets. Upright pink machines on
// the walls and two double-sided islands. Aisles open at both ends.
const east = Math.PI / 2;
export const clawBanks = [
  [750.922, 147.53, east, 12],
  [765.96, 147.53, west, 12],
  [755.24, 148.46, west, 7],
  [756.36, 148.46, east, 7],
  [760.57, 148.46, west, 7],
  [761.69, 148.46, east, 7],
];
export const railings = [
  [777.68, 155.76, 777.68, 157.56],
  [777.68, 159.01, 777.68, 160.27],
  [777.68, 160.27, 793.94, 160.27],
  [793.94, 155.76, 793.94, 160.27],
];
export function arcadeWalls(walls: Walls) {
  const { add, rect } = floorWalls(walls.between(4.59, 9.63), grid);
  const line = (
    x: number,
    z: number,
    u: number,
    v: number,
    r = 0.092,
    high = true,
  ) => add([x, z], [u, v], r, high);
  const cut = (l: number, r: number, c: number, side: boolean) => {
    const point = (u: number): [number, number] => (side ? [c, u] : [u, c]);
    for (const d of arcadeDoors) {
      if (side !== (d.angle === west)) continue;
      const at = side ? d.z : d.x;
      add(point(l), point(at - d.width / 2), 0.073);
      l = at + d.width / 2;
    }
    add(point(l), point(r), 0.073);
  };
  // Campus Court already supplies the shared party wall west of 761.48.
  line(761.48, 139.75, 800.18, 139.75);
  cut(139.75, arcadeFrontZ, 744.93, true);
  cut(744.93, 800.18, arcadeFrontZ, false);
  for (const x of [750.2, 766.69, 800.18]) line(x, 139.75, x, arcadeFrontZ);
  for (const x of frontPiers) rect(x, 157.88, 0.416, 0.416);
  for (const x of archPiers) rect(x, 156.64, 0.474, 0.61);
  for (const [x, z, u, v] of railings) line(x, z, u, v, 0.048, false);
  line(777.48, 159.76, 777.48, 159.76, 0.115);
  for (const [x, z, a, count] of clawBanks)
    rect(x + Math.sin(a) * 0.081, z, 1.203, count * 0.946);
  // Checkouts, kitchen screens, the prize wall and the trading desk.
  line(744.93, 144.68, 750.2, 144.68);
  line(746.12, 147.15, 749.18, 147.15, 0.369, false);
  rect(749.856, 151.98, 0.31, 0.568, false);
  line(750.4, 140.34, 766.42, 140.34, 0.312);
  line(756.02, 142.53, 760.99, 142.53, 0.391, false);
  line(766.69, 145.48, 790.26, 145.48);
  line(790.26, 139.75, 790.26, 149.1);
  line(770.19, 147.58, 774.56, 147.58, 0.421, false);
  line(791.12, 141.26, 799.18, 141.26, 0.499, false);
  for (const [x, z] of diningTables)
    rect(x, z, x < 750.2 ? 1.31 : 1.82, x < 750.2 ? 0.66 : 1.21, false);
}
