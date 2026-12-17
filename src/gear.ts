import {
  BufferGeometry,
  Float32BufferAttribute,
  Uint16BufferAttribute,
  MathUtils,
} from "three";

// The head is fitted in the same normalized bind space as portrait.glb.
// Each piece joins the existing detail mesh and shares its skinned draw call.
const { smoothstep } = MathUtils;
const turn = 2 * Math.PI;
export function detailGeometry(points: number[], indices: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(points, 3));
  g.setAttribute(
    "uv",
    new Uint16BufferAttribute(
      new Uint16Array((2 * points.length) / 3),
      2,
      true,
    ),
  );
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Sweep a closed cross-section, or terminate the two ends with a single
// pole each. Use wrapped indices so there are no doubled seam vertices.
function shell(
  segments: number,
  rows: number,
  point: (j: number, b: number) => number[],
  loop = false,
) {
  const xyz = [],
    indices: number[] = [],
    rings: number[][] = [];
  for (let j = 0; j < rows; j++) {
    const count = !loop && (j === 0 || j === rows - 1) ? 1 : segments;
    const row: number[] = [];
    for (let k = 0; k < count; k++) {
      row.push(xyz.length / 3);
      xyz.push(...point(j, (k * turn) / segments));
    }
    rings.push(row);
  }
  for (let j = 0; j < (loop ? rows : rows - 1); j++) {
    const lo = rings[j],
      hi = rings[(j + 1) % rows];
    for (let k = 0; k < segments; k++) {
      const a = lo[k % lo.length],
        b = lo[(k + 1) % lo.length];
      const c = hi[k % hi.length],
        d = hi[(k + 1) % hi.length];
      if (a !== b) indices.push(a, b, c);
      if (c !== d) indices.push(c, b, d);
    }
  }
  return detailGeometry(xyz, indices);
}

function ball(
  [x, y, z]: [number, number, number],
  radius: number,
  low: boolean,
) {
  const rows = low ? 4 : 7;
  return shell(low ? 6 : 12, rows + 1, (j, a) => {
    const t = (j / rows - 0.5) * Math.PI,
      r = radius * Math.cos(t);
    return [x + r * Math.sin(a), y + radius * Math.sin(t), z + r * Math.cos(a)];
  });
}
function hoop(
  [x, y, z]: number[],
  radius: number,
  wire: number,
  angle: number,
  low: boolean,
) {
  const rows = low ? 4 : 7;
  return shell(
    low ? 10 : 24,
    rows,
    (j, a) => {
      const t = (j * turn) / rows,
        r = radius + wire * Math.cos(t);
      const u = r * Math.cos(a),
        v = wire * Math.sin(t);
      return [
        x + u * Math.cos(angle) + v * Math.sin(angle),
        y + r * Math.sin(a),
        z + v * Math.cos(angle) - u * Math.sin(angle),
      ];
    },
    true,
  );
}

