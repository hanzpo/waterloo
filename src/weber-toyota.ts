import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls } from "./king-weber-lots.ts";

const red = 0xbe1c2c;
const pearl = 0xe8e8e5;
const steel = 0x454c52;

function display(f: Frontage, l: number, r: number, n: number) {
  const step = (r - l) / n;
  f.panel(l, r, 0.23, 4.36, steel, 0.055);
  for (let i = 0; i < n; i++) {
    const a = l + step * i;
    f.panel(a + 0.046, a + step - 0.046, 0.33, 3.29, "glass", 0.071, 0xabbdc8);
    f.panel(a + 0.046, a + step - 0.046, 3.37, 4.28, "ribbon", 0.073, 0x8ba5b5);
  }
}

function lot(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
) {
  const island = [
    [2096.6, -148.54],
    [2095.3, -147.1],
    [2095.44, -144.48],
    [2096.95, -117.66],
    [2099.94, -117.93],
    [2098.71, -144.67],
    [2098.43, -147.22],
  ];
  road.polygon(
    [
      [2073.43, -185.63],
      [2074.26, -162.73],
      [2070.87, -161.49],
      [2071.86, -149.74],
      [2074.95, -149.58],
      [2076.52, -118.28],
      [2077.99, -116.85],
      ...island.slice(0, 4).reverse(),
      ...island.slice(4).reverse(),
      [2128.7, -118.74],
      [2135.8, -114.82],
      [2140.6, -111.14],
      [2140.79, -104.6],
      [2190.8, -105.27],
      [2190.28, -181.9],
      [2175.3, -182.89],
      [2136.3, -183.5],
      [2123.9, -185.1],
      [2078.06, -187.31],
      [2078.11, -185.79],
    ],
    asphalt,
  );
  main.cap(island, 0.137, "grass");
  island.forEach((a, i) =>
    main.wall(a, island[(i + 1) % island.length], 0.019, 0.137, "concrete"),
  );
  const pole = main.face([2094.77, -145.72], [2099.15, -146.37]);
  const m = pole.length / 2;
  pole.box(m - 0.27, m + 0.27, 0, 6.6, -0.24, 0.24, "metal", undefined, true);
  pole.stop(m, m, 0, 0.31, 0, 6.6);
  pole.box(0, pole.length, 6.48, 8.62, -0.18, 0.18, pearl, undefined, true);
  const post = signs.face(pole.point(0), pole.point(pole.length));
  for (const s of [-1, 1]) {
    post.panel(m - 2.12 * s, m + 2.12 * s, 7.59, 8.438, "toyota", s * 0.197);
    post.panel(m - 1.71 * s, m + 1.71 * s, 6.62, 7.475, "forbes", s * 0.197);
  }
  stalls(detail, [2080.69, -186.82], [2131.02, -184.1], 17, 5.72);
  stalls(detail, [2074.38, -162.72], [2073.79, -178.02], 5, 5.65);
  stalls(detail, [2094.18, -172.86], [2094.72, -161.37], 4, 5.56);
  stalls(detail, [2077.24, -117.94], [2075.49, -149.64], 11, 5.52);
  stalls(detail, [2094.48, -147.81], [2095.77, -123.21], 9, 5.27);
  stalls(detail, [2099.91, -128.77], [2099.14, -145.4], 6, 5.28);
  stalls(detail, [2114.79, -144.16], [2128.46, -144.27], 5, 5.35);
  stalls(detail, [2128.51, -133.3], [2114.84, -133.19], 5, 5.36);
  stalls(detail, [2126.89, -119.1], [2105, -118.64], 8, 5.37);
  stalls(detail, [2184.25, -117.42], [2184.03, -139.27], 8, 5.34);
  stalls(detail, [2142.99, -110.2], [2188.41, -110.82], 16, 5.19);
}

