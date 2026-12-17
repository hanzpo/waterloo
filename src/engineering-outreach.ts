import type { studyGroup } from "./engineering-study-floor.ts";
import type { World } from "./world.ts";
import { robohub } from "./engineering-robohub.ts";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as T from "three";
import { Build, canvas, textures as t } from "./build.ts";
import {
  addRoom,
  strip,
  ceiling,
  diffuser,
  wallClock,
  projector,
  display,
} from "./engineering-furniture.ts";
import {
  studioChair,
  maple,
  wheels,
  powerPoint,
} from "./engineering-ground.ts";
import { studyTables } from "./engineering-study.ts";
import {
  outreach,
  junior,
  senior,
  quiet,
  carrels,
  quietSpines,
  sofas,
  cafeTables,
} from "./engineering-outreach-floor.ts";

const half = Math.PI / 2,
  ink = 0x27262a,
  steel = 0xabaeb0,
  ivory = 0xedece5;
const plate = new T.PlaneGeometry();
function outlet(b: Build, x: number, y: number, z: number, a: number) {
  b.shape(plate, x, y, z, 0.121, 0.078, 1, 0xffffff, a, 0, 0, powerPoint());
}
export interface Group {
  name: string;
  tables: ReturnType<typeof studyGroup>["tables"];
  table: (
    x: number,
    z: number,
    w: number,
    d: number,
    turned: boolean,
    places: number,
    sides: number[],
    approach?: number,
    finish?: string,
    omit?: number[],
  ) => void;
}

