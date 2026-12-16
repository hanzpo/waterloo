import { Vector3 } from "three";
import { Build, textures as t, PI } from "./build.ts";
import { qSeminars, seminarSeats } from "./quantum-classrooms.ts";
import { chairShell, chairSled } from "./student-chair.ts";

const graphite = 0x2d3033,
  nickel = 0x959b9c,
  enamel = 0xe8e8dd,
  maple = 0xc79f72,
  ink = 0x181d23;

// 1506 and 1507 teach towards opposite faces of 1506A. The AV
// and storage doors take up both ends of these short writing walls.
function presentation(
  b: Build,
  r: (typeof qSeminars)[number],
  left: number,
  right: number,
  ceiling: number,
) {
  const mid = (left + right) / 2,
    span = right - left;
  b.box(mid, 1.572, 0.026, span, 1.418, 0.055, nickel);
  for (const dir of [-1, 1]) {
    b.box(
      mid + (dir * span) / 4,
      1.572,
      0.063,
      span / 2 - 0.039,
      1.362,
      0.024,
      0xe0e4dd,
    );
    b.box(
      mid + (dir * span) / 4,
      0.864,
      0.101,
      span / 2 - 0.061,
      0.032,
      0.103,
      nickel,
    );
  }
  b.box(left + 0.261, 0.902, 0.109, 0.149, 0.044, 0.069, graphite);
  b.box(right - 0.472, 0.896, 0.112, 0.137, 0.021, 0.021, 0x515d9c);
  b.box(right - 0.243, 0.896, 0.112, 0.133, 0.021, 0.021, 0x9a4437);
  const roll = Math.min(span - 0.13, 3.284);
  b.box(mid, 2.881, 0.113, roll + 0.087, 0.151, 0.212, enamel);
  b.box(mid, 2.799, 0.147, roll, 0.032, 0.071, ink);
  b.box(mid, 2.656, 0.151, roll - 0.041, 0.259, 0.017, 0xeae9e0);
  b.box(mid, 2.518, 0.15, roll, 0.031, 0.041, graphite);
  const station = r.name === "2501" ? 3.921 : 4.473;
  b.box(mid, ceiling - 0.214, station, 0.083, 0.428, 0.092, nickel);
  b.box(mid, ceiling - 0.461, station, 0.487, 0.143, 0.331, enamel);
  b.box(mid - 0.13, ceiling - 0.461, station - 0.167, 0.132, 0.094, 0.037, ink);
  b.box(
    mid - 0.13,
    ceiling - 0.461,
    station - 0.187,
    0.08,
    0.069,
    0.012,
    0x425d6f,
  );
  for (let i = 0; i < 6; i++)
    b.box(
      mid + 0.018 + 0.031 * i,
      ceiling - 0.461,
      station - 0.17,
      0.015,
      0.073,
      0.012,
      nickel,
    );
  const [u, v] = r.lectern;
  b.contact(u, v, 1.21, 1.1, 0.016);
  b.box(u, 0.077, v, 0.702, 0.143, 0.507, graphite);
  b.box(u, 0.569, v, 0.809, 0.864, 0.552, maple);
  b.box(u, 0.566, v + 0.276, 0.593, 0.702, 0.047, graphite);
  b.box(u, 0.693, v + 0.309, 0.281, 0.009, 0.036, nickel);
  b.box(u, 1.012, v, 0.93, 0.057, 0.704, graphite);
  b.box(u - 0.144, 1.072, v - 0.109, 0.211, 0.067, 0.162, ink);
  b.box(u - 0.144, 1.21, v - 0.058, 0.418, 0.278, 0.043, ink, 0, -0.507);
  b.box(
    u - 0.144,
    1.21 + 0.014,
    v - 0.034,
    0.386,
    0.244,
    0.016,
    0x394b56,
    0,
    -0.507,
  );
  b.box(u + 0.198, 1.078, v + 0.051, 0.179, 0.082, 0.187, ink, 0, -0.185);
  b.box(u + 0.198, 1.12, v + 0.039, 0.134, 0.017, 0.119, 0x80a0b1, 0, -0.185);
}

