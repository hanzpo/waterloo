import type { Build } from "./build.ts";
import { acousticTile } from "./acoustic.ts";
import * as T from "three";
import { PI, canvas } from "./build.ts";
import { maple } from "./door-panels.ts";
import { limestone, plaque } from "./student-lower-room.ts";
import { galleryStation as at } from "./student-arcs.ts";
import { partition, chalk, taskLight } from "./student-room.ts";
import { fixedRoom, glassBay, header } from "./student-upper-room.ts";

const east = PI / 2;
const ledge = 0xbebeb5;
const tall = 3.774;
const mapleFace = 0xdba97c;

function officeSide(b: Build) {
  // 3501 steps in at the lift, turns past the Ombuds offices and
  // continues along the jogged frontage of Student Services.
  const west = (x: number, v: number, w: number) =>
    partition(b, [x, v], [x, w], tall);
  const door = (x: number, v: number, room: string) =>
    fixedRoom(b, x, v, east, room, "", 0xb58159, 0.989, tall);
  partition(b, [-19.112, -35.582], [-18.514, -35.582], tall);
  fixedRoom(b, -18.02, -35.582, 0, "3804", "", 0x969997, 0.989, tall);
  partition(b, [-17.525, -35.582], [-16.748, -35.582], tall);
  fixedRoom(b, -16.253, -35.582, 0, "3805", "", 0x969997, 0.989, tall);
  partition(b, [-15.759, -35.582], [-13.718, -35.582], tall);
  b.box(-17.351, 2.838, -33.47, 3.681, 0.157, 4.172, chalk);
  taskLight(b, -17.381, 2.701, -33.692, 1.436);
  west(-13.73, -35.592, -40.595);
  west(-13.71, -40.595, -40.799);
  door(-13.71, -41.294, "3806");
  west(-13.71, -41.789, -43.453);
  door(-13.71, -43.948, "3102");
  door(-13.71, -44.937, "3103");
  west(-13.71, -45.432, -47.239);
  partition(b, [-13.71, -47.239], [-13.099, -47.239], tall);
  west(-13.099, -47.239, -51.162);
  door(-13.099, -51.656, "3104");
  west(-13.099, -52.151, -55.191);
  door(-13.099, -55.686, "3105");
  west(-13.099, -56.181, -57.809);
  partition(b, [-13.099, -57.809], [-11.335, -57.467], tall);
  partition(b, [-11.335, -57.467], [-10.755, -60.449], tall);
  // 3808 runs east to the 3808A steps and 3808B ramp.
  // The 3201 and 3203 side of this passage is on the expansion grid.

  // The inset front of 3107 and 3108 is on the opposite wall, on the
  // hall side of the high-backed seating. Neither office opens to players.
  const x = -11.043;
  west(x, -39.16, -36.386);
  fixedRoom(
    b,
    x,
    -35.892,
    -east,
    "3107",
    "Ombudsperson",
    0xc59766,
    0.989,
    tall,
    true,
  );
  west(x, -35.398, -34.673);
  fixedRoom(
    b,
    x,
    -34.179,
    -east,
    "3108",
    "Ombudsperson",
    0xc59766,
    0.989,
    tall,
  );
  west(x, -33.684, -31.337);
  partition(b, [x, -31.337], [-7.233, -31.337], tall);
  partition(b, [x, -39.161], [-7.233, -39.161], tall);
  west(-7.233, -39.162, -31.337);
  b.sign(
    -11.133,
    2.433,
    -35.032,
    2.29,
    0.206,
    -east,
    "OFFICE OF THE OMBUDSPERSON",
  );
  // 3109 has a door on its short return. The rest is a solid service wall.
  partition(b, [-15.776, -25.322], [-11.937, -25.322], tall);
  west(-11.937, -25.322, -26.532);
  fixedRoom(b, -11.937, -27.026, -east, "3109", "", 0xc1925f, 0.989, tall);
  west(-11.937, -27.521, -28.561);
  partition(b, [-11.937, -28.561], [-9.245, -28.561], tall);

  b.box(-12.652, 2.917, -43.714, 2.831, 0.173, 25.421, chalk);
  b.box(-13.693, 2.835, -29.775, 4.354, 0.154, 8.806, chalk);
  for (const [u, v] of [
    [-13.991, -27.329],
    [-13.613, -30.44],
    [-13.041, -33.455],
    [-12.423, -36.536],
    [-12.394, -39.705],
    [-12.263, -42.868],
    [-12.215, -46.039],
    [-12.011, -49.31],
    [-12.015, -52.423],
    [-11.527, -55.286],
  ])
    taskLight(b, u, v > -34.2 ? 2.711 : 2.789, v, 1.288, east);
  b.sign(-13.619, 1.787, -37.712, 1.512, 0.225, east, "LOUNGE ON 3  →");
}

