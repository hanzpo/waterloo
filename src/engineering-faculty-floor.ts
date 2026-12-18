import type { outreachDoors } from "./engineering-outreach-floor.ts";
import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import { place } from "./engineering-study-floor.ts";

export const faculty = roomFrame(908, 185, "PSE", 7);
const turn = Math.PI / 2;
// The corridors are independently dimensioned. 7824 and 7853 do
// not line up across the two ends. The boardroom doors are recessed
// about a metre back from the glazing line in front of 7413.
const facultyRuns = [
  [-8.136, -2.243, 29.537, -2.243, 29.537, -7.45],
  [29.537, -7.45, 36.744, -7.45, 36.744, -2.243, 73.778, -2.243],
  [-8.136, -2.243, -8.136, 17.711],
  [-8.136, 17.711, 29.565, 17.711, 29.565, 22.922, 31.508, 22.922],
  [33.449, 22.922, 36.763, 22.922, 36.763, 17.711, 73.778, 17.711],
  [73.778, 17.711, 73.778, -2.243],
  // 7826, including the two separate entrances to 7331.
  [
    -5.966, 4.772, -5.966, -0.041, 6.806, -0.041, 6.806, 15.522, -5.966, 15.522,
    -5.966, 10.694,
  ],
  [-5.966, 5.831, -5.966, 9.64],
  [-5.966, 4.523, 0.397, 4.523, 0.397, 10.967, -5.966, 10.967],
  // 7824. Leave a full leaf clear of the wall return at each end.
  [7.907, -0.041, 27.067, -0.041],
  [7.907, 15.522, 14.514, 15.522],
  [8.859, -0.041, 8.859, 15.522],
  // Faculty Hall, the one single door beside the lecterns and two
  // double doors opening into the lift lobby. 7303A is a cupboard.
  [14.514, 15.522, 14.514, 1.079, 29.565, 1.079],
  [14.514, 15.01, 16.434, 15.01],
  [
    17.507, 15.01, 18.241, 15.01, 18.241, 15.492, 29.565, 15.492, 29.565,
    11.403, 28.639, 11.403, 28.639, 11.266,
  ],
  [28.639, 9.17, 28.639, 7.555],
  [28.639, 5.459, 28.639, 5.197, 29.565, 5.197, 29.565, -0.041, 27.067, -0.041],
  [27.067, -0.041, 27.067, -1.092],
  [28.628, 15.492, 28.628, 16.568],
  // A shallow recess between the single and paired lifts.
  [
    36.763, -0.041, 36.763, 5.944, 37.498, 5.944, 37.498, 9.002, 36.763, 9.002,
    36.763, 15.522, 57.787, 15.522, 57.787, 11.349, 56.806, 11.349,
  ],
  [57.787, 9.21, 56.806, 9.21, 56.806, 9.463],
  [56.806, 10.519, 56.806, 11.349, 50.621, 11.349, 50.621, -0.041],
  [36.763, -0.041, 56.806, -0.041, 56.806, 0.789],
  [56.806, 1.845, 56.806, 2.105, 57.787, 2.105, 57.787, 9.21],
  [37.983, -0.041, 37.983, -1.092],
  [42.709, 15.522, 42.709, 16.568],
  // 7853 and the smaller 7431 room facing 7851.
  [56.806, 0.166, 58.807, 0.166],
  [58.959, 14.571, 59.948, 14.571],
  [59.948, 15.522, 59.948, -0.041, 71.644, -0.041, 71.644, 5.17],
  [
    59.948, 15.522, 71.644, 15.522, 71.644, 10.553, 68.34, 10.553, 68.34, 4.942,
    71.644, 4.942,
  ],
  [71.644, 6.226, 71.644, 10.553],
];
// In the PSE sheet x points south. The hinge signs follow the plan
// direction, including the opposite hands on both meeting rooms.
export const facultyDoors: (typeof outreachDoors)[number][] = [];
function entry(
  id: number,
  x: number,
  z: number,
  angle: number,
  w: number,
  hinge = 0,
  swing = 1,
  glass = false,
) {
  facultyDoors.push(
    faculty.door("E7 " + id, x, z, angle, w, {
      single: !!hinge,
      hinge,
      swing,
      veneer: !glass,
      shopfront: glass,
    }),
  );
}
entry(7303, 28.639, 6.507, turn, 2.096);
entry(7363, 28.639, 10.218, turn, 2.096);
entry(7363, 16.9705, 15.01, 0, 1.073, 1);
entry(7331, -5.966, 5.3015, turn, 1.059, 1);
entry(7331, -5.966, 10.167, turn, 1.054, -1);
entry(7411, 56.806, 1.317, turn, 1.056, -1);
entry(7411, 56.806, 9.991, turn, 1.056, 1);
entry(7431, 71.644, 5.698, turn, 1.056, 1, -1, true);
entry(7823, 27.067, -1.6675, turn, 1.151, 1, 1, true);
entry(7824, 7.3565, -0.041, 0, 1.101, -1, 1, true);
entry(7824, 7.3565, 15.522, 0, 1.101, -1, -1, true);
entry(7829, 28.628, 17.1395, turn, 1.143, -1, 1, true);
entry(7847, 37.983, -1.6675, turn, 1.151, 1, -1, true);
entry(7849, 42.709, 17.1395, turn, 1.143, -1, 1, true);
entry(7853, 59.3775, 0.166, 0, 1.141, 1, -1, true);
entry(7853, 58.373, 14.571, 0, 1.172, -1, 1, true);
entry(7834, 32.4785, 22.922, 0, 1.941, 0, -1, true);

