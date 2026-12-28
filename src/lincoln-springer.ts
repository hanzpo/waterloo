import type { FrontageMesh, Frontage } from "./king-student-mesh.ts";
import type { Site } from "./lincoln-site.ts";
import { entrance, plantRoom, side } from "./lincoln-site.ts";
import type { CityTile } from "./types.ts";

const waterEdge = [2467.59, 936.48],
  farEnd = [2509.19, 964.23];

export function poolClearance(key: string, data: CityTile) {
  // Only the planting pass needs this exclusion. The pool is not a lot.
  if (key !== "6_2") return data;
  return {
    ...data,
    b: [...data.b, [0, 642, 1116, 1280, 1116, 1280, 1680, 642, 1680]],
  };
}

function slide(
  trim: FrontageMesh,
  f: Frontage,
  x: number,
  tint: number,
  s: number,
) {
  const point = (t: number, r: number) => {
    const angle = t * 2.5 * Math.PI;
    return f.point(
      x + s * Math.sin(angle) * r,
      2.58 + Math.cos(angle) * r - 4.13 * t * t * t * t,
    );
  };
  for (let i = 0; i < 30; i++) {
    const t = i / 30,
      u = (i + 1) / 30;
    const y = 4.65 - 4.17 * t,
      v = 4.65 - 4.17 * u;
    const a = point(t, 1.17),
      b = point(t, 2.18),
      c = point(u, 2.18),
      d = point(u, 1.17);
    trim.quad(a, b, c, d, y, v, tint);
    trim.quad(a, d, c, b, [y, v], [v, y], tint);
    for (const [p, q] of [
      [a, d],
      [b, c],
    ]) {
      trim.wall(p, q, [y, v], [v + 0.43, y + 0.43], tint);
      trim.wall(q, p, [v, y], [y + 0.43, v + 0.43], tint);
    }
    if (i % 6 === 0) {
      const [x, z] = point(t, 1.67);
      trim
        .face([x - 0.066, z], [x + 0.066, z])
        .box(0, 0.132, 0.025, y, -0.066, 0.066, 0x647e89, undefined, true);
    }
  }
}

function swimmingPool({ main, trim }: Site) {
  const f = main.face(waterEdge, farEnd);
  f.deck(-0.26, 50.26, -25.26, 0.26, 0.053, 0xf0ece0);
  f.deck(0, 50, -25, 0, 0.068, "pool");
  const corners = [
    [-1.92, -28.48],
    [-1.92, 2.24],
    [8.48, 2.24],
    [8.48, 6.74],
    [22.33, 6.74],
    [22.33, 2.24],
    [52.64, 2.24],
    [52.64, -28.48],
  ];
  const apron = [
    ...corners,
    [43, -28.48],
    [43, -30.3],
    [5.7, -30.3],
    [5.7, -28.48],
  ];
  main.cap(
    apron.map(([x, d]) => f.point(x, d)),
    0.038,
    "concrete",
    0xddd4c4,
  );
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i],
      b = corners[(i + 1) % corners.length];
    const edge = main.face(f.point(a[0], a[1]), f.point(b[0], b[1]));
    const n = Math.ceil(edge.length / 6);
    edge.bays(0, edge.length, 0.02, 2.14, n, 1, "fence");
    edge.bays(edge.length, 0, 0.02, 2.14, n, 1, "fence");
    edge.stop(0, edge.length, 0, 0.05, -0.2, 2.14);
    const post = trim.face(edge.point(0), edge.point(edge.length));
    for (let k = 0; k < n; k++) {
      const x = (edge.length * k) / n;
      post.box(
        x - 0.044,
        x + 0.044,
        0,
        2.2,
        -0.044,
        0.044,
        0x606562,
        undefined,
        true,
      );
    }
  }
  for (const u of [14.79, 16.03])
    for (const d of [4.07, 5.79]) {
      f.box(
        u - 0.09,
        u + 0.09,
        0.015,
        5.72,
        d - 0.09,
        d + 0.09,
        0x476a86,
        undefined,
        true,
      );
    }
  f.box(11.82, 18.99, 4.45, 4.67, 3.88, 5.85, 0x81949a, undefined, true);
  for (const [a, b] of [
    [11.82, 15],
    [15.81, 18.99],
  ]) {
    f.panel(a, b, 4.67, 5.72, "rail", 5.87);
    f.panel(b, a, 4.67, 5.72, "rail", 5.87);
  }
  const ladder = trim.face(waterEdge, farEnd);
  for (const u of [15, 15.81])
    ladder.box(
      u - 0.04,
      u + 0.04,
      0.02,
      5.72,
      5.83,
      5.97,
      0x496d8a,
      undefined,
      true,
    );
  for (let i = 1; i < 14; i++) {
    const y = i * 0.333;
    ladder.box(
      15,
      15.81,
      y,
      y + 0.042,
      5.855,
      5.955,
      0xb5c4c6,
      undefined,
      true,
    );
  }
  slide(trim, f, 12.61, 0xc04632, -1);
  slide(trim, f, 18.2, 0xe6c06c, 1);
  for (let i = 0; i < 8; i++) {
    const z = -1.56 - 3.125 * i;
    f.box(
      50.64,
      50.94,
      0.025,
      0.58,
      z - 0.16,
      z + 0.16,
      0xe0e1e1,
      undefined,
      true,
    );
    f.box(
      50.45,
      51.13,
      0.56,
      0.68,
      z - 0.32,
      z + 0.32,
      0x5a8298,
      undefined,
      true,
    );
  }
}

