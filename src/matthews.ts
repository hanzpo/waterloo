import type { Build } from "./build.ts";
import type { Flight } from "./levels.ts";
import type { World } from "./world.ts";
import { PI, textures as t } from "./build.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import { partitions, plate, office, sign, liftDoor } from "./health-detail.ts";
import { hallmanLevels } from "./hallman-floor.ts";
import { hallmanGroup } from "./hallman-interior.ts";
import {
  mFrame,
  inM,
  turn,
  matthewsDoors,
  matthewsStairs,
  matthewsSlabs,
  atrium1502,
  southJoin,
} from "./matthews-floor.ts";
import {
  firstFloor,
  secondFloor,
  thirdFloor,
  wings,
} from "./matthews-rooms.ts";
import { lectureRooms, meetingRooms } from "./matthews-teaching.ts";

import { publicRooms } from "./matthews-public.ts";
const S = 0,
  N = PI,
  E = N / 2,
  W = -E;
const [one] = hallmanLevels;
const walnut = 0x6b4631,
  matching = 0xd6d1c8,
  bronze = 0x47302b;
function slabs(b: Build) {
  const depths = [0.179, 0.267, 0.286];
  for (const [i, p] of matthewsSlabs.entries()) {
    const holes = matthewsStairs
      .filter((s) => s.runs.length >= i)
      .map((s) => s.hole);
    if (i === 1) holes.push(atrium1502);
    const y = hallmanLevels[i];
    plate(b, p, y, holes, depths[i], t.terrazzo);
    const w = partitions(b, matthewsDoors, y, y + 3.475);
    for (let j = 0; j < p.length; j++) {
      const a = p[j],
        c = p[(j + 1) % p.length];
      // Hallman North, both ends of Hallman South and the expansion
      // meet the BMH slab at the exact same plan point.
      if (a[0] > 47.5 && a[0] < 47.702 && c[0] > 52 && c[1] < 0) continue;
      if (i === 0) {
        if (j < 4) continue;
        if (j === 4) {
          w.line(a, c, "glass");
          continue;
        }
        if (j >= p.length - southJoin.length) continue;
      }
      if (i === 1 && j === p.length - 1) continue;
      w.line(a, c, null);
    }
  }
  for (const { runs, landing } of matthewsStairs) {
    for (const { out, back, mid } of runs) {
      for (const f of [out, back]) {
        staircase(b, f);
        stairEdges(b.walls, f, false);
      }
      plate(b, landing, mid, [], 0.183, t.slateTile);
    }
    // At the far end of a stack the next flight does not exist.
    // Return a solid screen between the last two newels.
    for (const [f, u, h] of [
      [runs[0].back, runs[0].back.run, one],
      [runs.at(-1)!.out, 0, hallmanLevels[runs.length]],
    ] satisfies [Flight, number, number][]) {
      const a = f.at(u, -f.width / 2),
        c = f.at(u, f.width / 2);
      b.line(a, c, h + 0.532, 0.093, 1.054, matching);
      b.line(a, c, h + 1.078, 0.136, 0.064, walnut);
      b.walls.between(h - 0.161, h + 1.095).add(a, c, 0.058);
    }
  }
}

