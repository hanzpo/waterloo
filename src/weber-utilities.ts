import type { FrontageMesh } from "./king-student-mesh.ts";
import type { TownTile } from "./types.ts";

const junction: Record<string, number[][]> = {
  "4_-2": [
    [4, 16450, 1115, 284, 88, 0],
    [4, 17865, 1550, -189, 85, 1],
  ],
  "4_-3": [
    [4, 16560, 19410, 126, 87, 1],
    [4, 18300, 19740, -30, 83, 0],
  ],
};

export function weberSignals(key: string, town: TownTile): TownTile {
  const poles = junction[key];
  return poles ? { ...town, things: [...(town.things ?? []), ...poles] } : town;
}

// Pole centres along the outside of the bend, then the east verge.
const line = [
  [1968.7, -798.6],
  [2000.4, -788.7],
  [2028.8, -765.2],
  [2040.3, -734.6],
  [2042.7, -696.6],
  [2045, -658.6],
  [2047.3, -615.5],
  [2049.5, -570.7],
  [2051.9, -526.3],
  [2054.1, -482.1],
  [2057.4, -425.5],
  [2059.5, -382.2],
  [2061.5, -340.9],
  [2063.6, -298.2],
  [2065.5, -258.5],
  [2067.9, -215.3],
  [2070.4, -172.8],
  [2073.3, -128.5],
  [2076.4, -85.8],
  [2081.6, -43.4],
  [2087.1, -0.8],
  [2092.4, 41.2],
  [2097.7, 83.1],
  [2103.6, 125.8],
  [2115.8, 209.9],
  [2119.5, 251.1],
  [2122.1, 288.2],
  [2125, 327.4],
  [2128, 365.2],
  [2131.7, 408],
  [2135.5, 454.3],
  [2138.2, 493],
  [2140.6, 533.2],
  [2143.9, 585.1],
  [2146.3, 621.7],
  [2148.4, 662.7],
  [2151.3, 701.6],
  [2154.1, 744.9],
  [2156.6, 782.4],
  [2159.8, 821],
  [2162.9, 861.4],
  [2166.9, 900],
  [2175.7, 938.3],
  [2184.4, 976.8],
  [2193.2, 1015.8],
  [2202.2, 1059.6],
  [2210.7, 1099.1],
  [2219.7, 1140],
  [2228.6, 1181.7],
];

function span(
  detail: FrontageMesh,
  a: number[],
  b: number[],
  offset: number,
  height: number,
) {
  const sag = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.024;
  const at = (t: number) => [
    a[0] + offset + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const wire = 0x313035;
  let p = at(0),
    y = height;
  for (let i = 1; i <= 6; i++) {
    const t = i / 6,
      q = at(t),
      top = height - 4 * t * (1 - t) * sag;
    const r = [p[0] + 0.025, p[1]],
      s = [q[0] + 0.025, q[1]];
    detail.wall(p, q, [y, top], [top + 0.033, y + 0.033], wire);
    detail.wall(s, r, [top, y], [y + 0.033, top + 0.033], wire);
    detail.quad(p, r, s, q, y, top, wire);
    p = q;
    y = top;
  }
}

export function weberUtilities(
  key: string,
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
) {
  function plate(
    x: number,
    z: number,
    turn: number,
    name: string,
    width = 3.35,
  ) {
    const along = (d: number) => [
      x + d * Math.cos(turn / 100),
      z - d * Math.sin(turn / 100),
    ];
    const a = along(-width - 0.35),
      b = along(-0.35);
    const frame = main.face(a, b),
      text = signs.face(a, b);
    frame.box(0, width, 6.01, 6.65, -0.05, 0.05, 0xb8beb6, undefined, true);
    for (const u of [0.26, width - 0.26])
      frame.box(
        u - 0.036,
        u + 0.036,
        5.75,
        6.008,
        -0.033,
        0.033,
        0x888f91,
        undefined,
        true,
      );
    text.panel(0.031, width - 0.031, 6.037, 6.623, name, 0.061);
    text.panel(width - 0.031, 0.031, 6.037, 6.623, name, -0.061);
  }
  const [ox, oz] = key.split("_").map((n) => Number(n) * 400);
  for (const [, a, b, turn, , axis] of junction[key] ?? [])
    plate(ox + a / 50, oz + b / 50, turn, axis ? "king" : "weber");
  if (key === "5_-2") {
    plate(2023.28, -672.6, -308, "forwell");
    plate(2045.64, -687.8, 2, "forwell");
    plate(2020.62, -684.88, 161, "weber", 2.66);
    plate(2034.06, -456.44, 157, "weber");
    plate(2034.8, -434.92, -310, "columbia");
    plate(2055.1, -458.04, 5, "columbia");
  }
  if (key === "5_1") {
    plate(2143.3, 580.48, -158, "weber");
    plate(2121.26, 567.34, 157, "weber");
    plate(2123.08, 578.88, -308, "marshall");
    plate(2142.22, 564.68, 7, "marshall");
  }
  if (key === "5_2") {
    plate(2205.88, 1076.3, 21, "lincoln");
    plate(2186.06, 1080.54, 171, "weber");
  }
  for (const [i, [x, z]] of line.entries()) {
    if (x < ox || x >= ox + 400 || z < oz || z >= oz + 400) continue;
    const f = main.face([x - 1.5, z], [x + 1.5, z]);
    const d = detail.face([x - 1.5, z], [x + 1.5, z]);
    f.box(1.36, 1.64, -0.12, 11.73, -0.14, 0.14, "timber", 0x75634d, true);
    f.stop(1.5, 1.5, 0, 0.14, -0.2, 11.73);
    f.box(0, 3, 11.08, 11.24, 0.143, 0.28, 0x756854, undefined, true);
    for (const offset of [-1.26, 0, 1.26]) {
      const u = 1.5 + offset;
      d.box(
        u - 0.071,
        u + 0.071,
        11.24,
        11.52,
        0.15,
        0.264,
        0xb0b4a7,
        undefined,
        true,
      );
      if (line[i + 1] && line[i + 1][1] - z < 60)
        span(
          detail,
          [x, z + 0.2],
          [line[i + 1][0], line[i + 1][1] + 0.2],
          offset,
          11.5,
        );
    }
    if (i % 3 === 1) {
      d.box(1.63, 2.23, 8.17, 9.17, -0.28, 0.28, 0x979d9a, undefined, true);
      d.box(1.62, 2.26, 9.18, 9.25, -0.31, 0.31, 0x62686a, undefined, true);
    }
    if (line[i + 1] && line[i + 1][1] - z < 60)
      span(detail, line[i], line[i + 1], -0.14, 7.84);
  }
}
