import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { serviceAsphalt } from "./museum-lane.ts";
import { sections, serviceGrade as grade } from "./service-grade.ts";
const at = (
  row: { x: number; row: number[][] },
  i: number,
  h = 0,
): [number, number, number] => [row.x, row.row[i][1] + h, row.row[i][0]];
export function serviceLane(b: Build) {
  const drive = serviceAsphalt();
  const scree = t.ballast.clone();
  scree.color.setRGB(2.48, 2.38, 2.24);
  scree.normalScale.setScalar(0.31);
  const curb = 0xb2afa5,
    paint = 0xb98635;
  // Crown and pavement break at every cross section. The south bank
  // has a masonry edge. The north lawn rolls down to the pavers.
  function strip(
    p: [number[], number[], number[], number[]],
    m: MeshStandardMaterial,
  ) {
    b.face(
      p,
      m,
      p.map(([x, , z]) => [x, z]),
      [0, 2, 1, 0, 3, 2],
    );
  }
  const line = t.painted.clone();
  line.color.set(paint);
  const flag = (a: { x: number; row: number[][] }, k: number) =>
    at(a, k, 0.013);
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      c = sections[i],
      x = (a.x + c.x) * 0.5;
    const van = x >= 257.513 && x < 293.001;
    const turn = x >= 198.603 && x < 210.683;
    const mouth = x >= 195.24 && x < 212.992;
    const level =
      (x > 212.99 && x < 215.245) ||
      (x > 195.24 && x < 197.27) ||
      (x > 259.392 && x < 261.819);
    for (let j = 0; j < a.row.length - 1; j++) {
      const m =
        mouth && j >= 7
          ? j === 7 || turn
            ? drive
            : j === 8
              ? t.stone
              : x < 198.603
                ? t.herring
                : scree
          : x < 195.24 && j >= 9
            ? t.herring
            : x > 212.991 && x < 215.245 && j >= 9
              ? scree
              : j === 4 || j === 7
                ? t.stone
                : j === 5 || j === 6
                  ? t.road
                  : j === 3 || j === 8 || j === 9
                    ? t.herring
                    : j > 9 && van
                      ? t.court
                      : j <= 2 &&
                          ((x > 259.392 && x < 261.819) ||
                            (x > 195.24 && x < 197.27))
                        ? t.herring
                        : t.grass;
      const h = m === t.grass && !(x < 215.245 && j >= 7) ? -0.011 : 0.013;
      strip([at(a, j, h), at(c, j, h), at(c, j + 1, h), at(a, j + 1, h)], m!);
    }
    // The taxi stand sits below the courtyard datum. Close the return
    // to the grass behind the tower without covering the rising passage.
    if (a.x >= 252.186 && c.x <= 266.62) {
      const l = at(a, 13),
        r = at(c, 13);
      strip(
        [l, r, [c.x, r[1], -9.863], [a.x, l[1], -9.863]],
        van ? t.court : t.grass,
      );
      if (!van)
        strip(
          [
            [a.x, l[1], -9.863],
            [c.x, r[1], -9.863],
            [c.x, 0, 3.481],
            [a.x, 0, 3.481],
          ],
          t.grass,
        );
    }
    const tick = (
      a: { x: number; row: number[][] },
      j: number,
      offset: number,
    ): [number, number, number] => {
      const [u, y, v] = flag(a, j);
      return [u, y + 0.006, v + offset];
    };
    if (x >= 215.245)
      strip(
        [
          tick(a, 6, -0.041),
          tick(c, 6, -0.041),
          tick(c, 6, 0.041),
          tick(a, 6, 0.041),
        ],
        line,
      );
    if (!level) {
      b.tube(at(a, 4, 0.05), at(c, 4, 0.05), 0.136, curb);
      if (!mouth) b.tube(at(a, 8, 0.05), at(c, 8, 0.05), 0.136, curb);
    }
    if (x >= 215.245 && x < 249.389) {
      const p = at(a, 10, -0.063),
        q = at(c, 10, -0.063);
      const r = at(a, 11, 0.035),
        s = at(c, 11, 0.035);
      // Keep this face vertical, ending at the chamfered cap.
      r[2] = p[2] - 0.018;
      s[2] = q[2] - 0.018;
      b.face([q, p, r, s], t.stone, [
        [q[0], q[1]],
        [p[0], p[1]],
        [r[0], r[1]],
        [s[0], s[1]],
      ]);
      b.tube(r, s, 0.139, curb);
      for (let k = 1; k < 4; k++) {
        const h = k * 0.109;
        if (p[1] + h > r[1] - 0.069 || q[1] + h > s[1] - 0.069) continue;
        b.tube(
          [p[0], p[1] + h, p[2] - 0.016],
          [q[0], q[1] + h, q[2] - 0.016],
          0.012,
          0x686760,
        );
      }
    }
  }
  // Both ends now meet the sloping aprons of the adjacent roads.
  // Exterior seam at each bridge pier, plus two grated catch basins.
  for (const [x, z] of [
    [230.117, -31.403],
    [233.595, -31.403],
    [230.117, -14.939],
    [233.595, -14.939],
  ])
    b.contact(x, z, 1.381, 0.703, grade(x, z)! + 0.027);
  for (const [x, z] of [
    [228.22, -25.333],
    [243.302, -18.929],
  ]) {
    const h = grade(x, z)! + 0.024;
    b.box(x, h, z, 0.61, 0.014, 0.409, 0x4f4b46);
    for (let i = -4; i <= 4; i++)
      b.box(x + 0.061 * i, h + 0.011, z, 0.041, 0.009, 0.351, 0x292a28);
  }
  // Street View shows the small black lamp up the north bank.
  const x = 240.918,
    z = -28.307,
    y = grade(x, z)!;
  b.pole(x, y + 1.912, z, 0.113, 3.821, 0x303131);
  b.box(x, y + 3.813, z + 0.245, 0.158, 0.152, 0.572, 0x3b3c3d);
  b.box(x, y + 3.745, z + 0.34, 0.134, 0.026, 0.335, 0xfff7ec);
  b.walls.between(y - 1, y + 1.98).add([x, z], [x, z], 0.063);
}
