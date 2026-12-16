import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { expFloors, gallery } from "./health-levels.ts";
import { room1686, room2677 } from "./health-seats.ts";
import { detail, rect } from "./health-detail.ts";

const [one, two, three, four] = expFloors;
const alloy = 0x838486,
  base = 0x44474a;
// Slotted polymer chair, from the pair of booking photos. The openings
// in the back have returns along their edges. Seat, spine and sight rails
// share a single instanced geometry.
function shell() {
  const vertices: number[] = [],
    faces: number[] = [];
  function panel(quad: [number, number, number][]) {
    const i = vertices.length / 3;
    for (const p of quad) vertices.push(...p);
    faces.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  function run(
    y1: number,
    y2: number,
    z1: number,
    z2: number,
    l: number,
    r: number,
  ) {
    const p = (s: number, a: number, d: number): [number, number, number] => [
      a,
      s ? y2 : y1,
      (s ? z2 : z1) + d,
    ];
    const A = p(0, l, -0.012),
      B = p(0, r, -0.012),
      C = p(1, r, -0.012),
      D = p(1, l, -0.012);
    const a = p(0, l, 0.012),
      b = p(0, r, 0.012),
      c = p(1, r, 0.012),
      d = p(1, l, 0.012);
    panel([A, D, C, B]);
    panel([a, b, c, d]);
    panel([A, a, d, D]);
    panel([B, C, c, b]);
    panel([D, d, c, C]);
    panel([A, B, b, a]);
  }
  for (let i = 0; i < 3; i++) {
    const h = 0.097 + i * 0.082,
      z = 0.194 + i * 0.011;
    run(h - 0.066, h, z - 0.009, z, -0.216, 0.216);
    for (const s of [-1, 1])
      run(h, h + 0.016, z, z + 0.002, s * 0.174 - 0.044, s * 0.174 + 0.044);
  }
  run(0.277, 0.364, 0.218, 0.234, -0.216, 0.216);
  run(0.364, 0.388, 0.234, 0.242, -0.195, 0.195);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
const back = shell();
export function mobileChair(
  b: Build,
  { x, z, angle: a, y }: { x?: number; z?: number; angle?: number; y?: number },
  colour = 0xbabbb9,
) {
  const h = y! - 0.456;
  b.box(x!, h + 0.428, z!, 0.443, 0.049, 0.451, colour, a);
  b.shape(back, x!, h + 0.424, z!, 1, 1, 1, colour, a! + PI);
  const u = Math.cos(a!),
    v = Math.sin(a!);
  for (const i of [-0.192, 0.192])
    for (const j of [-0.159, 0.159]) {
      const px = x! + i * u + j * v,
        pz = z! - i * v + j * u;
      b.box(px, h + 0.228, pz, 0.024, 0.378, 0.024, 0x949699, a);
      b.box(px, h + 0.024, pz, 0.044, 0.046, 0.058, 0x404345, a);
    }
}
export function foldingTable(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  a = 0,
  finish = 0xe2e1db,
) {
  b.box(x, y + 0.746, z, w, 0.031, d, finish, a);
  b.box(
    x,
    y + 0.717,
    z,
    w - 0.009,
    0.031,
    d - 0.007,
    finish === 0xe2e1db ? 0xaaa9a7 : 0x373635,
    a,
  );
  for (const s of [-1, 1]) {
    const u = s * (w / 2 - 0.154);
    const px = x + u * Math.cos(a),
      pz = z - u * Math.sin(a);
    b.box(px, y + 0.37, pz, 0.047, 0.69, 0.096, alloy, a);
    b.box(px, y + 0.035, pz, 0.065, 0.049, d - 0.091, base, a);
  }
}
export function screen(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w: number,
  h = 0.5625 * w,
) {
  b.box(x, y, z, w + 0.065, h + 0.065, 0.083, 0x1e2021, a);
  b.box(
    x + 0.045 * Math.sin(a),
    y,
    z + 0.045 * Math.cos(a),
    w,
    h,
    0.023,
    0x22282d,
    a,
  );
}
function seminar(b: Build) {
  const w = b.walls.between(one - 0.14, one + 1.883);
  b.floor(rect(-54.624, -40.822, -357.879, -351.604), one + 0.007, t.broadloom);
  b.floor(rect(-52.697, -42.488, -351.604, -350.784), one + 0.007, t.broadloom);
  for (const { x, chairs } of room1686) {
    for (let i = 0; i < 3; i++)
      foldingTable(b, x, one, -352.736 - i * 1.78, 1.771, 0.579, PI / 2);
    for (const c of chairs) mobileChair(b, c, 0xbbbdba);
    w.rect(x + 0.221, -354.516, 1.061, 5.211, false);
  }
  b.box(-47.599, one + 1.704, -350.803, 9.978, 3.416, 0.042, 0x646867);
  b.box(-54.594, one + 2.97, -354.486, 0.2, 0.155, 3.076, 0xe7e3d8);
  b.box(-54.538, one + 2.601, -354.486, 0.028, 0.658, 3.059, 0xeceae4);
  b.box(-54.535, one + 2.261, -354.486, 0.041, 0.03, 3.083, 0x3e4344);
  screen(b, -54.529, one + 2.218, -356.876, PI / 2, 1.221);
  screen(b, -50.283, one + 2.127, -350.864, PI, 1.128);
  b.box(-51.26, one + 3.341, -354.459, 0.557, 0.167, 0.418, 0xebeae5);
  b.pole(-51.26, one + 3.554, -354.459, 0.078, 0.328, base);
  b.pole(-51.568, one + 3.317, -354.459, 0.084, 0.106, base, 0, 0, PI / 2);
  b.pole(-54.555, one + 2.141, -352.177, 0.224, 0.039, base, 0, 0, PI / 2);
  b.pole(-54.531, one + 2.141, -352.177, 0.206, 0.02, 0xf8f4e7, 0, 0, PI / 2);
  foldingTable(b, -53.832, one, -354.718, 1.69, 0.65, PI / 2);
  w.rect(-53.832, -354.718, 0.65, 1.69, false);
  b.box(-53.894, one + 0.471, -356.624, 0.897, 0.902, 0.619, alloy);
  w.rect(-53.894, -356.624, 0.897, 0.619, false);
  b.box(-47.696, one + 3.71, -354.318, 13.912, 0.078, 7.254, 0xeae9df);
  for (let i = 0; i < 6; i++)
    b.box(
      -47.703,
      one + 3.656,
      -357.411 + i * 1.192,
      13.902,
      0.013,
      0.012,
      0x9a9c9f,
    );
  for (const x of [-53.077, -49.592, -46.107, -42.622])
    for (const z of [-356.221, -352.636])
      b.box(
        x,
        one + 3.643,
        z,
        1.243,
        0.033,
        0.595,
        0xf2f2e7,
        0,
        0,
        0,
        t.daylight,
      );
}
function meeting(b: Build) {
  const w = b.walls.between(gallery - 0.17, gallery + 1.76);
  b.floor(
    rect(-36.611, -27.644, -319.327, -314.098),
    gallery + 0.006,
    t.broadloom,
  );
  b.box(-32.105, gallery + 1.572, -314.148, 8.966, 3.141, 0.073, 0x97b943);
  b.box(-32.105, gallery + 3.142, -316.791, 8.996, 0.101, 5.206, 0xe4e4de);
  for (const x of [-35.144, -32.071, -29.031])
    b.box(
      x,
      gallery + 3.056,
      -316.56,
      2.574,
      0.073,
      0.144,
      0xf8f8e7,
      0,
      0,
      0,
      t.daylight,
    );
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      foldingTable(
        b,
        -34.247 + 1.424 * i,
        gallery,
        -316.136 + s * 0.411,
        1.419,
        0.811,
      );
  for (const c of room2677) mobileChair(b, c);
  w.rect(-32.112, -316.136, 5.714, 2.527, false);
  for (const s of [-1, 1])
    w.rect(-32.112 + s * 3.323, -316.136, 0.474, 0.448, false);
  screen(b, -27.947, gallery + 1.541, -316.129, -PI / 2, 1.519);
  b.box(-27.927, gallery + 0.516, -316.129, 0.113, 1.033, 0.094, base);
  b.box(-27.935, gallery + 0.058, -316.129, 0.521, 0.064, 0.747, base);
  w.rect(-27.938, -316.129, 0.502, 1.121, false);
  b.pole(-29.371, gallery + 2.104, -314.227, 0.255, 0.042, base, PI / 2);
  b.pole(-29.371, gallery + 2.104, -314.251, 0.23, 0.021, 0xf8f8eb, PI / 2);
}

export function expSeminars(b: Build) {
  detail(b, "EXP 1686", -47.705, 2.224, -354.467, 31, seminar);
  detail(b, "EXP 2677", -32.13, 5.108, -316.491, 25, meeting);
}