// Sample the HM08 UV map on the final sculpt. A piercing follows the lip,
// brow or nostril, even when the user changes a single facial feature.
function anchor(geometry: BufferGeometry, fx: number, fy: number) {
  const { uv, position } = geometry.attributes;
  const x = 0.453 + fy / 1000,
    y = 0.2584 + fx / 1000;
  const index = geometry.index!.array;
  for (let k = 0; k < index.length; k += 3) {
    const i = index[k],
      j = index[k + 1],
      l = index[k + 2];
    const ax = uv.getX(i),
      ay = uv.getY(i);
    const bx = uv.getX(j) - ax,
      by = uv.getY(j) - ay;
    const cx = uv.getX(l) - ax,
      cy = uv.getY(l) - ay;
    const det = bx * cy - by * cx;
    if (Math.abs(det) < 1e-12) continue;
    const b = ((x - ax) * cy - (y - ay) * cx) / det;
    if (b < 0 || b > 1) continue;
    const c = ((y - ay) * bx - (x - ax) * by) / det;
    if (c < 0 || c + b > 1) continue;
    return [0, 1, 2].map(
      (n) =>
        position.getComponent(i, n) * (1 - b - c) +
        position.getComponent(j, n) * b +
        position.getComponent(l, n) * c,
    );
  }
  // Simplification can nick the boundary of a small UV island.
  let closest = Infinity,
    best = 0;
  for (let i = 0; i < uv.count; i++) {
    const distance = (uv.getX(i) - x) ** 2 + (uv.getY(i) - y) ** 2;
    if (distance < closest) {
      closest = distance;
      best = i;
    }
  }
  return [position.getX(best), position.getY(best), position.getZ(best)];
}
export function jewellery(
  head: BufferGeometry,
  { earrings, piercing }: { earrings?: number; piercing?: number },
  low: boolean | number,
  add: (g: BufferGeometry, b: number) => number | void,
) {
  const jewel = (g: BufferGeometry) => add(g, 7);
  for (const s of [-1, 1]) {
    if (!earrings) break;
    const [x, y, z] = anchor(head, -s * 69.9, -17.9);
    if (earrings === 1 || earrings === 4)
      jewel(ball([x + s * 0.001, y, z + 0.0014], 0.004, low as boolean));
    if ([2, 3, 5].includes(earrings)) {
      const r = earrings === 3 ? 0.021 : 0.009;
      jewel(
        hoop(
          [x + s * 0.002, y - r + 0.001, z],
          r,
          0.00175,
          s * 0.82,
          low as boolean,
        ),
      );
      if (earrings === 5)
        jewel(
          hoop(
            [x + s * 0.005, y - 0.003, z - 0.005],
            0.007,
            0.0014,
            s * 0.95,
            low as boolean,
          ),
        );
    }
    if (earrings === 4) {
      jewel(
        hoop(
          [x + s * 0.001, y - 0.011, z + 0.001],
          0.008,
          0.00115,
          s * 0.48,
          low as boolean,
        ),
      );
      jewel(
        ball([x + s * 0.001, y - 0.021, z + 0.001], 0.0049, low as boolean),
      );
    }
  }
  if (piercing === 1 || piercing === 2) {
    const [x, y, z] = anchor(head, 5.1, -16.2);
    if (piercing === 1)
      jewel(ball([x - 0.001, y, z + 0.0007], 0.0029, low as boolean));
    else
      jewel(
        hoop([x, y - 0.004, z - 0.0008], 0.0058, 0.0012, -0.72, low as boolean),
      );
  }
  if (piercing === 3) {
    const [x, y, z] = anchor(head, 0, -12.95);
    jewel(hoop([x, y - 0.004, z + 0.002], 0.006, 0.00135, 0, low as boolean));
  }
  if (piercing === 4 || piercing === 5) {
    for (const s of [-1, 1]) {
      const [x, y, z] =
        piercing === 4
          ? anchor(head, s * 6.25, 7.8)
          : anchor(head, -22 + s * 0.75, -43 + s * 2.15);
      jewel(ball([x, y, z + 0.00165], 0.0026, low as boolean));
    }
  }
}

