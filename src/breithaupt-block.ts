import { northPlaza, southEntrance } from "./breithaupt-plaza.ts";
import { landing, plaza } from "./breithaupt-grade.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { Site } from "./breithaupt-site.ts";
import { charcoal, entry, perimeter, pier, plant } from "./breithaupt-site.ts";

function skywalk(
  mesh: FrontageMesh,
  a: number[],
  b: number[],
  y: number,
  h: number,
  r: number,
) {
  const f = mesh.face(a, b),
    w = f.length;
  const n = Math.round(w / 1.51);
  for (let i = 0; i < n; i++)
    f.deck((i * w) / n, ((i + 1) * w) / n, r, -r, y, "plate", 0xe7e5dd);
  f.deck(0, w, -r, r, y + h, "roof");
  for (const s of [-1, 1]) {
    const l = s > 0 ? 0 : w,
      end = w - l;
    f.bays(l, end, y, y + h, Math.ceil(w / 6.1), 1, "sky", s * r);
    f.panel(l, end, y, y + 0.12, 0x868c8d, s * (r + 0.021));
    f.panel(l, end, y + h - 0.13, y + h, 0x7c8587, s * (r + 0.019));
    if (w > 18)
      f.panel(
        s > 0 ? 0 : 1.23,
        s > 0 ? 1.23 : 0,
        y + 0.04,
        y + h - 0.04,
        "vent",
        s * (r + 0.044),
      );
  }
  f.stop(0, w, 0, r, y, y + h);
}

function folded(mesh: FrontageMesh, f: Frontage) {
  const bottom = 11.38,
    top = 21.37;
  const lower = [
    f.point(0.61, 0.31),
    f.point(57.36, 0.31),
    f.point(57.36, -30.14),
    f.point(0.61, -30.14),
  ];
  const upper = [
    f.point(-0.11, 0.76),
    f.point(58.64, 0.76),
    f.point(58.64, -31.4),
    f.point(-0.11, -31.4),
  ];
  perimeter(mesh, lower, (base, i) => {
    const crown = mesh.face(upper[i], upper[(i + 1) % 4]);
    const n = i % 2 ? 20 : 36;
    const point = (u: number, v: number) => {
      const a = base.point(base.length * u),
        b = crown.point(crown.length * u);
      const offset =
        2.25 *
        Math.min(
          u * 4,
          (1 - u) * 5,
          v * 2,
          (1 - v) * 2,
          1 - Math.abs(u + v - 1),
        );
      const outward = base.point(base.length * u, offset);
      return [outward[0] + v * (b[0] - a[0]), outward[1] + v * (b[1] - a[1])];
    };
    for (let j = 0; j < n; j++)
      for (let k = 0; k < 2; k++) {
        const x = j / n,
          u = (j + 1) / n,
          v = k / 2,
          z = (k + 1) / 2;
        const y = bottom + v * (top - bottom),
          h = bottom + z * (top - bottom);
        mesh.quad(
          point(x, v),
          point(u, v),
          point(u, z),
          point(x, z),
          y,
          h,
          "panel",
          x + v < 0.8 ? 0xb5d1e5 : 0xffffff,
        );
      }
  });
  mesh.cap(upper, top, "concrete", 0xf0eeeb);
  f.deck(0.61, 57.36, 0.31, -30.14, bottom, 0x817863);
}

