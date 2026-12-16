import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { CylinderGeometry, MeshStandardMaterial, Vector3 } from "three";
import { Build, textures as t } from "./build.ts";
import {
  display,
  diffuser,
  lectern,
  leg,
  projector,
  wallClock,
} from "./engineering-furniture.ts";
import { swivelChair } from "./lecture.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import {
  phyBanks,
  phyRooms,
  phySeats,
  pods,
  studyTables,
} from "./physics-teaching.ts";

const fixedShell = swivelChair();
const foot = 0x3a4043,
  silver = 0x9e9e9a,
  ivory = 0xdeddd6,
  maple = 0xaa7444;
const half = Math.PI * 0.5;
const counter = new MeshStandardMaterial({ color: 0xdfddd8, roughness: 0.478 });
const trim = new MeshStandardMaterial({ color: 0x5b5652, roughness: 0.422 });
const hexagon = new CylinderGeometry(0.312, 0.312, 0.031, 6).rotateY(
  Math.PI / 6,
);

function top(
  b: Build,
  outline: [number, number][],
  y: number,
  material = counter,
) {
  b.floor(outline, y + 0.757, material);
  b.floor(outline, y + 0.72, trim, [], true);
  const edges = outline.slice();
  let signed = 0;
  for (let i = 0; i < edges.length; i++) {
    const p = edges[i],
      q = edges[(i + 1) % edges.length];
    signed += p[0] * q[1] - p[1] * q[0];
  }
  if (signed > 0) edges.reverse();
  for (let i = 0; i < edges.length; i++)
    b.wall(edges[i], edges[(i + 1) % edges.length], y + 0.72, 0.037, trim);
}
function banks(b: Build, walls: Walls, id: string, y: number) {
  const west = id === "150";
  for (const { room, points } of phyBanks) {
    if (room !== id) continue;
    const offset = (
      x: number,
      z: number,
      a: number,
      d: number,
    ): [number, number] =>
      west ? [x + d, z] : [x + d * Math.sin(a), z + d * Math.cos(a)];
    const side = (d: number) =>
      points.map((pt) => offset(...(pt as [number, number, number]), d));
    const back = side(0.21),
      front = side(-0.274);
    top(b, [...back, ...front.reverse()], y);
    const legs =
      points.length > 2
        ? [0, Math.floor(points.length / 2), points.length - 1]
        : [0, 1];
    for (const k of legs) {
      const [x, z, a] = points[k];
      const direction = k === 0 ? 0.125 : k === points.length - 1 ? -0.125 : 0;
      leg(b, x + direction * Math.cos(a), y, z - direction * Math.sin(a), a);
    }
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i];
      const angle = -Math.atan2(v - z, u - x);
      const [a, c] = offset((x + u) * 0.5, (z + v) * 0.5, angle, -0.064);
      b.box(
        a,
        y + 0.593,
        c,
        Math.hypot(u - x, v - z) - 0.003,
        0.215,
        0.043,
        foot,
        angle,
      );
      if (i % 3 === 1 || points.length === 2) {
        b.box(a, y + 0.761, c, 0.174, 0.006, 0.081, 0x878782, angle);
        b.box(a, y + 0.766, c, 0.146, 0.006, 0.04, 0x424548, angle);
      }
    }
    const limits = side(0.216);
    const move = ([x, z]: [number, number], s: number): [number, number] => [
      x + (west ? 0 : s),
      z + (west ? s : 0),
    ];
    limits[0] = move(limits[0], 0.322);
    limits[limits.length - 1] = move(limits.at(-1)!, -0.322);
    for (let j = 1; j < limits.length; j++)
      walls.add(limits[j - 1], limits[j], 0.424, false);
  }
}
function fixed(b: Build, x: number, y: number, z: number, a: number) {
  const s = Math.sin(a),
    c = Math.cos(a);
  b.shape(fixedShell, x, y + 0.434, z, 1, 1, 1, 0x6f7377, a + Math.PI);
  b.box(x, y + 0.349, z, 0.079, 0.123, 0.078, foot, a);
  b.box(x + s * 0.267, y + 0.303, z + c * 0.267, 0.061, 0.063, 0.607, foot, a);
}
function loose(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  colour: number,
) {
  b.shape(chairShell, x, y, z, 1, 1, 1, colour, a);
  b.shape(chairSled, x, y, z, 1, 1, 1, silver, a, 0, 0, t.zinc);
}
function board(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  width: number,
  h: number,
  color = 0xd6d5d0,
) {
  const s = Math.sin(a),
    c = Math.cos(a);
  b.box(x, y, z, width + 0.051, h + 0.071, 0.07, silver, a);
  b.box(x + s * 0.039, y, z + c * 0.039, width, h, 0.014, color, a);
  b.box(
    x + s * 0.063,
    y - h * 0.5 - 0.013,
    z + c * 0.063,
    width + 0.009,
    0.032,
    0.103,
    foot,
    a,
  );
  for (const [d, colour] of [
    [-0.176, 0x2d3649],
    [-0.034, 0xc34835],
    [0.12, 0xdddcd7],
  ])
    b.box(
      x + d * c + s * 0.071,
      y - h * 0.5 + 0.019,
      z + c * 0.071 - d * s,
      0.097,
      0.02,
      0.022,
      colour,
      a,
    );
}
function teachingWall(b: Build, walls: Walls, id: string, y: number) {
  if (id === "145") {
    board(b, 135.926, y + 1.755, 103.318, 0, 5.013, 1.684, 0x35433e);
    b.box(135.925, y + 3.721, 103.497, 4.55, 0.185, 0.236, silver);
    b.box(135.925, y + 2.871, 103.499, 4.32, 1.553, 0.035, 0xe1e2dc);
    b.box(135.925, y + 2.085, 103.5, 4.408, 0.031, 0.046, 0x343435);
    wallClock(b, 131.711, y + 2.502, 103.657, 0.215);
    lectern(b, 133.354, y, 104.741, Math.PI);
    walls.rect(133.354, 104.741, 1.178, 0.693, false);
    projector(b, 135.841, y + 4.131, 111.335, Math.PI);
    // Exposed radiator casings follow the angled side walls of the room.
    for (const [x, z, a] of [
      [129.334, 108.644, Math.PI / 2 - 0.025],
      [142.676, 108.647, -Math.PI / 2 + 0.033],
    ]) {
      b.box(x, y + 0.281, z, 8.54, 0.548, 0.168, 0xd2c9b7, a);
      for (const h of [0.114, 0.151, 0.477])
        b.box(
          x + Math.sin(a) * 0.091,
          y + h,
          z,
          8.4,
          0.019,
          0.023,
          linerColour,
          a,
        );
      b.box(
        x + Math.sin(a) * 0.117,
        y + 2.76,
        z,
        0.416,
        0.827,
        0.117,
        ivory,
        a,
      );
      b.box(
        x + Math.sin(a) * 0.185,
        y + 2.76,
        z,
        0.357,
        0.774,
        0.03,
        ivory,
        a,
        0,
        0,
        t.sidelight,
      );
    }
  } else if (id === "150") {
    for (const z of [126.993, 130.411])
      board(b, 114.195, y + 1.541, z, half, 3.355, 1.197, 0x3c4542);
    b.box(114.26, y + 2.813, 129.436, 0.194, 0.131, 3.117, silver);
    lectern(b, 115.356, y, 131.521, -half);
    walls.rect(115.356, 131.521, 0.693, 1.182, false);
    wallClock(b, 114.223, y + 2.427, 125.617, half);
    projector(b, 120.25, y + 3.014, 128.911, -half);
  } else {
    for (const x of [169.246, 172.125, 174.983])
      board(b, x, y + 1.484, 132.918, 0, 2.793, 1.218);
    lectern(b, 175.432, y, 134.079, Math.PI);
    walls.rect(175.432, 134.079, 1.134, 0.687, false);
    wallClock(b, 168.262, y + 2.509, 132.897, 0);
    b.box(171.906, y + 2.787, 133.114, 3.317, 0.128, 0.16, ivory);
    projector(b, 172.462, y + 2.998, 138.842, Math.PI);
  }
}
const linerColour = 0x655e55;
function studio(b: Build, walls: Walls, y: number) {
  // Rounded maple ends, open centre raceway and cable hub, one display
  // per reconfigurable pod. Keep the south-east table off the doorway.
  for (const { side, x, z } of pods) {
    const nose = 1.677;
    const point = (u: number, v: number): [number, number] => [
      x + side * u,
      z + v,
    ];
    const end = [
      [-0.012, -0.737],
      [nose, -0.737],
      [1.961, -0.682],
      [2.209, -0.518],
      [2.347, -0.275],
      [2.384, 0],
      [2.347, 0.275],
      [2.209, 0.518],
      [1.961, 0.682],
      [nose, 0.737],
      [-0.012, 0.737],
    ].map(([u, v]) => point(u, v));
    top(b, end, y, t.wood);
    const a = side * half;
    b.box(x + side * 0.015, y + 1.464, z, 0.088, 0.559, 0.712, foot);
    for (const r of [-0.64, 0.64]) {
      b.box(
        x + side * 0.534,
        y + 0.771,
        z + r * 0.711,
        0.244,
        0.026,
        0.072,
        foot,
      );
      b.box(
        x + side * 1.866,
        y + 0.767,
        z + r * 0.596,
        0.171,
        0.021,
        0.109,
        0x36353a,
      );
    }
    display(b, x, y + 1.477, z, a, 1.474);
    b.box(
      x + 0.027 * side,
      y + 2.288,
      z,
      0.067,
      0.267,
      0.157,
      0x91d380,
      0,
      0,
      0,
      t.daylight,
    );
    b.box(x + 0.06 * side, y + 2.288, z, 0.071, 0.253, 0.131, 0x657461);
    b.box(x + side * 0.621, y + 0.761, z, 1.27, 0.009, 0.061, 0x25252a);
    b.box(x + side * 1.358, y + 0.844, z, 0.071, 0.177, 0.269, 0x303036);
    b.box(x + side * 1.405, y + 0.862, z, 0.023, 0.142, 0.24, 0x182032);
    b.box(x + side * 1.568, y + 0.769, z, 0.141, 0.023, 0.193, foot);
    b.box(x + side * 1.802, y + 0.692, z - 0.631, 0.254, 0.087, 0.078, ivory);
    for (const r of [0.337, 1.775]) {
      leg(b, x + side * r, y, z, 0, 0.892);
      b.box(x + side * r, y + 0.043, z, 0.117, 0.069, 0.914, foot);
    }
    walls.add(point(0.23, 0), point(1.923, 0), 0.745, false);
    for (const sign of [-1, 1])
      walls.add(
        point(0.546, sign * 0.98),
        point(1.471, sign * 0.98),
        0.228,
        false,
      );
    walls.add(point(2.473, -0.432), point(2.473, 0.432), 0.217, false);
  }
  // Acoustic hexagons form three asymmetric islands across the old brick
  // end wall. Their face orientation is taken from the renovated room view.
  b.box(
    160.282,
    y + 1.526,
    124.361,
    8.151,
    3.022,
    0.084,
    0x957d71,
    0,
    0,
    0,
    t.ironspot,
  );
  const cells = [
    [1],
    [0, 1, 2],
    [0, 1],
    [0, 1],
    [0, 2],
    [1],
    [0, 1],
    [0, 1, 2],
    [0, 1],
    [1, 2],
    [0, 1],
    [1],
    [0, 1, 2],
  ];
  for (let i = 0; i < cells.length; i++)
    for (const j of cells[i]) {
      const small = (j === 0 && (i === 4 || i === 8)) || (i === 12 && j === 2);
      const scale = small ? 0.677 : 1;
      b.shape(
        hexagon,
        157.114 + i * 0.524,
        y + 0.75 + j * 0.623 + (i % 2) * 0.312,
        124.298,
        scale,
        1,
        scale,
        j === 1 ? 0xc58f7a : 0xd3a592,
        0,
        half,
      );
    }
  // Splayed plaster reveals separate the displays from the roller blinds.
  for (const z of [110.984, 114.626, 118.268, 121.912]) {
    b.box(156.136, y + 1.519, z, 0.148, 3.003, 1.973, 0xdad4c8);
    b.box(156.227, y + 0.099, z, 0.066, 0.187, 1.974, 0x5a524e);
  }
  for (const z of [112.805, 116.447, 120.089]) {
    b.box(156.18, y + 2.416, z, 0.037, 1.157, 1.615, 0xc7c1b2);
    b.box(156.205, y + 1.838, z, 0.022, 0.022, 1.609, 0x65605c);
    b.box(156.245, y + 0.503, z, 0.337, 0.981, 1.605, 0xd1cec3);
    b.box(156.287, y + 0.984, z, 0.471, 0.056, 1.629, ivory);
  }
  board(b, 159.829, y + 1.508, 108.765, 0, 5.478, 1.184);
  wallClock(b, 157.219, y + 2.385, 108.798, 0);
  for (const x of [158.306, 160.919, 163.288]) {
    for (const z of [112.196, 116.593, 120.993])
      diffuser(b, x - 0.796, y + 3.009, z);
  }
  for (const z of [109.27, 113.018, 116.247, 119.808, 123.767]) {
    b.box(
      160.79,
      y + 2.985,
      z,
      4.979,
      0.038,
      0.054,
      0xfffffc,
      0,
      0,
      0,
      t.daylight,
    );
  }
}