function classroom(b: Build, group: ReturnType<typeof studyGroup>) {
  const right = group === senior;
  const s = right ? 1 : -1;
  const z = right ? 19.038 : 11.515;
  const corner = right ? 22.219 : 8.985;
  const podium = right ? 20.015 : 10.357;
  // White marker board with an independent weighted pull-down screen.
  b.box(0.313, 1.564, z, 0.106, 1.412, 3.236, steel);
  b.box(0.373, 1.558, z, 0.034, 1.354, 3.194, 0xf6f7f0, 0, 0, 0, t.painted);
  b.box(0.412, 0.875, z, 0.135, 0.049, 3.246, steel);
  b.box(0.356, 2.956, z, 0.209, 0.165, 3.308, ivory);
  b.box(0.484, 2.048, z, 0.027, 1.728, 3.033, ink);
  b.box(0.502, 2.047, z, 0.013, 1.631, 2.949, 0xfcfbf5);
  b.box(0.491, 1.177, z, 0.074, 0.053, 3.171, ink);
  b.box(0.281, 1.137, z + 1.92 * s, 0.059, 0.131, 0.209, ink);
  b.box(0.315, 1.147, z + 1.92 * s, 0.013, 0.085, 0.172, 0x3e5664);
  b.box(0.279, 1.129, z + 2.119 * s, 0.036, 0.088, 0.044, 0xbbb8ae);
  for (const u of [z - 1.469, z, z + 1.454]) outlet(b, 0.257, 0.229, u, half);
  for (const u of [z, z + 0.133])
    b.box(0.424, 0.911, u, 0.018, 0.018, 0.115, u === z ? 0x2a4361 : 0x8e2e36);
  wallClock(b, 0.272, 2.208, z - 1.84 * s, half);
  // The two small maple cabinets bracket the suite. On one side
  // a freestanding podium presents its side panel to the room.
  b.box(0.692, 1.116, corner, 0.5, 2.167, 0.536, 0xffffff, 0, 0, 0, maple());
  b.box(0.954, 1.116, corner, 0.034, 2.094, 0.49, 0xffffff, 0, 0, 0, maple());
  b.box(0.987, 1.139, corner - 0.156 * s, 0.034, 0.209, 0.027, steel);
  b.box(1.533, 0.428, corner, 0.981, 0.808, 0.506, 0xffffff, 0, 0, 0, maple());
  b.box(1.533, 0.855, corner, 0.995, 0.049, 0.536, ivory);
  b.box(
    1.527,
    0.715,
    corner - 0.264 * s,
    0.943,
    0.19,
    0.029,
    0xffffff,
    0,
    0,
    0,
    maple(),
  );
  b.box(1.527, 0.735, corner - 0.297 * s, 0.217, 0.025, 0.047, steel);
  b.box(1.49, 0.546, podium, 0.559, 0.968, 0.703, 0xffffff, 0, 0, 0, maple());
  b.box(1.488, 1.051, podium, 0.613, 0.063, 0.757, 0xffffff, 0, 0, 0, maple());
  b.box(1.49, 0.882, podium + 0.357 * s, 0.157, 0.054, 0.019, ink);
  for (const x of [1.286, 1.701])
    for (const k of [-1, 1]) wheels(b, x, podium + 0.27 * k);
  b.box(1.481, 1.089, podium, 0.304, 0.021, 0.328, ink);
  b.box(1.547, 1.221, podium, 0.066, 0.238, 0.089, ink);
  display(b, 1.566, 1.339, podium, -half + 0.265 * s, 0.521);
  b.contact(1.495, podium, 1.164, 1.265, 0.016);
  b.contact(1.261, corner, 2.297, 1.193, 0.012);
  projector(b, 5.004, 3.268, z, -half);
  const start = right ? 15.345 : 8.633;
  const end = right ? 22.617 : 15.13;
  ceiling(b, 0.253, start, 9.312, end, 3.275);
  for (const u of right ? [16.684, 18.996, 21.293] : [9.944, 12.061, 14.229]) {
    strip(b, 4.87, 3.088, u, 7.738);
    for (const x of [1.457, 8.108])
      b.box(x, 3.22, u, 0.014, 0.119, 0.014, steel);
  }
  for (const x of [3.044, 7.358]) diffuser(b, x, 3.27, z + 0.598 * s);
  // Each pod has two rows of three tables pushed together. Leave a
  // narrow reveal down the centre and a gap between each wheel pair.
  for (const { x, z, w, d, chairs } of group.tables) {
    const width = w / 3,
      depth = d / 2;
    for (const off of [-1, 0, 1]) {
      const u = z + off * width;
      for (const a of [x - depth / 2, x + depth / 2]) {
        b.box(a, 0.737, u, depth - 0.007, 0.042, width - 0.006, 0xdad9d4);
        b.box(a, 0.702, u, depth - 0.091, 0.034, width - 0.094, 0x7c7c7c);
        for (const k of [-1, 1]) {
          const v = u + k * (width / 2 - 0.101);
          for (const side of [-1, 1]) {
            const l = a + side * (depth / 2 - 0.089);
            b.pole(l, 0.397, v, 0.056, 0.617, steel, 0, 0, 0, t.zinc);
            wheels(b, l, v);
          }
        }
      }
    }
    b.contact(x, z, d + 1.461, w + 0.821, 0.012);
    for (const c of chairs) studioChair(b, c);
  }
  for (const x of [2.081, 5.282, 8.527]) {
    b.pole(x, 0.009, z + 0.893 * s, 0.161, 0.007, 0x65615c);
    b.pole(x, 0.014, z + 0.893 * s, 0.145, 0.006, 0x878279);
  }
  // Walls below the rear writing surface and at the podium.
  b.box(
    9.298,
    0.062,
    right ? 18.377 : 12.359,
    0.034,
    0.122,
    right ? 5.537 : 4.642,
    0x4d4d4d,
  );
  b.box(0.267, 0.068, z, 0.038, 0.134, 4.356, 0x555457);
}
function study(b: Build) {
  // Computer positions in the perimeter carrels. The post, bevel
  // and camera sit on the same side as the user at either end.
  for (const { x, z, span, depth, s, c, screen } of carrels) {
    b.box(x, 0.732, z, depth, 0.049, span, 0xd6c9b6);
    const u = x + s * (depth / 2 - 0.062);
    for (const sign of [-1, 1])
      b.box(u, 0.359, z + sign * (span / 2 - 0.052), 0.052, 0.7, 0.054, steel);
    b.box(
      x - s * (depth / 2 - 0.094),
      0.363,
      z,
      0.046,
      0.687,
      span - 0.04,
      0x8c8882,
    );
    studioChair(b, c);
    if (!screen) continue;
    const base = x - 0.119 * s;
    b.box(base, 0.775, z, 0.235, 0.027, 0.307, ink);
    b.box(base - 0.062 * s, 0.93, z, 0.063, 0.293, 0.071, ink);
    display(b, base, 1.11, z, s * half, 0.526);
    b.box(base + s * 0.021, 1.28, z, 0.025, 0.016, 0.044, ink);
    b.box(x + s * 0.158, 0.773, z - 0.033 * s, 0.126, 0.025, 0.415, ink);
    b.box(x + s * 0.17, 0.783, z + 0.24 * s, 0.078, 0.039, 0.062, 0x353335);
    b.box(
      u - s * 0.146,
      0.449,
      z + s * (span / 2 - 0.17),
      0.297,
      0.471,
      0.176,
      0x353437,
    );
    b.box(
      u + s * 0.009,
      0.622,
      z + s * (span / 2 - 0.17),
      0.032,
      0.024,
      0.041,
      ink,
    );
  }
  for (const [x, z0, z1] of [
    [0.553, -6.401, -0.144],
    [26.686, -6.401, -0.144],
    [26.518, 0.69, 3.635],
  ]) {
    for (const z of z0 > 0
      ? [0.679, 2.16, 3.625]
      : [-5.544, -4.042, -2.536, -1.031]) {
      const w = z0 > 0 ? 0.964 : 0.661;
      b.box(x, 1.02, z, w, 0.531, 0.031, 0xd7d4cf);
      b.box(x, 1.297, z, w + 0.007, 0.024, 0.037, steel);
    }
    b.contact(x, (z0 + z1) / 2, 1.509, z1 - z0 + 1.627, 0.012);
  }
  // The narrow millwork drawn between the piers has a different
  // depth and run on the other side of the second column.
  for (const [x, h, k] of quietSpines) {
    const z = (k + h) / 2,
      w = k - h;
    b.box(x, 0.481, z, 0.539, 0.858, w - 0.073, 0x716962);
    b.box(x, 0.914, z, 0.62, 0.045, w, 0xffffff, 0, 0, 0, maple());
    for (const side of [-1, 1]) {
      const u = x + 0.286 * side;
      for (let j = 0; j < 4; j++)
        b.box(
          u,
          0.489,
          h + (w * (j + 0.5)) / 4,
          0.029,
          0.808,
          w / 4 - 0.026,
          0xffffff,
          0,
          0,
          0,
          maple(),
        );
      for (const d of [-1, 1])
        outlet(b, x + 0.307 * side, 0.734, z + d * w * 0.249, half * side);
    }
    b.contact(x, z, 1.271, w + 0.992, 0.013);
  }
  studyTables(b, [quiet]);
  for (const { x, z, w } of quiet.tables) {
    b.box(x, 0.966, z, 0.036, 0.41, w - 0.016, 0xb0ada7);
    for (const d of [-1, 1]) {
      const v = z + w * 0.25 * d;
      b.box(x, 0.901, v, 0.089, 0.152, 0.239, ink);
      for (const side of [-1, 1])
        outlet(b, x + 0.047 * side, 0.901, v, side * half);
    }
    b.contact(x, z, 2.33, w + 0.777, 0.013);
  }
  ceiling(b, 0.255, -7.486, 26.942, 1.449, 3.357);
  ceiling(b, 9.488, 1.449, 26.992, 5.274, 3.357);
  for (const z of [-5.683, -2.968, -0.436, 2.996]) {
    for (const x of z > 0 ? [13.547, 22.279] : [4.737, 13.547, 22.279]) {
      strip(b, x, 3.261, z, 7.221);
      diffuser(b, x + 1.689, 3.356, z + 0.738);
    }
  }
  b.box(4.907, 0.069, 1.434, 8.569, 0.132, 0.066, 0x4e4d4c);
  b.box(9.485, 0.067, 3.384, 0.053, 0.132, 3.759, 0x4e4d4c);
  b.box(12.174, 2.019, 5.391, 0.439, 0.156, 0.037, 0x242325);
  b.sign(12.174, 2.019, 5.413, 0.411, 0.142, 0, "1302");
  wallClock(b, 9.501, 2.119, 3.251, half);
}
export function engineeringOutreach(world: World | Build) {
  for (const [name, draw, x, z, range] of [
    ["1327", (b: Build) => classroom(b, junior), 4.684, 11.855, 32],
    ["1331", (b: Build) => classroom(b, senior), 4.684, 18.968, 35],
    ["1302", study, 13.449, -1.454, 36],
    ["1414", cafe, 37.617, 28.412, 31],
    ["1339", robohub, 21.411, 17.996, 38],
  ] satisfies [string, (b: Build) => void, number, number, number][]) {
    const b = new Build(Infinity);
    draw(b);
    const room = addRoom(world, b, outreach, "E7 " + name, x, z, range);
    if (name === "1339") room.userData.eyeMax += 4.083;
  }
}

