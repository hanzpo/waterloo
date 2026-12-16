// Reading-room furniture. All local carrel axes point from the open
// side of the desk into the alcove. The outlet is on the rear raceway.
import type { Build } from "./build.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MeshStandardMaterial,
} from "three";
import { maple } from "./door-panels.ts";
import { axes } from "./plan.ts";
import { seating } from "./porter-seating.ts";
import { reading } from "./porter-reading.ts";

function model(veneered = false) {
  const xyz: number[] = [],
    uv: number[] = [],
    rgb: number[] = [],
    index: number[] = [];
  const colour = new Color();
  function polygon(points: number[][], tone: number, flip = false) {
    const [a, b, c] = points;
    const k = xyz.length / 3;
    colour.set(tone);
    for (const p of points) {
      xyz.push(...p);
      if (veneered) {
        // The grain follows the horizontal axis of each individual panel.
        const side = a[0] === b[0] && a[0] === c[0];
        const shelf = a[1] === b[1] && a[1] === c[1];
        uv.push(
          0.789 - p[1] * 0.508 + (shelf ? p[2] * 0.37 : 0),
          0.518 + (side ? p[2] : p[0]) * 0.8,
        );
      }
      rgb.push(colour.r, colour.g, colour.b);
    }
    for (let i = 1; i + 1 < points.length; i++) {
      if (flip) index.push(k, k + i + 1, k + i);
      else index.push(k, k + i, k + i + 1);
    }
  }
  const face = (
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    tone: number,
    flip?: boolean,
  ) => polygon([a, b, c, d], tone, flip);
  function bar(
    l: number,
    r: number,
    b: number,
    h: number,
    v: number,
    w: number,
    tone: number,
    caps = true,
  ) {
    face([l, b, v], [l, h, v], [r, h, v], [r, b, v], tone);
    face([l, b, w], [l, h, w], [r, h, w], [r, b, w], tone, true);
    face([l, b, v], [l, b, w], [l, h, w], [l, h, v], tone);
    face([r, b, v], [r, b, w], [r, h, w], [r, h, v], tone, true);
    if (caps) {
      face([l, h, v], [l, h, w], [r, h, w], [r, h, v], tone);
      face([l, b, v], [l, b, w], [r, b, w], [r, b, v], tone, true);
    }
  }
  function finish() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(xyz, 3));
    g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    if (veneered) g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
  return { face, bar, polygon, finish };
}

function timber(far: boolean) {
  const { face, polygon, finish } = model(true);
  const wood = 0xb77050,
    edge = 0xa86948;
  // The high shoulders turn down to meet the front corner of the top.
  const contour = far
    ? [
        [-0.383, 0.884],
        [0.094, 1.331],
        [0.365, 1.329],
      ]
    : [
        [-0.383, 0.818],
        [-0.358, 0.908],
        [-0.242, 1.003],
        [-0.083, 1.092],
        [-0.004, 1.238],
        [0.058, 1.318],
        [0.189, 1.356],
        [0.307, 1.339],
        [0.365, 1.297],
      ];
  for (const side of [-1, 1]) {
    const inner = side * 0.487,
      outer = side * 0.511;
    // A fan from the low rear corner stays within every shoulder.
    for (const x of [inner, outer])
      polygon(
        [
          [x, 0.732, 0.365],
          [x, 0.732, -0.383],
          ...contour.map(([z, y]) => [x, y, z]),
        ],
        wood,
        x === inner ? side > 0 : side < 0,
      );
    for (let i = 1; i < contour.length; i++) {
      const [z0, y0] = contour[i - 1],
        [z1, y1] = contour[i];
      if (!far)
        face(
          [inner, y0, z0],
          [inner, y1, z1],
          [outer, y1, z1],
          [outer, y0, z0],
          edge,
          side < 0,
        );
    }
    face(
      [inner, 0.732, -0.383],
      [inner, 0.818, -0.383],
      [outer, 0.818, -0.383],
      [outer, 0.732, -0.383],
      edge,
      side < 0,
    );
  }
  const arch = far
    ? [
        [-0.487, 1.274],
        [0.487, 1.274],
      ]
    : [
        [-0.487, 1.247],
        [-0.283, 1.286],
        [0, 1.307],
        [0.283, 1.286],
        [0.487, 1.247],
      ];
  for (const z of [0.342, 0.364])
    polygon(
      [
        [0.487, 0.741, z],
        [-0.487, 0.741, z],
        ...arch.map(([x, y]) => [x, y, z]),
      ],
      wood,
      z > 0.35,
    );
  for (let j = 1; j < arch.length; j++) {
    const [l, h] = arch[j - 1],
      [r, t] = arch[j];
    if (!far)
      face([l, h, 0.342], [l, h, 0.364], [r, t, 0.364], [r, t, 0.342], edge);
  }
  if (!far) {
    face(
      [-0.486, 1.054, 0.084],
      [-0.486, 1.082, 0.084],
      [0.486, 1.082, 0.084],
      [0.486, 1.054, 0.084],
      wood,
    );
    face(
      [-0.486, 1.082, 0.084],
      [-0.486, 1.082, 0.341],
      [0.486, 1.082, 0.341],
      [0.486, 1.082, 0.084],
      wood,
    );
    face(
      [-0.486, 1.054, 0.084],
      [-0.486, 1.054, 0.341],
      [0.486, 1.054, 0.341],
      [0.486, 1.054, 0.084],
      edge,
      true,
    );
  }
  return finish();
}