function landingWalls(b: Build, q: ReturnType<typeof partitions>, i: number) {
  const y = hallmanLevels[i];
  q.x(52.084, -0.534, 5.053);
  q.x(54.908, 1.234, 5.053);
  q.z(5.053, 52.084, 54.908);
  q.x(58.115, 22.184, 28.375);
  q.x(60.763, 22.184, 28.375);
  q.z(22.184, 58.115, 60.763);
  q.z(28.375, 58.115, 60.763);
  q.z(22.177, 29.116, 35.399);
  q.line([29.116, 22.177], [27.523, 23.872]);
  q.x(35.398, 22.178, 25.144);
  q.z(25.119, 31.108, 35.398);
  for (const [letter, x, z, a] of [
    ["F", 51.972, 4.338, W],
    [
      "H",
      i ? 35.49 : 34.142,
      i === 2 ? 24.138 : i ? 23.066 : 22.064,
      i ? E : N,
    ],
    ["G", 59.004, 22.077, N],
  ] satisfies [string, number, number, number][]) {
    sign(b, x, y + 2.771, z, a, "Stair " + letter + "    " + (i + 1), 0.933);
  }
  // Fire compartment doors are separate from the narrow stair lights.
  if (!i) {
    // The stair shells provide the exterior skin. Return the two
    // liners into their recesses on the landing side.
    q.z(25.328, 27.533, 29.194, matching, 0.128);
    q.x(54.631, -2.346, 1.244, matching, 0.138);
    office(b, 28.43, y, 25.248, N, "", 1.211, 0x826042);
    office(b, 54.556, y, -1.633, W, "", 1.016, 0x826042);
  }
}
function diagonal(q: ReturnType<typeof partitions>) {
  const x = (x: number, l: number, r: number, ...a: string[]) =>
    q.line(inM(x, l), inM(x, r), ...a);
  const z = (
    z: number,
    l: number,
    r: number,
    ...a: (string | number | null)[]
  ) => q.line(inM(l, z), inM(r, z), ...a);
  return { x, z };
}
function curvedCore(b: Build, y: number) {
  // The cylindrical lift is in the triangle between the two grids.
  const U = 11.234,
    V = 1.151,
    R = 1.626;
  const at = (a: number): [number, number] => [
    U + R * Math.sin(a),
    V + R * Math.cos(a),
  ];
  const layer = b.walls.between(y - 0.096, y + 3.48);
  // Break the circular core at the jambs and close it with a chord.
  const face = W + turn;
  const stop = Math.asin(0.842 / R);
  const arc = (j: number) => at(face + stop + (2 * (PI - stop) * j) / 18);
  for (let j = 0; j < 18; j++) {
    const a = arc(j),
      c = arc(j + 1);
    b.line(a, c, y + 1.763, 0.087, 3.539, 0x997258);
    b.line(a, c, y + 0.079, 0.115, 0.156, bronze);
    layer.add(a, c, 0.064);
  }
  const a = arc(0),
    c = arc(18);
  partitions(b, [], y, y + 3.532).line(a, c, 0x997258);
  liftDoor(b, (a[0] + c[0]) / 2, y, (a[1] + c[1]) / 2, face);
}
function west(b: Build, q: ReturnType<typeof partitions>, i: number) {
  const y = hallmanLevels[i],
    u = diagonal(q);
  const notice = (x: number, v: number, a: number, label: string) => {
    const [p, r] = inM(x, v);
    office(b, p, y, r, a - turn, label, 0.998);
  };
  const wall = (
    x: number,
    v: number,
    p: number,
    r: number,
    ...a: (string | number | null)[]
  ) => q.line(inM(x, v), inM(p, r), ...a);
  curvedCore(b, y);
  if (!i) {
    // Two glazed vestibules open to a straight passage past 1405.
    u.x(-5.372, -7.087, -4.019, "glass");
    u.z(-4.031, -9.466, -7.684);
    u.z(-4.031, -5.303, 24.613);
    u.x(-5.318, -4.031, -1.439);
    u.z(-1.443, -7.93, -5.316);
    u.z(-0.801, -9.469, -7.934);
    u.x(24.609, -4.079, -1.277);
    for (const x of [2.901, 13.121, 23.511]) u.x(x, -4.028, 5.933);
    u.x(-9.479, -4.037, -0.796);
    // One return across both grids keeps the 1401 reveals clear.
    u.z(-6.832, 13.429, 31.49);
    // Both flanks of passage 1432 turn with the fire stair.
    q.x(2.016, -15.431, -8.144);
    q.line([2.016, -8.144], inM(-5.372, -7.087));
    wall(-12.024, -9.581, -12.023, -7.597);
    wall(-12.023, -7.597, -13.628, -7.597);
    wall(-13.627, -7.597, -16.085, -5.151);
    u.z(-6.991, -14.096, -9.539);
    u.z(-5.519, -13.105, -8.578);
    u.x(-9.531, -6.99, -5.514);
    notice(-9.165, -5.419, S, "1633A");
    sign(b, ...card(-9.377, y + 2.801, -6.311), E - turn, "Stair J", 0.94);
    q.line([2.058, -7.887], [2.058, -6.783]);
    q.line([2.058, -6.783], [7.82, -1.213]);
    q.z(-1.226, 7.808, 13.009);
    q.z(-1.237, 14.306, 27.406);
    q.x(14.309, -10.201, -1.229);
    q.x(12.977, -10.191, -1.232);
    q.z(-10.13, 2.003, 12.981);
    q.z(-10.036, 14.29, 21.654);
    q.z(-8.79, 14.281, 21.958);
    q.x(20.798, -8.78, -1.222);
    q.z(1.291, 14.38, 27.411);
    q.x(14.38, 1.286, 4.634);
    q.x(27.405, -9.105, -1.197);
    q.x(27.405, 1.297, 17.265);
    for (const [x, v, a, name] of [
      [-0.481, -4.136, N, 1405],
      [9.702, -4.136, N, 1404],
      [16.212, -4.136, N, 1403],
      [21.287, -6.703, S, "1401A"],
      [26.644, -6.704, S, "1401B"],
    ] satisfies [number, number, number, number | string][])
      notice(x, v, a, String(name));
    for (const [p, r, a, name] of [
      [4.278, -10.033, S, 1406],
      [10.815, -10.033, S, 1413],
      [16.902, -9.951, S, 1414],
      [18.619, -9.951, S, 1415],
      [12.88, -5.759, E, 1407],
      [14.199, -7.604, W, 1411],
      [21.541, -1.119, S, 1410],
      [21.911, 1.184, N, 1402],
    ])
      office(b, p, y, r, a, String(name), 1.111);
  } else {
    u.z(-4.037, -10.362, 26.933);
    u.z(-5.728, -9.916, -2.73);
    u.z(-5.724, 14.902, 20.368);
    u.x(1.313, -4.034, 5.771);
    u.x(16.123, -4.032, 5.782);
    u.x(18.486, -4.033, 5.776);
    u.x(-9.457, -4.036, 5.808);
    for (const [x, v, a, name] of [
      [-4.362, -4.145, N, 2411],
      [-0.784, -4.145, N, 2410],
      [14.451, -4.145, N, 2407],
      [17.268, -4.141, N, 2404],
      [22.619, -4.145, N, 2401],
    ])
      notice(x, v, a, String(name));
    q.z(-8.924, -0.144, 27.443);
    q.z(-7.013, 2.923, 18.401);
    q.line([18.389, -7.013], [19.523, -5.954]);
    q.x(19.524, -5.955, 9.811);
    q.x(13.942, -7.006, 6.425);
    q.z(-1.977, 7.902, 19.514);
    q.x(6.883, -6.992, -1.979);
    q.line([2.974, -6.338], [6.874, -1.986]);
    q.x(20.738, -8.91, 12.66);
    q.z(0.556, 20.761, 27.449);
    q.x(27.438, -8.949, 18.324);
    q.z(15.362, 23.468, 27.439);
    q.line([20.738, 12.66], [26.563, 18.518]);
    q.line([26.563, 18.518], [27.471, 18.521]);
    q.line([19.523, 9.823], [13.938, 6.424]);
    q.line([-0.284, -8.929], [-2.799, -11.444]);
    q.line([-2.799, -11.444], [-2.796, -12.528]);
    for (const [p, id] of [
      [2.67, 2415],
      [5.607, 2416],
      [9.309, 2417],
      [15.623, 2421],
      [19.82, 2422],
    ])
      office(b, p, y, -8.816, S, String(id));
    for (const [p, id] of [
      [4.372, 2414],
      [10.636, 2408],
    ])
      office(b, p, y, -7.121, N, String(id));
    for (const [v, name] of [
      [-3.787, "2423"],
      [2.698, "2406"],
      [5.554, "2403"],
      [8.542, "2405"],
    ] satisfies [number, string][])
      office(b, 19.625, y, v, E, name);
  }
}
function card(x: number, y: number, z: number): [number, number, number] {
  const [u, v] = inM(x, z);
  return [u, y, v];
}

export function matthews(world: World | Build) {
  const group = (
    name: string,
    pos: number[],
    r: number,
    draw: (b: Build) => void,
    low?: number,
    high?: number,
  ) => hallmanGroup(world, "BMH · " + name, pos, r, draw, low, high, mFrame);
  group("Floors and stairs", [33.4, 5, 11.714], 89, slabs);
  for (const [i, y] of hallmanLevels.entries()) {
    group(
      "Corridors " + (i + 1),
      [i === 2 ? 50.728 : 35.716, y + 1.697, 12.104],
      i === 2 ? 61 : 82,
      (b: Build) => {
        const q = partitions(b, matthewsDoors, y, y + 3.504);
        landingWalls(b, q, i);
        if (i !== 2) west(b, q, i);
        [firstFloor, secondFloor, thirdFloor][i](b, q);
        wings(b, q, i);
      },
    );
  }
  lectureRooms(group);
  meetingRooms(group);
  publicRooms(group);
}
