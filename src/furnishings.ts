import type { lazeez } from "./directory.ts";
import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";

// Counter centre, width, left and right fixtures, floor finish and upholstery.
// The lease lines aren't the same as the usable width behind the counter.
const plans: Record<
  string,
  [number, number, number, string, string, string, number]
> = {
  MB: [0.72, -3.31, 6.87, "rail", "pair", "tile", 0xad533c] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  PX: [-0.15, -3.48, 8.14, "rail", "waiting", "wood", 0x314537] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  BG: [-0.58, -3.43, 7.22, "four", "cooler", "tile", 0x76332b] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  UCV: [-0.42, -3.05, 7.37, "cooler", "shelf", "tile", 0x344875] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  FB: [0.33, -3.42, 7.77, "rail", "booth", "stone", 0x719449] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  SB: [-0.6, -3.17, 7.16, "pair", "rail", "wood", 0xd59320] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  DSN: [0.58, -3.88, 7.33, "booth", "four", "stone", 0x9d512a] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  YR: [0.62, -3.54, 7.02, "pair", "grill", "wood", 0x7b4134] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  YB: [0.32, -3.16, 7.69, "pair", "cooler", "tile", 0xdca424] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  FV: [0.57, -3.72, 7.34, "shelf", "rail", "stone", 0x304452] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  FW: [-0.26, -3.71, 7.91, "grill", "pair", "tile", 0xb63229] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  MI: [-0.13, -4.01, 8.12, "booth", "rail", "wood", 0x295045] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  AK: [0.64, -3.83, 7.06, "four", "booth", "stone", 0x8b2b23] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  SP: [-0.37, -3.42, 7.77, "pair", "four", "wood", 0x754532] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  RF: [0.08, -3.41, 8.31, "booth", "cooler", "stone", 0xb8301c] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  TZ: [-0.49, -3.59, 7.28, "four", "pair", "wood", 0x783e2d] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  UV: [0.84, -3.62, 6.61, "waiting", "shelf", "wood", 0x284457] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
  PPS: [0, -3.29, 8.51, "shelf", "shelf", "stone", 0x393533] as [
    number,
    number,
    number,
    string,
    string,
    string,
    number,
  ],
};
export function shopFloor(id: string) {
  return t[plans[id][5]];
}
const black = 0x302b29,
  brass = 0x9a7046,
  white = 0xeee6d6,
  steel = 0xa5a19a;