export function glassOffice(site: Site) {
  const { main, side, ring } = site;
  const h = 9.19;
  for (let i = 0; i < ring.length; i++) {
    const f = side(i),
      n = Math.ceil(f.length / 7.6);
    if (i === 4 || i === 0 || i === 2) {
      f.bays(0, f.length, -0.06, h, n * 2, 3, "brick", 0, 0x77787c);
      const panes = Math.round(f.length / 1.5);
      for (let j = 0; j < panes; j++) {
        const x = (j * f.length) / panes,
          right = ((j + 1) * f.length) / panes;
        if (i === 4 && x > 28 && x < 46.16) continue;
        for (const y of [1.14, 5.29]) {
          f.panel(
            x,
            right - 0.04,
            y,
            y + 2.91,
            "mirror",
            0.026,
            [0xced9e2, 0xadb8c4, 0xe1e1e7, 0xb8c4d2][(j + 2 * i) % 4],
          );
        }
        if (j && j % 2 === 0)
          f.box(x - 0.041, x + 0.041, 1.09, 8.26, 0, 0.29, 0xc7c9c6, 0x94999c);
      }
    } else f.bays(0, f.length, -0.06, h, n, 2, "ribbon", 0, 0xa1a8b2);
    f.panel(0, f.length, h - 0.12, h + 0.06, charcoal, 0.015);
  }
  main.cap(ring, h, "concrete");
  const front = side(4);
  const belt = [
    front.point(3.41, -1.72),
    front.point(54.8, -1.72),
    front.point(54.8, -28.66),
    front.point(3.41, -28.66),
  ];
  perimeter(main, belt, (f) =>
    f.bays(
      0,
      f.length,
      h,
      11.4,
      Math.ceil(f.length / 6),
      1,
      "curtain0",
      0,
      0x798696,
    ),
  );
  folded(main, front);
  southEntrance(main, front, side(4, site.trim));
  front.box(64.85, 68.22, -0.07, 10.61, -4.32, 0.23, "seam", 0xbabbb8, true);
  front.panel(64.67, 68.35, 10.54, 10.76, 0x77756e, 0.26);
  front.box(14.3, 46.02, 21.34, 24.25, -25.42, -5.4, "seam", 0xd6dcdf, true);

  side(4, site.trim).panel(34.08, 26.46, 21.62, 24.16, "google", -25.45);
  for (let i = 0; i < 5; i++)
    plant(front, 10, -6 - i * 4.86, 21.37, 3.75, 1.41);
  skywalk(main, [2352.45, 3297.73], [2369.47, 3298.24], 8.69, 3.41, 1.94);
  return [21.37, 21.37, h, h, 21.37];
}