export const facultySeats = [];
export const hallSections: {
  id: number;
  desks: {
    x: number;
    z: number;
    chairs: { x: number; z: number; yaw: number }[];
  }[];
}[] = [];
// 62 wheeled desks and 118 black chairs per the current booking guide.
// Both halves face the left margin of the drawing. Leave an unobstructed
// aisle along the actual folding partition track and one at each side.
for (const [id, edge, sign] of [
  [7303, 7.737, -1],
  [7363, 8.99, 1],
]) {
  const desks: {
    x: number;
    z: number;
    chairs: { x: number; z: number; yaw: number }[];
  }[] = [];
  for (const [row, x] of [
    17.778, 18.985, 20.192, 21.399, 22.606, 23.813, 25.02, 26.227,
  ].entries()) {
    const count = row === 7 ? 3 : 4;
    for (let j = 0; j < count; j++) {
      const z = edge + sign * (j * 1.38 + 0.685);
      const chairs: { x: number; z: number; yaw: number }[] = [];
      for (const k of [-1, 1]) {
        if (row === 7 && k === 1) continue;
        const pos = z + sign * (row === 7 && j === 2 ? 0.237 : k * 0.345);
        const aisle =
          j === 0 && k === -1
            ? edge - sign * 0.364
            : j === count - 1 && (k === 1 || row === 7)
              ? edge + sign * (count * 1.38 + 0.37)
              : null;
        chairs.push(
          place(
            faculty,
            facultySeats,
            "E7/" + id + "/" + row + "/" + j + "/" + k,
            x + 0.525,
            pos,
            -turn,
            aisle === null
              ? undefined
              : id === 7363 && row === 0 && j === 3
                ? [18.648, 14.867]
                : [x + 0.525, aisle],
            0.465,
          ),
        );
      }
      desks.push({ x, z, chairs });
    }
  }
  hallSections.push({ id, desks });
}
export const roundtables: {
  id: number;
  x: number;
  z: number;
  len: number;
  width: number;
  turned: boolean;
  chairs: (typeof spares)[number][];
}[] = [];
// The Boardroom table tapers into three seats at each end. Two smaller
// tables have rounded corners and splayed ends. Seats face the table.
function suite(
  id: number,
  x: number,
  z: number,
  len: number,
  width: number,
  turned: boolean,
  places: number[],
  ends: number,
) {
  const chairs: { x: number; z: number; yaw: number }[] = [],
    along = (u: number, v: number): [number, number] =>
      turned ? [x + v, z + u] : [x + u, z + v];
  const base = "E7/" + id + "/";
  function add(u: number, v: number, yaw: number, stand: [number, number]) {
    chairs.push(
      place(
        faculty,
        facultySeats,
        base + chairs.length,
        ...along(u, v),
        yaw,
        stand,
        0.47,
      ),
    );
  }
  for (const s of [-1, 1]) {
    const n = places[s === 1 ? 1 : 0];
    for (let i = 0; i < n; i++) {
      const u = (len - 0.126) * ((i + 0.5) / n - 0.5);
      const inset = ((2 * u) / len) ** 2 * (id === 7411 ? 0.146 : 0.095);
      const v = s * (width / 2 + 0.294 - inset);
      const stand = id === 7431 ? undefined : along(u, v + s * 0.651);
      add(u, v, turned ? -s * turn : s === 1 ? Math.PI : 0, stand!);
    }
    for (let k = 0; k < ends; k++) {
      const v = (k - (ends - 1) / 2) * 0.769;
      const u = s * (len / 2 + 0.289);
      const stand = id === 7331 ? along(u, v + 0.72) : along(u + s * 0.642, v);
      add(u, v, turned ? (s === 1 ? Math.PI : 0) : -s * turn, stand);
    }
  }
  roundtables.push({ id, x, z, len, width, turned, chairs });
}
suite(7411, 53.924, 5.71, 7.475, 2.822, true, [10, 9], 3);
suite(7331, -2.719, 7.578, 3.852, 1.304, false, [5, 5], 1);
suite(7431, 69.968, 7.914, 2.438, 1.159, true, [3, 3], 1);
export const spares = [-2.194, -1.436, -0.678].map((x, i) =>
  place(
    faculty,
    facultySeats,
    "E7/7331/spare/" + i,
    x,
    10.491,
    Math.PI,
    [x, 9.808],
    0.47,
  ),
);
export const windowStudy = [31.116, 33.923].map((x, i) => {
  const chairs = [-1, 1].map((s) =>
    place(
      faculty,
      facultySeats,
      "E7/7301/" + i + "/" + s,
      x + s * 0.436,
      -4.979,
      Math.PI,
      [x + s * 0.436, -4.31],
      0.465,
    ),
  );
  return { x, z: -5.61, chairs };
});

