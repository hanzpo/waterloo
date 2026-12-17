import * as T from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// What stands behind the panels, for a car that is broken open. Metres in the
// car's own frame: x to the driver's side, y up from the ground, z ahead.
const iron = 0x55585a,
  cast = 0x6f7477,
  bright = 0x8d9295,
  black = 0x1b1c1e,
  plastic = 0x2b2d30,
  rubber = 0x121314,
  sheet = 0x3a3e42,
  rust = 0x6d5144;

const frames: Record<
  string,
  {
    floor: number;
    nose: number;
    top: number;
    half: number;
    well: number;
    high: number;
  }
> = {
  sedan: { floor: 0.22, nose: 0.78, top: 0.86, half: 0.6, well: 0.33, high: 0 },
  suv: { floor: 0.3, nose: 0.97, top: 1.06, half: 0.65, well: 0.4, high: 0.17 },
};

function build(layout: string) {
  const soft: T.BufferGeometry[] = [],
    hard: T.BufferGeometry[] = [];
  const finish = (
    geometry: T.BufferGeometry,
    color: number,
    list: T.BufferGeometry[],
  ) => {
    geometry.deleteAttribute("uv");
    const g = mergeVertices(geometry, 1e-4);
    const n = g.attributes.position.count,
      c = new T.Color(color),
      tint = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(tint, i * 3);
    g.setAttribute("color", new T.BufferAttribute(tint, 3));
    list.push(g);
  };
  const box = (
    list: T.BufferGeometry[],
    color: number,
    [w, h, d]: number[],
    [x, y, z]: [number, number, number],
    turn = [0, 0, 0],
    cut = 1,
  ) =>
    finish(
      new T.BoxGeometry(w, h, d, cut, 1, 1)
        .applyMatrix4(
          new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn)),
        )
        .translate(x, y, z),
      color,
      list,
    );
  const block = (
    list: T.BufferGeometry[],
    color: number,
    [w, h, d]: number[],
    [x, y, z]: [number, number, number],
    r = 0.02,
    rx = 0,
  ) =>
    finish(
      new RoundedBoxGeometry(w, h, d, 1, r).rotateX(rx).translate(x, y, z),
      color,
      list,
    );
  const rod = (
    list: T.BufferGeometry[],
    color: number,
    r: number,
    long: number,
    [x, y, z]: [number, number, number],
    axis = "x",
    sides = 14,
  ) => {
    const g = new T.CylinderGeometry(r, r, long, sides);
    if (axis === "x") g.rotateZ(Math.PI / 2);
    if (axis === "z") g.rotateX(Math.PI / 2);
    finish(g.translate(x, y, z), color, list);
  };
  const hose = (
    list: T.BufferGeometry[],
    color: number,
    r: number,
    points: number[][],
    steps = 12,
  ) =>
    finish(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        steps,
        r,
        6,
      ),
      color,
      list,
    );

  function assemble() {
    const loose = mergeGeometries(soft);
    const geometry = mergeGeometries([loose, mergeGeometries(hard)]);
    return { geometry, bent: loose.attributes.position.count };
  }

  if (layout === "electric" || layout === "sport" || layout === "supercar") {
    const mid = layout === "supercar";
    const electric = layout === "electric";
    const beam = mid ? 0.29 : 0.39;
    const front = mid ? 1.83 : 2.01;
    const rear = mid ? -1.99 : -2.1;
    for (const z of [front, rear])
      box(soft, cast, [1.28, 0.11, 0.064], [0, beam, z], [0, 0, 0], 10);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        box(soft, iron, [0.08, 0.12, 0.96], [side * 0.46, beam, end * 1.48]);
      box(soft, sheet, [0.055, 0.32, 0.82], [side * 0.53, 0.42, 1.42]);
    }
    box(
      soft,
      black,
      [1.01, mid ? 0.17 : 0.28, 0.08],
      [0, beam + 0.038, front - 0.07],
    );
    for (let i = 0; i < (mid ? 6 : 10); i++)
      box(
        soft,
        cast,
        [0.89, 0.009, 0.02],
        [0, beam - 0.041 + i * 0.022, front - 0.022],
      );
    if (electric) {
      box(hard, sheet, [1.31, 0.066, 2.11], [0, 0.194, 0]);
      for (const z of [1.5, -1.37]) {
        rod(hard, cast, 0.124, 0.43, [0, 0.34, z], "x", 12);
        box(hard, plastic, [0.32, 0.091, 0.24], [0, 0.485, z]);
        for (const x of [-0.139, -0.09])
          hose(
            hard,
            0xdc5b21,
            0.017,
            [
              [x, 0.478, z],
              [x - 0.16, 0.422, z],
              [x - 0.16, 0.23, z * 0.67],
            ],
            6,
          );
      }
    } else {
      const z = mid ? -1.38 : 1.361;
      const count = mid ? 5 : 3;
      block(hard, iron, [0.53, 0.33, 0.76], [0, 0.42, z]);
      for (const side of [-1, 1]) {
        block(hard, plastic, [0.216, 0.11, 0.68], [side * 0.169, 0.603, z]);
        for (let i = 0; i < count; i++) {
          const l = z + (i / (count - 1) - 0.5) * 0.535;
          box(hard, bright, [0.144, 0.012, 0.034], [side * 0.167, 0.661, l]);
          hose(
            hard,
            cast,
            0.033,
            [
              [side * 0.25, 0.55, l],
              [side * 0.362, 0.494, l],
              [side * 0.356, 0.328, l],
              [side * 0.32, 0.303, z - 0.34],
            ],
            5,
          );
        }
      }
    }
    if (mid || electric)
      block(
        hard,
        black,
        [0.87, mid ? 0.15 : 0.113, 0.58],
        [0, mid ? 0.42 : 0.61, 1.377],
      );
    return assemble();
  }
  const { floor, nose, top, half, well, high } = frames[layout];
  // Engine across the car, gearbox on the driver's side.
  const e = floor + 0.1 + high * 0.5,
    head = top - 0.1;
  const tall = head - e;
  block(hard, iron, [0.5, tall * 0.56, 0.36], [-0.12, e + tall * 0.28, 1.28]);
  block(hard, cast, [0.5, tall * 0.26, 0.3], [-0.12, e + tall * 0.68, 1.28]);
  block(hard, plastic, [0.46, 0.06, 0.34], [-0.12, head - 0.02, 1.28], 0.018);
  for (const x of [-0.26, -0.165, -0.07, 0.025]) {
    box(hard, black, [0.055, 0.016, 0.27], [x, head + 0.014, 1.28]);
    hose(
      hard,
      bright,
      0.021,
      [
        [x, head - 0.1, 1.42],
        [x, head - 0.06, 1.49],
        [x, head - 0.16, 1.535],
        [x, head - 0.25, 1.5],
      ],
      7,
    );
    box(hard, iron, [0.05, 0.05, 0.1], [x, e + tall * 0.3, 1.48]);
  }
  rod(hard, cast, 0.03, 0.42, [-0.12, head - 0.26, 1.5]);
  rod(hard, black, 0.03, 0.022, [-0.28, head + 0.02, 1.2], "y");
  block(hard, black, [0.46, 0.1, 0.3], [-0.12, e - 0.03, 1.28]);
  rod(hard, cast, 0.15, 0.1, [0.17, e + 0.16, 1.28], "x", 18);
  block(hard, cast, [0.24, 0.24, 0.28], [0.32, e + 0.14, 1.28], 0.04);
  for (const z of [1.18, 1.28, 1.38])
    box(hard, iron, [0.22, 0.02, 0.02], [0.32, e + 0.27, z]);
  // Belt side.
  for (const [r, y, z] of [
    [0.085, e + 0.08, 1.28],
    [0.05, e + tall * 0.45, 1.42],
    [0.06, e + tall * 0.6, 1.2],
  ]) {
    rod(hard, black, r, 0.035, [-0.4, y, z], "x", 18);
    rod(hard, bright, r * 0.55, 0.042, [-0.4, y, z], "x", 12);
  }
  rod(hard, bright, 0.07, 0.14, [-0.31, e + tall * 0.45, 1.5], "x", 14);

  // Battery, air box, coolant and brake fluid.
  const shelf = top - 0.34;
  block(
    soft,
    black,
    [0.2, 0.18, 0.25],
    [half - 0.17, shelf + 0.12, 1.52],
    0.01,
  );
  box(soft, 0xa9a9a2, [0.14, 0.004, 0.11], [half - 0.17, shelf + 0.213, 1.5]);
  rod(soft, 0xa32a22, 0.016, 0.03, [half - 0.21, shelf + 0.22, 1.6], "y", 8);
  rod(soft, iron, 0.016, 0.03, [half - 0.09, shelf + 0.22, 1.6], "y", 8);
  hose(
    soft,
    0x8f241e,
    0.009,
    [
      [half - 0.21, shelf + 0.235, 1.6],
      [half - 0.28, shelf + 0.24, 1.52],
      [0.16, e + 0.35, 1.44],
    ],
    8,
  );
  block(
    soft,
    plastic,
    [0.24, 0.2, 0.28],
    [-half + 0.16, shelf + 0.1, 1.56],
    0.02,
  );
  hose(
    soft,
    rubber,
    0.036,
    [
      [-half + 0.2, shelf + 0.16, 1.42],
      [-half + 0.24, head - 0.06, 1.28],
      [-0.3, head - 0.06, 1.12],
      [-0.16, head - 0.1, 1.1],
    ],
    14,
  );
  block(
    soft,
    0x8f9588,
    [0.14, 0.16, 0.12],
    [-half + 0.12, shelf + 0.14, 1.16],
    0.02,
  );
  rod(soft, black, 0.028, 0.03, [-half + 0.12, shelf + 0.235, 1.16], "y", 10);
  block(
    soft,
    0x9b9a8c,
    [0.1, 0.09, 0.08],
    [half - 0.2, top - 0.14, 1.03],
    0.015,
  );

  // Cooling pack and the frame that carries it.
  const low = floor + 0.08,
    cool = nose - 0.09 - low,
    mid = low + cool / 2;
  const face = 2.0;
  box(soft, 0x26282a, [0.86, cool, 0.035], [0, mid, face], [0, 0, 0], 8);
  for (let y = low + 0.03; y < low + cool - 0.02; y += 0.026)
    finish(
      new T.PlaneGeometry(0.84, 0.009, 8, 1).translate(0, y, face + 0.027),
      0x84898c,
      soft,
    );
  for (const x of [-0.45, 0.45])
    box(soft, black, [0.05, cool + 0.02, 0.06], [x, mid, face]);
  for (const x of [-0.21, 0.21]) {
    const r = Math.min(0.2, cool * 0.46);
    finish(
      new T.TorusGeometry(r, 0.018, 5, 18).translate(x, mid, face - 0.05),
      black,
      soft,
    );
    rod(soft, black, 0.05, 0.05, [x, mid, face - 0.06], "z", 10);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * 2 * Math.PI;
      box(
        soft,
        plastic,
        [0.055, r * 0.9, 0.006],
        [x - Math.sin(a) * r * 0.52, mid + Math.cos(a) * r * 0.52, face - 0.05],
        [0, 0, a],
      );
    }
  }
  box(
    soft,
    sheet,
    [2 * half + 0.16, 0.045, 0.07],
    [0, nose - 0.05, face],
    [0, 0, 0],
    14,
  );
  box(
    soft,
    sheet,
    [2 * half + 0.1, 0.05, 0.07],
    [0, low - 0.03, face],
    [0, 0, 0],
    14,
  );
  for (const x of [-half + 0.02, half - 0.02])
    box(
      soft,
      sheet,
      [0.05, nose - low, 0.06],
      [x, (nose + low) / 2 - 0.04, face],
    );
  hose(
    soft,
    rubber,
    0.024,
    [
      [0.36, nose - 0.14, face - 0.03],
      [0.3, nose - 0.1, 1.82],
      [0.2, head - 0.08, 1.62],
      [0.1, head - 0.12, 1.45],
    ],
    14,
  );
  hose(
    soft,
    rubber,
    0.024,
    [
      [-0.36, low + 0.08, face - 0.03],
      [-0.4, low + 0.1, 1.8],
      [-0.32, e + 0.12, 1.5],
    ],
    10,
  );

  // The bar behind the bumper, and the rails that carry it.
  const beam = floor + 0.27 + high * 0.4;
  for (const [x, z, w, turn] of [
    [0, 2.16, 0.62, 0],
    [0.43, 2.14, 0.27, 0.13],
    [-0.43, 2.14, 0.27, -0.13],
    [0.63, 2.085, 0.16, 0.45],
    [-0.63, 2.085, 0.16, -0.45],
  ]) {
    box(
      soft,
      cast,
      [w, 0.1, 0.05],
      [x, beam, z],
      [0, turn, 0],
      w > 0.3 ? 8 : 3,
    );
    box(
      soft,
      iron,
      [w, 0.022, 0.056],
      [x, beam, z],
      [0, turn, 0],
      w > 0.3 ? 8 : 3,
    );
  }
  for (const side of [1, -1]) {
    const x = side * (half - 0.13);
    box(soft, iron, [0.08, 0.09, 0.12], [x, beam, 2.06]);
    for (let z = 1.06; z < 1.98; z += 0.15)
      box(soft, sheet, [0.075, 0.11, 0.152], [x, beam - 0.02, z]);
    box(
      soft,
      iron,
      [0.28, 0.16, 0.05],
      [side * (half + 0.02), nose - 0.15, 2.02],
    );
    rod(
      soft,
      plastic,
      0.075,
      0.06,
      [side * (half + 0.06), nose - 0.14, 2.06],
      "z",
      14,
    );
    rod(
      soft,
      bright,
      0.05,
      0.065,
      [side * (half + 0.06), nose - 0.14, 2.065],
      "z",
      12,
    );

    // Strut, spring and lower arm in the wheel well.
    const hub = well,
      sx = side * (half - 0.005);
    rod(hard, sheet, 0.085, 0.05, [sx, top - 0.12, 1.42], "y", 12);
    rod(
      hard,
      black,
      0.026,
      top - hub - 0.1,
      [sx, (top + hub) / 2 - 0.05, 1.42],
      "y",
      8,
    );
    const coil: number[][] = [];
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * 5 * 2 * Math.PI;
      coil.push([
        sx + 0.062 * Math.cos(a),
        hub + 0.14 + ((top - hub - 0.3) * i) / 30,
        1.42 + 0.062 * Math.sin(a),
      ]);
    }
    finish(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(coil.map((p) => new T.Vector3(...p))),
        40,
        0.009,
        3,
      ),
      iron,
      hard,
    );
    box(
      hard,
      rust,
      [0.34, 0.035, 0.08],
      [side * (half - 0.15), hub - 0.1, 1.42],
    );
    rod(hard, iron, 0.02, 0.34, [side * (half - 0.15), hub, 1.4], "x", 8);
  }
  box(
    soft,
    sheet,
    [2 * half + 0.24, top - floor + 0.04, 0.03],
    [0, (top + floor) / 2 + 0.05, 0.99],
    [0, 0, 0],
    10,
  );
  box(hard, rust, [1, 0.07, 0.12], [0, floor, 1.2]);

  // Behind the rear bumper.
  const boot = layout === "suv" ? 0.94 : 0.9;
  box(soft, cast, [1.3, 0.1, 0.05], [0, beam, -2.16], [0, 0, 0], 12);
  box(
    soft,
    sheet,
    [1.5, boot - floor - 0.08, 0.025],
    [0, (boot + floor) / 2 + 0.02, -2.04],
    [0, 0, 0],
    14,
  );
  for (const x of [-0.5, 0.5])
    box(soft, iron, [0.08, 0.09, 0.14], [x, beam, -2.1]);
  rod(soft, rust, 0.08, 0.46, [0.24, floor + 0.04, -1.8], "x", 10);

  return assemble();
}

const made = new Map<string, { geometry: T.BufferGeometry; bent: number }>();
export function engineBay(layout: string) {
  if (!made.has(layout)) made.set(layout, build(layout));
  return made.get(layout);
}

export const engineMaterial = new T.MeshStandardMaterial({
  name: "engine bay",
  vertexColors: true,
  metalness: 0.35,
  roughness: 0.52,
  side: T.DoubleSide,
});
