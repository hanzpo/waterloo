import type { FrontageMesh } from "./king-student-mesh.ts";
import { post } from "./lodge-lots.ts";

const poles = [
  [1704.1, 448.65],
  [1736.3, 448.53],
  [1773.4, 448.55],
  [1811.9, 448.91],
  [1856.6, 449.33],
  [1897, 449.69],
  [1939, 450.11],
  [1982.1, 450.46],
  [2018.3, 450.8],
];

export function lodgeHydro(main: FrontageMesh, trim: FrontageMesh) {
  for (const [i, [x, z]] of poles.entries()) {
    const face = main.face([x, z - 1], [x, z + 1]);
    post(face, 1, 12.82, 0.137, "timber");
    const d = trim.face([x, z], [x, z + 1]);
    for (const direction of [-1, 1]) {
      const left = direction < 0 ? -0.88 : 0.13;
      d.box(
        left,
        left + 0.75,
        11.29,
        11.38,
        -0.036,
        0.036,
        0x716e66,
        undefined,
        true,
      );
      d.box(
        direction * 0.84 - 0.05,
        direction * 0.84 + 0.05,
        11.38,
        11.58,
        -0.05,
        0.05,
        0x92948b,
        undefined,
        true,
      );
    }
    d.box(-0.082, 0.082, 12.82, 13, -0.076, 0.076, 0x909687, undefined, true);
    if (i % 3 === 2)
      d.box(-0.64, -0.12, 8.11, 9.08, -0.26, 0.26, 0x918f84, undefined, true);
    if (i + 1 === poles.length) break;
    const [u, v] = poles[i + 1];
    const wire = 0x2c2c2f;
    const at = (t: number, offset: number) => [
      x + (u - x) * t,
      z + (v - z) * t + offset,
    ];
    for (const [s, h] of [
      [-0.84, 11.57],
      [0, 12.96],
      [0.84, 11.57],
      [0.13, 7.73],
    ]) {
      let y = h;
      for (let j = 1; j <= 5; j++) {
        const t = j / 5,
          previous = (j - 1) / 5;
        const top = h - 0.094 * (u - x) * t * (1 - t);
        const a = at(previous, s + 0.017),
          b = at(t, s + 0.017),
          c = at(t, s - 0.017),
          e = at(previous, s - 0.017);
        trim.wall(a, b, [y, top], [top + 0.033, y + 0.033], wire);
        trim.wall(c, e, [top, y], [y + 0.033, top + 0.033], wire);
        trim.quad(e, c, b, a, [y, top], [top, y], wire);
        y = top;
      }
    }
  }
}