export function furnish(
  b: Build,
  { id, store }: { id: string; store?: typeof lazeez },
  install: (
    s: typeof lazeez,
    x: number,
    z: number,
    w?: number,
    face?: number,
  ) => void,
  layout: number[][],
) {
  const [cx, cz, w, left, right, finish, seat] = plans[id];
  const timber = finish === "wood" ? 0x845132 : 0xb58055;
  install(store!, cx, cz, w);
  const reserve = (
    x: number,
    z: number,
    W: number,
    D: number,
    high = false,
  ) => {
    b.walls.rect(x, z, W, D, high);
    layout.push([x, z, W, D]);
    b.contact(x, z, W + 1.16, D + 0.81, 0.011);
  };
  const stool = (
    x: number,
    z: number,
    y: number,
    c: number,
    frame: number,
    back = 0,
  ) => {
    b.box(x, y, z, 0.44, 0.062, 0.415, c);
    for (let u of [-1, 1]) {
      for (let v of [-1, 1])
        b.pole(x + u * 0.176, y * 0.5, z + v * 0.16, 0.027, y, frame);
      if (back)
        b.box(
          x + u * 0.179,
          y + 0.225,
          z + back * 0.19,
          0.026,
          0.48,
          0.029,
          frame,
        );
      b.box(x + u * 0.176, y * 0.36, z, 0.022, 0.026, 0.34, frame);
    }
    if (back)
      b.box(
        x,
        y + 0.339,
        z + back * 0.19,
        0.447,
        0.24,
        0.048,
        c,
        0,
        back * 0.085,
      );
  };
  const lamp = (x: number, z: number, lantern: boolean) => {
    b.pole(x, 2.98, z, 0.019, 1.28, black);
    if (lantern) {
      for (let j = -4; j <= 4; j++)
        b.pole(x, 2.285 + j * 0.054, z, 0.384 - j * j * 0.009, 0.052, 0xca3b21);
      for (let s of [-1, 1])
        b.pole(x, 2.285 + s * 0.255, z, 0.162, 0.059, black);
      b.pole(x, 1.97, z, 0.044, 0.137, brass);
    } else {
      b.pole(x, 2.527, z, 0.095, 0.164, brass);
      b.pole(x, 2.427, z, 0.32, 0.135, black);
      b.pole(x, 2.354, z, 0.299, 0.021, white, 0, 0, 0, t.lit);
    }
  };
  for (const side of [-1, 1]) {
    const mode = side < 0 ? left : right;
    const x = side * 4.22;
    b.wall(
      [x, -6.11],
      [x, 6.76],
      0,
      3.66,
      id === "MI" || id === "CP"
        ? t.brick
        : finish === "stone"
          ? t.wood
          : t.stone,
    );
    b.box(
      x - side * 0.061,
      0.505,
      0.97,
      0.105,
      1.01,
      11.38,
      mode === "sub" ? white : seat,
    );
    b.box(x - side * 0.129, 1.026, 0.97, 0.12, 0.046, 11.41, timber);
    if (mode === "sub" || mode === "grill") {
      for (let j = 0; j < 18; j++)
        b.box(
          side * 4.144,
          1.12 + j * 0.139,
          2.19,
          0.087,
          0.135,
          8.94,
          mode === "grill" ? timber : 0xe4ceac,
        );
    }
    if (mode === "shelf" || mode === "cooler") {
      const cold = mode === "cooler";
      const depth = id === "SUB" ? 2.6 : cold ? 3.6 : 6.2;
      const h = id === "SUB" ? 1.2 : 2;
      const u = side * 3.61;
      const product = [
        0x366695, 0x88332a, 0x8ba344, 0xca5d30, 0xf1c246, 0xf6e4bf,
      ];
      reserve(u, 2.33, 1.04, depth, h > 1.7);
      b.box(u, h / 2, 2.33, 0.84, h, depth, cold ? black : timber);
      for (let i = 0; i < depth / 0.23 - 1; i++) {
        const z = 2.46 - depth / 2 + i * 0.23;
        for (let j = 0; j < h / 0.345 - 1; j++) {
          const y = 0.328 + j * 0.345;
          const c = product[(Math.floor(i / 3) + 2 * j) % 6];
          if (cold) {
            b.pole(u - side * 0.505, y, z, 0.15, 0.244, c);
            b.pole(u - side * 0.505, y + 0.136, z, 0.071, 0.042, white);
          } else b.box(u - side * 0.485, y, z, 0.135, 0.242, 0.205, c);
          b.box(u - side * 0.568, y + 0.018, z, 0.019, 0.065, 0.13, white);
        }
      }
      for (let y = 0.18; y < h - 0.16; y += 0.345)
        b.box(u - side * 0.43, y, 2.33, 0.46, 0.042, depth, steel);
      if (cold) {
        for (let j = -2; j <= 2; j++)
          b.box(
            u - side * 0.696,
            0.995,
            2.33 + j * 0.891,
            0.064,
            1.97,
            0.053,
            black,
          );
        b.box(
          u - side * 0.678,
          1,
          2.33,
          0.016,
          1.9,
          depth,
          white,
          0,
          0,
          0,
          t.atrium,
        );
        b.box(
          u - side * 0.63,
          1.94,
          2.33,
          0.03,
          0.039,
          depth - 0.12,
          white,
          0,
          0,
          0,
          t.lit,
        );
      }
      continue;
    }
    if (mode === "rail") {
      b.box(side * 3.732, 1.07, 2.1, 0.747, 0.084, 7.1, timber);
      for (let z of [-1, 1, 3, 5])
        b.pole(side * 3.722, 0.515, z, 0.068, 1.03, black);
      for (let z of [-0.52, 0.81, 2.18, 3.6, 4.9])
        stool(side * 3.08, z, 0.736, seat, steel);
      reserve(side * 3.48, 2.1, 1.31, 7.1);
      for (let z of [-0.42, 2.12, 4.66]) lamp(side * 3.59, z, false);
      continue;
    }
    if (mode === "waiting") {
      for (let j = 0; j < 6; j++) {
        const z = 0.1 + j * 0.91;
        b.box(side * 3.48, 0.45, z, 0.589, 0.133, 0.73, seat);
        b.box(
          side * 3.761,
          0.797,
          z,
          0.101,
          0.631,
          0.73,
          seat,
          0,
          0,
          -side * 0.13,
        );
        b.pole(side * 3.52, 0.2, z, 0.095, 0.4, steel);
      }
      reserve(side * 3.51, 2.33, 0.84, 5.6);
      continue;
    }
    const booth = mode === "booth" || mode === "sub";
    if (booth) {
      b.box(side * 3.74, 0.244, 2.21, 0.71, 0.488, 7.23, black);
      b.box(side * 3.98, 0.792, 2.21, 0.179, 0.62, 7.23, seat);
      for (let j = 0; j < 6; j++)
        b.box(
          side * 3.69,
          0.501,
          -0.79 + j * 1.2,
          0.628,
          0.093,
          1.183,
          mode === "sub" ? 0x453a34 : seat,
        );
      reserve(side * 3.74, 2.21, 0.73, 7.23);
    }
    const large = mode === "four" || mode === "grill";
    for (const z of large ? [0.34, 3.97] : [-0.27, 2.25, 4.75]) {
      const u = side * (booth ? 2.93 : 2.82);
      lamp(u, z, mode === "grill");
      b.pole(u, 0.36, z, 0.093, 0.72, black);
      b.pole(u, 0.036, z, 0.59, 0.06, black);
      if (mode === "grill") {
        b.pole(u, 0.767, z, 1.625, 0.087, timber);
        b.pole(u, 0.818, z, 0.613, 0.043, steel, 0, 0, 0, t.zinc);
        b.pole(u, 0.843, z, 0.501, 0.018, black);
        for (let j = -4; j <= 4; j++)
          b.box(
            u + j * 0.046,
            0.856,
            z,
            0.012,
            0.009,
            Math.sqrt(0.23 - j * j * 0.0085),
            steel,
          );
      } else
        b.box(
          u,
          0.763,
          z,
          large ? 1.63 : 0.958,
          0.092,
          large ? 1.38 : 0.91,
          mode === "sub" ? white : timber,
        );
      if (booth)
        stool(
          u - side * 0.71,
          z,
          0.461,
          mode === "sub" ? white : seat,
          mode === "sub" ? 0xf0b51f : black,
        );
      else
        for (let k of [-1, 1])
          for (let a of large ? [-0.396, 0.396] : [0])
            stool(
              u + a,
              z + k * (large ? 0.853 : 0.642),
              0.456,
              seat,
              black,
              k,
            );
      reserve(
        u,
        z,
        large ? 1.73 : booth ? 1.82 : 1.06,
        large ? 2.09 : booth ? 0.91 : 1.77,
      );
      if (mode !== "grill") {
        b.box(u + 0.14, 0.887, z - 0.21, 0.185, 0.158, 0.113, steel);
        b.box(u + 0.14, 0.984, z - 0.21, 0.14, 0.061, 0.013, white);
      }
    }
    if (mode === "sub") {
      for (let j = 0; j < 3; j++) {
        b.box(
          -4.061,
          2.18,
          1.17 + j * 1.11,
          0.068,
          1.44,
          0.806,
          [0xf05b21, 0x16835a, 0xebaf24][j],
        );
        b.pole(-4.02, 2.18, 1.17 + j * 1.11, 0.305, 0.055, white, 0, 0, PI / 2);
      }
    } else if (mode === "grill") {
      for (let j = 0; j < 22; j++)
        b.box(side * 4.045, 2.26, 1 + j * 0.148, 0.082, 2.39, 0.073, black);
      b.sign(
        side * 3.986,
        2.24,
        2.49,
        2.65,
        0.58,
        (-side * PI) / 2,
        store!.subtitle,
        store!.paint,
        store!.ink,
      );
    } else
      b.sign(
        side * 4.05,
        2.17,
        2.16,
        2.35,
        0.66,
        (-side * PI) / 2,
        store!.subtitle,
        store!.paint,
        store!.ink,
      );
  }
  if (id === "SUB" || id === "MI") {
    for (let j = 0; j < 9; j++) {
      const z = -2.8 + j * 1.11;
      b.box(0, 3.457, z, 8.48, 0.177, 0.138, id === "MI" ? 0x4f3525 : 0xdbc191);
      if (j % 2 === 0)
        b.box(0, 3.351, z, 4.19, 0.036, 0.051, white, 0, 0, 0, t.lit);
    }
  }
}