export function facultyLabel(u: number, v: number) {
  const [x, z] = faculty.local(u, v);
  if (z > 22.922 && x >= 31.145 && x < 36.662) return "E7 · Red stair · 7834";
  if (z < -2.22 && x > 29.53 && x < 36.75) return "E7 · Open study · 7301";
  if (
    x > 14.514 &&
    x < 28.639 &&
    z > 1.079 &&
    z < (x < 18.241 ? 15.01 : 15.492)
  )
    return "E7 · Faculty Hall · " + (z < 8.363 ? "7303" : "7363");
  if (
    x >= 28.639 &&
    x < 29.565 &&
    z > 1.079 &&
    (z < 5.197 || (z > 11.403 && z < 15.492))
  )
    return "E7 · Faculty Hall · " + (z < 8.363 ? "7303" : "7363");
  if (
    x > 50.621 &&
    x < (z > 2.105 && z < 9.21 ? 57.787 : 56.806) &&
    z > -0.041 &&
    z < 11.349
  )
    return "E7 · Dean’s Boardroom · 7411";
  if (x > -5.966 && x < 0.397 && z > 4.523 && z < 10.967)
    return "E7 · Meeting room · 7331";
  if (x > 68.34 && x < 71.644 && z > 4.942 && z < 10.553)
    return "E7 · Meeting room · 7431";
  if (z < -0.041 && x < 27.067) return "E7 · North corridor · 7823";
  if (x < -5.966) return "E7 · North offices · 7826";
  if (x > 6.806 && x < 8.859 && z > -0.041 && z < 15.522)
    return "E7 · North offices · 7824";
  if (x < 28.628 && z > 15.521) return "E7 · North corridor · 7829";
  if (z < 0.166 && x > 37.983) return "E7 · South corridor · 7847";
  if (x > 57.787 && x < 59.948 && z > 0.166 && z < 14.571)
    return "E7 · South offices · 7853";
  if (x > 71.644 && z < 15.522) return "E7 · South offices · 7851";
  if (x > 42.709 && z > 14.57) return "E7 · South corridor · 7849";
  if (x > 27.066 && x < 42.71) return "E7 · Faculty lobby · 7822";
  return undefined;
}

export function facultyWalls(floor: Walls) {
  function wall(a: number[], b: number[], r = 0.078, full = true) {
    floor.add(
      faculty.at(...(a as [number, number])),
      faculty.at(...(b as [number, number])),
      r,
      full,
    );
  }
  function furniture(a: number[], b: number[], r: number) {
    wall(a, b, r, false);
  }
  for (const points of facultyRuns)
    for (let i = 2; i < points.length; i += 2)
      wall(points.slice(i - 2, i), points.slice(i, i + 2));
  for (const x of [-5.427, 0.417, 9.16, 17.895, 26.651, 51.482, 60.206, 68.971])
    for (const z of [0.262, 15.184]) wall([x, z], [x, z], 0.349);
  for (const { desks } of hallSections) {
    for (const { x, z, chairs } of desks) {
      furniture([x, z - 0.453], [x, z + 0.453], 0.237);
      for (const c of chairs) furniture([c.x, c.z], [c.x, c.z], 0.24);
    }
  }
  for (const z of [7.222, 9.496])
    furniture([15.666, z - 0.3], [15.666, z + 0.3], 0.316);
  for (const z of [1.491, 11.638])
    furniture([29.171, z + 0.297], [29.171, z + 3.17], 0.31);
  for (const c of roundtables) {
    const at = (u: number, v: number): [number, number] =>
      c.turned ? [c.x + v, c.z + u] : [c.x + u, c.z + v];
    const v = c.width / 2 - 0.218,
      u = c.len / 2 - 0.218;
    for (const k of [-1, 1]) {
      furniture(at(-u, k * v), at(u, k * v), 0.218);
      furniture(at(k * u, -v), at(k * u, v), 0.218);
    }
    for (const p of c.chairs) furniture([p.x, p.z], [p.x, p.z], 0.25);
  }
  for (const p of spares) furniture([p.x, p.z], [p.x, p.z], 0.246);
  furniture([-4.033, 4.879], [-1.041, 4.879], 0.274);
  furniture([57.38, 2.543], [57.38, 5.583], 0.311);
  furniture([51.018, 9.841], [51.018, 10.931], 0.276);
  for (const { x, z, chairs } of windowStudy) {
    furniture([x - 0.494, z], [x + 0.494, z], 0.341);
    furniture([x - 0.654, -6.95], [x + 0.654, -6.95], 0.35);
    for (const p of chairs) furniture([p.x, p.z], [p.x, p.z], 0.242);
  }
}