function westRoom(b: Build, r: (typeof qSeminars)[number], ceiling: number) {
  // Narrow leaves to 1501A/B in the corners opposite the entrance.
  for (const [u, v, a] of [
    [-4.911, 0.012, 0],
    [-5.069, r.depth - 0.007, PI],
  ]) {
    const box = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
    ) => b.box(u + x * Math.cos(a), y, v + z * Math.cos(a), w, h, d, c, a);
    box(0, 1.116, 0.011, 0.968, 2.239, 0.041, graphite);
    box(0, 1.093, 0.041, 0.897, 2.179, 0.028, maple);
    box(0.314, 1.007, 0.068, 0.063, 0.241, 0.03, graphite);
    box(0.267, 1.041, 0.095, 0.148, 0.031, 0.058, nickel);
    box(0, 0.139, 0.061, 0.875, 0.216, 0.017, nickel);
  }
  for (const x of [-4.112, 0, 4.112]) {
    b.box(x, ceiling - 0.084, 4.226, 0.169, 0.189, 8.402, 0xd7d6ce);
  }
  b.box(-0.54, 2.439, r.depth - 0.031, 3.778, 0.408, 0.066, 0xadaea8);
  for (const y of [2.305, 2.376, 2.447, 2.518, 2.589])
    b.box(-0.54, y, r.depth - 0.071, 3.647, 0.037, 0.02, 0x5d5e5a);
  presentation(b, r, -3.571, 2.091, ceiling);
}

function seminarFit(b: Build, r: (typeof qSeminars)[number], ceiling: number) {
  const { half, depth, rows, banks } = r;
  const upper = r.name === "2501",
    west = r.name === "1501";
  // Keep each opening and the two projecting columns free. The upper
  // room has an uninterrupted long wall and a door in the rear wall.
  const panels = west
    ? [
        [-1, 1.203, 7.441],
        [1, 1.876, 7.231],
      ]
    : upper
      ? [
          [-1, 1.961, 10.317],
          [1, 1.932, 10.317],
        ]
      : r.name === "1506"
        ? [
            [-1, 1.791, 12.38],
            [1, 3.871, 9.95],
          ]
        : [
            [-1, 2.647, 7.356],
            [-1, 8.637, 12.441],
            [1, 1.951, 12.712],
          ];
  for (const [side, a, c] of panels) {
    const count = Math.round((c - a) / 1.5);
    for (let i = 0; i < count; i++)
      b.box(
        side * (half - 0.029),
        2.056,
        a + ((c - a) * (i + 0.5)) / count,
        0.064,
        1.647,
        (c - a) / count - 0.026,
        0xc5c3b9,
      );
    b.box(
      side * (half - 0.017),
      0.066,
      (a + c) / 2,
      0.043,
      0.124,
      c - a,
      0x585955,
    );
  }
  if (!upper && !west) {
    b.box(0, 0.064, depth - 0.013, half * 2, 0.118, 0.032, 0x535454);
    b.box(0, 2.314, depth - 0.025, 4.187, 0.492, 0.064, 0xabaea9);
    for (const dy of [-0.159, -0.08, 0, 0.08, 0.159])
      b.box(0, 2.314 + dy, depth - 0.061, 4.083, 0.034, 0.027, 0x525451);
  }
  const runs = west
    ? [1.455, 4.191, 6.927]
    : upper
      ? [1.537, 4.19, 6.843, 9.496]
      : [1.73, 4.848, 7.966, 11.084];
  const centres = west
    ? [-3.201, -1.038, 1.038, 3.201]
    : upper
      ? [-2.481, 0, 2.481]
      : [-2.211, 0, 2.211];
  for (const u of centres) {
    for (const v of runs) {
      b.box(u, ceiling - 0.022, v, 0.324, 0.051, 1.866, nickel);
      b.box(u, ceiling - 0.053, v, 0.276, 0.014, 1.818, enamel, 0, 0, 0, t.lit);
    }
  }
  for (const v of rows)
    for (const [a, c] of banks) {
      const u = (a + c) / 2;
      b.contact(u, v + 0.162, c - a + 0.663, 1.311, 0.014);
      if (west) {
        for (const dir of [-1, 1]) {
          const x = u + dir * (c - a) * 0.25;
          b.box(x, 0.728, v, (c - a) * 0.5 - 0.021, 0.036, 0.568, 0xe1d7c2);
          b.box(
            x,
            0.688,
            v - 0.068,
            (c - a) * 0.5 - 0.082,
            0.047,
            0.075,
            graphite,
          );
          for (const s of [-1, 1]) {
            const p = x + 0.659 * s;
            b.box(p, 0.376, v - 0.063, 0.047, 0.652, 0.077, nickel);
            b.box(p, 0.071, v, 0.054, 0.059, 0.529, graphite);
            for (const k of [-1, 1])
              b.box(p, 0.032, v + 0.222 * k, 0.039, 0.061, 0.058, graphite);
          }
        }
        continue;
      }
      b.box(u, 0.728, v, c - a, 0.036, 0.568, maple);
      b.box(u, 0.687, v - 0.081, c - a - 0.196, 0.053, 0.072, graphite);
      for (const end of [a + 0.127, c - 0.127]) {
        b.box(end, 0.383, v - 0.081, 0.061, 0.649, 0.067, nickel);
        b.box(end, 0.041, v - 0.015, 0.061, 0.063, 0.507, graphite);
      }
    }
  const shell = upper ? 0x434953 : 0x333b41;
  for (const seat of seminarSeats(r)) {
    const [u, v] = r.frame.local(seat.x, seat.z);
    // chairShell and chairSled face +Z in their native frame.
    const facing = seat.angle - r.frame.angle;
    b.shape(chairShell, u, 0.006, v, 1, 1, 1, shell, facing);
    b.shape(chairSled, u, 0.006, v, 1, 1, 1, nickel, facing, 0, 0, t.zinc);
  }
}

