import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial } from "three";
import { texture, textures as t } from "./build.ts";
import { earthGrade } from "./earth-grade.ts";
import { arcadeBowls } from "./earth-underpass.ts";

// Two views of the hanging planting, baked from EIT-flowers.blend.
// Fold the outside along the lip of the pot and tilt the ends back.
// Keep the central mound closed from the upper floors of Physics.
export function arcadePlanting(b: Build) {
  const petals = new MeshStandardMaterial({
    name: "Physics Walk planting",
    map: texture("art/Arcade-petunias"),
    color: 0xfde3e0,
    alphaTest: 0.364,
    roughness: 0.89,
    side: DoubleSide,
  });
  // Along a strip, the bottom trail lies against the bowl, the middle
  // leaves spill over the rim and the blossoms turn in towards the crown.
  function bend(
    { x, z, base, r }: { x: number; z: number; base: number; r: number },
    angle: number,
    second: boolean,
    flip: boolean,
    lift: number,
    reach: number,
  ) {
    const pts: number[][] = [],
      uv: number[][] = [],
      tri: number[] = [];
    const c = Math.cos(angle),
      s = Math.sin(angle);
    for (const [v, h, depth, span] of [
      [0.022, 0.056, 0.903, 1.177],
      [0.338, 0.465, 1.382, 1.472],
      [0.556, 0.677, 1.133, 1.421],
      [0.947, 1.047, 0.02, 1.173],
    ]) {
      for (const u of [-1, -0.5, 0, 0.5, 1]) {
        const f = depth * r * (1 - u * u * 0.587) * reach,
          t = u * span * r;
        pts.push([
          x + c * t + s * f,
          base + h + lift * v - 0.073 * u * u,
          z - s * t + c * f,
        ]);
        uv.push([0.253 + (second ? 0.49 : 0) + u * (flip ? -0.232 : 0.232), v]);
        const i = pts.length - 1;
        if (u > -1 && i > 5) tri.push(i - 6, i - 5, i, i - 6, i, i - 1);
      }
    }
    b.face(pts, petals, uv, tri);
  }
  // Fold a small centre clump across the open tops of the drapes.
  for (const [i, { x, z, r, base }] of arcadeBowls.entries()) {
    const u = i ? 0.746 : 0.255,
      w = 0.79 * r;
    b.face(
      [
        [x - w, base + 0.68, z + w],
        [x + w, base + 0.693, z + w],
        [x + w, base + 0.754, z - w],
        [x - w, base + 0.702, z - w],
        [x, base + 0.962, z],
      ],
      petals,
      [
        [u - 0.104, 0.428],
        [u + 0.136, 0.428],
        [u + 0.136, 0.698],
        [u - 0.104, 0.698],
        [u, 0.576],
      ],
      [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4],
    );
    const d = 1.83 * r;
    b.face(
      [
        [x - d, z + d],
        [x + d, z + d],
        [x + d, z - d],
        [x - d, z - d],
      ].map(([a, b]) => [a, earthGrade(a, b)! + 0.034, b]),
      t.contact,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
  }
  const [walk, steps] = arcadeBowls;
  bend(walk, -0.673, false, false, 0.01, 1);
  bend(walk, 0.927, false, true, -0.078, 0.961);
  bend(walk, 2.527, true, false, 0.047, 0.944);
  bend(walk, 4.078, false, false, 0.082, 0.919);
  bend(steps, -0.436, true, false, 0.003, 0.983);
  bend(steps, 1.084, true, true, -0.044, 0.935);
  bend(steps, 2.683, false, false, 0.075, 1.02);
  bend(steps, 4.248, true, true, 0.096, 0.91);
}
