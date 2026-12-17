import type { McSeat } from "./mc-room.ts";
import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import {
  place,
  studyGroup,
  furnitureWalls,
} from "./engineering-study-floor.ts";

// E5 floor 02. Local +x runs to the E3 end, +z to the west curtain.
// Use the east end of the 2811 elevator lobby as the common origin.
export const gear = roomFrame(436, 687, "E5", 2);
const turn = Math.PI / 2;
const passage = { shopfront: true, single: true, hinge: -1, swing: -1 };
export const gearDoors = [
  gear.door("E5 2814", 0.716, 6.88, turn, 0.949, passage),
  gear.door("E5 2103", 4.417, 5.427, 0, 0.946, { ...passage, hinge: 1 }),
  gear.door("E5 2108", 15.8795, 7.526, 0, 1.869, {
    shopfront: true,
    swing: -1,
  }),
  gear.door("E5 2108", 4.303, 24.809, turn, 1.868, {
    commons: true,
    clear: 1.85,
    swing: -1,
  }),
  gear.door("E5 2814", 21.866, 5.334, 0, 2.164, { shopfront: true, swing: -1 }),
  gear.door("E5 2816", 23.292, 6.88, turn, 0.949, passage),
];
export const gearSeats: McSeat[] = [];
export const conference = studyGroup(gear, gearSeats, "E5/2103");
conference.table(2.679, 2.786, 3.94, 1.103, false, 6, [-1, 1]);
// In the conference room and along the workbenches you can approach
// from behind the seats without walking through the table beside them.
function rear(c: McSeat, distance: number, offset = 0) {
  c.approach = [
    c.x - distance * Math.sin(c.angle) + offset * Math.cos(c.angle),
    c.z - distance * Math.cos(c.angle) - offset * Math.sin(c.angle),
    gear.level,
  ];
}
for (const c of gearSeats) rear(c, 0.674);
export const commons = {
  name: "E5/2108",
  tables: [] as {
    x: number;
    z: number;
    w: number;
    d: number;
    turned: boolean;
    places: number;
    laptop: boolean;
    chairs: { x: number; z: number; yaw: number }[];
  }[],
};
function workbench(
  x: number,
  z: number,
  w: number,
  d: number,
  turned: boolean,
  places: number,
  sides: number[],
  laptop = false,
) {
  const id = commons.name + "/" + commons.tables.length;
  const chairs: { x: number; z: number; yaw: number }[] = [];
  for (const s of sides) {
    const yaw = turned ? -turn * s : s > 0 ? Math.PI : 0;
    const r = s * (d / 2 + 0.301);
    for (let i = 0; i < places; i++) {
      const t = w * ((i + 0.5) / places - 0.5);
      const c = place(
        gear,
        gearSeats,
        id + "/" + s + "/" + i,
        x + (turned ? r : t),
        z + (turned ? t : r),
        yaw,
        undefined,
        0.46,
      );
      rear(gearSeats.at(-1)!, 0.607, turned ? 0 : 0.266);
      chairs.push(c);
    }
  }
  commons.tables.push({ x, z, w, d, turned, places, laptop, chairs });
}
// The long red perimeter wall, the central aisle between the two
// concrete uprights, and the broad cross aisle from the glass pair.
workbench(22.54, 21.42, 13.26, 0.724, true, 12, [-1]);
for (const z of [14.647, 18.021, 21.395]) {
  workbench(11.066, z, 4.724, 1.358, false, 4, [-1, 1]);
}
for (const z of [18.021, 21.395])
  workbench(17.984, z, 4.724, 1.358, false, 4, [-1, 1]);
// Monitor backs in two stretches of west glazing separated by the pier.
workbench(10.07, 29.282, 7.086, 0.724, false, 6, [-1]);
workbench(18.39, 29.282, 6.787, 0.724, false, 6, [-1]);
// Power-only benches at the east entry and across the 2113 aisle.
workbench(19.921, 7.956, 5.33, 0.712, false, 5, [1], true);
workbench(17.984, 14.647, 4.446, 1.358, false, 3, [-1, 1], true);
for (const x of [8.31, 12.51, 16.704])
  workbench(x, 26.363, 2.253, 1.29, true, 3, [-1, 1], true);
export function gearLabel(u: number, v: number) {
  const [x, z] = gear.local(u, v);
  if (x < 0) return "";
  if (z < 5.427 && x < 5.519) return "E5 2103 · Conference room";
  if (z < 7.526) return x > 23.292 ? "E5 · 2816" : "E5 · 2814";
  if (x < 4.303 && z > 22.796) return "E5 · 2113";
  if (x < 7.722 && z < 22.796) return "E5 · 2811";
  if (x < 12.178 && z < 12.497) return "E5 · 2106";
  if (x < 22.974) return "E5 2108 · Magna International Computer Commons";
  return "E5 · 2816";
}
export function gearWalls(layer: Walls) {
  const edge = (a: number[], b: number[], r = 0.059, high = true) =>
    layer.add(
      gear.at(...(a as [number, number])),
      gear.at(...(b as [number, number])),
      r,
      high,
    );
  const line = (a: number, b: number, c: number, d: number, r?: number) =>
    edge([a, b], [c, d], r);
  line(-0.094, 3.523, -0.094, 5.38, 0.08);
  line(-0.082, 5.4, 0.756, 5.4);
  line(0.756, 5.427, 3.944, 5.427, 0.033);
  line(4.89, 5.427, 20.78, 5.427);
  line(5.519, 0.183, 5.519, 5.427);
  line(20.514, 0.08, 20.514, 5.348);
  line(23.27, 0.08, 23.27, 5.427);
  line(22.948, 5.375, 29.97, 5.375);
  for (const x of [0.716, 23.292]) {
    line(x, 5.425, x, 6.406, 0.033);
    line(x, 7.355, x, 7.506, 0.033);
  }
  line(-0.148, 7.571, 7.719, 7.571, 0.088);
  line(7.674, 7.571, 7.674, 22.734, 0.055);
  line(9.131, 7.556, 14.945, 7.556);
  line(12.114, 7.594, 12.114, 12.418);
  line(7.674, 12.418, 12.114, 12.418);
  line(12.114, 10.414, 14.674, 10.414);
  line(14.678, 10.403, 14.678, 7.57);
  line(16.814, 7.526, 29.909, 7.526, 0.037);
  // The double-height bays below this wing end at the column line.
  line(23.276, 7.815, 23.276, 30.007, 0.301);
  line(-0.129, 7.598, -0.129, 15.564, 0.106);
  line(-0.129, 18.076, -0.129, 22.685, 0.106);
  line(-0.129, 15.641, 1.327, 15.641, 0.067);
  line(-0.129, 17.996, 1.327, 17.996, 0.067);
  line(1.356, 15.641, 1.356, 17.996, 0.048);
  edge([13.415, 10.806], [14.125, 10.806], 0.317, false);
  line(-0.127, 22.709, 7.665, 22.709, 0.088);
  line(4.303, 22.795, 4.303, 23.875, 0.044);
  line(4.303, 25.743, 4.303, 30.172, 0.044);
  line(0.15, 25.512, 0.15, 30.217, 0.065);
  for (const [x, z] of [
    [14.516, 15.147],
    [14.516, 22.487],
    [14.516, 7.801],
    [5.763, 29.485],
    [14.516, 29.485],
    [29.217, 7.801],
  ])
    line(x, z - 0.108, x, z + 0.108, 0.316);
  furnitureWalls(edge, [commons, conference]);
}