function study(b: Build, walls: Walls, id: string, y: number) {
  for (const [name, x, z, w, d] of studyTables) {
    if (id !== name) continue;
    const metal = id === "151";
    const color = metal ? 0x555554 : maple;
    b.box(x, y + 0.733, z, w, 0.051, d, metal ? 0x98adaa : 0xc68e4e);
    b.box(x, y + 0.653, z, w - 0.133, 0.11, d - 0.121, color);
    for (const a of [-1, 1])
      for (const c of [-1, 1])
        b.box(
          x + a * (w / 2 - 0.095),
          y + 0.348,
          z + c * (d / 2 - 0.097),
          0.065,
          0.696,
          0.065,
          color,
        );
    walls.rect(x, z, w - 0.032, d + 0.821, false);
  }
  if (id === "153") {
    b.box(
      142.173,
      y + 1.799,
      127.752,
      1.961,
      3.591,
      0.063,
      0x9d7157,
      0,
      0,
      0,
      t.ironspot,
    );
    b.box(142.167, y + 0.981, 127.929, 1.494, 1.942, 0.301, 0x7d5537);
    for (const z of [129.348, 132.126]) {
      b.pole(137.217, y + 3.613, z, 0.196, 10.635, ivory, 0, 0, half);
      b.box(137.217, y + 3.331, z, 10.63, 0.068, 0.113, 0xbdb7ad);
    }
    for (const h of [0.338, 0.959, 1.578]) {
      b.box(142.167, y + h, 128.089, 1.321, 0.532, 0.035, 0x362b25);
      for (const a of [-0.344, 0, 0.344])
        b.box(142.167 + a, y + h, 128.108, 0.028, 0.539, 0.027, maple);
    }
    b.box(141.972, y + 2.416, 127.865, 1.359, 0.686, 0.11, foot);
    wallClock(b, 141.932, y + 2.549, 127.932, 0);
    board(b, 132.483, y + 1.503, 130.618, half, 2.138, 1.113);
    for (const x of [134.117, 136.827, 139.503, 142.197]) {
      b.box(x, y + 0.319, 133.294, 2.274, 0.539, 0.217, 0xcbbea8);
      diffuser(b, x, y + 3.622, 130.667);
    }
  } else {
    wallClock(b, 131.934, y + 2.486, 127.804, 0);
    board(b, 132.156, y + 1.379, 131.439, -half, 2.714, 1.115, 0x3b4344);
    diffuser(b, 128.345, y + 3.616, 130.876);
  }
}
function studyChair(
  b: Build,
  s: {
    x: number;
    z: number;
    y: number;
    angle: number;
    id: string;
    room: string;
    approach: number[] | undefined;
  },
  base: number,
) {
  const x = s.x,
    z = s.z;
  if (s.room === "151") {
    loose(b, x, base, z, s.angle, 0x6a3038);
    return;
  }
  const back = Math.cos(s.angle);
  b.box(x, base + 0.425, z, 0.472, 0.054, 0.439, 0x9c6233);
  for (const c of [-1, 1]) {
    b.box(
      x + c * 0.183,
      base + 0.21,
      z + back * 0.182,
      0.044,
      0.426,
      0.046,
      maple,
    );
    b.box(
      x + c * 0.182,
      base + 0.438,
      z - back * 0.183,
      0.047,
      0.876,
      0.053,
      maple,
    );
  }
  b.box(x, base + 0.818, z - back * 0.184, 0.409, 0.122, 0.049, maple);
  b.box(x, base + 0.644, z - back * 0.182, 0.367, 0.048, 0.031, maple);
}