function trestle(far: boolean) {
  const { face, bar, finish } = model();
  const charcoal = 0x37332f;
  // The leg frames continue through the perforated modesty panels into
  // the black runners. A small gap under each panel leaves the floor clear.
  for (const s of [-1, 1]) {
    const x = s * 0.49;
    if (far) {
      face(
        [x, 0.038, -0.362],
        [x, 0.038, 0.347],
        [x, 0.708, 0.347],
        [x, 0.708, -0.362],
        charcoal,
      );
      face(
        [x, 0.038, -0.362],
        [x, 0.038, 0.347],
        [x, 0.708, 0.347],
        [x, 0.708, -0.362],
        charcoal,
        true,
      );
    } else {
      for (const z of [-0.346, 0.328])
        bar(
          x - 0.015,
          x + 0.015,
          0.024,
          0.734,
          z - 0.016,
          z + 0.016,
          0x2a2522,
          false,
        );
      bar(x - 0.017, x + 0.017, 0.007, 0.041, -0.371, 0.356, charcoal, false);
      for (const sign of [-1, 1]) {
        const X = x + 0.007 * sign;
        face(
          [X, 0.261, -0.334],
          [X, 0.261, 0.317],
          [X, 0.729, 0.317],
          [X, 0.729, -0.334],
          0x514943,
          sign > 0,
        );
      }
    }
  }
  bar(-0.485, 0.485, 0.713, 0.744, -0.387, 0.342, 0xdcc79e);
  if (!far) {
    face(
      [-0.487, 0.705, -0.388],
      [-0.487, 0.726, -0.388],
      [0.487, 0.726, -0.388],
      [0.487, 0.705, -0.388],
      charcoal,
    );
    // Recessed raceway and outlet cover behind the laminate.
    face(
      [-0.479, 0.746, 0.254],
      [-0.479, 0.746, 0.341],
      [0.479, 0.746, 0.341],
      [0.479, 0.746, 0.254],
      charcoal,
    );
    face(
      [-0.126, 0.746, 0.254],
      [-0.126, 0.765, 0.254],
      [0.133, 0.765, 0.254],
      [0.133, 0.746, 0.254],
      0x27272a,
    );
    face(
      [-0.126, 0.765, 0.254],
      [-0.126, 0.765, 0.334],
      [0.133, 0.765, 0.334],
      [0.133, 0.765, 0.254],
      0x302d2c,
    );
    // Lead from the raceway to the lamp under the rear shelf.
    const lead = [
      [0.07, 0.762],
      [0.132, 0.794],
      [0.197, 0.887],
      [0.227, 1.056],
    ];
    for (let i = 1; i < lead.length; i++) {
      const [u, y] = lead[i - 1],
        [v, h] = lead[i];
      face(
        [u, y, 0.331],
        [v, h, 0.331],
        [v + 0.008, h, 0.331],
        [u + 0.008, y, 0.331],
        0x332f2b,
      );
    }
    face(
      [-0.047, 1.226, 0.339],
      [-0.047, 1.254, 0.339],
      [0.047, 1.254, 0.339],
      [0.047, 1.226, 0.339],
      0xf0e7d5,
    );
  }
  return finish();
}

function groupTable(far: boolean) {
  const { face, bar, finish } = model();
  for (const x of [-0.746, 0.746]) {
    bar(x - 0.036, x + 0.036, 0.031, 0.712, -0.047, 0.047, 0x2b2826, false);
    if (!far) {
      bar(x - 0.029, x + 0.029, 0.012, 0.051, -0.345, 0.345, 0x231f1e);
      bar(x - 0.057, x + 0.057, 0.669, 0.705, -0.319, 0.319, 0x32302b);
    }
  }
  bar(-0.912, 0.912, 0.704, 0.744, -0.404, 0.404, 0xd8c29e);
  // Dark laminate edging picked up along the entire rear of the tables.
  if (!far)
    for (const z of [-0.405, 0.405])
      face(
        [-0.912, 0.707, z],
        [-0.912, 0.728, z],
        [0.912, 0.728, z],
        [0.912, 0.707, z],
        0x625343,
        z > 0,
      );
  return finish();
}