// Fit the crown just outside the largest scalp and above the ears. Tuck
// the hair under the band, keeping long strands free below the nape.
function band({ sex, hat }: { sex?: number; hat?: number }) {
  return {
    x: sex ? 0.085 : 0.09,
    z: sex ? 0.108 : 0.115,
    center: sex ? 0.003 : -0.005,
    height: (sex ? 0.764 : 0.771) + (hat === 4 ? 0.014 : 0),
    slope: 0.013,
  };
}
export function fitHair(g: BufferGeometry, t: Record<string, number>) {
  const p = g.attributes.position;
  const { x: rx, z: rz, center, height, slope } = band(t);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const h = y + (t.sex ? 0.008 : 0);
    if (t.hair === 11) {
      // Flatten and square off the curls without changing the scalp line.
      const top = smoothstep(h, 0.766, 0.88);
      x *= 1 - 0.09 * top;
      z -= 0.006 * top;
      y += 0.044 * top - 0.68 * Math.max(0, h - 0.847);
    } else if (t.hair === 12) {
      // Let the stacked bob fall to the shoulders. Keep the fringe above
      // the eyes and flare the back around the different collars.
      const tail = Math.max(0, 0.768 - h) * (1 - smoothstep(z, 0.059, 0.112));
      y -= tail * 0.87;
      x *= 1 + 0.17 * smoothstep(tail, 0.045, 0.152);
      z -=
        0.061 *
        smoothstep(tail, 0.046, 0.131) *
        (1 - smoothstep(z, -0.055, 0.044));
    } else if (t.hair === 13) {
      const tie = smoothstep(-z, 0.081, 0.134);
      y += tie * 0.045;
      z -= tie * 0.009;
    } else if (t.hair === 14) {
      x = -x;
      y += 0.018 * smoothstep(h, 0.768, 0.856);
    } else if (t.hair === 15) {
      y -= Math.max(0, 0.749 - h) * 0.55;
      z -=
        0.034 *
        (1 - smoothstep(h, 0.608, 0.705)) *
        (1 - smoothstep(z, -0.055, 0.038));
    } else if (t.hair === 16) {
      const k = 1 - 0.079 * smoothstep(h, 0.725, 0.814);
      x *= k;
      z = (z + 0.012) * k - 0.012;
      y -= 0.013 * smoothstep(h, 0.797, 0.882);
    }
    if (t.hat && t.hat !== 5) {
      const r = Math.hypot(x / rx, (z - center) / rz);
      const bottom = height + slope * Math.max(-1, (z - center) / rz);
      const offset = y - bottom;
      const fit = smoothstep(offset, -0.046, 0);
      const limit = 0.932 - 0.3 * smoothstep(offset, 0.016, 0.089);
      const k = 1 + fit * (Math.min(1, limit / Math.max(0.001, r)) - 1);
      x *= k;
      z = center + (z - center) * k;
      if (offset > 0.01) y = bottom + 0.01 + (offset - 0.01) * 0.45;
    }
    p.setXYZ(i, x, y, z);
  }
  if (t.hair === 14) {
    const a = g.index!.array;
    for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  }
}

// The peak has distinct upper and lower skins, a curved leading edge and
// a short return inside the crown. Reverse the peak for a backwards cap.
function peak(b: ReturnType<typeof band>, back: boolean, low: boolean) {
  const n = low ? 10 : 28;
  const xyz: number[] = [],
    index: number[] = [];
  const side = back ? -1 : 1;
  for (let i = 0; i <= n; i++) {
    const u = (i * 2) / n - 1;
    const span = Math.sqrt(1 - 0.82 * u * u);
    const z = b.z * span;
    const y = b.height + side * b.slope * span + 0.004 - 0.003 * u * u;
    for (const [front, h] of [
      [0, 0],
      [1, 0],
      [1, 0.004],
      [0, 0.004],
    ]) {
      xyz.push(
        0.904 * b.x * u,
        y + h - 0.012 * front,
        b.center + side * (z - 0.01 + front * (0.078 - 0.048 * u * u)),
      );
    }
    if (i)
      for (let j = 0; j < 4; j++) {
        const a = i * 4 + j,
          c = i * 4 + ((j + 1) % 4);
        index.push(a - 4, c - 4, a, c - 4, c, a);
      }
  }
  const end = n * 4;
  index.push(
    0,
    3,
    1,
    1,
    3,
    2,
    end,
    end + 1,
    end + 3,
    end + 1,
    end + 2,
    end + 3,
  );
  if (!back) index.reverse();
  return detailGeometry(xyz, index);
}