export function weberToyota(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  if (x !== 2174.2) return;
  lot(main, detail, signs, road);
  const side = (i: number, mesh = main) =>
    mesh.face(ring[(i + 1) % ring.length], ring[i]);
  ring.forEach((_, i) => {
    const f = side(i);
    const n = Math.ceil(f.length / 3.37);
    f.bays(0, f.length, -0.04, 6.44, n, 2, "pale");
    f.panel(0, f.length, 0.038, 0.34, "concrete", 0.015);
    f.panel(0, f.length, 6.33, 6.51, 0xbfc2c2, 0.021);
  });
  main.cap(ring, 6.51, "roof", 0xb9b6ac);
  const front = side(10),
    south = side(9),
    north = side(11),
    service = side(6);
  for (const [f, w] of [
    [front, front.length],
    [south, south.length],
    [north, north.length],
  ] as const) {
    f.box(0, w, 4.37, 6.54, 0.008, 0.5, pearl, "metal");
    f.panel(0, w, 4.39, 4.63, red, 0.518);
    f.panel(0, w, 6.43, 6.54, red, 0.519);
    for (let u = 2.3; u < w; u += 2.3)
      f.panel(u - 0.014, u + 0.014, 4.64, 6.42, 0xb9bab9, 0.526);
  }
  display(front, 0.27, front.length - 0.25, 10);
  display(south, 0.19, south.length - 0.19, 6);
  display(north, north.length - 10.23, north.length - 0.22, 5);
  front.deck(0, front.length, 0, 1.55, apron, "paving");
  south.deck(0, south.length, 0, 1.51, apron, "paving");
  const face = side(10, signs);
  face.panel(1.07, 9.47, 4.71, 6.39, "toyota", 0.554);
  face.panel(13.32, 19.32, 4.79, 6.29, "forbes", 0.554);
  side(9, signs).panel(2.13, 9.53, 4.81, 6.29, "toyota", 0.541);
  const entry = (service.length * 5) / 12;
  service.deck(0, entry + 2.37, 0, 1.85, apron, "paving");
  service.box(0, entry + 2.37, 3.34, 3.64, 0.012, 2.08, pearl, "metal", true);
  service.panel(0, entry + 2.37, 3.42, 3.62, red, 2.097);
  service.bays(0.16, entry - 1.32, 0.41, 3.25, 4, 1, "goodGlass", 0.048);
  service.bays(entry - 1.23, entry + 1.23, 0.053, 3.21, 2, 1, "entry", 0.069);
  side(6, signs).panel(1.37, 8.13, 4.1, 5.79, "forbes", 0.053);
  for (const u of [13.47, 18.12]) {
    service.box(u - 2.09, u + 2.09, 0.031, 4.11, 0.01, 0.139, steel);
    side(6, signs).panel(u - 1.98, u + 1.98, 0.042, 4, "garage", 0.156);
    for (const v of [u - 2.16, u + 2.16])
      side(6, detail).box(
        v - 0.055,
        v + 0.055,
        0.026,
        1.14,
        0.39,
        0.5,
        0xffbf36,
        undefined,
        true,
      );
  }
  const lobby = side(7);
  lobby.bays(0.21, lobby.length - 0.2, 0.28, 3.34, 5, 1, "goodGlass", 0.054);
  lobby.deck(0, lobby.length - 1.88, 0, 1.44, apron, "paving");
  lobby.box(0, lobby.length - 2.09, 3.36, 3.59, 0.023, 1.55, red, pearl);
  for (const u of [6.1, 18.38, 28.24, 40.13]) {
    north.bays(u - 2.53, u + 2.53, 2.74, 4.09, 3, 1, "glass", 0.054);
    side(11, detail).box(
      u - 1.04,
      u + 1.04,
      6.49,
      7.46,
      -9.38,
      -7.53,
      "louver",
      "metal",
      true,
    );
  }
  const rear = side(3);
  rear.panel(2.52, 3.91, 0.041, 2.56, "poolDoor", 0.048);
  rear.bays(6.19, 33.19, 2.61, 4.02, 9, 1, "ribbon", 0.042);
  for (const u of [8.3, 20.51, 31.11])
    side(3, detail).box(
      u - 1.24,
      u + 1.24,
      6.48,
      7.61,
      -11.4,
      -9.57,
      "louver",
      "metal",
      true,
    );
}