function loungeShell(b: Build) {
  const left = header(b, "3106", tall, mapleFace);
  const near = header(b, "3106A", tall, chalk);
  const end = header(b, "3106 north", tall, mapleFace);
  const bay = header(b, "3202", tall);
  // Recess each entrance to the actual line of its jambs. The long
  // side is maple veneer behind the booths, the short return is block.
  partition(b, left.left, [-10.135, -39.161], tall, mapleFace);
  partition(b, left.right, [-10.88, -42.347], tall, mapleFace);
  partition(b, [-10.88, -42.347], [-10.88, -53.55], tall, mapleFace);
  for (const v of [
    -43.092, -44.317, -45.539, -46.762, -47.987, -49.208, -50.429, -51.648,
    -52.867,
  ]) {
    b.box(-10.796, 1.443, v, 0.018, 2.723, 1.217, 0xe8cfa0, 0, 0, 0, maple());
  }
  partition(b, [-10.88, -53.55], [-9.964, -53.545], tall, mapleFace);
  partition(b, [-9.964, -53.545], end.left, tall, mapleFace);
  partition(b, end.right, [-4.112, -59.166], tall, mapleFace);
  partition(b, [-4.112, -59.166], [-0.181, -58.427], tall);
  partition(b, near.left, [-9.245, -28.561], tall);
  partition(b, [-9.245, -29.259], [-7.258, -29.259], tall);
  partition(b, [-7.258, -29.259], [-7.258, -28.021], tall);
  const south = [-1.016, -28.021];
  partition(b, [-7.258, -28.021], south, tall);
  b.line(
    [-7.203, -28.115],
    [-1.03, -28.115],
    1.449,
    0.062,
    2.675,
    0xffffff,
    limestone(),
  );
  partition(b, south, [-1.016, -25.15], tall);
  partition(b, [-1.016, -25.15], [5.032, -25.15], tall);
  partition(b, [-1.016, -25.15], [-7.243, -25.15], tall);
  // The side room on the bend is separated from the Nest by the
  // maple back of its window counter. Its door faces the corner of 3808.
  glassBay(b, bay.left, [-5.821, -60.105], 1, 0.091, 2.211, tall);
  partition(b, bay.right, [-4.557, -58.788], tall);
  plaque(b, -5.695, 1.471, -59.781, -0.805, "3202", "Study\nRoom");
  // The UW room photograph shows a full-height glazed return, an
  // aluminium channel along the wall and maple end panels by the Nest.
  glassBay(b, [-5.821, -60.105], [-0.515, -65.248], 6, 0.093, 2.743, tall);
  partition(b, [-0.515, -65.248], [0.011, -65.815], tall);
  partition(b, [-0.332, -65.452], [2.904, -61.968], tall);
  plaque(b, -10.326, 1.456, -39.811, -east, "3106", "Lounge on 3");
  plaque(b, -10.104, 1.453, -31.245, 0, "3106A", "Lounge on 3");
  b.sign(-7.126, 2.481, -36.071, 1.416, 0.187, east, "LOUNGE ON 3");
}

