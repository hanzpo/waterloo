import type { CivicLot } from "./ahrens-civic.ts";
import type { Frontage } from "./king-student-mesh.ts";
import { plant } from "./lodge-lots.ts";

const white = 0xe5e4dc,
  cream = 0xdfd9ce,
  stone = 0xc0bdb6,
  trim = 0x585953;

function redBrick(f: Frontage, i: number, height: number) {
  const w = f.length,
    n = Math.max(1, Math.round(w / 3.32));
  f.bays(0, w, -0.06, 7.42, n, 2, "plinth", 0, 0xd2d0c8);
  f.panel(0, w, 7.42, 7.81, stone);
  f.bays(
    0,
    w,
    7.81,
    25.01,
    n,
    5,
    "office" + (i % 3),
    0,
    [0xdddddd, 0xe2ded9, 0xe4e3df],
  );
  f.bays(0, w, 25.01, 27.4, n, 1, "day", 0, 0xb7bdc4);
  f.bays(0, w, 27.4, height, n, 1, "plinth", 0, 0xc4c6be);
  f.panel(0, w, height - 0.14, height, trim, 0.024);
  f.panel(0, w, 27.42, 27.55, trim, 0.018);
  if (w < 5) return;
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) * w) / n;
    if (
      (i === 25 && Math.abs(x - 16.7) < 6) ||
      (i === 1 && Math.abs(x - w / 2) < 3.6)
    )
      continue;
    f.panel(x - 1.16, x + 1.16, 1.04, 2.99, "glass", 0.028);
    f.panel(x - 1.16, x + 1.16, 4.08, 6.45, "dark", 0.028);
  }
}

function council(lot: CivicLot) {
  const { side, ring, main } = lot;
  for (const i of [6, 24]) {
    const f = side(i);
    f.bays(0, f.length, -0.09, 7.34, 2, 2, "glass", 0, 0xcecece);
    f.panel(0, f.length, 7.34, 7.63, trim);
  }
  main.cap([ring[6], ring[7], ring[24], ring[25]], 7.63, "roof");
  const curve = ring.slice(7, 25);
  for (let j = 0; j < curve.length; j++) {
    const a = curve[j],
      b = curve[(j + 1) % curve.length];
    const f = main.face(b, a),
      w = f.length;
    f.bays(0, w, -0.05, 7.97, 1, 2, "plinth", 0, 0xdad7cd);
    if (j !== 17) {
      if (j % 4 !== 2) f.bays(0.02, w - 0.02, 0.88, 3.03, 2, 1, "glass", 0.042);
      if (j % 4 === 2 || j % 4 === 3)
        f.bays(0.08, w - 0.08, 4.85, 7.12, 2, 1, "dark", 0.048);
      if (j === 2)
        f.panel(w / 2 - 1.27, w / 2 + 1.27, 0.03, 2.87, "double", 0.083);
    }
    f.panel(0, w, 7.97, 8.48, stone);
    f.panel(0, w, 8.48, 8.83, trim);
    f.panel(0, w, 8.83, 9.28, cream);
  }
  const tip = [3405.59, 3972.85];
  const crown = curve.map(([x, z]) => [
    tip[0] + (x - tip[0]) * 0.043,
    tip[1] + (z - tip[1]) * 0.043,
  ]);
  for (let i = 0; i < curve.length; i++) {
    const j = (i + 1) % curve.length;
    main.quad(
      curve[j],
      curve[i],
      crown[i],
      crown[j],
      9.28,
      12.73,
      "steel",
      i % 2 ? 0xb06c49 : 0xb7734d,
    );
  }
  main.cap(crown, 12.73, 0x90604d);
}

export function headquarters(lot: CivicLot) {
  const { ring, main, side, path } = lot;
  const height = 29.08;
  for (const i of [0, 1, 2, 3, 4, 5, 25, 26, 27]) redBrick(side(i), i, height);
  const f = side(25);
  f.box(11.63, 21.71, -0.04, 28.52, 0, 0.56, "plinth", stone);
  f.bays(12.31, 21.05, 7.53, 27.5, 3, 6, "day", 0.583, 0x9ca49f);
  for (const u of [12.26, 15.2, 18.15, 21.1])
    f.box(u - 0.19, u + 0.19, 0.02, 28.3, 0.555, 0.85, cream);
  for (let j = 0; j < 6; j++) {
    const y = 7.53 + 3.33 * j;
    f.panel(12.28, 21.12, y, y + 0.95, "plinth", 0.606, cream);
  }
  f.panel(12.25, 21.17, 0.01, 7.4, "lobby", 0.64);
  f.panel(14.34, 18.99, 0.06, 3.21, "doors", 0.67);
  f.box(11.6, 21.74, 7.36, 7.87, 0.55, 1.08, stone);
  f.panel(22.2, 24.07, 1.02, 2.66, "region", 0.064);
  f.stop(11.64, 21.7, 0.62, 0.12, -0.2, height);
  path.polygon(
    [
      f.point(7.3),
      f.point(23.17),
      f.point(23.17, 16.91),
      f.point(14.82, 23.34),
      f.point(9.01, 22.5),
      f.point(9.18, 8.14),
    ],
    0.037,
  );
  const rear = side(1);
  rear.panel(5.71, 13.33, 0.05, 7.2, "lobby", 0.041);
  rear.panel(7.19, 11.75, 0.04, 2.9, "doors", 0.065);
  rear.box(5, 13.95, 3.16, 3.7, 0, 3.45, stone);
  rear.deck(4.8, 14.2, 0, 6, 0.037, "paving");
  const deck = main.face(ring[26], ring[5]);
  const outside = [27, 0, 3, 4, 5, 6, 25, 26];
  const inside = outside.map((index, i) => {
    const [x, z] = ring[index];
    const u =
      ((x - ring[26][0]) * (ring[5][0] - ring[26][0]) +
        (z - ring[26][1]) * (ring[5][1] - ring[26][1])) /
      deck.length ** 2;
    return deck.point(10.4 + u * (deck.length - 20.8), i < 4 ? -17.25 : -10.6);
  });
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    main.quad(
      ring[outside[j]],
      ring[outside[i]],
      inside[i],
      inside[j],
      height,
      32.06,
      "steel",
      i === 3 || i === 7 ? 0xa36b4a : 0xb37049,
    );
  }
  main.cap(ring.slice(0, 4), height, "roof");
  main.cap([inside[0], inside[3], inside[4], inside[7]], 32.06, "roof");
  for (const x of [14, 20, 26, 32, 38, 43]) plant(deck, x, -13.81, 32.06, 3.24);
  council(lot);
  return ring.map((_, i) =>
    i === 6 || i === 24 ? 7.63 : i >= 7 && i < 24 ? 9.28 : height,
  );
}

