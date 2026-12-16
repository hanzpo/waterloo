// Wall returns around the two distinct central islands on MC 01.
import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import type { classDoor } from "./mc-classrooms.ts";
import { first as floor, firstTeachingDoors } from "./mc-classrooms.ts";
import { PI, textures as t } from "./build.ts";

// Stop the corridor terrazzo under the frames. In 1085 both swing
// recesses belong to the hall and the shaft sits outside the room.
export const firstClassFinishes = [
  [
    [41.475, -125.958],
    [54.284, -125.958],
    [54.284, -115.6075],
    [41.475, -115.6075],
  ],
  [
    [54.563, -92.862],
    [72.582, -92.862],
    [72.582, -82.662],
    [69.823, -82.662],
    [69.823, -79.594],
    [69.278, -79.594],
    [69.278, -80.424],
    [66.723, -80.424],
    [66.723, -79.594],
    [60.447, -79.594],
    [60.447, -80.424],
    [57.893, -80.424],
    [57.893, -79.594],
    [54.563, -79.594],
  ],
];

export function firstClasses(b: Build, walls: Walls) {
  const room = b.raised(floor);
  const polished = t.terrazzo.clone();
  polished.color.setRGB(1.902, 2.91, 3.749);
  polished.roughness = 0.431;
  polished.userData.scale = 1.219;
  for (const plate of firstClassFinishes) room.floor(plate, 0, polished);
  const top = 2.322 - floor,
    trim = 0x484743,
    paint = 0xe4ded1;
  function wall(a: number, z: number, d: number, v: number, w = 0.15) {
    walls.add([a, z], [d, v], w * 0.5);
    room.line([a, z], [d, v], top * 0.5, w, top, paint);
    room.line([a, z], [d, v], 0.056, w + 0.019, 0.112, trim);
  }
  const across = (a: number, d: number, z: number, w: number) =>
    wall(a, z, d, z, w);
  const along = (x: number, z: number, v: number, w: number) =>
    wall(x, z, x, v, w);

  // 1056. The steel doors have opposite hands. Short column cheeks
  // extend up to 580 mm into 1097 on the corridor side of each leaf.
  along(41.475, -126.024, -115.547, 0.082);
  along(54.284, -126.024, -115.55, 0.154);
  across(41.516, 54.207, -115.6075, 0.105);
  for (const [l, r] of [
    [41.516, 46.014],
    [47.087, 52.589],
    [53.645, 54.207],
  ])
    across(l, r, -125.958, 0.136);
  for (const [l, r] of [
    [41.422, 45.758],
    [47.342, 52.367],
    [53.849, 54.361],
  ])
    across(l, r, -126.317, 0.582);

  // 1085. The two pairs swing into separate inset alcoves, with a short
  // blank wall between them. Both square columns stand free of the wall.
  along(54.563, -92.933, -79.52, 0.17);
  along(72.582, -92.933, -79.52, 0.17);
  across(54.648, 72.497, -92.862, 0.148);
  for (const [l, r] of [
    [54.648, 57.96],
    [60.37, 66.8],
    [69.193, 72.497],
  ])
    across(l, r, -79.594, 0.148);
  for (const x of [57.893, 60.447, 66.723, 69.278])
    along(x, -80.487, -79.65, 0.155);
  for (const [l, r] of [
    [57.96, 58.156],
    [60.183, 60.37],
    [66.8, 66.996],
    [69.005, 69.755],
  ])
    across(l, r, -80.424, 0.148);
  // Return around the shaft at the east corner.
  along(69.823, -82.735, -79.655, 0.136);
  across(69.884, 72.497, -82.662, 0.149);
  for (const x of [60.464, 66.681]) {
    room.box(x, top * 0.5, -82.38, 0.664, top, 0.563, 0xd8d2c4);
    room.box(x, 0.072, -82.38, 0.681, 0.144, 0.586, trim);
    walls.rect(x, -82.38, 0.664, 0.563);
  }
  room.box(63.621, 1.058, -79.891, 1.211, 2.117, 0.447, 0xbebcb5);
  room.box(63.621, 1.071, -80.126, 1.094, 1.98, 0.034, 0x918d86);
  walls.rect(63.621, -79.891, 1.211, 0.447);

  classroomHeads(room, firstTeachingDoors, top, paint);
}

export function classroomHeads(
  room: Build,
  doors: any[],
  top: number,
  paint: number,
) {
  for (const d of doors) {
    const cap = top - 2.266;
    const a = d.angle,
      s = Math.cos(a);
    room.box(
      d.x as number,
      2.266 + cap / 2,
      d.z as number,
      d.width,
      cap,
      0.138,
      paint,
    );
    room.box(
      d.x as number,
      2.436,
      (d.z as number) - 0.106 * s,
      0.422,
      0.217,
      0.091,
      0x494744,
    );
    room.sign(
      d.x as number,
      2.436,
      (d.z as number) - 0.158 * s,
      0.401,
      0.185,
      (a as number) + PI,
      "EXIT",
      "#8b2023",
      "#fff2dd",
    );
    room.box(
      d.x as number,
      2.466,
      (d.z as number) + 0.086 * s,
      0.546,
      0.214,
      0.044,
      0xb4aea4,
      0,
      0,
      0,
      t.zinc,
    );
    room.sign(
      d.x as number,
      2.466,
      (d.z as number) + 0.113 * s,
      0.522,
      0.193,
      a as number,
      "MC  " + d.classroom,
      "#292a29",
    );
  }
}
