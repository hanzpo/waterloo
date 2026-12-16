import type { Edge } from "./types.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { roomFront } from "./interior-jambs.ts";

// The steel tags live on the door below the glass line. One sheet
// supplies the numbers of this floor without per-room text materials.
function numberSheet(rooms: number[]) {
  const across = 8,
    down = Math.ceil(rooms.length / across);
  const map = canvas(128 * across, 48 * down, (g, w, h) => {
    g.fillStyle = "#313437";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "500 33px Arial";
    for (const [i, room] of rooms.entries()) {
      const x = (i % across) * 128,
        y = Math.floor(i / across) * 48;
      g.fillStyle = "#aaa9a5";
      g.fillRect(x + 1, y + 1, 126, 46);
      g.fillStyle = "#353637";
      g.fillRect(x + 4, y + 4, 120, 40);
      g.fillStyle = "#f2ecdf";
      g.fillText(room as any, x + 64, y + 25, 110);
    }
  });
  const material = new T.MeshStandardMaterial({
    map,
    roughness: 0.45,
    side: T.DoubleSide,
  });
  return (b: any, room: number, at: (u: number, d: number) => any) => {
    const i = rooms.indexOf(room),
      l = (i % across) / across,
      r = l + 1 / across,
      hi = 1 - Math.floor(i / across) / down,
      lo = hi - 1 / down;
    b.face(
      [
        [-0.102, 1.615],
        [0.102, 1.615],
        [0.102, 1.694],
        [-0.102, 1.694],
      ].map(([u, y]) => {
        const [x, z] = at(u, -0.043);
        return [x, y, z];
      }),
      material,
      [
        [l, lo],
        [r, lo],
        [r, hi],
        [l, hi],
      ],
    );
  };
}

const rubber = new T.MeshStandardMaterial({ color: 0x4a4745, roughness: 0.62 });
let paint: T.MeshStandardMaterial,
  acoustic: T.MeshStandardMaterial,
  terrazzo: T.MeshStandardMaterial;
function plaster() {
  if (paint) return paint;
  paint = new T.MeshStandardMaterial({
    color: 0xe3ded2,
    normalMap: t.stone.normalMap,
    normalScale: new T.Vector2(0.069, 0.069),
    roughness: 0.824,
  });
  paint.userData.scale = 2.14;
  return paint;
}

