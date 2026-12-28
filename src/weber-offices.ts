import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls } from "./king-weber-lots.ts";

const bronze = 0x393431;
const cream = 0xd7cdb7;
const canvas = 0x26262a;

function windows(f: Frontage, l: number, r: number, y: number, top: number) {
  f.panel(l, r, y, top, bronze, 0.047);
  f.bays(
    l + 0.09,
    r - 0.09,
    y + 0.085,
    top - 0.095,
    Math.round((r - l) / 2.8),
    1,
    "goodGlass",
    0.063,
    [0x8a8d8c, 0x79838d, 0x8a939b, 0x727a81],
  );
  f.box(l - 0.02, r + 0.02, y - 0.086, y + 0.015, 0.028, 0.146, "metal");
}

function entry(f: Frontage, u: number) {
  f.panel(u - 1.24, u + 1.24, 0.04, 2.77, bronze, 0.088);
  f.panel(u - 1.14, u + 1.14, 0.05, 2.68, "entry", 0.103);
}

function awning(mesh: FrontageMesh, f: Frontage, u: number, half: number) {
  const l = u - half,
    r = u + half;
  mesh.quad(
    f.point(l, 0.02),
    f.point(l, 1.39),
    f.point(r, 1.39),
    f.point(r, 0.02),
    [3.56, 3.01],
    [3.01, 3.56],
    canvas,
  );
  f.panel(l, r, 2.74, 3.01, canvas, 1.39);
  f.deck(l, r, 1.39, 0.02, 2.74, 0x151618);
  for (const x of [l, r]) {
    const side = x === l ? [0.02, 1.39] : [1.39, 0.02];
    const s = side.map((d) => f.point(x, d));
    const outer = x === l ? [3.56, 3.01] : [3.01, 3.56];
    mesh.wall(s[0], s[1], 2.74, outer, canvas);
  }
}

function pylon(
  main: FrontageMesh,
  signs: FrontageMesh,
  x: number,
  z: number,
  name: string,
  height: number,
) {
  const a = [x - 1.91, z + 0.19],
    b = [x + 1.91, z - 0.19];
  const face = main.face(a, b);
  const logo = signs.face(a, b);
  for (const u of [0.32, 3.52]) {
    face.box(
      u - 0.087,
      u + 0.087,
      0,
      height + 0.018,
      -0.082,
      0.082,
      bronze,
      undefined,
      true,
    );
    face.stop(u, u, 0, 0.112, -0.1, height + 0.018);
  }
  face.box(
    0,
    3.84,
    height - 0.02,
    height + 1.14,
    -0.16,
    0.16,
    canvas,
    undefined,
    true,
  );
  logo.panel(0.045, 3.795, height + 0.025, height + 1.096, name, 0.176);
  logo.panel(3.795, 0.045, height + 0.025, height + 1.096, name, -0.176);
}

