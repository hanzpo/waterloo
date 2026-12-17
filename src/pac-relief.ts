import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { Shape, ShapeUtils, Vector2 } from "three";
import { maple } from "./door-panels.ts";
import { textures as t } from "./build.ts";

const plaque = 0x282628;
const steel = 0xbfbab2;
const rot = (3 * Math.PI) / 4;
// The two boards sit on the raked concrete face above 1817. Measurements
// below are relative to the visible widths of the four leaves.
export function warriorsRelief(b: Build) {
  const at = (x: number, d: number): [number, number] => [
    25.367 + (d - x) * Math.SQRT1_2,
    -22.507 - (d + x) * Math.SQRT1_2,
  ];
  const panel = (
    h: number,
    y: number,
    d: number,
    w: number,
    depth: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = at(0, d);
    b.box(x, y, z, w, h, depth, c, rot, 0, 0, m);
  };
  const formed = t.stone.clone();
  formed.color.setRGB(4.022, 3.891, 3.377);
  formed.normalScale.setScalar(0.27);
  formed.userData.scale = 3.326;
  const veneer = maple().clone();
  veneer.color.setRGB(1.182, 0.54, 0.218);
  veneer.emissive.setRGB(0.021, 0.007, 0.002);
  veneer.roughness = 0.487;
  const endGrain = veneer.clone();
  endGrain.color.setRGB(0.777, 0.328, 0.126);
  endGrain.emissive.setRGB(0.013, 0.005, 0.001);
  b.line(at(2.556, 0), at(-2.556, 0), 1.894, 0.218, 4.262, 0xcfccc2);
  b.wall(at(-2.556, 0.115), at(2.556, 0.115), -0.235, 4.266, formed);
  panel(1.049, 0.29, 0.138, 4.796, 0.053, plaque);
  panel(0.093, 0.886, 0.155, 5.082, 0.117, steel, t.zinc);
  panel(0.062, 0.883, 0.219, 5.036, 0.017, 0xffefc8, t.lit);
  panel(1.822, 2.042, 0.143, 1.667, 0.054, plaque);
  for (const x of [-1.318, 1.318]) {
    const [l, z] = at(x, 0.226);
    b.box(l, 0.887, z, 0.021, 0.079, 0.021, steel, rot);
  }
  // Draw the relief as pieces with cutouts and a common veneer, so the
  // projecting edge still reads in profile from either upper flight.
  function cut(
    profile: number[][] | number | number[][][],
    holes: number[][][] = [],
    x = 0,
    y = 0,
    sx = 1,
    sy = 1,
  ) {
    const loop = (p: number[][]) =>
      p.map(([u, v]: number[]) => new Vector2(x + u * sx, y + v * sy));
    const outline = loop(profile as number[][]);
    const counters = holes.map(loop);
    const triangles = ShapeUtils.triangulateShape(outline, counters);
    const vertices = [outline, ...counters].flat();
    const skin = (
      { x, y }: { x: number; y: number },
      d: number,
    ): [number, number, number] => {
      const [l, z] = at(x, d);
      return [l, y, z];
    };
    const uv = ({ x, y }: { x: number; y: number }): [number, number] => [
      0.468 * (x + y),
      0.863 * (y - x),
    ];
    const front = 0.209;
    b.face(
      vertices.map((p) => skin(p, front)),
      veneer,
      vertices.map(uv),
      triangles.flat(),
    );
    for (const [i, ring] of [outline, ...counters].entries()) {
      if (ShapeUtils.isClockWise(ring) !== i > 0) ring.reverse();
      for (const [j, p] of ring.entries()) {
        const q = ring[(j + 1) % ring.length],
          d = p.distanceTo(q);
        b.face(
          [skin(p, 0.165), skin(q, 0.165), skin(q, front), skin(p, front)],
          endGrain,
          [
            [0, 0],
            [d, 0],
            [d, 0.044],
            [0, 0.044],
          ],
        );
      }
    }
  }
  // Four distinct walnut inlays leave dark, tapered reveals through
  // the plume and at the neck. The crest has no printed backing.
  function curved(start: number[], parts: number[][]) {
    const shape = new Shape();
    shape.moveTo(...(start as [number, number]));
    for (const p of parts) {
      if (p.length === 2) shape.lineTo(...(p as [number, number]));
      else
        shape.bezierCurveTo(
          ...(p as [number, number, number, number, number, number]),
        );
    }
    cut(
      shape.getPoints(6).map((p) => [p.x, p.y]),
      [],
      0,
      2.02,
      0.0155,
      0.0164,
    );
  }
  curved(
    [-43, -48],
    [
      [-32, -32, -36, -19, -40, -6],
      [-54, 41, 1, 72, 44, 34],
      [35, 22],
      [5, 46, -33, 29, -32, -7],
      [-29, -22, -25, -37, -40, -48],
    ],
  );
  curved(
    [-27, -9],
    [
      [-35, 19, -3, 42, 24, 27],
      [22, 24],
      [0, 35, -29, 17, -24, -8],
    ],
  );
  curved(
    [-22, -7],
    [
      [-27, 8, -14, 25, -3, 25],
      [-16, 18, -24, 3, -11, -25],
      [-8, -24, 0, -26, 4, -29],
      [-5, -28, -13, -30, -22, -34],
      [-20, -24, -19, -17, -22, -7],
    ],
  );
  curved(
    [1, 25],
    [
      [20, 26, 33, 15, 33, 1],
      [20, 0],
      [20, -3, 23, -6, 26, -6],
      [35, -6],
      [41, -44],
      [24, -38, 6, -28, -7, -20],
      [-20, -4, -16, 17, 1, 25],
    ],
  );
  // Original narrow, chamfered block shapes, including the black counters.
  const bowl = [
    [0, 0],
    [0, 1],
    [0.71, 1],
    [0.91, 0.939],
    [1, 0.84],
    [1, 0.156],
    [0.905, 0.065],
    [0.713, 0],
  ];
  const letters: Record<string, (number | number[][][] | number[][])[]> = {
    W: [
      1.372,
      [
        [0, 1],
        [0.228, 1],
        [0.302, 0.412],
        [0.434, 1],
        [0.568, 1],
        [0.692, 0.412],
        [0.794, 1],
        [1, 1],
        [0.817, 0],
        [0.614, 0],
        [0.491, 0.533],
        [0.382, 0],
        [0.18, 0],
      ],
    ] satisfies [number, number[][]],
    A: [
      1.052,
      [
        [0, 0],
        [0.337, 1],
        [0.665, 1],
        [1, 0],
        [0.724, 0],
        [0.667, 0.204],
        [0.332, 0.204],
        [0.274, 0],
      ],
      [
        [
          [0.394, 0.363],
          [0.614, 0.363],
          [0.497, 0.708],
        ],
      ],
    ] satisfies [number, number[][], number[][][]],
    R: [
      1.02,
      [
        [0, 0],
        [0, 1],
        [0.711, 1],
        [0.9, 0.951],
        [1, 0.842],
        [1, 0.628],
        [0.938, 0.527],
        [0.784, 0.441],
        [1, 0],
        [0.69, 0],
        [0.494, 0.392],
        [0.278, 0.392],
        [0.278, 0],
      ],
      [
        [
          [0.278, 0.552],
          [0.62, 0.552],
          [0.715, 0.608],
          [0.715, 0.772],
          [0.625, 0.837],
          [0.278, 0.837],
        ],
      ],
    ] satisfies [number, number[][], number[][][]],
    I: [
      0.363,
      [
        [0.067, 0],
        [0.067, 1],
        [0.93, 1],
        [0.93, 0],
      ],
    ] satisfies [number, number[][]],
    O: [
      1.023,
      [
        [0.261, 0],
        [0.089, 0.064],
        [0, 0.177],
        [0, 0.826],
        [0.079, 0.927],
        [0.264, 1],
        ...bowl.slice(2),
      ],
      [
        [
          [0.368, 0.158],
          [0.634, 0.158],
          [0.728, 0.225],
          [0.728, 0.769],
          [0.639, 0.835],
          [0.374, 0.835],
          [0.282, 0.767],
          [0.282, 0.224],
        ],
      ],
    ],
    S: [
      0.992,
      [
        [0, 0.278],
        [0.281, 0.278],
        [0.281, 0.221],
        [0.394, 0.157],
        [0.625, 0.157],
        [0.714, 0.218],
        [0.714, 0.326],
        [0.103, 0.598],
        [0.016, 0.686],
        [0.016, 0.836],
        [0.102, 0.927],
        [0.308, 1],
        [0.726, 1],
        [0.891, 0.949],
        [0.989, 0.856],
        [0.989, 0.727],
        [0.701, 0.727],
        [0.701, 0.775],
        [0.632, 0.835],
        [0.365, 0.835],
        [0.287, 0.775],
        [0.287, 0.704],
        [0.87, 0.444],
        [1, 0.345],
        [1, 0.161],
        [0.908, 0.065],
        [0.717, 0],
        [0.248, 0],
        [0.082, 0.071],
        [0, 0.168],
      ],
    ] satisfies [number, number[][]],
  };
  const word = [..."WARRIORS"].map((ch) => letters[ch]);
  const total = word.reduce((w, [d]) => w + (d as number), 0) + 7 * 0.247;
  const scale = 4.517 / total;
  let x = -2.2585;
  for (const [w, p, h] of word) {
    cut(
      p,
      h as number[][][] | undefined,
      x,
      -0.164,
      scale * (w as number),
      0.907,
    );
    x += ((w as number) + 0.247) * scale;
  }
}
