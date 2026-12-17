import type { Seminar } from "./environment-three-seating.ts";
import { Vector3, MeshStandardMaterial } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { ev3Floors } from "./environment-three-plan.ts";
import {
  hallRows,
  pitches,
  rise,
  seminars,
} from "./environment-three-seating.ts";
import { swivelChair } from "./lecture.ts";
import { chairShell } from "./student-chair.ts";
import { deskChair } from "./mc-teaching.ts";
import { floorWalls } from "./plan.ts";
const [g] = ev3Floors;
const shell = swivelChair();
shell.userData.furnitureLod = chairShell.userData.furnitureLod
  .clone()
  .rotateY(PI)
  .translate(0, -0.432, 0);
const steel = 0x323335,
  grey = 0x847f76,
  ink = 0x232728,
  white = 0xecece7;
function theatreFloor(b: Build) {
  // Sweep the risers around the chair rows using the same shallow arc
  // as the swing brackets. The two edge strips carry the stepped aisles.
  const stations = [
    284.741, 285.436, 286.683, 288.016, 289.423, 290.947, 292.471, 293.877,
    295.211, 296.456, 297.061,
  ];
  const carpet = t.broadloom.clone();
  carpet.color.set(0xb2aa99);
  const curve = (i: number, z: number) =>
    -84.88 + 1.1555 * i + 0.02668 * (z - 290.947) ** 2;
  const a = (i: number, z: number) => (i === 0 ? -85.513 : curve(i, z));

  for (let i = 0; i < 10; i++) {
    const h = i * rise;
    const points = stations.map((z) => [a(i, z), z]);
    const rear = stations.map((z) => [i === 9 ? -69.931 : a(i + 1, z), z]);
    b.floor([...points, ...rear.reverse()], h + 0.008, carpet);
    if (i === 0) continue;
    for (let k = 1; k < points.length; k++) {
      const u = points[k - 1],
        v = points[k];
      b.line(u, v, h - 0.052, 0.031, rise + 0.003, grey);
      if (k === 1 || k === 2 || k === 9 || k === 10)
        b.line(u, v, h + 0.008, 0.047, 0.011, 0xbbbab3);
    }
  }
  // The short return behind the top row protects the level passage
  // to the paired doors. It stops before the lower group of clear desks.
  b.box(-78.666, 0.951, 297.081, 6.463, 1.892, 0.103, 0xdad6c9);
  b.box(-78.666, 1.921, 297.081, 6.485, 0.059, 0.152, 0x675343);
  b.box(-82.517, 0.305, 296.417, 0.067, 0.58, 1.228, 0xc4bcac);
  b.box(-82.517, 0.603, 296.417, 0.104, 0.053, 1.253, 0x614c41);
  b.box(-70.211, 0.514, 291.185, 0.576, 1.057, 11.792, 0xdad5c8);
}
function presenter(b: Build, w: number, wide = false) {
  // One low mobile rack, recessed toe and an articulated display.
  b.box(-0.079, 0.44, 0.019, w - 0.046, 0.854, 0.581, 0x94836d);
  b.box(-0.079, 0.453, 0.315, w - 0.166, 0.701, 0.021, 0x222931);
  b.box(-0.079, 0.899, 0, w, 0.061, 0.715, 0x433a34);
  b.box(0.058, 0.965, 0.032, 0.089, 0.242, 0.091, steel);
  b.box(0.058, 1.204, 0.031, 0.547, 0.337, 0.044, ink, 0, -0.192);
  b.box(0.058, 1.207, 0.008, 0.49, 0.287, 0.012, 0x424a51, 0, -0.192);
  b.box(-0.028, 0.952, -0.211, 0.412, 0.031, 0.131, ink, 0, 0.092);
  if (wide) b.box(0.807, 0.728, 0, 0.59, 0.035, 0.571, 0xc6b79b);
}
const whiteLaminate = new MeshStandardMaterial({
  color: 0xb3aea4,
  roughness: 0.561,
});
const deskBand = new MeshStandardMaterial({
  color: 0x645d54,
  roughness: 0.715,
});
function tabletop(b: Build, i: number, y: number, n: number) {
  // The front and rear edges of a table are continuous arcs. Keep the
  // joints coincident as the tangent turns through the seat brackets.
  const point = (j: number, d: number, h: number): [number, number, number] => {
    const z = -5.204 + 0.6995 * j;
    return [pitches[i] + 0.02668 * z * z + d, y + h, 290.947 + z];
  };
  const uv = [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 0],
  ];
  const board = (
    a: [number, number, number],
    d: [number, number, number],
    c: [number, number, number],
    r: [number, number, number],
    m: MeshStandardMaterial,
  ) => b.face([a, d, c, r], m, uv);
  let prev!: [number, number, number][];
  for (let j = 0; j <= n; j++) {
    const row = [
      point(j, -0.741, 0.746),
      point(j, -0.194, 0.746),
      point(j, -0.194, 0.691),
      point(j, -0.741, 0.691),
    ];
    if (j === 0)
      board(
        ...(row as [
          [number, number, number],
          [number, number, number],
          [number, number, number],
          [number, number, number],
        ]),
        deskBand,
      );
    else {
      for (let k = 0; k < 4; k++) {
        const edge = (k + 1) % 4;
        board(
          prev[k],
          row[k],
          row[edge],
          prev[edge],
          k === 0 ? whiteLaminate : deskBand,
        );
      }
    }
    if (j === n)
      board(
        ...(row.slice().reverse() as [
          [number, number, number],
          [number, number, number],
          [number, number, number],
          [number, number, number],
        ]),
        deskBand,
      );
    prev = row;
  }
}
function lecture(b: Build) {
  const group = new Build(Infinity);
  const local = group.raised(g);
  theatreFloor(local);
  // The swivel bracket turns with its own seat. Shared instances keep
  // the mould, under-slung rail and base legs in three draw groups.
  for (const { i, chairs } of hallRows) {
    const y = i * rise;
    tabletop(local, i, y, chairs.length);
    for (const [k, c] of chairs.entries()) {
      const rx = c.angle + PI,
        s = Math.sin(rx),
        a = Math.cos(rx);
      group.shape(shell, c.x, c.y - 0.033, c.z, 1, 1, 1, 0x292929, rx);
      local.box(
        c.x - s * 0.136,
        y + 0.283,
        c.z - a * 0.136,
        0.077,
        0.063,
        0.433,
        steel,
        rx,
      );
      local.box(c.x, y + 0.364, c.z, 0.082, 0.148, 0.086, steel, rx);
      // Grey laminate fixed desktops in two- and three-place sections.
      if (k % 3 === 0) {
        const mid = chairs[k + 1],
          r = mid.angle + PI;
        const sx = Math.sin(r),
          cz = Math.cos(r);
        const cx = mid.x - sx * 0.465,
          az = mid.z - cz * 0.465;
        local.box(cx, y + 0.648, az, 1.903, 0.071, 0.059, steel, r);
        for (const sign of [-1, 1]) {
          const x = cx + cz * 0.904 * sign,
            z = az - sx * 0.904 * sign;
          local.box(x, y + 0.358, z, 0.061, 0.703, 0.196, steel, r);
          local.box(x, y + 0.03, z, 0.125, 0.039, 0.299, steel, r);
        }
      }
    }
  }
  // Three clear workstation places at each end of the southern aisle.
  for (const [i, x, z, a] of [
    [0, -83.09, 295.977, 0],
    [9, -72.535, 294.765, -0.221],
  ]) {
    const y = i * rise;
    local.box(x, y + 0.754, z, 0.516, 0.051, 2.319, 0xcac3b4, a);
    for (const s of [-1, 1])
      local.box(
        x + Math.sin(a) * s * 1.017,
        y + 0.369,
        z + Math.cos(a) * s * 1.017,
        0.127,
        0.719,
        0.056,
        steel,
        a,
      );
  }
  // The atrium side is green. On the reverse the projection wall
  // is warm off-white, with a long rail shared by the two screens.
  local.box(-85.528, 1.695, 292.312, 0.052, 3.357, 15.527, 0xd6d2c6);
  local.box(-85.462, 0.928, 290.772, 0.122, 0.053, 9.654, steel);
  local.box(-85.482, 0.081, 292.343, 0.071, 0.137, 15.526, 0x7e786e);
  for (const z of [286.201, 290.868, 295.54]) {
    local.box(-85.243, 2.724, z, 0.286, 0.386, 0.242, ink, 0, 0, -0.151);
    local.box(-85.249, 2.288, z, 0.076, 0.125, 0.117, grey);
  }
  for (const z of [288.567, 293.116]) {
    local.box(-85.451, 1.968, z, 0.073, 2.212, 3.648, 0x3c4040);
    local.box(-85.401, 1.976, z, 0.029, 2.085, 3.541, white);
    local.box(-85.381, 3.109, z, 0.169, 0.105, 3.798, 0x7e7d76);
    local.box(-81.251, 3.127, z, 0.061, 0.461, 0.063, steel);
    local.box(-81.251, 2.816, z, 0.406, 0.173, 0.437, white);
    local.pole(-81.456, 2.808, z - 0.084, 0.084, 0.053, steel, 0, 0, PI / 2);
    local.box(-81.253, 2.921, z, 0.52, 0.051, 0.569, grey);
    local.tube([-81.032, 2.817, z], [-81.178, 3.01, z], 0.025, steel);
    local.tube([-81.178, 3.01, z], [-81.18, 3.382, z], 0.021, steel);
  }
  const lectern = new Build(Infinity);
  presenter(lectern, 1.065, true);
  const lect = lectern.finish();
  lect.position.set(-84.973, g, 292.461);
  lect.rotation.y = PI / 2;
  group.group.add(lect);
  for (const x of [-84.396, -81.438, -78.489, -75.544, -72.583])
    for (const z of [286.78, 290.982, 295.113]) {
      group.box(x, 0.342, z, 0.309, 0.087, 3.321, 0xb9b9b0);
      group.box(x, 0.297, z, 0.232, 0.016, 3.213, 0xf7f6ef, 0, 0, 0, t.lit);
      for (const s of [-1, 1])
        group.box(x, 0.49, z + 1.218 * s, 0.022, 0.234, 0.024, grey);
    }
  const room = group.finish();
  room.name = "EV3 1408";
  Object.assign(room.userData, {
    center: new Vector3(-78.16, g + 1.57, 292.081),
    range: 28.4,
    eyeMin: g - 0.37,
    eyeMax: 1.037,
  });
  b.group.add(room);
}
function seminar(b: Build, r: Seminar) {
  const { frame, id, y, depth } = r;
  const w = floorWalls(b.walls.between(y - 0.154, y + 1.423), frame);
  const room = new Build(Infinity);
  // Individual wheeled tables with a cross-foot at each end. Keep
  // the centre and both end approaches outside the table colliders.
  for (const { u, v, w: width, chairs } of r.tables) {
    room.box(u, 0.738, v, width, 0.041, 0.487, 0xd7c4a1);
    room.box(u, 0.702, v, width - 0.03, 0.033, 0.461, 0x514f49);
    for (const sign of [-1, 1]) {
      const x = u + sign * (width / 2 - 0.165);
      room.box(x, 0.382, v, 0.063, 0.668, 0.059, steel);
      room.box(x, 0.052, v, 0.074, 0.063, 0.488, steel);
    }
    for (const c of chairs) deskChair(room, c.u, c.v, true);
    w.rect(u, v + 0.234, width, 0.948, false);
  }
  // The front wall and door vary from one room to the next. The west
  // partition of 4408 also encloses the service core on the opposite side.
  const wide = id > 3410,
    board = wide ? 4.842 : 3.514;
  room.box(0, 1.512, 0.013, board + 0.106, 1.296, 0.042, grey);
  room.box(0, 1.522, 0.044, board, 1.207, 0.033, white);
  room.box(0, 0.865, 0.06, board + 0.082, 0.034, 0.139, 0x90908d);
  room.box(0, 2.73, 0.114, 2.83, 0.136, 0.163, grey);
  for (const [i, tint] of [0x225581, 0x8a3030, 0x284035].entries())
    room.box(-0.864 + i * 0.163, 0.907, 0.095, 0.116, 0.024, 0.021, tint);
  room.box(1.238, 0.912, 0.073, 0.247, 0.059, 0.084, 0x303135);
  room.box(-board * 0.41, 0.39, 0.023, 0.212, 0.137, 0.057, 0x858987);
  room.box(-board * 0.41, 0.39, 0.058, 0.177, 0.099, 0.019, 0x595b5b);
  // A tray return and wall plate remain visible behind the lecturer.
  room.box(0, 2.662, 0.189, 2.726, 0.031, 0.047, 0x424340);
  room.box(0, 3.283, 2.584, 0.348, 0.16, 0.263, white);
  room.box(0, 3.553, 2.584, 0.041, 0.409, 0.051, grey);
  room.pole(-0.081, 3.269, 2.451, 0.073, 0.041, ink, PI / 2, 0, 0);
  room.box(0, 3.366, 2.584, 0.41, 0.039, 0.308, grey);
  const stand = new Build(Infinity);
  presenter(stand, 0.869);
  const p = stand.finish();
  p.position.set(wide ? 2.719 : 1.873, 0, 0.553);
  room.group.add(p);
  w.rect(wide ? 2.694 : 1.845, 0.531, 0.918, 0.673, false);
  const mesh = room.finish(),
    [x, z] = frame.point(0, 0),
    [cx, cz] = frame.point(0, depth / 2);
  mesh.name = "EV3 " + id;
  mesh.rotation.y = frame.angle;
  mesh.position.set(x, y, z);
  Object.assign(mesh.userData, {
    center: new Vector3(cx, y + 1.541, cz),
    range: wide ? 21 : 16,
    eyeMin: y - 0.243,
    eyeMax: y + 4.431,
  });
  b.group.add(mesh);
}
function fittedLights(b: Build) {
  for (const [y, xs, zs] of [
    [9.998, [-83.867, -80.333], [286.182, 289.389, 292.822, 296.041]],
    [9.998, [-76.074, -72.146], [286.464, 290.515, 294.672]],
    [15.004, [-83.671, -79.953, -75.544, -71.956], [286.381, 290.305, 294.403]],
    [9.998, [-103.532], [287.515, 291.233, 340.693, 344.339]],
    [15.004, [-104.058, -99.87, -95.687, -91.507, -87.339], [286.522]],
    [9.998, [-98.003], [290.521, 295.251]],
    [15.004, [-98.191], [289.411, 292.634, 295.951]],
    [9.998, [-86.942], [289.915, 294.706]],
    [15.004, [-86.942], [289.915, 294.706]],
  ] satisfies [number, number[], number[]][])
    for (const x of xs)
      for (const z of zs) {
        b.box(x, y - 0.074, z, 1.332, 0.053, 0.389, 0x808787);
        b.box(x, y - 0.103, z, 1.266, 0.014, 0.344, 0xfff6e6, 0, 0, 0, t.lit);
      }
}
export function teaching(b: Build) {
  lecture(b);
  for (const r of seminars) seminar(b, r);
  fittedLights(b);
}
