// The window rows run with the stacks. The ceiling grid is fixed in
// world coordinates, so fixture edges follow the same 24 inch module.
import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial, RepeatWrapping } from "three";
import { axes } from "./plan.ts";
import { canvas, PI, textures as t } from "./build.ts";

const trim = new MeshStandardMaterial({ color: 0xafa99c, roughness: 0.52 }),
  returnPaint = new MeshStandardMaterial({ color: 0xede3cf, roughness: 0.513 }),
  recess = new MeshStandardMaterial({ color: 0x584d42, roughness: 0.62 }),
  linen = new MeshStandardMaterial({
    color: 0xede3d0,
    side: DoubleSide,
    roughness: 0.88,
  });
const tile = 0.6096;
const uv = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
function rectangle(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  m: MeshStandardMaterial,
) {
  b.face(
    [
      [x - w, y, z - d],
      [x + w, y, z - d],
      [x + w, y, z + d],
      [x - w, y, z + d],
    ],
    m,
    uv,
  );
}
function fan(b: Build, x: number, y: number, z: number) {
  rectangle(b, x, y - 0.009, z, 0.29, 0.29, trim);
  rectangle(b, x, y - 0.014, z, 0.242, 0.242, recess);
  rectangle(b, x, y - 0.02, z, 0.213, 0.213, returnPaint);
  rectangle(b, x, y - 0.025, z, 0.151, 0.151, trim);
  rectangle(b, x, y - 0.03, z, 0.103, 0.103, returnPaint);
}
export function strips(b: Build, n: number, h: number) {
  function light(u: number, v: number, turn = false) {
    const x = u * tile,
      z = v * tile,
      w = turn ? 0.296 : 0.601,
      d = turn ? 0.601 : 0.296;
    rectangle(b, x, h - 0.009, z, w, d, trim);
    rectangle(b, x, h - 0.017, z, w - 0.032, d - 0.032, t.lit);
  }
  // Two rows of paired ceiling panels and the intermittent air returns
  // are visible along the reading tables and the individual desks.
  for (const j of [286.5, 335.5])
    for (let i = 79; i <= 124; i += 3) light(i, j);
  for (const i of [77.5, 126.5])
    for (let j = 288; j <= 333; j += 3) light(i, j, true);
  for (const j of [289.5, 332.5])
    for (let i = 82; i <= 121; i += 3) light(i, j);
  for (const i of [80.5, 123.5])
    for (let j = 291; j <= 330; j += 3) light(i, j, true);
  for (const x of [79.5, 124.5])
    for (const z of [296.5, 311.5, 326.5]) fan(b, x * tile, h, z * tile);
  for (const z of [288.5, 333.5])
    for (const x of [86.5, 101.5, 116.5]) fan(b, x * tile, h, z * tile);
  // Central strips clear the two stair enclosures and the desks under
  // the red hood. The study rooms carry their own fittings.
  for (const x of [55.719, 60.458, 65.047, 70.061])
    for (const z of [
      180.304, 184.341, 187.395, 190.099, 192.776, 195.166, 197.85, 200.516,
    ]) {
      if (
        (x < 56.42 && z > 187.5 && z < 194) ||
        (x > 69.62 && z > 186 && z < 194) ||
        (x > 56 && x < 67.7 && z < 185) ||
        (n === 10 && x === 60.458 && z === 187.395)
      )
        continue;
      light(Math.round(x / tile), Math.floor(z / tile) + 0.5);
    }
  for (const z of [189.2, 192.236, 195.165, 199.06, 201.652])
    light(94.5, Math.round(z / tile), true);
}

let slots: MeshStandardMaterial;
function slottedRegister() {
  if (!slots) {
    const map = canvas(256, 64, (g, w, h) => {
      g.fillStyle = "#d6ceb6";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = "#534c41";
        g.fillRect(13 + 13 * i, 8, 7, 47);
        g.fillStyle = "#938978";
        g.fillRect(13 + 13 * i, 52, 7, 3);
      }
    });
    map.wrapS = RepeatWrapping;
    slots = new MeshStandardMaterial({ map, roughness: 0.463 });
  }
  return slots;
}
const drops = [
  [0.18, 0.18, 0.42, 0.34, 0.26, 0.14, 0.17, 0.16, 0.36, 0.43, 0.31, 0.29],
  [0.23, 0.25, 0.21, 0.15, 0.26, 0.28, 0.31, 0.13, 0.16, 0.18, 0.21, 0.12],
  [0.36, 0.28, 0.14, 0.21, 0.29, 0.37, 0.26, 0.26, 0.41, 0.13, 0.14, 0.19],
  [0.12, 0.17, 0.18, 0.29, 0.33, 0.37, 0.35, 0.14, 0.19, 0.22, 0.31, 0.24],
];
export function convectors(b: Build, n: number) {
  for (const [face, a] of [0, PI, -PI / 2, PI / 2].entries()) {
    const { point } = axes(62.16, 189.62, a);
    const at = (u: number, y: number, v: number): [number, number, number] => {
      const [x, z] = point(u, v);
      return [x, y, z];
    };
    // Use the physical width of each edge at the mitre, so perforations
    // stay straight even as the sloping cover changes width at the ends.
    const run = (
      [y, v]: number[],
      [h, w]: number[],
      finish: MeshStandardMaterial,
      pitch = 32,
    ) => {
      b.face([at(-v, y, v), at(-w, h, w), at(w, h, w), at(v, y, v)], finish, [
        [(16 - v) / pitch, 0],
        [(16 - w) / pitch, 1],
        [(16 + w) / pitch, 1],
        [(16 + v) / pitch, 0],
      ]);
    };
    run([0, 15.824], [0.097, 15.824], recess);
    run([0.097, 15.824], [0.097, 15.734], trim);
    run([0.097, 15.734], [0.512, 15.734], returnPaint);
    run([0.512, 15.734], [0.667, 15.87], slottedRegister(), 0.711);
    run([0.667, 15.87], [0.667, 15.959], returnPaint);
    run([2.411, 15.885], [2.545, 15.885], returnPaint);
    run([2.411, 15.956], [2.411, 15.885], trim);
    run([2.545, 15.885], [2.545, 15.94], trim);
    // The shade positions are set dressing. Leave the sightline through
    // each aperture open at both seated and standing eye heights.
    for (const [j, drop] of drops[face].entries()) {
      const centre = (j - 5.5) * 2.7432;
      for (const dx of [-0.6858, 0.6858]) {
        const x = centre + dx,
          base = 2.424 - drop * (n === 10 ? 0.88 : n === 6 ? 1.24 : 1.489);
        const shade = (hi: number, lo: number, m: MeshStandardMaterial) =>
          b.face(
            [
              at(x - 0.212, lo, 16.012),
              at(x - 0.212, hi, 16.012),
              at(x + 0.212, hi, 16.012),
              at(x + 0.212, lo, 16.012),
            ],
            m,
            uv,
          );
        shade(2.418, base, linen);
        shade(base, base - 0.016, trim);
      }
    }
    b.walls.add(point(-15.749, 15.789), point(15.749, 15.789), 0.059, false);
  }
}