function balconyRow(
  f: Frontage,
  start: number,
  end: number,
  n: number,
  overhang: number,
) {
  const h = 3.02;
  const w = (end - start) / n;
  for (let i = 0; i < n; i++) {
    const a = start + i * w,
      b = a + w;
    f.bays(a, b, 4.29, 52.61, 1, 16, "suite" + (i % 3), 0, 0xd5d7d9);
    if (i % 4 === 1) {
      f.panel(a, a + 0.3, 4.32, 52.52, white, 0.023);
      f.panel(b - 0.3, b, 4.32, 52.52, white, 0.023);
      continue;
    }
    for (let k = 0; k < 16; k++) {
      const y = 4.29 + k * h;
      const l = a + 0.065,
        r = b - 0.065;
      f.deck(l, r, 0, overhang, y, stone);
      f.deck(l, r, overhang, 0, y - 0.19, 0xb2afa5);
      f.panel(l, r, y - 0.19, y, white, overhang);
      f.panel(
        l,
        r,
        y,
        y + 1.02,
        "silver",
        overhang - 0.04,
        i % 3 === 0 ? 0xcfcec5 : 0xf0f0e9,
      );
    }
  }
}

export function queenMargaret({ side, main, ring, trim: fixtures }: CivicLot) {
  const h = 4.29;
  for (const [i] of ring.entries()) {
    const f = side(i),
      w = f.length;
    f.bays(0, w, -0.04, h - 0.32, Math.ceil(w / 4.3), 1, "plinth", 0, 0xb5b3aa);
    f.panel(0, w, h - 0.32, h, white);
    if (i === 14) {
      f.bays(0.24, w - 0.24, 0.17, 3.73, 4, 1, "dark", 0.038);
      f.panel(w / 2 - 2.04, w / 2 + 2.04, 0.03, 3.19, "doors", 0.081);
      f.box(3.4, w - 3.4, 3.21, 3.72, 0, 3.82, cream);
      f.deck(0.1, w - 0.1, 0, 6.83, 0.039, "paving");
    }
    if (i === 23) {
      f.bays(0.2, w - 0.2, 0.08, 3.78, 4, 1, "glass", 0.034);
      f.panel(6.26, 9.52, 0.03, 3.18, "double", 0.056);
    }
    if (i === 30) f.bays(3.78, 36.21, 0.8, 3.2, 9, 1, "dark", 0.028);
  }
  main.cap(ring, h - 0.035, "roof", 0xcdcdc6);
  const west = side(24);
  const southern = west.point(10.4);
  const northern = side(28).point(-32.44);
  const slab = [ring[6], ring[19], southern, northern];
  main.quad(slab[0], slab[1], slab[2], slab[3], h - 0.01, h - 0.01, stone);
  const top = 53.7;
  for (const [i, a] of slab.entries()) {
    const b = slab[(i + 1) % slab.length],
      f = main.face(b, a);
    const w = f.length;
    main.collision(a, b, 0.05, h - 0.035, top);
    if (i % 2 === 0) {
      const n = 10;
      balconyRow(f, 0, w, n, i === 2 ? 1.78 : 1.59);
      for (let j = 0; j <= n; j++) {
        const x = (w * j) / n;
        f.box(
          x - 0.066,
          x + 0.066,
          4.31,
          52.64,
          0,
          i === 2 ? 1.81 : 1.62,
          white,
        );
      }
    } else {
      f.bays(0, w, h, 52.61, 3, 16, "plinth", 0, 0xe5e2da);
      for (const x of [3.2, w - 3.2])
        f.bays(x - 1.57, x + 1.57, h, 52.61, 1, 16, "shades", 0.024);
      for (const x of [0.68, w / 2 - 2.64, w / 2 + 2.64, w - 0.68])
        f.box(x - 0.18, x + 0.18, h, 52.61, 0.005, 0.21, white);
    }
    f.panel(0, w, 52.61, top, white);
    f.panel(0, w, 53.55, top, trim, 0.019);
  }
  main.cap(slab, top, "plinth", 0xd4d4cc);
  const roof = main.face(ring[19], ring[6]);
  roof.box(4.5, 16.6, top - 0.04, 56.49, -14.48, -6.1, "vent", 0xb3b6ae, true);
  const mech = fixtures.face(ring[19], ring[6]);
  for (const x of [20.25, 24.91, 40.24, 45.02])
    plant(mech, x, -9.81, top, 2.82);
  return h;
}
