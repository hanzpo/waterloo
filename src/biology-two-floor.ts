import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import {
  biologyClassDoors,
  biologyClassName,
  biologyClassTables,
  classroomBreaks,
} from "./biology-classroom-floor.ts";
import { onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { biologyFloors } from "./science-levels.ts";

const [g, m, h] = biologyFloors;
const { PI } = Math;

// The two passageways meet Biology 1 on opposite sides of the lecture hall.
// The south limit is the line of the old exterior windows in the STC atrium.
export const b2Outline = [
  [-26.227, 14.574],
  [36.456, 14.574],
  [36.456, 17.562],
  [48.329, 17.562],
  [48.329, 20.864],
  [39.794, 20.864],
  [39.794, 37.059],
  [48.329, 37.059],
  [48.329, 40.05],
  [-26.227, 40.05],
];
export const quantumBridge = [
  [36.534, 8.127],
  [39.751, 8.127],
  [39.751, 17.562],
  [36.534, 17.562],
];

// Entry and return flights sit side by side. There is no public continuation
// below the first landing. Keep the old down stair behind its own barrier.
function core(
  left: number,
  right: number,
  head: number,
  turn: number,
  back: number,
  upX: number,
  downX: number,
  width: number,
  names: string[],
) {
  const flights: { landing: number; up: Flight; down: Flight }[] = [];
  for (let i = 0; i < 2; i++) {
    const base = biologyFloors[i],
      top = biologyFloors[i + 1];
    const landing = (base + top) / 2;
    flights.push({
      landing,
      up: flight([upX, base, head], [upX, landing, turn], width, 11),
      down: flight([downX, landing, turn], [downX, top, head], width, 11),
    });
  }
  return { left, right, head, turn, back, upX, downX, width, names, flights };
}
export const biologyWells = [
  core(-25.968, -22.523, 30.972, 33.517, 35.194, -23.323, -25.168, 1.6, [
    "135",
    "260",
    "334",
  ]),
  core(32.645, 35.952, 35.087, 32.557, 30.972, 35.144, 33.407, 1.522, [
    "121",
    "229",
    "323",
  ]),
];

// Ground-floor 118 exits beside the link. 226 on the second floor opens
// into the bridge itself. Office 360 occupies the same frontage upstairs.
function portal(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  internal = true,
  kind = "passage",
  options: {
    assist?: boolean;
    swing?: number;
    hinge?: number;
    clear?: number;
  } = {},
) {
  return {
    building: "B2",
    name,
    x,
    z,
    angle,
    width,
    y,
    internal,
    kind,
    clear: width - (width < 1.3 ? 0.116 : 0.16),
    single: width < 1.3,
    ...options,
  };
}
export const biologyDoors = [
  ...biologyClassDoors.filter((d) => d.building === "B2"),
  portal("122A Ring Road", -25.898, 27.372, -PI / 2, 1.815, g, false, "glass", {
    assist: true,
  }),
  portal("122A", -22.322, 27.372, -PI / 2, 1.815, g, true, "glass", {
    swing: -1,
  }),
  portal("122", 36.433, 27.372, PI / 2, 1.815, g),
  portal("118", 41.657, 17.562, PI, 1.842, g, false, "glass", { assist: true }),
  portal("119", 39.733, 38.514, -PI / 2, 1.827, g),
  portal("135", -23.792, 28.637, PI, 1.78, g),
  portal("260", -23.538, 28.637, PI, 1.093, m, true, "passage", { hinge: 1 }),
  portal("350 west", -23.511, 26.105, 0, 1.048, h, true, "seminar", {
    hinge: -1,
    swing: 1,
  }),
  portal("350 east", -16.899, 26.105, 0, 1.048, h, true, "seminar", {
    hinge: -1,
    swing: 1,
  }),
  portal("334", -23.575, 28.637, PI, 1.827, h),
  portal("121", 36.154, 38.15, PI / 2, 1.817, g),
  portal("121 STC", 34.99, 40.05, 0, 1.836, g),
  portal("229", 36.158, 36.286, PI / 2, 1.12, m, true, "passage", { hinge: 1 }),
  portal("323", 36.158, 36.286, PI / 2, 1.12, h, true, "passage", { hinge: 1 }),
  portal("QNC", 37.881, 17.562, PI, 1.953, m, true, "glass"),
  ...biologyFloors.map((y, i) =>
    portal(
      String([120, 228, 322][i]) + " STC",
      38.082,
      40.05,
      0,
      2.181,
      y,
      true,
      "passage",
      { clear: 1.858, assist: true },
    ),
  ),
];
// Table centres in the eight-pod configuration. Every group has two
// half tables and six chairs on castors.
export const seminar350 = [
  [-23.798, 16.793],
  [-20.453, 16.826],
  [-17.114, 16.754],
  [-23.841, 19.948],
  [-20.52, 19.946],
  [-17.075, 19.99],
  [-20.453, 23.105],
  [-17.107, 23.047],
];
export const studyBays = [24.043, 29.971, 32.53, 35.09];

function nearest(y: number) {
  return y > (m + h) * 0.5 ? h : y > (g + m) * 0.5 ? m : g;
}
export function biologyTwoY(x: number, z: number, y: number) {
  if (z < 17.562 && y > (m + g) * 0.5 && onPlan(x, z, quantumBridge)) return m;
  if (!onPlan(x, z, b2Outline)) return;
  for (const w of biologyWells) {
    if (x < w.left - 0.02 || x > w.right + 0.02) continue;
    const side = Math.sign(w.turn - w.head);
    if ((z - w.head) * side < 0 || (z - w.back) * side > 0) continue;
    let support = g;
    for (const { up, down, landing } of w.flights) {
      const surface =
        (z - w.turn) * side >= -0.001
          ? landing
          : (up.tread(x, z) ?? down.tread(x, z));
      if (surface !== undefined && surface <= y + 0.15) support = surface;
    }
    return support;
  }
  return nearest(y);
}
export function biologyTwoName(x: number, z: number, y: number) {
  if (y > (g + m) * 0.5 && onPlan(x, z, quantumBridge))
    return "Biology 2 · Quantum Nano Centre link";
  if (!onPlan(x, z, b2Outline)) return "";
  const room = biologyClassName(x, z, y);
  if (room) return room;
  const i = biologyFloors.indexOf(nearest(y));
  for (const w of biologyWells) {
    if (
      x > w.left &&
      x < w.right &&
      z > Math.min(w.head, w.back) - 1.68 &&
      z < Math.max(w.head, w.back) + 1.64
    )
      return "Biology 2 · Stair " + w.names[i];
  }
  if (i === 2 && x < -15.079 && z < 26.118)
    return "Biology 2 · Flexible classroom 350";
  if (x > 39.75) return "Biology 2 · Biology 1 passage";
  if (i === 1 && x > 36.4 && z > 22) return "Biology 2 · Study gallery 228";
  return "Biology 2 · " + ["first floor", "second floor", "third floor"][i];
}
export function biologyTwoWalls(walls: Walls) {
  const solid = walls.between(g - 0.42, h + 2.89);
  solid.poly([
    [-26.227, 26.118],
    [-26.227, 14.574],
    [36.456, 14.574],
    [36.456, 26.118],
  ]);
  solid.poly([
    [-26.227, 28.628],
    [-26.227, 40.05],
    [33.91, 40.05],
  ]);
  solid.poly([
    [39.173, 40.05],
    [48.329, 40.05],
  ]);
  solid.add([35.908, 40.05], [36.991, 40.05]);
  solid.poly([
    [48.329, 20.864],
    [39.732, 20.864],
    [39.732, 37.094],
  ]);
  solid.poly([
    [32.601, 39.911],
    [32.601, 30.846],
    [36.15, 30.846],
    [36.15, 35.726],
  ]);
  solid.poly([
    [-26.01, 35.27],
    [-22.45, 35.27],
    [-22.45, 29.313],
  ]);
  biologyClassTables(walls, "B2");
  for (const w of biologyWells) {
    // The centre newel also guards the two landings between flights.
    solid.add(
      [(w.upX + w.downX) * 0.5, w.head],
      [(w.upX + w.downX) * 0.5, w.turn],
      0.089,
      false,
    );
    const end = (x: number, y: number) =>
      walls
        .between(y - 0.55, y + 1.45)
        .add(
          [x - w.width / 2, w.head],
          [x + w.width / 2, w.head],
          0.044,
          false,
        );
    end(w.downX, g);
    end(w.upX, h);
  }
  for (const [i, y] of biologyFloors.entries()) {
    const band = walls.between(y - 0.87, y + 1.91);
    classroomBreaks(band, y, "z", 37.094, 37.094, 39.732, 48.329);
    if (i === 0) {
      band.add([-15.079, 26.118], [-11.515, 26.118]);
      classroomBreaks(band, y, "z", 26.118, 25.35, -11.515, 3.109);
      band.add([3.109, 26.118], [36.456, 26.118]);
      band.poly([
        [-11.515, 25.35],
        [-11.515, 14.811],
        [3.109, 14.811],
        [3.109, 25.35],
      ]);
    } else band.add([-15.079, 26.118], [36.456, 26.118]);
    if (i < 2) band.add([-26.227, 26.118], [-15.079, 26.118]);
    else {
      band.add([-15.079, 26.118], [-15.079, 14.574]);
      let start = -26.227;
      for (const x of [-23.511, -16.899]) {
        band.add([start, 26.118], [x - 0.524, 26.118]);
        band.add([start, 25.327], [x - 0.524, 25.327]);
        for (const side of [-1, 1])
          band.add([x + side * 0.524, 25.327], [x + side * 0.524, 26.118]);
        start = x + 0.524;
      }
      for (const z of [25.327, 26.118]) band.add([start, z], [-15.079, z]);
      for (const [x, z] of seminar350) band.rect(x, z, 1.923, 2.275, false);
      band.rect(-24.959, 24.273, 1.361, 0.675, false);
    }
    const west = biologyDoors.find((d) => d.name === biologyWells[0].names[i])!;
    const east = biologyDoors.find((d) => d.name === biologyWells[1].names[i])!;
    band.add([-26.227, 28.637], [west.x - west.width / 2, 28.637]);
    band.add([west.x + west.width / 2, 28.637], [-22.45, 28.637]);
    if (i === 1) band.add([-22.45, 28.637], [36.445, 28.637]);
    else {
      classroomBreaks(band, y, "z", 28.637, 29.365, -22.45, 6.895);
      band.add([6.895, 28.637], [36.445, 28.637]);
      for (const x of [-22.45, -7.735, 6.895])
        band.add([x, 29.364], [x, 39.441]);
      band.add([-22.45, 39.441], [6.895, 39.441]);
    }
    for (const x of [west.x - west.width / 2, west.x + west.width / 2])
      band.add([x, 28.637], [x, 29.314]);
    band.add([-26.224, 29.314], [west.x - west.width / 2, 29.314]);
    band.add([west.x + west.width / 2, 29.314], [-22.45, 29.314]);
    band.add([36.424, 28.637], [36.424, 30.846]);
    band.add([36.15, 35.726], [36.15, east.z - east.width / 2]);
    band.add([36.15, east.z + east.width / 2], [36.15, 40.05]);
    if (i === 0) {
      for (const x of [-25.898, -22.322, 36.433]) {
        band.add([x, 26.118], [x, 26.462]);
        band.add([x, 28.279], [x, 28.637]);
      }
      band.add([36.445, 17.562], [40.736, 17.562]);
      band.add([42.578, 17.562], [48.329, 17.562]);
      band.add([39.733, 37.094], [39.733, 37.601]);
      band.add([39.733, 39.427], [39.733, 40.05]);
    } else {
      band.add([-26.096, 26.118], [-26.096, 28.637]);
      band.add([33.91, 40.05], [35.908, 40.05]);
      band.add([32.601, 37.029], [36.15, 37.029]);
      if (i === 1) {
        band.add([36.53, 17.562], [36.905, 17.562]);
        band.add([38.857, 17.562], [48.329, 17.562]);
        band.add([36.534, 8.127], [36.534, 17.562]);
        band.add([39.751, 8.127], [39.751, 17.562]);
        for (const z of studyBays) band.rect(39.09, z, 1.069, 1.871, false);
      } else {
        band.add([36.446, 20.864], [39.732, 20.864]);
      }
    }
  }
}
