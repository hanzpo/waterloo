import type { Build } from "./build.ts";
import { PI } from "./build.ts";
import { taskLight, partition, desk, chalk, frame } from "./student-room.ts";
import { plaque } from "./student-lower-room.ts";
import { fixedRoom, header } from "./student-upper-room.ts";
import { whiteboard } from "./student-study.ts";

const side = PI / 2;
const height = 2.492;

// The two large rooms have their doors in the end of the same partition.
// The narrow trio around the corner faces 3907 instead of 3906.
export function northStudyRooms(b: Build) {
  function wall(x: number, z: number, u: number, v: number, tint = chalk) {
    partition(b, [x, z], [u, v], height, tint);
  }
  const a = header(b, "3221", height),
    c = header(b, "3223", height);
  partition(b, a.right, c.left, height);
  partition(b, a.left, [-37.142, -81.966], height);
  partition(b, c.right, [-37.142, -89.418], height);
  wall(-37.142, -81.966, -39.943, -81.966);
  wall(-39.943, -81.966, -39.943, -76.26);
  wall(-45.069, -76.26, -45.069, -83.818);
  // Keep the 3221 view over the glazed portion of the PAC return.
  b.box(-42.506, 0.145, -76.346, 5.137, 0.29, 0.222, 0x95938b);
  b.box(-42.511, 0.319, -76.416, 5.121, 0.047, 0.316, 0xd8d2c2);
  for (const u of [-44.948, -43.3, -41.656, -40.012])
    b.box(u, 1.173, -76.271, 0.058, 1.811, 0.148, frame);
  wall(-45.069, -83.818, -44.857, -83.818);
  wall(-42.357, -83.818, -37.142, -83.818);
  // Park the unequal-width folding leaves behind the mullion at 3223B.
  b.box(-43.613, 2.348, -83.818, 2.529, 0.289, 0.157, chalk);
  b.box(-43.613, 2.193, -83.818, 2.53, 0.042, 0.101, frame);
  for (const u of [-44.812, -42.388]) {
    b.box(u, 1.093, -83.818, 0.063, 2.192, 0.159, frame);
    b.box(u, 1.09, -83.414, 0.052, 2.161, 0.788, 0xc39268);
    b.walls.add([u, -83.818], [u, -83.035], 0.038);
  }
  wall(-49.323, -82.703, -48.66, -82.703);
  fixedRoom(b, -48.166, -82.703, PI, "3223B", "", 0xc19264, 0.988, height);
  wall(-47.672, -82.703, -45.069, -82.703);
  wall(-49.322, -82.703, -49.322, -89.422);
  wall(-49.322, -89.422, -48.07, -89.422);
  fixedRoom(b, -47.486, -89.422, 0, "3223C", "", 0xc19264, 1.168, height);
  wall(-46.902, -89.422, -37.129, -89.422);
  plaque(b, -37.039, 1.47, -82.447, side, "3221", "Study room");
  plaque(b, -37.039, 1.47, -85.156, side, "3223", "Study room");
  whiteboard(b, -45.0, -79.344, side, 2.717);
  whiteboard(b, -49.232, -86.304, side, 2.572);
  whiteboard(b, -39.984, -89.342, 0, 2.577);
  desk(b, -42.375, -79.238, 3.202, side, 4, 0xcda879);
  desk(b, -45.664, -86.659, 3.137, 0, 4, 0xd8bd94);
  desk(b, -40.943, -86.659, 3.157, 0, 4, 0xd8bd94);

  const first = header(b, "3229", height),
    second = header(b, "3231", height),
    third = header(b, "3233", height);
  partition(b, first.left, [-40.273, -93.038], height);
  partition(b, first.right, [-37.142, -93.038], height);
  partition(b, second.right, [-40.273, -93.038], height);
  partition(b, second.left, [-43.401, -93.038], height);
  partition(b, third.left, [-46.544, -93.038], height);
  partition(b, third.right, [-43.401, -93.038], height);
  for (const x of [-46.544, -43.401, -40.273, -37.142])
    wall(x, -89.485, x, -93.038);
  for (const [x, n] of [
    [-38.258, "3229"],
    [-42.315, "3231"],
    [-44.359, "3233"],
  ] satisfies [number, string][]) {
    plaque(b, x, 1.471, -93.127, PI, n, "Study room");
    desk(b, x, -91.145, 1.392, side, 2, 0xdac5ae);
    whiteboard(b, x, -89.506, PI, 1.52);
    taskLight(b, x, 2.336, -91.146, 1.579, side);
  }
  // Service doors around both bends. No public path into these rooms.
  wall(-46.548, -93.047, -47.699, -93.047);
  wall(-47.699, -93.047, -47.699, -96.235);
  fixedRoom(b, -47.699, -96.754, side, "3241", "", 0xdaaf82, 1.038, height);
  fixedRoom(
    b,
    -47.699,
    -97.882,
    side,
    "3243",
    "",
    0xdaaf82,
    0.988,
    height,
    true,
  );
  wall(-47.699, -97.276, -47.699, -97.389);
  wall(-47.699, -98.376, -47.699, -100.059);
  wall(-47.699, -100.059, -51.323, -100.059);
  fixedRoom(b, -51.896, -100.059, 0, "3249", "", 0xdaaf82, 1.147, height);
  wall(-52.469, -100.059, -54.782, -100.059);
  wall(-54.782, -100.059, -54.782, -97.129);
  wall(-54.782, -97.129, -47.721, -97.129);
  b.pole(-47.197, 1.235, -96.76, 0.563, 2.485, 0xd2cdc0);
  b.walls.add([-47.197, -96.76], [-47.197, -96.76], 0.282);
  for (const [x, z] of [
    [-42.508, -77.732],
    [-42.508, -80.591],
    [-47.411, -84.587],
    [-43.432, -84.587],
    [-39.447, -84.587],
    [-47.411, -87.929],
    [-43.432, -87.929],
    [-39.447, -87.929],
    [-35.434, -84.026],
    [-35.434, -87.781],
    [-35.434, -91.543],
    [-37.783, -94.88],
    [-41.368, -94.88],
    [-44.966, -94.88],
  ])
    taskLight(b, x, 2.337, z, 2.249, z < -93 ? 0 : side);
}
