import type { mbet } from "./engineering-conrad-floor.ts";
import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import {
  studyGroup,
  furnitureWalls,
  place,
} from "./engineering-study-floor.ts";

// 067E7 / 01. The column at the corner of 1302 sits above station 908
// and a little south of 185. Read across the plan towards the east lobby.
export const outreach = roomFrame(908, 185, "PSE", 1),
  outreachSeats = [];
const half = Math.PI / 2;
const glazed = { shopfront: true };
const single = { single: true };
export const outreachDoors = [
  outreach.door("E7 1826", -1.1025, -7.55468, Math.PI, 2.141, {
    ...glazed,
    internal: false,
  }),
  outreach.door("E7 1302", 13.5885, 5.32, 0, 2.087, glazed),
  outreach.door("E7 1302", 26.353, 4.47, half, 1.097, {
    ...single,
    ...glazed,
    hinge: 1,
  }),
  outreach.door("E7 1824", 13.5885, 8.522, 0, 2.087, glazed),
  outreach.door("E7 1327", 0.173, 14.156, -half, 1.106, {
    ...single,
    hinge: 1,
  }),
  outreach.door("E7 1327", 9.392, 9.383, half, 1.106, { ...single, hinge: 1 }),
  outreach.door("E7 1331", 0.173, 16.318, -half, 1.106, {
    ...single,
    hinge: -1,
  }),
  outreach.door("E7 1331", 9.392, 21.87, half, 1.106, { ...single, hinge: -1 }),
];

export const junior = studyGroup(outreach, outreachSeats, "E7/1327"),
  senior = studyGroup(outreach, outreachSeats, "E7/1331");
// Two paired runs of rolling worktables per activity room. Keep the
// two end chairs at the presentation side away from the exit swings.
for (const [group, z, end] of [
  [junior, 11.753, -1],
  [senior, 18.934, 1],
] as [(typeof mbet)[number], number, number][]) {
  group.table(3.594, z, 4.394, 1.226, true, 6, [-1, 1], [-1, 1], "studio");
  group.table(7.062, z, 4.394, 1.226, true, 6, [-1, 1], [-1, 1], "studio");
  for (const s of [-1, 1]) {
    const x = 3.594 + s * 0.331,
      a = (z as number) + 2.493 * (end as number);
    const approach = [x + s * 0.712, a];
    (group as (typeof mbet)[number]).tables[0].chairs.push(
      place(
        outreach,
        outreachSeats,
        (group as typeof junior).name + "/end/" + s,
        x,
        a,
        (end as number) > 0 ? Math.PI : 0,
        approach,
      ),
    );
  }
}
export const quiet = studyGroup(outreach, outreachSeats, "E7/1302");
// Four openings along each bank, with a fifth position at the concrete
// column. The east-lobby return accommodates two more places.
export const carrels: {
  x: number;
  z: number;
  span: number;
  depth: number;
  s: number;
  screen: boolean;
  c: { x: number; z: number; yaw: number };
}[] = [];
function desk(
  x: number,
  z: number,
  depth: number,
  span: number,
  s: number,
  screen: boolean,
) {
  const a = x + s * (depth / 2 + 0.295);
  const c = place(
    outreach,
    outreachSeats,
    "E7/1302/carrel/" + carrels.length,
    a,
    z,
    -half * s,
    [a + s * 0.758, z],
  );
  carrels.push({ x, z, span, depth, s, screen, c });
}
for (const z of [-6.017, -4.794, -3.288, -1.782, -0.548]) {
  const span = z < -5 || z > -1 ? 0.874 : 1.445;
  desk(0.547, z, 0.643, span, 1, true);
  desk(26.664, z, 0.645, span, -1, true);
}
desk(26.535, 1.418, 0.897, 1.426, -1, true);
desk(26.535, 2.894, 0.897, 1.401, -1, false);
// Leave a north-south aisle at each of the three structural breaks
// and open the centre section directly opposite the paired glass doors.
for (const [x, z, w, n] of [
  [4.605, -3.184, 4.438, 6],
  [13.582, -3.184, 4.438, 6],
  [22.211, -3.184, 4.438, 6],
  [11.074, 2.046, 2.692, 3],
  [22.214, 2.046, 2.692, 3],
])
  quiet.table(x, z, w, 1.412, true, n, [-1, 1], [-1, 1], "studio");

export const quietSpines = [
  [9.203, -5.047, -1.255],
  [17.869, -5.047, -1.255],
  [17.869, 0.608, 3.763],
];
const craftColumns = [
  ...[0.415, 9.164, 17.911, 26.673].flatMap((x) => [
    [x, -6.836],
    [x, 0.257],
  ]),
  [0.415, 15.237],
  [9.164, 15.237],
  [0.415, 22.951],
  [9.164, 22.951],
  [17.849, 22.94],
  [26.65, 22.94],
  [15.788, 15.238],
  [26.672, 15.238],
];
// These double benches follow the long side of the atrium. The rolled
// backs face both the Outreach glass and the first red stair.
export const atriumBenches = [
  [566, 268],
  [566, 372],
  [556, 474],
];
export const atriumSeats = [];
for (const [u, v] of atriumBenches) {
  const [x, z] = outreach.local(u, v);
  for (const d of [-0.841, 0, 0.841])
    for (const side of [-1, 1]) {
      place(
        outreach,
        atriumSeats,
        "E7/1829/" + v + "/" + side + "/" + d,
        x + d,
        z + side * 0.368,
        side > 0 ? 0 : Math.PI,
        [x + d, z + side * 1.102],
        0.453,
      );
    }
}

