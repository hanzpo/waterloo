import type { HallPlan } from "./plan.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { stjTrees } from "./stj-site.ts";
import { plan as jerome } from "./stj-plan.ts";
import { layers as jeromeWalls } from "./stj-walls.ts";
import { unitedSign } from "./united-signs.ts";
import { unitedTrees } from "./united-grounds.ts";
import { clinicTrees } from "./hs-site.ts";
import { plan as clinic } from "./hs-plan.ts";
import { layers as clinicWalls } from "./hs-walls.ts";
import { axes, onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { plan as resurrectionPlan } from "./resurrection-plan.ts";
import { layers as resurrectionWalls } from "./resurrection-walls.ts";
import { renisonTrees } from "./ren-grounds.ts";
import { plan as renison } from "./ren-plan.ts";
import { layers as renisonWalls } from "./ren-walls.ts";
import { roomSeats } from "./room-seats.ts";
import { plan as united } from "./utd-plan.ts";
import { layers as unitedWalls } from "./utd-walls.ts";
import { plan as grebel } from "./cgr-plan.ts";
import { layers as grebelWalls } from "./cgr-walls.ts";

// The affiliate colleges face the creek at different angles. Keep each
// entrance, sign, stair and collision chain in its own drawing coordinates.
interface Entry {
  hardware: number;
  building: string;
  x: number;
  z: number;
  width: number;
  angle: number;
  y: number;
  internal: boolean;
  name?: string;
  kind?: string;
  head?: number;
  clear?: number;
  finish?: number;
  vestibule?: number;
}

function hall(
  code: string,
  plan: HallPlan,
  layers: [number, number, number, number, number[][]][],
  bounds: number[],
  hardware: number,
) {
  const frame = axes(...(plan.datum as [number, number, number]));
  const { point, door } = frame;
  const xyz = ([u, y, v]: number[]): [number, number, number] => {
    const [x, z] = point(u, v);
    return [x, y, z];
  };
  const slopes = plan.climbs.map(([a, b, w, n]) =>
    flight(xyz(a), xyz(b), w, n),
  );
  const doors = plan.doors.map(([u, v, a, w, y, internal, title, kind]) => {
    const d: Entry = { ...door(code, u, v, a, w, y, !!internal), hardware };
    if (code !== "UTD") return { ...d, kind: title };
    if (title) d.name = code + " · " + title;
    if (kind === "aluminium")
      Object.assign(d, { kind, head: 2.569, clear: w - 0.132 });
    if (kind === "lecture")
      Object.assign(d, { kind, hardware: 0x36383a, finish: 0x895833 });
    return d;
  });
  const [w, n, e, s] = bounds;
  function at(x: number, z: number, h: number, label: boolean) {
    if (x < w || z < n || x > e || z > s) return;
    for (const slope of slopes) {
      const y = slope.tread(x, z);
      if (y === undefined || (slope.steps && Math.abs(y - h) > 0.71)) continue;
      if (!label) return y;
      if (slope.steps) return code + " · Stairs";
      return;
    }
    const [u, v] = frame.local(x, z);
    // The gallery passes above the campus entrance at Grebel.
    let best = Infinity,
      value: string | number | undefined;
    for (const [name, y, polygon] of plan.floors) {
      const d = Math.abs(h - y);
      if (d >= best || !onPlan(u, v, polygon)) continue;
      value = label ? (name ? code + " · " + name : undefined) : y;
      best = d;
    }
    return value;
  }
  function build(b: Build) {
    planWalls(b.walls, layers, point);
    for (const slope of slopes) if (slope.steps) stairEdges(b.walls, slope);
    for (const [u, y, v, w, h, a, text, bg, fg] of plan.signs) {
      const [x, z] = point(u, v);
      const lines = text.split("|");
      b.panel(
        x,
        y,
        z,
        w,
        h,
        a + frame.angle,
        (g, W, H) => {
          if (code === "UTD" && unitedSign(g, W, H, text, bg)) return;
          g.fillStyle = bg;
          g.fillRect(0, 0, W, H);
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.font = "bold " + (H * 0.51) / lines.length + "px Arial";
          g.fillStyle = fg;
          lines.forEach((line: string, i: number) =>
            g.fillText(
              line,
              W * 0.5,
              (H * (i + 0.5)) / lines.length,
              W * 0.924,
            ),
          );
        },
        512,
      );
    }
  }
  const seat = plan.chairs && roomSeats(code, plan.seating!, plan.chairs);
  function seatNear(x: number, z: number, h: number) {
    if (!seat || x < w || z < n || x > e || z > s) return;
    const spot = seat(...frame.local(x, z), h);
    if (!spot) return;
    [spot.x, spot.z] = point(spot.x, spot.z);
    spot.angle += frame.angle;
    spot.approach = [x, z, h];
    return spot;
  }
  return { frame, doors, build, at, seatNear };
}
export const cgr = hall(
  "CGR",
  grebel,
  grebelWalls,
  [-354, 320, -247, 470],
  0xcfd0cd,
);
export const resurrection = hall(
  "Resurrection",
  resurrectionPlan,
  resurrectionWalls,
  [-658, 43, -466, 220],
  0xd5d1c8,
);
export const ren = hall(
  "REN",
  renison,
  renisonWalls,
  [-428, 1, -282, 187],
  0xc3c6c1,
);
for (const d of ren.doors) d.clear = d.width - 0.156;
export const stj = hall(
  "STJ",
  jerome,
  jeromeWalls,
  [-313, -4, -130, 201],
  0x484548,
);
export const utd = hall(
  "UTD",
  united,
  unitedWalls,
  [-390, 178, -224, 299],
  0xb8b9b5,
);
export const hs = hall(
  "HS",
  clinic,
  clinicWalls,
  [-217, -65, -142, 9],
  0xdddcd5,
);
for (const d of hs.doors) {
  d.kind = "slide";
  d.vestibule = 0;
}
const sites = [cgr, resurrection, ren, stj, utd, hs];
export function collegeSeatNear(x: number, z: number, h: number) {
  if (x > -120 || x < -658 || z < -65 || z > 489) return;
  for (const hall of sites) {
    const seat = hall.seatNear(x, z, h);
    if (seat) return seat;
  }
  return undefined;
}
export const collegeDoors = sites.flatMap((h) => h.doors);
export function collegeHalls(b: Build, data: Campus) {
  data.trees.push(...renisonTrees);
  data.trees.push(...unitedTrees);
  // Individual crowns in the Westmount grove, terrace garden and the
  // wooded rise from Laurel Lake. The forest uses the same ground samples.
  for (const [u, v, kind, size, angle] of [
    [-18.91, 9.461, 0, 1.092, 0.925],
    [-21.708, 22.241, 1, 0.832, 1.224],
    [-15.434, 27.445, 0, 0.814, 2.081],
    [-20.951, 41.335, 1, 0.794, 3.418],
    [-7.541, 47.88, 0, 0.38, 2.14],
    [-18.174, 58.298, 1, 0.551, 4.821],
    [-22.321, 68.758, 0, 0.606, 5.249],
    [-22.546, 109.748, 1, 0.532, 0.892],
    [31.628, 2.42, 0, 1.054, 3.636],
    [24.996, 13.549, 1, 0.754, 1.481],
    [41.017, 43.074, 0, 0.648, 0.484],
    [51.904, 47.803, 0, 0.988, 5.094],
    [57.516, 81.313, 0, 0.937, 5.931],
    [46.732, 100.74, 0, 1.184, 1.93],
    [40.166, 89.476, 1, 0.583, 4.52],
    [35.752, 97.381, 1, 0.701, 1.551],
    [52.593, 116.376, 0, 0.974, 3.685],
    [47.009, 135.259, 1, 0.79, 2.921],
    [10.504, 118.533, 0, 0.38, 0.042],
    [-15.719, 135.966, 1, 0.29, 4.787],
  ])
    data.trees.push([...cgr.frame.point(u, v), kind, size, angle]);
  clinicTrees(b, data);
  stjTrees(data, stj.frame);
  for (const hall of sites) hall.build(b);
}
export function collegeLevel(
  x: number,
  z: number,
  h: number,
  label: true,
): string | undefined;
export function collegeLevel(
  x: number,
  z: number,
  h?: number,
): number | undefined;
export function collegeLevel(x: number, z: number, h = 0, label = false) {
  if (x > -120 || x < -658 || z < -65 || z > 489) return;
  for (const hall of sites) {
    const val = hall.at(x, z, h, label);
    if (val !== undefined) return val;
  }
  return undefined;
}
