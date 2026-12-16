import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import * as T from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
// A single atlas serves all of the narrow ranges. Each row is laid out in
// quarter-centimetre units. The third row is the bound-journals collection.
// Keep blocks of the same binding together and leave breaks at series ends.
const bindings = [
  "#743f29",
  "#365359",
  "#8d917b",
  "#383740",
  "#395468",
  "#963c32",
  "#bf922d",
  "#c3c1a7",
  "#64343d",
  "#74412e",
  "#b66f4a",
  "#407676",
  "#2f543e",
  "#344743",
  "#484848",
  "#abaeae",
  "#976331",
  "#baaf92",
  "#654234",
  "#414c6e",
  "#668698",
  "#b86d48",
  "#76a386",
  "#e7e0c2",
];
const imprints = [
  "ATLAS",
  "HISTORY",
  "ANNUAL",
  "QUARTERLY",
  "REVIEW",
  "ARCHIVES",
  "SELECTED LETTERS",
  "ALMANAC",
  "CATALOGUE",
  "NOTES",
  "THE CITY",
  "PROCEEDINGS",
  "MODERN THEORY",
  "ONTARIO",
  "COLLECTED WORKS",
  "ESSAYS",
  "JOURNAL",
  "MEMOIRS",
  "THEATER",
  "SOCIETY",
  "BIOGRAPHY",
  "GRAPHICS",
  "DICTIONARY",
  "GEOGRAPHY",
];
const series = [
  [
    [4, 19, 196, 5],
    [11, 14, 174, 1],
    [2, 14, 188, 2],
    [0, 21, 164, 2],
    [16, 18, 166, 1],
    [5, 23, 195, 1],
    [15, 19, 189, 5],
    [7, 14, 171, 1],
    [13, 31, 201, 2],
    [20, 12, 147, 2],
    [12, 24, 193, 6],
    [8, 15, 168, 4],
    [10, 22, 184, 2],
    [17, 27, 201, 4],
    [1, 15, 184, 2],
    [19, 27, 181, 3],
    [21, 21, 204, 1],
    [7, 17, 168, 4],
    [2, 15, 191, 4],
    [6, 18, 159, 1],
    [11, 28, 188, 1],
  ],
  [
    [9, 27, 200, 2],
    [13, 19, 182, 1],
    [4, 16, 162, 3],
    [22, 31, 181, 2],
    [10, 19, 180, 1],
    [8, 28, 199, 8],
    [18, 15, 186, 2],
    [3, 16, 169, 4],
    [6, 17, 156, 1],
    [5, 25, 190, 1],
    [17, 23, 172, 3],
    [12, 15, 192, 2],
    [15, 30, 182, 3],
    [14, 23, 175, 4],
    [16, 12, 158, 4],
    [5, 26, 197, 2],
    [22, 23, 153, 1],
    [2, 14, 183, 4],
    [18, 11, 171, 1],
    [3, 25, 201, 3],
  ],
  [
    [4, 24, 206, 8],
    [12, 29, 195, 6],
    [5, 24, 192, 9],
    [16, 34, 187, 3],
    [14, 22, 199, 5],
    [11, 18, 198, 9],
    [7, 23, 206, 7],
  ],
  [
    [19, 16, 168, 2],
    [2, 22, 174, 2],
    [7, 15, 197, 7],
    [16, 12, 149, 1],
    [12, 24, 196, 2],
    [9, 18, 183, 3],
    [13, 16, 172, 1],
    [22, 26, 182, 1],
    [18, 21, 178, 3],
    [17, 17, 191, 2],
    [3, 19, 192, 6],
    [20, 18, 197, 5],
    [11, 24, 197, 6],
    [4, 13, 187, 4],
    [23, 29, 192, 2],
    [0, 21, 177, 1],
    [8, 16, 186, 3],
    [15, 22, 152, 1],
    [3, 15, 183, 4],
    [17, 27, 189, 2],
  ],
];
let stock: T.MeshStandardMaterial;
export function catalogue() {
  if (stock) return stock;
  const map = canvas(1024, 1024, (g, W) => {
    for (const [r, groups] of series.entries()) {
      let x = 0;
      for (const [ink, w, h, count] of groups) {
        for (let j = 0; j < count && x < W; j++) {
          const y = r * 256 + 248 - h + (j % 3);
          g.fillStyle = bindings[ink];
          g.fillRect(x, y, w - 1, h + 4);
          const edge = g.createLinearGradient(x, y, x + w, y);
          for (const [u, c] of [
            [0, "#100900b0"],
            [0.135, "#0000001d"],
            [0.24, "#ffeddb42"],
            [0.47, "#fff9ef05"],
            [0.916, "#00000040"],
            [1, "#000000aa"],
          ] as [number, string][])
            edge.addColorStop(u, c);
          g.fillStyle = edge;
          g.fillRect(x, y, w - 1, h + 5);
          g.strokeStyle = "#ffe5b871";
          g.strokeRect(x + 2, y + 4, w - 5, 1);
          const print = [2, 7, 15, 17, 23].includes(ink)
            ? "#241f19"
            : "#fde9b4";
          if (w > 17) {
            g.fillStyle = "#19161585";
            g.fillRect(x + 1, y + 17, w - 3, 49);
            g.fillStyle = "#ead3a5";
            g.textAlign = "center";
            g.font = "bold 8px Georgia";
            g.fillRect(x + 2, y + 17, w - 5, 1);
            g.fillRect(x + 2, y + 64, w - 5, 1);
            g.fillText("VOL", x + w * 0.5, y + 33, w - 3);
            g.font = "12px Georgia";
            g.fillText((j + 1) as any, x + w * 0.5, y + 53, w - 4);
          }
          g.save();
          g.fillStyle = print;
          g.font = "bold " + Math.min(w - 6, 10) + "px Georgia";
          g.translate(x + w * 0.5 - 3, y + (w > 17 ? 70 : 23));
          g.rotate(PI / 2);
          g.textAlign = "left";
          g.fillText(imprints[ink], 0, 0, h - (w > 17 ? 128 : 84));
          g.restore();
          g.fillStyle = "#ebe9d9";
          g.fillRect(x, r * 256 + 207, w - 1, 29);
          g.fillStyle = "#1b1c1d";
          g.font = "7px monospace";
          g.textAlign = "center";
          g.fillText(
            ["DS", "PM", "E", "HG"][r],
            x + w / 2,
            r * 256 + 216,
            w - 2,
          );
          g.fillText(String(105 + ink * 9), x + w * 0.5, r * 256 + 224, w - 2);
          g.fillText("." + String(j + 11), x + w * 0.5, r * 256 + 232, w - 2);
          x += w;
        }
        x += 3;
      }
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.anisotropy = 4;
  stock = new T.MeshStandardMaterial({
    map,
    roughness: 0.704,
    alphaTest: 0.355,
  });
  return stock;
}
// The side stiles bury the ends of the planks. The top and bottom planks
// bury the caps of the dividers. Reuse the same four-sided extrusion in
// both directions and terminate the metalwork inside the adjoining part.
const folded = new T.BoxGeometry();
const faces = [...folded.index!.array];
folded.clearGroups();
folded.setIndex([...faces.slice(0, 12), ...faces.slice(24)]);

// Small paired catalogue slips in a black metal holder. The writing on
// each slip is below readable size in the aisle photograph.
let holder: T.MeshStandardMaterial;
function drawerCard() {
  if (holder) return holder;
  const map = canvas(128, 96, (g) => {
    g.fillStyle = "#302d29";
    g.fillRect(0, 0, 128, 96);
    g.fillStyle = "#6e6456";
    g.fillRect(1, 1, 126, 3);
    for (const x of [5, 66]) {
      g.fillStyle = "#f2efe4";
      g.fillRect(x, 6, 57, 84);
      g.fillStyle = "#4c4a45";
      g.fillRect(x + 7, 13, 43, 4);
      for (const [j, w] of [34, 37, 41, 22, 39, 30, 42, 24].entries())
        g.fillRect(x + 8, 23 + j * 8, w, j === 4 ? 2 : 1);
    }
  });
  holder = new T.MeshStandardMaterial({ map, roughness: 0.66 });
  return holder;
}
function shelfEnd(
  b: Build,
  point: (u: number, v: number) => Point,
  end: number,
  h: number,
  a: number,
  finish: number,
) {
  const side = Math.sign(end);
  const [X, Z] = point(end, 0);
  b.box(X, h / 2, Z, 0.043, h, 0.592, finish, a);
  const u = end + side * 0.026;
  const [x, z] = point(u, side * 0.154);
  const [q, r] = point(u, -side * 0.154);
  const hi = h - 0.287;
  b.face(
    [
      [x, hi - 0.231, z],
      [q, hi - 0.231, r],
      [q, hi, r],
      [x, hi, z],
    ],
    drawerCard(),
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  );
}
export function range(
  b: Build,
  x: number,
  z: number,
  w: number,
  a = 0,
  n = 6,
  journal = false,
) {
  const { point } = axes(x, z, a);
  const h = 0.142 + n * 0.343,
    end = w / 2;
  const finish = 0xbeb9ac;
  b.walls.add(point(-end + 0.185, 0), point(end - 0.185, 0), 0.246, h > 1.16);
  b.box(x, 0.061, z, w - 0.06, 0.115, 0.466, 0x55504b, a);
  const height = h - 0.167,
    center = 0.054 + h / 2;
  b.shape(folded, x, center, z, w - 0.029, height, 0.13, 0x493f33, a);
  for (let j = 0; j <= n; j++)
    b.shape(
      folded,
      x,
      0.124 + 0.343 * j,
      z,
      0.036,
      w - 0.025,
      0.574,
      finish,
      a,
      0,
      PI / 2,
    );
  for (const u of [-end, end]) shelfEnd(b, point, u, h, a, 0xaa9b85);
  const sections = Math.ceil(w / 1.152);
  for (let i = 1; i < sections; i++) {
    const [X, Z] = point((i / sections - 0.5) * w, 0);
    b.shape(folded, X, center, Z, 0.026, height, 0.567, finish, a);
  }
  const m = catalogue(),
    v0 = Math.round((x + z) * 7);
  for (const side of [-1, 1]) {
    for (let k = 0; k < n; k++) {
      const row = journal ? 2 : [0, 1, 3, 0, 3, 1, 2][(v0 + k + side + 2) % 7];
      const offset = ((11 * v0 + 21 * k + side * 31) % 113) / 113;
      const u = side * (0.238 + (k % 3) * 0.009);
      const y = 0.135 + 0.343 * k;
      const [l, p] = point((-end + 0.017) * side, u);
      const [r, q] = point((end - 0.017) * side, u);
      const start = 1 - (row + 1) / 4 + 0.001,
        finish = start + 0.248;
      const span = (w - 0.034) / 1.751;
      b.face(
        [
          [l, y, p],
          [r, y, q],
          [r, y + 0.346, q],
          [l, y + 0.346, p],
        ],
        m,
        [
          [offset, start],
          [offset + span, start],
          [offset + span, finish],
          [offset, finish],
        ],
      );
    }
  }
  b.contact(x, z, w + 1.085, 1.462, 0.012, a);
}