export function weberOffices(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const side = (i: number, mesh = main) =>
    mesh.face(ring[(i + 1) % ring.length], ring[i]);
  const east = side(0),
    south = side(1),
    west = side(2),
    north = side(3);
  const office = x === 2040.9,
    auto = x === 2028.7;
  const h = office ? 7.24 : auto ? 4.93 : 4.58;
  for (const f of [east, south, west, north]) {
    const n = Math.ceil(f.length / 3.65);
    f.bays(
      0,
      f.length,
      -0.06,
      h,
      n,
      office ? 3 : 2,
      office || auto ? "brick" : "bay",
      0,
      office ? 0xab8a74 : auto ? 0xc8a892 : 0xebddc0,
    );
    f.panel(0, f.length, h - 0.18, h + 0.055, office ? bronze : "metal", 0.021);
    f.panel(
      0,
      f.length,
      0,
      office ? 0.78 : 0.32,
      office ? cream : "concrete",
      0.016,
    );
  }
  main.cap(ring, h + 0.055, "roof", office ? 0x999896 : 0xc6c2ba);
  const roof = side(1, detail);
  for (
    let i = office ? 19 : auto ? 1.8 : 17.8;
    i < roof.length - 2;
    i += 11.36
  ) {
    const d = office ? -15.3 : -8.1;
    roof.box(
      i,
      i + 1.63,
      h + 0.042,
      h + 0.71,
      d,
      d + 1.15,
      "louver",
      "metal",
      true,
    );
  }
  if (office) {
    road.polygon(
      [
        [1975.2, -102.41],
        [2044.78, -109.68],
        [2048.11, -105.7],
        [2052.92, -99.9],
        [2053.7, -94.2],
        [2042.4, -92.4],
        [2046.12, -65.62],
        [2056.35, -66.44],
        [2057.06, -59.76],
        [2049.78, -58.21],
        [2050.9, -48.62],
        [1976.76, -42.92],
      ],
      asphalt,
    );
    stalls(detail, [1977.43, -102.38], [2044.68, -109.13], 25, 5.4);
    stalls(detail, [1979.04, -86.75], [2043.6, -93.23], 24, 5.4);
    stalls(detail, south.point(0.9, 1.61), south.point(61.28, 1.61), 22, 5.15);
    stalls(detail, [2049.29, -49.58], [1981.5, -43.7], 25, 5.08);
    south.deck(0, south.length, 0, 1.43, apron, "paving");
    for (const f of [south, north, east, west]) {
      const n = f === south || f === north ? 9 : 3;
      const w = (f.length - 1.16) / n;
      f.panel(0, f.length, 3.62, 3.82, cream, 0.026);
      for (let i = 0; i < n; i++) {
        const u = 0.58 + (i + 0.5) * w;
        const l = u - w / 2 + 0.19,
          r = u + w / 2 - 0.19;
        windows(f, l, r, 4.34, 6.33);
        if (f === south && i % 3 === 1) {
          windows(f, l, u - 1.29, 0.89, 2.73);
          windows(f, u + 1.29, r, 0.89, 2.73);
          entry(f, u);
          awning(main, f, u, i === 4 ? 3.04 : 2.31);
        } else windows(f, l, r, 0.89, 2.73);
      }
    }
    pylon(main, signs, 2054.43, -49.71, "office", 1.17);
    return;
  }

  if (auto) {
    road.polygon(
      [
        [1964.2, -151.91],
        [2036.91, -157.34],
        [2047.65, -157.82],
        [2048.45, -153.08],
        [2041.29, -151.09],
        [2043.61, -130.46],
        [2049.73, -128.6],
        [2050.39, -121.08],
        [2042.87, -119.32],
        [2043.72, -112.06],
        [1967.18, -105.8],
      ],
      asphalt,
    );
    south.deck(0, south.length, 0, 1.7, apron, "paving");
    south.deck(13.6, 50.12, 1.72, 8.23, 0.049, "grass", 0x94ae90);
    for (const u of [21.4, south.length / 2, 43.8]) {
      south.deck(u - 0.88, u + 0.88, 1.704, 8.26, apron, "concrete");
    }
    stalls(detail, [2041.81, -112.84], [1974.6, -107.76], 25);
    stalls(detail, south.point(0.55, 1.8), south.point(11.71, 1.8), 4);
    for (const f of [east, south]) {
      f.box(0, f.length, 3.23, 3.44, 0.012, 0.55, bronze);
      const count = f === east ? 3 : 7;
      const w = (f.length - 0.66) / count;
      for (let i = 0; i < count; i++) {
        const u = 0.33 + (i + 0.5) * w;
        if (i === (count - 1) / 2) entry(f, u);
        else windows(f, u - w * 0.455, u + w * 0.455, 0.65, 2.97);
      }
    }
    for (const u of [6, 16, 26, 36, 46])
      windows(north, u - 2.1, u + 2.1, 1.85, 2.95);
    west.box(5.71, 9.94, 0.032, 3.94, 0.012, 0.12, bronze);
    side(2, signs).panel(5.88, 9.77, 0.049, 3.84, "garage", 0.135);
    east.box(7.54, 12.25, 3.46, 4.85, 0.003, 0.184, bronze);
    side(0, signs).panel(7.62, 12.17, 3.51, 4.81, "n285", 0.2);
    pylon(main, signs, 2046.31, -133.41, "n285", 2.28);
    return;
  }

  road.polygon(
    [
      [1967.27, -258.64],
      [2042.39, -262.96],
      [2042.85, -256.66],
      [2032.84, -255.72],
      [2033.62, -238.32],
      [2043.79, -238.2],
      [2044.12, -231.49],
      [1969.66, -227.04],
    ],
    asphalt,
  );
  stalls(detail, [1971.42, -256.86], [1982.22, -257.42], 4, 5.17);
  stalls(detail, [1982.93, -233.53], [1972.11, -232.97], 4, 5.23);
  north.deck(0, north.length, 0, 1.21, apron, "paving");
  const door = (north.length * 13) / 28;
  for (const f of [north, south]) {
    f.box(0, f.length, 3.12, 3.35, 0.02, 0.81, 0x7c7569);
    for (const u of [6.8, door, 34.86]) {
      windows(f, u - 6.12, u - 1.36, 0.41, 2.92);
      windows(f, u + 1.36, u + 6.12, 0.41, 2.92);
      entry(f, u);
    }
  }
  east.bays(
    1.14,
    east.length - 1.14,
    0.49,
    2.86,
    4,
    1,
    "glass",
    0.039,
    0x889598,
  );
  const middle = east.length / 2;
  east.box(middle - 3.39, middle + 3.39, 2.95, 4.66, 0.015, 0.46, canvas);
  side(0, signs).panel(
    middle - 3.28,
    middle + 3.28,
    2.986,
    4.626,
    "games",
    0.474,
  );
  west.box(2.16, 6.24, 0.031, 3.88, 0.016, 0.113, bronze);
  side(2, signs).panel(2.33, 6.07, 0.043, 3.76, "garage", 0.126);
  entry(west, 10.6);
  awning(main, west, 10.6, 2.94);
  roof.deck(0.21, 14.78, -14.51, -0.22, h + 0.084, "grass", 0x6b9281);
  for (const i of [1, 2, 3]) {
    const f = side(i, detail);
    const l = i === 3 ? f.length - 14.54 : 0.28;
    for (const y of [h + 0.54, h + 1.12])
      f.box(l, l + 14.26, y, y + 0.045, -0.24, -0.175, bronze, undefined, true);
    for (let i = 0; i <= 9; i++) {
      const u = l + 1.57 * i;
      f.box(
        u - 0.026,
        u + 0.026,
        h + 0.048,
        h + 1.117,
        -0.23,
        -0.19,
        bronze,
        undefined,
        true,
      );
    }
  }
}