export function classrooms(world: Build) {
  for (const r of qSeminars) {
    const b = new Build(96);
    // Room-local coordinates straddle zero. A single furniture batch per
    // material is enough for the whole room.
    b.key = () => "";
    const ceiling = r.name === "2501" ? 3.753 : 3.711;
    if (r.name === "1501") westRoom(b, r, ceiling);
    if (r.name === "1506") presentation(b, r, -2.428, 1.227, ceiling);
    if (r.name === "1507") presentation(b, r, -1.227, 2.428, ceiling);
    if (r.name === "2501") presentation(b, r, -3.488, 2.729, ceiling);
    seminarFit(b, r, ceiling);
    const group = b.finish(),
      [x, z] = r.frame.point(0, 0),
      [cx, cz] = r.frame.point(0, r.depth / 2),
      y = r.y + world.datum;
    group.position.set(x, y, z);
    group.rotation.y = r.frame.angle;
    group.userData.center = new Vector3(cx, y + 1.314, cz);
    group.userData.range = 22;
    group.userData.eyeMin = y - 0.17;
    group.userData.eyeMax = y + ceiling + 0.21;
    group.userData.views =
      r.name === "1501"
        ? [
            [3.987, -31.667, 17.111, -19.047],
            [-9, -46, 31.701, -26],
          ]
        : r.name === "2501"
          ? [
              [3.1, -31.1, 14.4, -15.4],
              [-10, -46, 36, -26],
            ]
          : [
              r.name === "1506"
                ? [3, -18.1, 19.4, -7.1]
                : [19.6, -18.1, 36.4, -7.1],
              [-2, -10.9, 42, -3.2],
            ];
    group.name = "QNC " + r.name;
    for (const mesh of group.children) mesh.castShadow = false;
    world.group.add(group);
    const north = r.frame.angle === PI;
    const sx =
      r.name === "1501"
        ? 6.585
        : north
          ? 10.349
          : r.name === "1506"
            ? 16.048
            : 24.007;
    world.sign(
      sx,
      r.y + 1.554,
      north ? -28.533 : -8.83,
      0.668,
      0.282,
      north ? PI : 0,
      r.name,
    );
    world.box(
      sx,
      r.y + 1.39,
      north ? -28.531 : -8.832,
      0.667,
      0.032,
      0.015,
      0xf6c92c,
    );
    world.sign(
      (r.entry[0] + r.entry[1]) / 2,
      r.y + 2.379,
      north ? -28.296 : -9.031,
      0.462,
      0.216,
      north ? 0 : PI,
      "EXIT",
      "#287042",
    );
  }
}