const pillow = new RoundedBoxGeometry(1, 1, 1, 1, 0.14);
// The low backs next to the café window use a red geometric weave.
let weave: T.MeshStandardMaterial;
function upholstery() {
  return (weave ??= new T.MeshStandardMaterial({
    map: canvas(384, 64, (g, w, h) => {
      g.fillStyle = "#9d302f";
      g.fillRect(0, 0, w, h);
      for (let y = -8; y < h + 12; y += 10)
        for (let x = 0; x < w + 12; x += 12) {
          const c = x + (y % 20 === 2 ? 6 : 0);
          g.strokeStyle = "#521f22";
          g.lineWidth = 2.7;
          g.beginPath();
          g.moveTo(c - 5, y);
          g.lineTo(c, y - 4);
          g.lineTo(c + 5, y);
          g.lineTo(c, y + 4);
          g.closePath();
          g.stroke();
          g.fillStyle = "#d6a388";
          g.fillRect(c - 1, y - 1, 2, 2);
        }
    }),
    roughness: 0.811,
  }));
}
const oakCafe = new T.CylinderGeometry(0.488, 0.488, 0.041, 24);
function cafe(b: Build) {
  // The two broad lounge seats turn away from the café glass. The
  // dark steel base is tucked well in under the upholstered bench.
  for (const z of sofas) {
    b.box(40.339, 0.234, z, 0.636, 0.068, 2.139, 0x3c3938);
    b.shape(pillow, 40.298, 0.337, z, 0.803, 0.198, 2.343, 0x685c58);
    b.shape(
      pillow,
      40.634,
      0.618,
      z,
      0.178,
      0.339,
      2.294,
      0xffffff,
      0,
      0,
      -0.164,
      upholstery(),
    );
    for (const dz of [-0.984, 0.984]) {
      b.box(40.281, 0.025, z + dz, 0.501, 0.031, 0.039, steel, 0, 0, 0, t.zinc);
      for (const side of [-1, 1])
        b.box(
          40.281 + side * 0.225,
          0.124,
          z + dz,
          0.034,
          0.198,
          0.039,
          steel,
          0,
          0,
          0,
          t.zinc,
        );
      b.box(40.654, 0.428, z + dz, 0.043, 0.537, 0.048, steel);
    }
    b.contact(40.269, z, 1.587, 3.077, 0.014);
  }
  b.pole(39.931, 0.024, 28.021, 0.287, 0.043, steel);
  b.pole(39.931, 0.65, 28.021, 0.035, 1.221, steel);
  b.box(39.931, 1.404, 28.021, 0.033, 0.352, 0.272, ivory);
  b.box(39.914, 1.513, 28.021, 0.011, 0.067, 0.259, 0x924337);
  for (const { x, z, chairs } of cafeTables) {
    b.shape(oakCafe, x, 0.755, z, 1, 1, 1, 0xedebe3);
    b.pole(x, 0.407, z, 0.051, 0.666, steel, 0, 0, 0, t.zinc);
    b.pole(x, 0.718, z, 0.147, 0.038, steel, 0, 0, 0, t.zinc);
    b.pole(x, 0.089, z, 0.064, 0.069, steel, 0, 0, 0, t.zinc);
    b.box(x, 0.067, z, 0.933, 0.056, 0.041, steel, 0.228);
    for (const s of [-1, 1])
      b.box(
        x + s * 0.055,
        0.067,
        z + s * 0.238,
        0.446,
        0.056,
        0.041,
        steel,
        0.228 + half,
      );
    b.contact(x, z, 1.762, 1.771, 0.013);
    for (const c of chairs) studioChair(b, c, true);
  }
  // Four sorting streams recessed against the return at the clinic.
  for (const [i, c] of [0xdfbe38, 0x2b3332, 0x3375aa, 0x48423b].entries()) {
    const x = 37.461 + i * 0.612;
    b.box(x, 0.542, 23.153, 0.604, 1.008, 0.553, 0x393839);
    b.box(x, 0.502, 23.435, 0.508, 0.756, 0.019, 0x292929);
    b.box(x, 0.786, 23.462, 0.183, 0.033, 0.043, steel);
    b.box(x, 0.056, 23.159, 0.561, 0.068, 0.494, ink);
    b.box(x, 1.057, 23.154, 0.605, 0.031, 0.574, 0x444143);
    b.box(x, 1.079, 23.186, 0.411, 0.016, 0.266, 0x181718);
    b.box(x, 1.169, 22.931, 0.589, 0.209, 0.049, c, 0, -0.137);
    b.contact(x, 23.194, 1.103, 1.221, 0.011);
  }
}