function canopy(b: Build) {
  // The lower ceiling follows the columns. Each reveal has a slotted
  // linear return grille and one beam end above the exposed deck.
  const stations = [
    31.57, 32.833, 34.15, 35.462, 36.774, 38.096, 39.423, 40.751, 42.079,
    43.394, 44.709, 44.972,
  ];
  const edge = stations.map((i) => at(i, 24.686).slice(0, 2));
  // The exposed metal deck follows the curve above the alternating
  // ring fixtures. A repeating rib profile spans each pair of beams.
  const map = canvas(32, 8, (g) => {
    for (const [x, w, c] of [
      [0, 32, "#b8aca1"],
      [1, 6, "#8e8278"],
      [7, 14, "#c4bcb3"],
      [21, 5, "#e1d6c8"],
    ] satisfies [number, number, string][]) {
      g.fillStyle = c;
      g.fillRect(x, 0, w, 8);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const deck = new T.MeshStandardMaterial({ map, roughness: 0.777 });
  for (let i = 31; i < 45; i++) {
    const corners = [
      [i, 21.071],
      [i + 1, 21.071],
      [i + 1, 24.631],
      [i, 24.631],
    ];
    b.face(
      corners.map(([s, r]) => {
        const [u, v] = at(s, r);
        return [u, 3.692, v];
      }),
      deck,
      [
        [0, 0],
        [0, 1],
        [15, 1],
        [15, 0],
      ],
      [0, 2, 1, 0, 3, 2],
    );
  }
  const inner = [
    [-7.236, -28.084],
    [-7.236, -31.324],
    [-7.236, -39.16],
    [-10.132, -39.16],
    [-10.132, -42.359],
    [-10.886, -42.359],
    [-10.886, -53.571],
    [-9.988, -53.57],
    [-4.16, -59.16],
  ];
  const acoustic = new T.MeshStandardMaterial({
    color: 0xe8e5db,
    roughness: 0.898,
  });
  acoustic.onBeforeCompile = acousticTile;
  b.floor([...edge, ...inner.reverse()], 2.831, acoustic, [], true);
  for (let j = 1; j < stations.length; j++) {
    const a = edge[j - 1],
      d = edge[j];
    b.line(a, d, 3.298, 0.153, 0.944, chalk);
    if (j === stations.length - 1) continue;
    const atSide = (t: number): [number, number] => [
      a[0] + (d[0] - a[0]) * t,
      a[1] + (d[1] - a[1]) * t,
    ];
    const [u, v, angle] = at((stations[j] + stations[j - 1]) / 2, 24.53);
    const centre = atSide(0.5);
    const width = Math.hypot(a[0] - d[0], a[1] - d[1]) * 0.622;
    const X = (u + centre[0]) / 2,
      Z = (v + centre[1]) / 2;
    b.box(X, 3.227, Z, width, 0.186, 0.069, 0x5b5a54, angle);
    for (const offset of [-0.053, 0.002, 0.056])
      b.box(X, 3.227 + offset, Z, width - 0.028, 0.017, 0.084, 0xbab5aa, angle);
    const [inU, inV] = at(stations[j], 21.053);
    b.line(d, [inU, inV], 3.548, 0.096, 0.187, ledge);
  }
  for (const i of [
    31.63, 33.418, 34.654, 35.919, 38.526, 39.867, 41.226, 42.607, 43.942,
  ]) {
    const [u, v] = at(i, 24.683);
    b.pole(u, 1.862, v, 0.163, 3.722, 0xc9c7bc);
    b.pole(u, 0.061, v, 0.212, 0.122, 0xe4e3dc);
    b.walls.add([u, v], [u, v], 0.085);
  }
  for (const [x, v] of [
    [-8.887, -42.883],
    [-8.937, -45.956],
    [-8.946, -49.041],
    [-8.81, -52.128],
    [-7.082, -54.723],
    [-5.026, -33.169],
    [-5.13, -30.267],
    [-2.679, -29.916],
  ])
    taskLight(b, x, 2.781, v, 1.549, x < -6 ? 0 : east);
  for (const r of [23.784, 24.177]) {
    for (let i = 32; i < 45; i++) {
      const [u, v] = at(i, r),
        [x, z] = at(i + 1, r);
      b.tube([u, 3.632, v], [x, 3.632, z], 0.093, 0xbab8b0);
    }
  }
}

function seating(b: Build) {
  // Two red booths face across a low rectangular pedestal table. Both
  // frames rest on satin metal skids rather than a solid plinth.
  for (const v of [-51.442, -48.685, -45.928]) {
    const x = -9.831;
    b.box(x, 0.726, v, 1.671, 0.059, 0.807, 0xd9c7ab);
    b.box(x, 0.357, v, 0.125, 0.702, 0.317, 0x77736b);
    b.box(x, 0.037, v, 0.951, 0.066, 0.538, 0x585955);
    for (const s of [-1, 1]) {
      b.box(x, 0.361, v + s * 0.903, 1.766, 0.193, 0.661, 0xb73130);
      b.box(
        x,
        0.812,
        v + s * 1.176,
        1.766,
        0.923,
        0.171,
        0xa52b2c,
        0,
        -s * 0.054,
      );
      for (const a of [-0.79, 0.79]) {
        b.box(x + a, 0.166, v + s * 0.902, 0.026, 0.277, 0.047, ledge);
        b.box(x + a, 0.033, v + s * 0.901, 0.036, 0.026, 0.619, ledge);
      }
    }
    b.walls.rect(x, v, 1.765, 2.547, false);
    b.contact(x, v, 2.376, 3.181, 0.017);
  }
  // Recycling cabinet at the end booth near the double doors.
  for (let i = 0; i < 3; i++) {
    const v = -44.189 + i * 0.487;
    b.box(-10.422, 0.492, v, 0.65, 0.962, 0.48, 0x373736);
    b.box(-10.421, 1.004, v, 0.667, 0.055, 0.478, 0x696a65);
    b.box(-10.414, 1.04, v, 0.233, 0.016, 0.239, 0x212326);
    b.box(
      -10.087,
      0.813,
      v,
      0.021,
      0.101,
      0.287,
      [0x51799c, 0x849744, 0x99978f][i],
    );
  }
  b.walls.rect(-10.422, -43.701, 0.657, 1.479, false);
  // Fabric screens frame the quieter individual places on both ends.
  for (const [u, v, a] of [
    [-6.184, -28.699, 0],
    [-3.676, -28.699, 0],
    [-8.451, -54.022, 2.334],
    [-6.969, -55.484, 2.334],
  ]) {
    const X = Math.cos(a),
      Z = -Math.sin(a);
    b.box(u, 0.365, v, 0.938, 0.438, 0.68, 0x49647b, a);
    b.box(
      u - 0.237 * Math.sin(a),
      0.831,
      v - 0.237 * Math.cos(a),
      0.944,
      0.956,
      0.106,
      0xccc8bc,
      a,
    );
    for (const k of [-1, 1])
      b.box(
        u + k * X * 0.433,
        0.788,
        v + k * Z * 0.433,
        0.056,
        0.995,
        0.678,
        0xccc8bc,
        a,
      );
    b.walls.add(
      [u + X * 0.19, v + Z * 0.19],
      [u - X * 0.19, v - Z * 0.19],
      0.332,
      false,
    );
  }
  // The wide screen is hung on the maple wall over the centre booth.
  b.box(-10.722, 1.998, -48.686, 0.097, 0.797, 1.392, 0x1a1a1a);
  b.panel(
    -10.663,
    1.998,
    -48.686,
    1.327,
    0.731,
    east,
    (g, w, h) => {
      g.fillStyle = "#21242a";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = ["#ffe681", "#ffcb4a", "#d59a15", "#e4ae38"][i];
        g.fillRect(
          w * 0.045,
          h * (0.119 + i * 0.043),
          w * (0.111 + 0.041 * i),
          h * 0.042,
        );
      }
      g.fillStyle = "#f8f7f6";
      g.font = "bold " + h * 0.147 + "px Arial";
      g.fillText("LOUNGE ON 3", w * 0.043, h * 0.557, w * 0.911);
      g.font = "500 " + h * 0.078 + "px Arial";
      g.fillText("Student Life Centre    /    3106", w * 0.043, h * 0.813);
    },
    256,
  );
}

export function studyLounge(b: Build) {
  officeSide(b);
  loungeShell(b);
  canopy(b);
  seating(b);
}
