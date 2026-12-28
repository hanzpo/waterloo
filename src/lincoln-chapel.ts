import type { Site } from "./lincoln-site.ts";
import { entrance, plantRoom, side } from "./lincoln-site.ts";

const brown = 0x756659,
  flashing = 0x383532;

export function chapel(site: Site) {
  const { ring, main, path } = site;
  const hall = side(site, 3);
  for (const i of [0, 1, 4, 5, 6, 7]) {
    const f = side(site, i),
      w = f.length;
    const high = 8.37;
    const end = i === 4 ? w - 18.21 : w;
    f.bays(0, end, -0.06, high, Math.ceil(w / 4.8), 2, "brick", 0, 0xc28570);
    f.panel(0, end, high - 0.21, high, flashing, 0.025);
    if (i === 7) {
      entrance(f, 1.98, 1.45);
      f.panel(1.34, 2.57, 4.11, 6.43, "glass", 0.039);
      path.polygon(
        [f.point(0.5), f.point(3.43), f.point(3.43, 4), f.point(0.5, 4)],
        0.038,
      );
    }
    if (i === 4)
      for (let x = 8; x < end - 2; x += 5.13) {
        f.panel(x - 0.65, x + 0.65, 5.6, 7.56, "glass", 0.017);
        f.panel(x - 0.65, x + 0.65, 1.2, 3.16, "panes", 0.017);
      }
    if (i === 6) {
      for (let x = 4.24; x < w - 1; x += 4.16) {
        f.box(x - 0.17, x + 0.17, -0.035, 8.5, 0, 0.28, "brick");
        f.panel(x + 0.29, x + 2.89, 4.82, 6.51, "panes", 0.027, 0x9b9390);
        if (Math.abs(x - 23) > 6)
          f.panel(x + 0.29, x + 2.89, 1.08, 2.84, "glass", 0.027);
      }
      f.bays(16.1, 30.4, 0.04, 3.49, 4, 1, "glass", 0.31);
      f.box(15.9, 30.6, 3.48, 4.59, 0, 3.31, brown);
      f.panel(21.84, 24.66, 3.54, 4.54, "145", 3.328);
      for (const u of [16.1, 30.35]) {
        f.box(
          u - 0.14,
          u + 0.14,
          -0.035,
          3.51,
          2.94,
          3.22,
          flashing,
          flashing,
          true,
        );
        f.stop(u, u, 3.07, 0.15, -0.2, 3.5);
      }
      f.deck(15.7, 30.9, 0, 5.54, 0.037, "concrete");
      f.panel(21.2, 24.8, 0.05, 3.46, "lobby", 0.34);
    }
  }
  const east = side(site, 4);
  const edge = (d: number) => east.point(east.length - d);
  const rear = edge(18.21);
  const corner = ring[2];
  main.cap(
    [ring[0], ring[1], corner, rear, ring[5], ring[6], ring[7]],
    8.37,
    "concrete",
  );
  const w = hall.length;
  const left = side(site, 2);
  left.bays(0, left.length, -0.07, 3.19, 4, 1, "brick", 0, 0xae7963);
  hall.bays(0, w, -0.07, 2.94, 6, 1, "brick", 0, 0xac7967);
  hall.panel(0, w, 2.94, 5.88, "flutes", 0.38, 0xa79a8b);
  hall.deck(0, w, 0.38, 0, 2.94, brown);
  for (let j = 0; j < 6; j++) {
    const a = (j * w) / 6;
    hall.box(a + 0.49, a + 1.95, 0.01, 2.93, 0, 0.23, 0x764e3d);
  }
  const profile = [
    [-0.38, 5.88],
    [6.4, 5.89],
    [8.8, 6.12],
    [11.9, 6.94],
    [14, 7.56],
    [16.3, 7.81],
    [18.21, 7.83],
  ];
  const west = (d: number) => left.point((d * left.length) / 18.21);
  main.wall(hall.point(w, 0.38), hall.point(w), 2.94, 3.19, brown);
  main.wall(hall.point(0), hall.point(0, 0.38), 2.94, 3.19, brown);
  east.bays(
    east.length - 18.21,
    east.length,
    -0.05,
    3.19,
    4,
    1,
    "brick",
    0,
    0xac7967,
  );
  for (let i = 1; i < profile.length; i++) {
    const [d, y] = profile[i - 1],
      [e, z] = profile[i];
    main.quad(edge(d), west(d), west(e), edge(e), y, z, "concrete", 0xf5f0df);
    main.wall(west(d), west(e), 3.19, [z, y], "flutes", 0x96887b);
    main.wall(edge(e), edge(d), 3.19, [y, z], "flutes", 0x96887b);
  }
  const highFront = main.face(rear, corner);
  highFront.bays(0, highFront.length, 7.83, 11, 5, 1, "brick", 0, 0xc28570);
  highFront.panel(0, highFront.length, 10.77, 11, flashing, 0.023);
  const far = hall.point(w, -40.4);
  main.cap([rear, corner, far, edge(40.4)], 11, "roof");
  main.wall(corner, far, 8.36, 11, "brick", 0xc28570);
  main.wall(far, edge(40.4), 8.36, 11, "brick", 0xc28570);
  main.wall(edge(40.4), rear, 8.37, 11, "brick", 0xc28570);
  const wing = side(site, 7);
  wing.box(0.74, 6.31, 8.35, 9.98, -14.9, -7.23, "vent", flashing, true);
  for (const x of [7, 14, 20])
    plantRoom(hall, x, -44, 8.37, 1.48, 0.94, "vent");
}

export function childCare(site: Site) {
  const { main, ring } = site;
  for (let i = 0; i < ring.length; i++) {
    const f = side(site, i);
    f.bays(
      0,
      f.length,
      -0.06,
      4.55,
      Math.ceil(f.length / 4.4),
      1,
      "brick",
      0,
      0xc28570,
    );
    if (i === 2) entrance(f, 4.95);
    if (i === 5 || i === 3)
      f.bays(
        0.93,
        f.length - 0.93,
        1.02,
        3.13,
        Math.round(f.length / 4),
        1,
        "panes",
        0.033,
      );
    if (i === 6) {
      entrance(f, 8, 2.56, "lobby", 2.91);
      f.panel(5.12, 10.88, 3.08, 4.27, "oak", 0.035);
    }
  }
  const f = side(site, 7);
  const end = f.length;
  main.cap(ring, 4.55, "roof");
  for (const x of [0, end]) {
    const a = x === 0 ? 16.1 : 0,
      b = 16.1 - a;
    main.wall(
      f.point(x, -a),
      f.point(x, -8.05),
      4.55,
      [8, 4.55],
      "brick",
      0xc28570,
    );
    main.wall(
      f.point(x, -8.05),
      f.point(x, -b),
      4.55,
      [4.55, 8],
      "brick",
      0xc28570,
    );
  }
  for (const [a, b, y, z] of [
    [0, 8.05, 4.55, 8],
    [8.05, 16.1, 8, 4.55],
  ]) {
    main.quad(
      f.point(-0.18, -a),
      f.point(end + 0.18, -a),
      f.point(end + 0.18, -b),
      f.point(-0.18, -b),
      y,
      z,
      "ribs",
      0x848889,
    );
  }
  f.box(-11.58, 0.08, 4.54, 5.41, -12.16, -2.77, 0x848889, 0x848889, true);
}