export function physicsClassrooms(world: Pick<World, "walls" | "group">) {
  for (const {
    id,
    base: y,
    views,
    bounds: [l, n, r, s],
  } of phyRooms) {
    const b = new Build(Infinity);
    const walls = world.walls.between(y - 0.12, y + 0.716);
    if (id === "235") studio(b, walls, y);
    else if (id === "151" || id === "153") study(b, walls, id, y);
    else {
      banks(b, walls, id, y);
      teachingWall(b, walls, id, y);
    }
    for (const seat of phySeats) {
      if (seat.room !== id) continue;
      const { x, z, angle: a } = seat;
      if (id === "150" || id === "145") fixed(b, x, y, z, a);
      else if (id === "151" || id === "153") studyChair(b, seat, y);
      else loose(b, x, y, z, a, id === "235" ? 0x628e98 : 0x424a53);
      b.contact(x, z, 0.679, 0.791, y + 0.007, a);
    }
    const group = b.finish();
    group.name = "PHY " + id;
    group.userData = {
      range: id === "235" ? 25 : 22,
      eyeMin: id === "235" || id === "313" ? -0.21 : y - 0.42,
      eyeMax: y + 4.22,
      views,
      center: new Vector3((l + r) / 2, y + 1.32, (n + s) / 2),
    };
    for (const mesh of group.children) mesh.castShadow = false;
    world.group.add(group);
  }
}