function readingChair(far: boolean) {
  const { face, finish } = model();
  const shell = 0xffffff;
  // The seat and back are bent in different axes. At the top edge the
  // shell wraps forward slightly, leaving a deeper recess at the spine.
  const back = far
    ? [
        [-0.207, -0.206],
        [0.207, -0.206],
      ]
    : [
        [-0.207, -0.166],
        [0, -0.218],
        [0.207, -0.166],
      ];
  for (let i = 1; i < back.length; i++) {
    const [l, a] = back[i - 1],
      [r, b] = back[i];
    for (const d of [0, 0.015])
      face(
        [l * 0.969, 0.433, a + d],
        [l, 0.893, a - 0.059 + d],
        [r, 0.893, b - 0.059 + d],
        [r * 0.969, 0.433, b + d],
        shell,
        d > 0,
      );
    face(
      [l, 0.893, a - 0.059],
      [l, 0.893, a - 0.044],
      [r, 0.893, b - 0.044],
      [r, 0.893, b - 0.059],
      shell,
    );
  }
  for (const s of [-1, 1]) {
    const x = 0.207 * s,
      z = back[0][1];
    face(
      [x * 0.969, 0.433, z],
      [x * 0.969, 0.433, z + 0.015],
      [x, 0.893, z - 0.044],
      [x, 0.893, z - 0.059],
      0xeae8ed,
      s > 0,
    );
  }
  const ribs = far
    ? [
        [-0.207, 0.448],
        [0.207, 0.448],
      ]
    : [
        [-0.207, 0.459],
        [0, 0.444],
        [0.207, 0.459],
      ];
  for (let i = 1; i < ribs.length; i++) {
    const [l, h] = ribs[i - 1],
      [r, t] = ribs[i];
    face([l, h, -0.198], [l, h, 0.198], [r, t, 0.198], [r, t, -0.198], shell);
    if (!far)
      face(
        [l, h, 0.198],
        [l * 0.964, h - 0.027, 0.219],
        [r * 0.964, t - 0.027, 0.219],
        [r, t, 0.198],
        0xededed,
      );
  }
  face(
    [-0.204, 0.419, -0.194],
    [0.204, 0.419, -0.194],
    [0.202, 0.419, 0.209],
    [-0.202, 0.419, 0.209],
    0xaca6a2,
  );
  // Four splayed, dark steel legs. Three sides per tube at this diameter.
  for (const x of [-0.178, 0.178])
    for (const z of [-0.157, 0.173]) {
      const foot = [x * 1.083, 0.008, z * 1.11],
        cap = [x, 0.42, z];
      const corner = (
        [u, h, v]: number[],
        i: number,
      ): [number, number, number] => [
        u + 0.014 * Math.cos((i * 2 * Math.PI) / 3),
        h,
        v + 0.014 * Math.sin((i * 2 * Math.PI) / 3),
      ];
      for (let j = 0; j < 3; j++)
        face(
          corner(foot, j),
          corner(cap, j),
          corner(cap, j + 1),
          corner(foot, j + 1),
          0x666061,
        );
    }
  return finish();
}

export function pair(draw: (far: boolean) => BufferGeometry) {
  const near = draw(false);
  near.userData.furnitureLod = draw(true);
  return near;
}
const side = pair(timber),
  base = pair(trestle),
  table = pair(groupTable),
  chair = pair(readingChair);
const finish = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.51,
});
let stain: MeshStandardMaterial;
export function furnishWindows(b: Build, n: number) {
  if (!stain) {
    stain = maple().clone();
    stain.vertexColors = true;
    stain.normalScale.setScalar(0.276);
    stain.roughness = 0.582;
  }
  const { desks, seats } = reading[n - 6];
  // Keep each side in its own small instanced furniture batch. The far
  // model can replace the opposite row without changing the nearest seat.
  const shop: Build = Object.create(b);
  shop.key = (x: number, z: number) =>
    Math.abs(x - 62.16) > Math.abs(z - 189.62)
      ? x < 62.16
        ? "west"
        : "east"
      : z < 189.62
        ? "north"
        : "south";
  for (const { x, z, a, type } of desks) {
    const { point } = axes(x, z, a);
    if (type === "group") {
      b.shape(table, x, 0, z, 1, 1, 1, 0xffffff, a, 0, 0, finish);
      b.walls.add(point(-0.626, 0), point(0.626, 0), 0.382, false);
      b.contact(x, z, 2.597, 1.624, 0.012, a);
    } else {
      shop.shape(side, x, 0, z, 1, 1, 1, 0xffffff, a, 0, 0, stain);
      shop.shape(base, x, 0, z, 1, 1, 1, 0xffffff, a, 0, 0, finish);
      b.walls.add(point(-0.198, 0), point(0.198, 0), 0.347, false);
      b.contact(x, z, 1.521, 1.381, 0.016, a);
    }
  }
  for (const { x, z, angle, colour, form } of seats)
    if (form === "purple") {
      b.shape(chair, x, 0, z, 1, 1, 1, colour, angle, 0, 0, finish);
      b.walls.add([x, z], [x, z], 0.218, false);
      b.contact(x, z, 0.952, 0.988, 0.014, angle);
    }
  seating(
    b,
    seats.filter((s) => s.form === "lounge"),
  );
}