export function springer(site: Site) {
  const { main, ring, path } = site;
  const fascia = 0x524b42;
  for (let i = 0; i < ring.length; i++) {
    const f = side(site, i),
      w = f.length;
    const height = i === 11 || i === 12 ? 10.42 : 4.91;
    f.bays(0, w, -0.08, 4.67, Math.ceil(w / 4.4), 1, "brick", 0, 0xbb8e76);
    f.panel(0, w, 4.67, 4.91, fascia);
    if (height > 5)
      f.bays(0, w, 4.91, height, Math.ceil(w / 5), 1, "ribs", 0, 0xe4e1d6);
    if (i === 4) {
      f.bays(0.33, w - 0.33, 0.04, 3.54, 3, 1, "glass", 0.035);
      entrance(f, w / 2, 3.06, "lobby", 3.14);
      f.box(-0.05, w + 0.05, 3.49, 4.72, 0, 2.37, fascia);
      f.panel(2.02, w - 2.02, 3.54, 4.66, "arena", 2.387);
      path.polygon(
        [
          f.point(-0.4),
          f.point(w + 0.3),
          f.point(w + 0.3, 8.14),
          f.point(-0.4, 8.14),
        ],
        0.036,
      );
    }
    if (i === 8) {
      f.bays(1.1, w - 1.1, 1.29, 3.36, 7, 1, "panes", 0.038);
      entrance(f, 5.14);
    }
    if (i === 12) {
      f.panel(3.31, 8.73, 0.04, 4.21, "garage", 0.025);
      f.panel(44.1, 49.52, 0.04, 4.21, "garage", 0.025);
    }
    if (i === 15) {
      f.bays(4.33, w - 4.33, 1.27, 3.02, 8, 1, "glass", 0.033);
      entrance(f, w * 0.52);
    }
  }
  main.cap(ring, 4.91, "concrete", 0xd8d5cf);
  const far = side(site, 11),
    w = far.length,
    d = side(site, 12).length;
  const back = main.face(ring[13], far.point(w, -d));
  const peak = 11;
  for (const [l, r, y, z] of [
    [0, w / 2, 10.42, peak],
    [w / 2, w, peak, 10.42],
  ]) {
    far.panel(l, r, 10.42, [z, y], 0xdbdad9);
    back.panel(
      (r / w) * back.length,
      (l / w) * back.length,
      4.91,
      [y, z],
      "flutes",
      0,
      0xe0ded9,
    );
    main.quad(
      far.point(l, 0.13),
      far.point(r, 0.13),
      far.point(r, -d - 0.09),
      far.point(l, -d - 0.09),
      [y, z],
      [z, y],
      "concrete",
      0xfffdf9,
    );
  }
  main.wall(far.point(w), far.point(w, -d), 4.89, 10.42, "flutes", 0xdddcd8);
  plantRoom(side(site, 15), 10.72, -4.3, 4.91, 2.97, 1.18, "vent");
  swimmingPool(site);
}