// C&D is to the right in the atrium. The two sofas face across the
// room. The freestanding café chairs can be approached from the side.
export const sofas = [26.707, 29.333];
for (const z of sofas)
  for (const off of [-0.754, 0, 0.754])
    place(
      outreach,
      outreachSeats,
      "E7/1414/sofa/" + z + "/" + off,
      40.263,
      z + off,
      -half,
      [39.381, z + off],
      0.437,
    );
export const cafeTables: {
  x: number;
  z: number;
  chairs: { x: number; z: number; yaw: number }[];
}[] = [];
for (const [x, z] of [
  [32.338, 33.457],
  [35.587, 33.412],
  [38.637, 33.497],
]) {
  const chairs: { x: number; z: number; yaw: number }[] = [];
  for (const s of [-1, 1])
    chairs.push(
      place(
        outreach,
        outreachSeats,
        "E7/1414/" + cafeTables.length + "/" + s,
        x,
        z + s * 0.754,
        s > 0 ? Math.PI : 0,
        [x - 0.811, z + s * 0.754],
        0.46,
      ),
    );
  cafeTables.push({ x, z, chairs });
}

export function outreachLabel(u: number, v: number) {
  if (u < 436 || u > 1008 || v < 153 || v > 743) return;
  const [x, z] = outreach.local(u, v);
  if (x > 31.484 && x < 40.816 && z > 25.871) return "E7 · Open study · 1414";
  if (x > 27.064) return;
  if (x < 0.173 && z < 22.676) return "E7 · East passage · 1826";
  if (z < 5.32 && (z < 3.861 || x < 26.353) && (z < 1.453 || x > 9.485))
    return "E7 · Quiet study · 1302";
  if (z > 5.32 && z < 8.522) return "E7 · East hall · 1823";
  if (z > 8.522 && z < 22.676) {
    if (x < 9.392)
      return "E7 · Engineering Outreach · " + (z < 15.237 ? "1327" : "1331");
    if (x < 15.81) return "E7 · RoboHub gallery · 1824";
  }
}
export function outreachWalls(floor: Walls) {
  function wall(a: number[], b: number[], r = 0.079, full = true) {
    floor.add(
      outreach.at(...(a as [number, number])),
      outreach.at(...(b as [number, number])),
      r,
      full,
    );
  }
  function run(points: number[][], r?: number, full?: boolean) {
    for (let i = 1; i < points.length; i++)
      wall(points[i - 1], points[i], r, full);
  }
  run([
    [0.173, -7.555],
    [0.173, 5.316],
    [12.545, 5.32],
  ]);
  run([
    [0.173, 1.453],
    [9.485, 1.453],
    [9.485, 5.32],
  ]);
  run([
    [14.632, 5.32],
    [26.353, 5.32],
    [26.353, 5.019],
  ]);
  run([
    [26.353, 3.921],
    [26.353, 3.852],
    [27.065, 3.852],
    [27.065, 1.582],
  ]);
  run([
    [0.173, 13.603],
    [0.173, 8.553],
    [9.392, 8.553],
    [9.392, 8.83],
  ]);
  wall([9.392, 8.522], [12.545, 8.522]);
  wall([14.632, 8.522], [15.811, 8.522]);
  wall([0.173, 14.709], [0.173, 15.765]);
  wall([9.392, 9.936], [9.392, 21.317]);
  run([
    [0.173, 16.871],
    [0.173, 22.676],
    [9.392, 22.676],
    [9.392, 22.423],
  ]);
  run([
    [26.993, 8.522],
    [15.811, 8.522],
    [15.811, 22.676],
    [26.919, 22.676],
    [26.919, 8.522],
  ]);
  wall([8.206, 15.236], [9.163, 15.236], 0.184);
  for (const [x, z] of craftColumns) wall([x, z - 0.079], [x, z + 0.079], 0.36);
  wall([0.536, 10.178], [0.536, 12.85], 0.241, false);
  wall([0.536, 17.633], [0.536, 20.308], 0.241, false);
  wall([0.944, 8.989], [1.746, 8.989], 0.348, true);
  wall([0.944, 22.231], [1.811, 22.231], 0.344, true);
  wall([1.494, 10.159], [1.494, 10.562], 0.332, false);
  wall([1.494, 19.807], [1.494, 20.211], 0.332, false);
  for (const [x, a, b] of quietSpines)
    wall([x, a + 0.296], [x, b - 0.296], 0.315, false);
  for (const { x, z, span, c } of carrels) {
    const off = span / 2 - 0.317;
    wall([x, z - off], [x, z + off], 0.327, false);
    wall([c.x, c.z], [c.x, c.z], 0.255, false);
  }
  furnitureWalls(wall, [junior, senior, quiet]);
  for (const z of sofas)
    wall([40.317, z - 0.864], [40.317, z + 0.864], 0.394, false);
  wall([37.464, 23.116], [39.316, 23.116], 0.314, false);
  for (const { x, z, chairs } of cafeTables) {
    wall([x, z], [x, z], 0.48, false);
    for (const c of chairs) wall([c.x, c.z], [c.x, c.z], 0.242, false);
  }
}
