import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";

const black = 0x22272b;
const red = 0xba2b2d;

function door(f: Frontage, u: number, h = 2.43, skin = "entry") {
  f.box(u - 0.88, u + 0.88, 0.039, h + 0.08, 0, 0.069, black);
  f.panel(u - 0.791, u + 0.791, 0.047, h, skin, 0.087);
}

function gable(
  main: FrontageMesh,
  face: Frontage,
  width: number,
  depth: number,
  ridge: number,
) {
  const eave = 3.48;
  const a = face.point(0),
    b = face.point(width / 2),
    c = face.point(width);
  const d = face.point(0, -depth),
    e = face.point(width / 2, -depth),
    g = face.point(width, -depth);
  for (const [l, m, r] of [
    [a, b, c],
    [g, e, d],
  ]) {
    main.wall(l, m, eave, [ridge, eave], "siding", 0xb2b1af);
    main.wall(m, r, eave, [eave, ridge], "siding", 0xb2b1af);
  }
  const tint = 0xd3817f;
  main.quad(a, b, e, d, [eave, ridge], [ridge, eave], "metal", tint);
  main.quad(b, c, g, e, [ridge, eave], [eave, ridge], "metal", tint);
}

export function weberService(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  function side(i: number, mesh = main) {
    return mesh.face(ring[(i + 1) % ring.length], ring[i]);
  }

  function walls(h: number, skin: string, tint: number, equipment: number[]) {
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      f.bays(
        0,
        f.length,
        -0.051,
        h,
        Math.ceil(f.length / 3.8),
        1,
        skin,
        0,
        tint,
      );
      f.panel(0, f.length, 0.04, 0.29, "concrete", 0.013, 0xa7a6a0);
      f.panel(0, f.length, h - 0.15, h, black, 0.019);
    }
    main.cap(ring, h);
    const roof = side(x === 2020.2 ? 2 : 0, detail);
    for (const u of equipment) {
      roof.box(
        u - 0.91,
        u + 0.91,
        h + 0.009,
        h + 0.83,
        -8.3,
        -6.96,
        "louver",
        "metal",
        true,
      );
      roof.deck(u - 0.66, u + 0.66, -8.09, -7.19, h + 0.842, "louver");
    }
  }

  function sign(
    i: number,
    key: string,
    u: number,
    width: number,
    bottom: number,
    ratio: number,
    frame = black,
  ) {
    const a = u - width / 2,
      b = u + width / 2,
      top = bottom + width / ratio;
    side(i).box(
      a - 0.047,
      b + 0.047,
      bottom - 0.046,
      top + 0.046,
      0.011,
      0.207,
      frame,
    );
    side(i, signs).panel(a, b, bottom, top, key, 0.225);
  }

  function pole(
    cx: number,
    z: number,
    width: number,
    y: number,
    key: string,
    ratio: number,
  ) {
    const a = [cx - width / 2, z + 0.15],
      b = [cx + width / 2, z - 0.15];
    const f = main.face(a, b),
      s = signs.face(a, b);
    const w = f.length,
      h = y + width / ratio;
    for (const u of [w * 0.17, w * 0.83]) {
      f.box(
        u - 0.083,
        u + 0.083,
        -0.04,
        y,
        -0.085,
        0.085,
        black,
        undefined,
        true,
      );
      f.stop(u, u, 0, 0.107, -0.05, y);
    }
    f.box(
      -0.064,
      w + 0.064,
      y - 0.075,
      h + 0.075,
      -0.145,
      0.145,
      black,
      undefined,
      true,
    );
    f.stop(0, w, 0, 0.15, y - 0.075, h + 0.075);
    s.panel(0, w, y, h, key, 0.163);
    s.panel(w, 0, y, h, key, -0.163);
  }

  const front = side(0),
    south = side(1),
    back = side(2);
  if (x === 2029.2) {
    road.polygon(
      [
        [1987, -389],
        [2035.6, -392.3],
        [2036.2, -373.6],
        [1987, -370.9],
      ],
      asphalt,
    );
    walls(4.89, "core", 0xb5b6b8, [4.37]);
    front.bays(0.43, 11.37, 0.56, 2.81, 4, 1, "glass", 0.032);
    front.box(0, front.length, 2.94, 4.8, 0, 0.114, 0x313538);
    front.panel(0.04, front.length - 0.04, 2.93, 3.07, red, 0.139);
    sign(0, "cycle", 5.91, 5.6, 3.16, 3.5);
    south.deck(4.52, 20.8, 0, 1.72, apron, "paving");
    south.bays(10.04, 20.6, 0.49, 2.86, 4, 1, "goodGlass", 0.033);
    south.bays(4.11, 7.74, 0.58, 2.73, 2, 1, "glass", 0.032);
    door(south, 8.82, 2.71);
    south.box(4.02, 20.88, 2.89, 3.16, 0, 1.12, black);
    south.panel(4.02, 20.88, 2.93, 3.12, red, 1.136);
    sign(1, "cycle", 9.23, 5.3, 3.27, 3.5);
    back.panel(1.43, 5.12, 0.047, 3.68, "wash", 0.029);
    door(back, 6.74, 2.32, "poolDoor");
    side(3).bays(4.13, 13.55, 1.39, 2.68, 4, 1, "ribbon", 0.031);
    stalls(detail, front.point(0.44, 0.42), front.point(11.31, 0.42), 4, 4.87);
    return;
  }

  if (x === 2028.6) {
    road.polygon(
      [
        [1987, -370.9],
        [2036.2, -373.6],
        [2037, -354.8],
        [1987, -352.7],
      ],
      asphalt,
    );
    walls(5.05, "grey", 0xb1b4b6, [5.45]);
    front.box(0, front.length, 2.87, 4.97, 0.01, 0.136, black);
    front.bays(0.34, 12.9, 0.39, 2.75, 5, 1, "goodGlass", 0.049);
    for (const u of [0.13, 6.64, 13.03])
      front.box(u - 0.096, u + 0.096, 0.04, 2.82, 0, 0.11, red);
    sign(0, "cosmic", 6.61, 6.71, 3, 3.5);
    front.deck(0, front.length, 0, 1.35, apron, "paving");
    const north = side(3);
    storefront(north, 5.9, 18.5, 2.72, 7, 3);
    north.deck(5.86, 18.54, 0, 1.49, apron, "paving");
    north.box(5.82, 18.58, 2.83, 3.05, 0, 1.21, black);
    sign(3, "cosmic", 12.2, 5.64, 3.18, 3.5);
    back.panel(3.71, 7.88, 0.042, 3.81, "wash", 0.03);
    door(back, 9.55, 2.33, "poolDoor");
    south.bays(6.88, 15.55, 1.73, 2.83, 4, 1, "ribbon", 0.031);
    pole(2035.01, -372, 3.34, 2.93, "cosmic", 3.5);
    stalls(detail, front.point(0.62, 1.49), front.point(12.62, 1.49), 4);
    stalls(detail, [1988.9, -353.41], [1988.4, -367.31], 5);
    return;
  }

  if (x === 2025.2) {
    road.polygon(
      [
        [1987, -352.7],
        [2037, -354.8],
        [2037.5, -332.4],
        [1987.32, -329.47],
      ],
      asphalt,
    );
    walls(5.45, "darkBrick", 0x797d80, [5.1, 12.72]);
    front.deck(0, front.length, 0, 1.48, apron, "paving");
    front.bays(0.58, 6.61, 0.32, 2.53, 3, 1, "glass", 0.046);
    door(front, 7.81, 2.51);
    front.box(0.31, 8.92, 2.64, 2.81, 0.02, 0.83, black);
    front.panel(0.37, 8.86, 2.664, 2.773, 0xe5a3c6, 0.845);
    sign(0, "cookie", 4.6, 5.75, 2.95, 2.5);
    storefront(front, 9.66, 18.16, 2.51, 5, 1);
    front.box(9.44, 18.39, 2.62, 2.79, 0, 0.78, black);
    front.panel(9.49, 18.34, 2.647, 2.764, 0xedc943, 0.796);
    sign(0, "beat", 13.93, 6.12, 2.85, 2.5);
    side(0, signs).panel(13.29, 17.86, 1.26, 2.174, "trade", 0.051);
    south.bays(14.29, 24.57, 0.68, 2.54, 4, 1, "glass", 0.029);
    sign(1, "cookie", 20.51, 5.62, 2.87, 2.5);
    sign(3, "trade", 5.82, 8.25, 2.92, 5);
    for (const u of [3.61, 14.71]) door(back, u, 2.26, "poolDoor");
    pole(2034.91, -335.36, 3.47, 2.89, "beat", 2.5);
    stalls(detail, front.point(0.65, 1.74), front.point(6.22, 1.74), 2);
    stalls(detail, front.point(12.04, 1.74), front.point(17.8, 1.74), 2);
    stalls(detail, back.point(1.07, 0.92), back.point(17.47, 0.92), 6);
    return;
  }

  if (x === 2020.2) {
    road.polygon(
      [
        [1997, -320.73],
        [2038.08, -322.1],
        [2039.4, -294.57],
        [2028.4, -293.81],
        [2016.45, -293.72],
        [1997.4, -298.1],
      ],
      asphalt,
    );
    const orange = 0xd74426;
    walls(6.16, "cladding", 0x9c9088, [6.55, 15.68]);
    for (let i = 0; i < ring.length; i++) {
      const f = side(i);
      const start = i === 4 || i === 7 ? 0.153 : 0;
      f.box(start, f.length, 3.92, 6.11, 0.01, 0.149, orange);
      f.panel(0, f.length, 3.94, 4.06, 0x9c3524, 0.165);
    }
    const shop = side(2),
      bays = side(2, signs);
    shop.panel(0, shop.length, 0.041, 3.92, orange, 0.026);
    for (const u of [4.31, 8.31, 14.23, 18.32]) {
      shop.box(u - 1.972, u + 1.972, 0.042, 3.86, 0.036, 0.117, 0xe4e0d9);
      bays.panel(u - 1.838, u + 1.838, 0.051, 3.72, "garage", 0.136);
    }
    door(shop, 1.33, 2.64);
    door(shop, 11.21, 2.44, "poolDoor");
    shop.panel(20.39, 22.03, 0.68, 2.61, "glass", 0.042);
    sign(2, "mister", 11.21, 13.22, 4.139, 7, orange);
    sign(3, "mister", 7.98, 12.89, 4.16, 7, orange);
    side(3).bays(9.88, 15.57, 0.66, 2.52, 3, 1, "glass", 0.03);
    side(5).panel(2.11, 5.76, 0.04, 3.65, "wash", 0.031);
    door(side(6), 5.14, 2.32, "poolDoor");
    pole(2036.12, -312.28, 4.79, 3.88, "mister", 7);
    stalls(detail, [1998.47, -301.01], [1998.21, -312.6], 4, 3.79);
    return;
  }

  road.polygon(
    [
      [1985.1, -290.67],
      [2039.9, -292.65],
      [2040.73, -263],
      [1985.8, -260.95],
    ],
    asphalt,
  );
  walls(3.48, "siding", 0xb6babc, []);
  const wing = side(2);
  gable(main, wing, wing.length + 7.93, 8.34, 5.68);
  gable(main, front, front.length, 4.25, 4.99);
  front.bays(3.15, 7.48, 0.83, 2.48, 2, 1, "glass", 0.04);
  door(front, 2, 2.37);
  wing.bays(0.49, 5.19, 0.84, 2.43, 2, 1, "glass", 0.034);
  side(3).bays(0.72, 7.57, 0.87, 2.46, 3, 1, "glass", 0.033);
  side(5).bays(1.48, 8.82, 0.91, 2.42, 3, 1, "ribbon", 0.029);
  main.cap(
    [
      ring[2],
      front.point(0),
      front.point(0, 1.79),
      [2032.07, -272.91],
      [2025.94, -272.54],
    ],
    apron,
    "paving",
  );
  front.deck(0.02, front.length, 0, 1.79, apron, "paving");
  front.box(0.03, 7.87, 2.54, 2.76, 0, 1.75, black);
  sign(0, "prime", 3.97, 3.86, 2.86, 3);
  for (const u of [0.25, 7.64]) {
    front.box(
      u - 0.082,
      u + 0.082,
      0.04,
      2.57,
      1.47,
      1.634,
      black,
      undefined,
      true,
    );
    front.stop(u, u, 1.552, 0.107, -0.06, 2.57);
  }
  pole(2037.25, -290.56, 3.74, 2.57, "prime", 3);
  stalls(detail, [2000.25, -286.08], [2015.06, -286.76], 6);
  stalls(detail, [2023.36, -263.56], [1986.48, -262.21], 13);
}