function headphones(
  { sex }: { sex?: number },
  low: boolean,
  add: (arch: BufferGeometry, b: number) => void,
  hair: BufferGeometry | undefined,
) {
  const n = low ? 12 : 28;
  const width = sex ? 0.106 : 0.111;
  const h = sex ? 0.728 : 0.734;
  let crown = sex ? 0.846 : 0.857;
  const points = hair?.attributes.position;
  for (let i = 0; i < (points?.count ?? 0); i++)
    if (Math.abs(points!.getZ(i)) < 0.022)
      crown = Math.max(crown, points!.getY(i));
  const rise = crown - h - 0.012;
  // The padded arch narrows into the outer cups.
  const arch = shell(low ? 6 : 12, n + 3, (j, a): [number, number, number] => {
    const t = (Math.PI * (j - 1)) / n;
    const cap = j === 0 || j === n + 2;
    const w = width + 0.005 * Math.sin(a);
    const v = Math.sin(t);
    return [
      cap ? (j === 0 ? width : -width) : w * Math.cos(t),
      h + (cap ? 0.013 : 0.018 + (rise + 0.007 * Math.sin(a)) * v),
      cap ? 0 : (0.009 + 0.009 * v) * Math.cos(a),
    ];
  });
  add(arch, 5);
  for (const s of [-1, 1]) {
    for (const [region, rings] of [
      [
        6,
        [
          [0.072, 0],
          [0.075, 0.026],
          [0.084, 0.034],
          [0.098, 0.034],
          [0.104, 0.029],
          [0.104, 0],
        ],
      ],
      [
        5,
        [
          [0.101, 0],
          [0.101, 0.034],
          [0.109, 0.037],
          [0.121, 0.032],
          [0.124, 0.027],
          [0.124, 0],
        ],
      ],
      [
        6,
        [
          [0.123, 0],
          [0.124, 0.021],
          [0.125, 0.02],
          [0.125, 0],
        ],
      ],
    ] satisfies [number, number[][]][]) {
      add(
        shell(low ? 10 : 24, rings.length, (j, a): [number, number, number] => {
          const [d, r] = rings[j];
          return [
            s * (d - (sex ? 0.005 : 0)),
            h + r * 1.17 * Math.sin(a),
            -s * r * Math.cos(a),
          ];
        }),
        region,
      );
    }
  }
}
export function headwear(
  t:
    | Record<string, number>
    | {
        skin?: number;
        shade?: number;
        shoulders?: number;
        chest?: number;
        arms?: number;
        waist?: number;
        hips?: number;
        legs?: number;
        sex?: number;
        hat?: number;
      },
  low: boolean | number,
  add: (hat: BufferGeometry, b: number) => void,
  hair?: BufferGeometry | null,
) {
  if (!t.hat) return;
  if (t.hat === 5) return headphones(t, low as boolean, add, hair!);
  const b = band(t);
  const knit = t.hat === 3,
    bucket = t.hat === 4;
  const crown = knit
    ? [
        [0, 0.015],
        [0.95, 0.001],
        [1.04, 0],
        [1.064, 0.004],
        [1.07, 0.031],
        [1.04, 0.035],
        [1, 0.035],
        [1.015, 0.056],
        [0.95, 0.075],
        [0.8, 0.094],
        [0.59, 0.108],
        [0.26, 0.115],
        [0, 0.116],
      ]
    : bucket
      ? [
          [0, 0.006],
          [0.9, 0],
          [1.34, -0.018],
          [1.37, -0.016],
          [1.36, -0.013],
          [1.05, 0.004],
          [1.016, 0.013],
          [0.955, 0.074],
          [0.9, 0.082],
          [0.55, 0.086],
          [0, 0.087],
        ]
      : [
          [0, 0.011],
          [0.91, 0],
          [1, 0],
          [1.012, 0.007],
          [0.993, 0.035],
          [0.94, 0.057],
          [0.81, 0.074],
          [0.57, 0.088],
          [0.31, 0.094],
          [0, 0.096],
        ];
  const hat = shell(
    low ? 16 : 40,
    crown.length,
    (j, a): [number, number, number] => {
      const [r, h] = crown[j];
      const front = Math.cos(a);
      return [
        b.x * r * Math.sin(a),
        b.height + h + b.slope * front * r * (1 - smoothstep(h, 0.016, 0.089)),
        b.center + b.z * r * front,
      ];
    },
  );
  add(hat, 5);
  if (!knit && !bucket) {
    add(peak(b, t.hat === 2, low as boolean), 5);
    add(ball([0, b.height + 0.095, b.center], 0.006, low as boolean), 5);
  }
}