// Match the shallow grey reveal around a 2 ft acoustic tile. The
// suspended grid occupies one continuous surface above the wall heads.
export function officeCeiling() {
  if (acoustic) return acoustic;
  const map = canvas(256, 256, (g) => {
    g.fillStyle = "#797973";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#aaa8a2";
    g.fillRect(1, 1, 254, 254);
    g.fillStyle = "#eeede5";
    g.fillRect(4, 5, 250, 250);
    g.fillStyle = "#c8c6be";
    g.fillRect(4, 5, 250, 2);
    g.fillRect(4, 5, 2, 249);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  acoustic = new T.MeshStandardMaterial({
    map,
    roughness: 0.92,
    bumpMap: map,
    bumpScale: 0.0009,
  });
  acoustic.userData.scale = 0.6096;
  return acoustic;
}

export function corridorTile() {
  if (terrazzo) return terrazzo;
  terrazzo = t.terrazzo.clone();
  terrazzo.color.setRGB(1.639, 1.778, 2.187);
  terrazzo.roughness = 0.46;
  terrazzo.userData.scale = 1.827;
  return terrazzo;
}

// Each run is a measured face of a room block. Markers are the
// individual hinge locations translated to door centres on that run.
// Draw only solid spans, with a lintel and its separate head return.
export function officeFronts(
  b: Build,
  spans:
    | [
        number | null,
        number | null,
        number,
        number,
        number,
        [number, string | null, number, string?][],
      ][]
    | (
        | number
        | [number, string | null, number, (string | undefined)?][]
        | (string | number | null)[][]
        | null
      )[][]
    | [number, null, number, number, number, [number, string, number][]][]
    | [
        number | null,
        number | null,
        number,
        number,
        number,
        [number, string, number][],
      ][]
    | [
        number | null,
        number | null,
        number,
        number,
        number,
        [number, string, number, (string | undefined)?][],
      ][],
  level: number,
  top: number,
  style: {
    single: number;
    paint: number;
    frame: number;
    pair?: number;
  } = {} as any,
) {
  const face = b.raised(level);
  const eggshell = plaster();
  // The measured lines are the partition ends. The lining and rubber
  // base wrap over the returns, still behind the door casing.
  const finish = 0.017;
  const tag = numberSheet([
    ...new Set(
      spans.flatMap(([, , , , , openings]) =>
        (openings! as any).map(([, n]: [any, number]) => n).filter(Boolean),
      ),
    ),
  ]);
  for (const [x, z, a, lo, hi, openings] of spans) {
    const alongX = Math.abs(Math.sin(a as any)) < 0.5;
    const p = (u: number) => (alongX ? [u, z] : [x, u]);
    const direction = alongX ? Math.cos(a as any) : -Math.sin(a as any);
    const span = (
      u: number,
      v: number,
      min: number,
      max: number,
      c: T.MeshStandardMaterial,
      off = finish,
    ) => {
      if (v <= u) return;
      const edge = (at: number): [number, number] => {
        const [xx, zz] = p(at);
        return [
          (xx! as number) + Math.sin(a as any) * off,
          (zz! as number) + Math.cos(a as any) * off,
        ];
      };
      face.wall(
        edge(direction > 0 ? u : v),
        edge(direction > 0 ? v : u),
        min,
        max - min,
        c,
      );
    };
    const strip = (u: any, v: any) => {
      span(u, v, 0.109, top - level, eggshell);
      span(u, v, -0.008, 0.11, rubber, finish + 0.006);
    };
    let current = lo;
    for (const [u, room, hinge, kind] of openings! as any) {
      const double = kind === "pair";
      const width = double
        ? (style.pair ?? 1.912)
        : kind === "narrow"
          ? 0.921
          : (style.single ?? 1.008);
      const l = u - width / 2,
        r = u + width / 2,
        height = 2.159;
      strip(current, l);
      span(l, r, height, top - level, eggshell);
      const leaf = (at: number, w: number, hand: number, id?: number) => {
        const [xx, zz] = p(at);
        const data = roomFront(face, xx, zz, a, {
          width: w,
          hand: hand * direction,
          paint: kind === "utility" ? 0x6b655b : (style.paint ?? 0x3c3d44),
          frame: style.frame ?? 0xc4bdb0,
          inset: 0.072,
          kick: kind === "utility" || double,
        });
        if (id) tag(face, id, data.at);
      };
      if (double) {
        leaf(u - width * 0.25, width * 0.5, -1, room);
        leaf(u + width * 0.25, width * 0.5, 1);
      } else leaf(u, width, hinge, room);
      current = r;
    }
    strip(current, hi);
  }
}

export const firstOffices: [
  number | null,
  number | null,
  number,
  number,
  number,
  [number, string, number, string?][],
][] = [
  // 1098, from the 1096 return to the north-east landing
  [
    null,
    -135.489,
    0,
    35.743,
    83.735,
    [
      [39.758, "1027", 1],
      [44.642, "1028", 1],
      [45.986, "1029", -1],
      [50.441, "1030", 1],
      [51.89, "1031", -1],
      [56.473, "1033", 1],
      [57.996, "1034", -1],
      [62.707, "1037", 1],
      [64.218, "1038", -1],
      [68.927, "1041", 1],
      [70.441, "1042", -1],
      [75.224, "1043", 1],
      [76.745, "1044", -1],
      [80.044, "1045", -1],
      [81.482, "1046", -1, "narrow"],
    ],
  ],
  [
    null,
    -133.647,
    PI,
    41.434,
    79.545,
    [
      [51.771, "1032", -1, "narrow"],
      [57.736, "1035", 1, "narrow"],
      [59.199, "1036", -1, "narrow"],
      [65.278, "1039", 1, "narrow"],
      [66.696, "1040", -1, "narrow"],
      [75.548, "1049A", 1, "narrow"],
      [76.853, "1049", -1, "narrow"],
    ],
  ],
  [null, -128.549, 0, 41.434, 79.545, [[42.653, "1058", 1, "narrow"]]],
  // The west office pairs face 1095. 1018 has two separate doors.
  [
    38.91,
    null,
    PI / 2,
    -135.489,
    -82.621,
    [
      [-125.907, "1025", -1],
      [-124.437, "1024", 1],
      [-119.87, "1023", -1],
      [-118.402, "1022", 1],
      [-113.839, "1021", -1],
      [-112.401, "1020", 1],
      [-107.808, "1018", -1],
      [-106.385, "1018", 1],
      [-102.11, "1016", 1],
      [-100.87, "1014", 1],
      [-96.953, "1012", -1],
      [-95.682, "1010", 1],
      [-91.782, "1008", -1],
      [-90.506, "1006", 1],
      [-86.613, "1005", -1],
      [-85.338, "1004", 1],
    ],
  ],
  [41.434, null, -PI / 2, -115.55, -106.872, []],
  [
    41.434,
    null,
    -PI / 2,
    -104.316,
    -79.621,
    [
      [-101.982, "1017", 1],
      [-100.721, "1015", -1],
      [-96.952, "1013", 1],
      [-95.707, "1011", -1],
      [-91.774, "1009", 1],
      [-84.321, "1003", 1],
    ],
  ],
  // 1103 goes to the C2 stair between 1081 and the washroom return.
  [
    82.141,
    null,
    -PI / 2,
    -135.489,
    -85.719,
    [
      [-124.441, "1065", -1],
      [-119.884, "1066", 1],
      [-113.859, "1068", 1],
      [-112.426, "1068", -1],
      [-107.852, "1070", 1],
      [-106.337, "1071", -1],
      [-102.114, "1072", 1],
      [-100.848, "1073", -1],
      [-96.951, "1074", 1],
      [-95.651, "1076", -1],
      [-91.775, "1079", 1],
      [-90.483, "1080", -1],
      [-86.416, "1081", 1],
    ],
  ],
  [
    82.141,
    null,
    -PI / 2,
    -83.595,
    -74.152,
    [
      [-81.954, "1083", -1, "utility"],
      [-77.522, "1106", -1, "utility"],
    ],
  ],
  [
    79.545,
    null,
    PI / 2,
    -104.316,
    -79.621,
    [
      [-93.361, "1077", 1],
      [-90.989, "1078", -1],
      [-81.291, "1078", 1],
    ],
  ],
  // North edge of the large central rooms
  [null, -125.97, PI, 54.361, 79.545, [[63.552, "1052", 1, "pair"]]],
  [
    null,
    -106.872,
    0,
    41.434,
    79.545,
    [
      [60.627, "1105", 1, "utility"],
      [69.656, "1063", 1, "pair"],
    ],
  ],
  [
    null,
    -104.316,
    PI,
    41.434,
    79.538,
    [
      [51.083, "1060", -1],
      [63.629, "1061", 1, "pair"],
    ],
  ],
  // 1108C/B/A and both sides of 1109. The two returns at the
  // lower ramp are deliberately at different heights from 2085.
  [null, -79.621, 0, 41.434, 54.478, [[50.786, "1060", -1]]],
  [null, -79.621, 0, 72.667, 79.538, []],
  [
    null,
    -74.191,
    PI,
    46.462,
    61.445,
    [
      [47.521, "1088", 1],
      [60.438, "1088", -1],
    ],
  ],
  [null, -71.285, PI, 39.523, 42.766, [[40.56, "1115", 1, "utility"]]],
  [42.808, null, PI / 2, -71.164, -65.119, [[-69.156, "1001", 1]]],
  [46.421, null, -PI / 2, -71.165, -65.119, [[-67.533, "1088", 1]]],
];