export function tower({ main, trim, side, ring, opening }: Site) {
  const front = side(5),
    h = 17.28;
  const corner = front.point(plaza.width),
    cut = front.point(plaza.width, plaza.rear);
  const west = side(6),
    back = west.point(west.length + plaza.rear);
  const ringTop = [...ring.slice(0, 6), corner, cut, back, ring[7]];
  const shell = (f: Frontage, vestibule = false) => {
    const w = f.length,
      n = Math.max(1, Math.round(w / 4.64));
    if (!vestibule) {
      f.bays(0, w, -0.11, 1.21, n, 1, "sill", 0, 0xebe7dc);
      f.bays(0, w, 1.21, 4.93, n, 1, "glass", 0, 0xc1cbd1);
      for (let i = 1; i < n; i++) {
        const x = (i * w) / n;
        f.box(x - 0.13, x + 0.13, 1.19, 4.93, 0, 0.146, 0xd3cec4, 0xb4b2ac);
      }
    }
    f.bays(0, w, 4.93, h, n, 3, "loft3", 0, 0xf0f0f0);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        const a = (w * (i + 0.13)) / n,
          b = (w * (i + 0.87)) / n;
        const y = 4.93 + ((h - 4.93) * (j + 0.18)) / 3;
        f.box(a, b, y - 0.09, y, 0, 0.164, 0xbebdb5, 0x858888);
      }
    f.panel(0, w, h - 0.11, h, charcoal, 0.033);
  };
  for (const i of [0, 1, 2, 3, 4, 7]) shell(side(i), i === 3);
  const short = main.face(corner, ring[5]),
    lobby = main.face(back, cut);
  shell(short);
  short.panel(6.53, 11.6, 1.19, 4.91, "plate", 0.166, 0xecebe9);
  short.bays(7, 12.42, 4.94, 17.19, 1, 3, "brick", 0.182, 0x67686b);
  const east = side(4);
  east.bays(14.73, 62.1, 0.04, 4.91, 11, 1, "plate", 0.161, 0xe8e7e5);
  east.bays(10.99, 14.62, 1.22, 4.9, 2, 2, "vent", 0.167);
  for (let k = 0; k < 3; k++) {
    const y = 5.63 + k * 4.117;
    for (const [face, x] of [
      [short, short.length - 3.36],
      [east, 0],
    ] as const) {
      face.bays(x, x + 3.36, y, y + 2.74, 2, 1, "mirror", 0.029, 0xd3dce3);
      face.panel(x, x + 3.36, y - 0.094, y, 0xb5b5b5, 0.175);
    }
  }
  shell(lobby);
  shell(main.face(cut, corner));
  shell(main.face(ring[7], back));
  main.cap(ringTop, h, "roof");
  opening(5, 19.44);
  opening(6, 19.44);
  for (const [a, b] of [
    [ring[5], corner],
    [corner, cut],
    [cut, back],
    [back, ring[7]],
  ])
    main.collision(a, b, 0.04, -0.2, h);
  opening(3, 4.93);
  const f = side(3),
    left = 2.1,
    right = f.length - left,
    depth = -1.68;
  for (const [a, b] of [
    [f.point(0), f.point(left)],
    [f.point(left), f.point(left, depth)],
    [f.point(left, depth), f.point(right, depth)],
    [f.point(right, depth), f.point(right)],
    [f.point(right), f.point(f.length)],
  ]) {
    main.wall(a, b, -0.03, 4.93, "glass");
    main.collision(a, b, 0.04, -0.2, 4.93);
  }
  f.deck(left, right, 0, depth, 4.93, charcoal);
  f.deck(left, right, depth, 1.5, 0.036, "concrete");
  entry(f, 4.45, 3.49, 3.57, "lobby", depth + 0.065);
  lobby.bays(
    18.44,
    lobby.length,
    landing,
    19.44,
    1,
    4,
    "curtain1",
    0.195,
    0x8799ab,
  );
  lobby.box(18.37, lobby.length, 4.38, 4.72, 0, 1.04, 0x939899);
  lobby.panel(19.32, 23.68, landing, 4.28, "door", 0.214);
  trim.face(back, cut).panel(20.33, 22.83, 3.21, 4.36, "twenty", 0.239);
  northPlaza(main, front, trim);
  const bottom = 19.44,
    top = 47.04;
  const glass = [
    front.point(0.2, 0.08),
    front.point(40.91, 0.08),
    front.point(40.91, -68.09),
    front.point(0.2, -68.09),
  ];
  perimeter(main, glass, (f, i) => {
    if (i !== 0) f.stop(0, f.length, 0, 0.04, bottom, top);
    const n = i % 2 ? 9 : 5;
    for (let k = 0; k < 6; k++) {
      const y = bottom + 4.6 * k;
      for (let j = 0; j < n; j++) {
        const u = (f.length * j) / n,
          v = (f.length * (j + 1)) / n;
        f.panel(
          u,
          v,
          y,
          y + 4.6,
          "curtain" + ((3 * j + Math.floor(k / 2) + i) % 4),
          0,
          [0xb4c4d0, 0xc4d0d5, 0xccdce9, 0xd5deea, 0xe8ebec, 0xffffff][k],
        );
      }
    }
    for (let j = 1; j < 6 * n; j++) {
      const x = (j * f.length) / (6 * n);
      for (let k = 0; k < 6; k++) {
        if ((j * 17 + i * 31 + Math.floor((k + (j % 2)) / 2) * 5) % 13 >= 4)
          continue;
        const y = bottom + k * 4.6;
        f.box(
          x - 0.053,
          x + 0.053,
          y + 0.025,
          y + 4.575,
          0,
          0.36,
          0xe3e1dc,
          0xa6aaac,
        );
      }
    }
  });
  main.cap(glass, top, "concrete");
  front.deck(0.2, 40.91, 0.08, -68.09, bottom, 0xaba8a4);
  for (let j = 0; j < 8; j++) {
    const x = 1.3 + j * 3.08;
    front.deck(x, x + 0.025, 0.07, -13.72, bottom - 0.013, 0x565452);
  }
  front.box(
    3.65,
    37.51,
    h - 0.04,
    bottom + 0.03,
    -65.77,
    -14.36,
    "panel",
    0x474f57,
    true,
  );
  for (const [x, z, dx, dz] of [
    [2, -2, 1.91, 1.17],
    [5, -9, -3.11, -1.58],
    [8.64, -4.72, 1.08, -2.17],
    [11.43, -2.41, 1.68, -2],
    [18.94, -2.72, -1.84, 1.3],
    [22.91, -8.11, -2.28, -3.16],
  ]) {
    const a = front.point(x, z),
      b = front.point(x + dx, z + dz);
    pier(main, a, b, -0.05, bottom + 0.013, 0.485, 0xebe5d4, 11);
    main.collision(a, a, 0.58, -0.2, 2.31);
    main.collision(a, b, 0.48, 2.31, bottom);
  }
  front.box(
    8.31,
    32.15,
    top - 0.02,
    50.12,
    -61.48,
    -8.16,
    "seam",
    0xd8d6cf,
    true,
  );
  const badge = trim.face(
    front.point(32.22, -8.16),
    front.point(32.22, -61.48),
  );
  badge.panel(5.1, 12.92, 47.34, 49.92, "google");
  for (let x of [11.21, 15.36])
    for (let j = 0; j < 6; j++)
      plant(front, x, -30.11 - j * 4.7, 50.12, 3.87, 1.01);
  skywalk(main, [2340.64, 3249.97], [2339.67, 3272.87], 8.92, 5.14, 2.02);
  return [h, h, h, h, h, top, 19.44, h];
}
