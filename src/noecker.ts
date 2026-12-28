import type { LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { asphalt } from "./king-weber-lots.ts";
import type { GroundSheet, TownTile } from "./types.ts";
import { weberDwelling, type Home } from "./weber-houses.ts";

type Site = [
  home: Home,
  street: number,
  driveway: number,
  width: number,
  garage?: "left" | "right" | undefined,
  gable?: number | undefined,
  roofDepth?: number,
];

// The side or rear entrances on the south side are the property doors.
// Keep them independent of the Noecker garage and front elevation.
// prettier-ignore
const sites: Record<string, Site[]> = {
  "5_1": [
    [[2085.1,747.3,1,0.5,"brick","brick","brown","bungalow"],1,2071.9,4.65,"left",0.20],
    [[2089.1,792.2,3,0.375,"buffMortar","buff","brown","bungalow"],3,2073.5,4.14],
    [[2035.5,753.3,0,0.5,"brick","brick","brown","bungalow"],1,2010.8,4.41],
  ],
  "5_2": [
    [[2035.3,796.8,1,0.5,"buff","buff","slate","bungalow"],3,2020.8,5.35,"right",0.71],
    [[2006.9,801.7,1,0.375,"clinker","clinker","brown","bungalow"],3,1996.1,4.08],
  ],
  "4_1": [
    [[1997.8,748.4,3,0.375,"brick","brick","slate","bungalow"],3,2003.3,5.57,"right",0.70,9.15],
    [[1981.4,756.2,3,0.5,"buffMortar","buff","slate","bungalow"],3,1986.8,5.19,"right",undefined,9.27],
    [[1959.4,757.4,5,0.5,"clinker","clinker","brown","bungalow"],5,1966.8,4.47,undefined,0.51,10.93],
    [[1951.1,755.7,1,0.375,"brick","brick","slate","bungalow"],1,1951.8,5.2,"right",0.72],
    [[1925,760.6,5,0.375,"buff","buff","brown","bungalow"],5,1935,3.31,undefined,undefined,11.6],
    [[1919.1,761.2,1,0.5,"brick","brick","brown","bungalow"],1,1918.3,3.83,"right",0.8],
    [[1899.9,763.9,1,0.5,"clinker","clinker","slate","bungalow"],1,1899.7,4.4,"right"],
    [[1880.3,767.5,1,0.375,"buff","buff","brown","bungalow"],1,1870.4,4.82,"left",0.72],
    [[1863.8,769.8,1,0.5,"brick","brick","brown","bungalow"],1,1865,3.61],
  ],
  "4_2": [
    [[1990.9,803.2,1,0.375,"buffMortar","buff","slate","bungalow"],3,1991.3,3.76,undefined,0.32],
    [[1974.2,804.4,2,0.5,"clinker","clinker","brown","bungalow"],3,1959.7,5.54,"right",0.78],
    [[1956,806.8,4,0.5,"brick","brick","slate","bungalow"],5,1942.5,5.2,"right",undefined,8.95],
    [[1929.5,811.3,6,0.375,"buff","buff","brown","bungalow"],1,1933.9,4.24,"right",0.49,9.82],
    [[1922.5,808.9,4,0.5,"clinker","clinker","slate","bungalow"],5,1907.5,4.84,"right",undefined,9.8],
    [[1904.7,812,4,0.5,"brick","brick","slate","bungalow"],5,1890.5,4.54,"right",0.65,9.34],
    [[1888.5,812.8,2,0.5,"buff","buff","brown","bungalow"],3,1872.55,4.36,"right"],
    [[1863.5,816.3,6,0.375,"brick","brick","brown","bungalow"],1,1867,3.6,undefined,0.5,14.12],
  ],
};

export const noeckerRows: Record<string, LotRow<typeof noeckerHomes>[]> =
  Object.fromEntries(
    Object.entries(sites).map(([key, rows]) => [
      key,
      rows.map(([[x, z]]) => [x, z, noeckerHomes]),
    ]),
  );

const homes = new Map(
  Object.values(sites)
    .flat()
    .map((site) => [site[0][0], site]),
);

function sidewalk(x: number, north: boolean) {
  if (x > 2053) return (north ? 768.9 : 783.1) - (x - 2059) * 0.098;
  return (north ? 770.1 : 784.1) - (x - 2048) * 0.1017;
}

export function noeckerDrives(key: string, town: TownTile): TownTile {
  if (!sites[key] || !town.drives) return town;
  const [ox, oz] = key.split("_").map((n) => +n * 400);
  return {
    ...town,
    drives: town.drives.filter(([, , p]) => {
      const x = ox + p[0] / 50,
        z = oz + p[1] / 50;
      const d = z - sidewalk(x, true) - 7;
      return x < 1855 || x > 2098 || d < -19 || d > 23;
    }),
  };
}

function driveway(
  main: FrontageMesh,
  road: GroundSheet,
  site: Site,
  f: Frontage,
) {
  const [[x, z, entry, fraction], street, cx, width, garage] = site;
  const north = z < 780;
  const side = north ? -1 : 1;
  const cz = sidewalk(cx, north);
  const curb =
    cx < 2053
      ? (north ? 777.1 : 785.06) - (cx - 2000) * 0.10625
      : (north ? 770.8 : 778.75) - (cx - 2061.72) * 0.08;
  const mid = entry === street ? fraction * f.length : f.length / 2;
  const opening =
    garage === "left"
      ? (mid - (street === entry ? 1.25 : 0)) / 2
      : (mid + (street === entry ? 1.25 : 0) + f.length) / 2;
  const apron = garage
    ? opening
    : (cx + side * 1.04 - f.point(0)[0]) / (f.point(1)[0] - f.point(0)[0]);
  function lip(v: number, w: number) {
    return [
      [cx - w, v + w * 0.101],
      [cx + w, v - w * 0.101],
    ];
  }
  const [a, b] = lip(cz + side * 0.83, width / 2);
  const w = garage ? Math.min(2.56, width / 2) : width / 2;
  const pad = [
    a,
    b,
    f.point(apron - side * w, 0.08),
    f.point(apron + side * w, 0.08),
  ];
  if (x === 1951.1 || x === 2085.1 || x === 1956 || x === 1997.8)
    main.cap(pad, 0.038, "concrete", 0xdad6cf);
  else road.polygon(pad, asphalt);
  const [c, d] = lip(cz - side * 0.83, width / 2);
  const [e, g] = lip(curb + side * 0.19, width / 2 + 0.24);
  main.cap([c, d, g, e], 0.038, "concrete", 0xdcd9d4);
}

function gable(m: FrontageMesh, f: Frontage, fraction: number) {
  const center = fraction * f.length;
  const half = Math.min(2.87, center - 0.18, f.length - center - 0.18);
  const l = center - half,
    r = center + half;
  const y = 3.19,
    top = y + half * 0.34;
  f.panel(l, center, y, [top, y + 0.03], "planks", 0.41);
  f.panel(center, r, y, [y + 0.03, top], "planks", 0.41);
  f.panel(center - 0.21, center + 0.21, y + 0.11, y + 0.39, "louvre", 0.426);
  f.box(l, r, y - 0.12, y, 0.02, 0.43, 0xf1e9db);
  const p = f.point;
  for (const [a, b, ya, yb] of [
    [l, center, y, top],
    [center, r, top, y],
  ]) {
    m.quad(
      p(a, 0.5),
      p(b, 0.5),
      p(b, -1.96),
      p(a, -1.96),
      [ya + 0.11, yb + 0.11],
      [yb + 0.11, ya + 0.11],
      "shingle",
      0xaba6a0,
    );
    f.panel(a, b, [ya, yb], [yb + 0.11, ya + 0.11], 0xe5ded3, 0.5);
  }
}

function path(m: FrontageMesh, a: number[], b: number[], width = 0.59) {
  const f = m.face(a, b);
  const n = Math.ceil(f.length / 1.62);
  for (let k = 0; k < n; k++)
    f.deck(
      (f.length * k) / n,
      (f.length * (k + 1)) / n,
      -width,
      width,
      0.046,
      "apron",
    );
}

export function noeckerHomes(
  main: FrontageMesh,
  detail: FrontageMesh,
  residential: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  x: number,
) {
  const site = homes.get(x)!;
  const [house, street, , , garage, peak, depth] = site;
  const [, z, edge, fraction] = house;
  const face = (i: number) =>
    residential.face(ring[(i + 1) % ring.length], ring[i]);
  const f = face(street);
  const roof = depth
    ? [
        f.point(f.length),
        f.point(0),
        f.point(-0.12, -depth),
        f.point(f.length, -depth),
      ]
    : ring;
  weberDwelling(main, detail, residential, ring, house, street, roof, garage);
  driveway(main, road, site, f);
  if (peak) gable(residential, f, peak);
  const entrance = face(edge);
  const u = entrance.length * fraction;
  const door = entrance.point(u);
  if (street === edge) {
    const x = door[0] + (z < 780 ? 0.96 : -1.03);
    path(residential, door, [
      x,
      sidewalk(x, z < 780) + (z < 780 ? -0.83 : 0.83),
    ]);
  } else if (x === 2035.5) {
    path(residential, door, [2044.32, 757.53]);
    for (const s of [3.86, 12.14]) {
      f.panel(s, s + 3.12, 0.081, 1.01, "railing", 1.09);
      f.stop(s, s + 3.12, 1.09, 0.064, -0.1, 1.01);
    }
  } else {
    path(residential, door, entrance.point(u, 1.9));
  }
}
