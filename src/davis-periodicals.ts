import type { Build } from "./build.ts";
import * as T from "three";
import { canvas, PI } from "./build.ts";

const bronze = 0x6d6c65,
  bone = 0xe2dcd0;
let books: T.MeshStandardMaterial;
function bindings() {
  if (books) return books;
  // One repeat spans four shelving bays. Sets of bound periodicals
  // share a livery and change volume number along the shelf. The call
  // slips, rib shadows and shelf edges are in the atlas.
  const map = canvas(1024, 512, (g, W, H) => {
    const bindings = [
      "#374347",
      "#9d3324",
      "#cca768",
      "#9e8d6c",
      "#222c35",
      "#33585c",
      "#1d2723",
      "#412c39",
      "#e6dabd",
      "#342930",
      "#6c4127",
      "#23536d",
    ];
    const runs = [
      [2, 5, 5, 7, 7, 7, 3, 8, 5, 3, 3, 5, 2, 9, 9, 6, 8],
      [0, 4, 1, 1, 2, 0, 9, 9, 2, 0, 7, 5, 11, 4, 11, 8],
      [1, 8, 10, 7, 4, 11, 11, 6, 7, 2, 2, 2, 3, 1, 0, 2],
      [5, 7, 10, 4, 4, 7, 8, 8, 0, 5, 5, 7, 6, 6, 5, 9],
      [2, 6, 6, 8, 0, 0, 11, 2, 9, 3, 1, 4, 2, 6, 11, 4],
      [4, 1, 7, 3, 8, 9, 0, 10, 11, 5, 5, 5, 10, 10, 5, 0],
    ];
    g.fillStyle = "#211e19";
    g.fillRect(0, 0, W, H);
    for (const [row, sequence] of runs.entries()) {
      const bottom = ((row + 1) * H) / 6;
      for (const [j, m] of sequence.entries()) {
        const x = j * 64 + 2,
          count = 5 + ((m + j) % 5);
        const height = 57 + ((j * 7 + row * 3) % 20);
        for (let v = 0; v < count; v++) {
          const w = 61 / count;
          const a = x + v * w,
            h = height - ((j + v) % 5 === 1 ? 3 : 0);
          const y = bottom - h - 4;
          g.fillStyle = bindings[m];
          g.fillRect(a, y, w - 0.52, h);
          g.fillStyle = "#10100d72";
          g.fillRect(a + w - 1.86, y, 1.29, h);
          g.fillStyle = "#fff5e23d";
          g.fillRect(a + 0.56, y + 2, 0.84, h - 2);
          g.fillStyle = m === 8 ? "#695d54" : "#dec895";
          g.fillRect(a + 0.71, y + 5, w - 2, 1.05);
          g.fillRect(a + 1.12, y + 10, w - 2.92, 1.39);
          g.fillRect(a + 1.12, y + 12, w - 3.32, 1.05);
          g.font = "5px Arial";
          g.fillText(String(v + 1), a + 1.53, y + 24, w - 3);
          g.fillStyle = "#dedace";
          g.fillRect(a + 0.35, bottom - 18, w - 1.33, 10);
          g.fillStyle = "#83766d";
          g.fillRect(a + 1, bottom - 15, w - 3, 1.1);
          g.fillRect(a + 1, bottom - 13, w - 3.31, 1.08);
        }
      }
      const shade = g.createLinearGradient(0, bottom - 83, 0, bottom);
      shade.addColorStop(0, "#151619b2");
      shade.addColorStop(0.24, "#15161931");
      shade.addColorStop(0.56, "#14171901");
      shade.addColorStop(0.87, "#14171910");
      shade.addColorStop(1, "#151619a0");
      g.fillStyle = shade;
      g.fillRect(0, bottom - 83, W, 83);
      g.fillStyle = "#9c948a";
      g.fillRect(0, bottom - 5, W, 4.42);
      g.fillStyle = "#efece5";
      g.fillRect(0, bottom - 5, W, 1.61);
    }
    for (let x = 0; x < W; x += W / 4) {
      g.fillStyle = "#17130f72";
      g.fillRect(x, 0, 11, H);
      g.fillStyle = "#b7afa2";
      g.fillRect(x, 0, 6, H);
      g.fillStyle = "#f1ede1";
      g.fillRect(x, 0, 1.5, H);
      g.fillStyle = "#514f46";
      for (let y = 4; y < H; y += 8) g.fillRect(x + 2, y, 1.6, 3);
    }
  });
  map.wrapS = T.RepeatWrapping;
  return (books = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.018,
    roughness: 0.78,
  }));
}

// Faces use metres along the shelf so shortening a range never
// stretches the spines. The same material covers both library levels.
export function shelves(
  b: Build,
  x: number,
  z: number,
  length: number,
  angle: number,
  datum = 0,
  compact = false,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    half = (length - 0.067) / 2;
  const m = bindings();
  const offset = Math.abs((x + z) * 0.37) % 1;
  const depth = compact ? 0.523 : 0.583;
  b.box(x, datum + 1.063, z, length - 0.046, 2.124, depth, 0x6f6a62, angle);
  for (const side of [-1, 1]) {
    const px = x + side * s * (depth / 2 + 0.006),
      pz = z + side * c * (depth / 2 + 0.006);
    const dx = c * half * side,
      dz = -s * half * side;
    const a = datum + 0.113,
      h = datum + 2.071;
    b.face(
      [
        [px - dx, a, pz - dz],
        [px + dx, a, pz + dz],
        [px + dx, h, pz + dz],
        [px - dx, h, pz - dz],
      ],
      m,
      [
        [offset, 0],
        [offset + length / 3.673, 0],
        [offset + length / 3.673, 1],
        [offset, 1],
      ],
    );
    const end = (side * (length - 0.032)) / 2;
    b.box(
      x + end * c,
      datum + 1.078,
      z - end * s,
      0.036,
      2.112,
      depth + 0.059,
      compact ? 0x9dabae : 0xb2b8b5,
      angle,
    );
  }
  b.box(x, datum + 2.133, z, length + 0.014, 0.055, depth + 0.083, bone, angle);
  if (angle) b.walls.rect(x, z, depth + 0.063, length);
  else b.walls.rect(x, z, length, depth + 0.063);
  b.contact(x, z, length * 1.073, 1.37, datum + 0.007, angle);
}

function compactStacks(b: Build) {
  // Two blocks of moveable shelving. Each is a closed bank on a track,
  // with a visible crank at the end and only the outside runs exposed.
  for (const [l, r, n, s, count] of [
    [196.097, 200.531, -85.858, -78.748, 7],
    [196.069, 199.907, -93.991, -87.528, 6],
  ]) {
    const width = (r - l) / count;
    const x = (l + r) / 2,
      z = (s + n) / 2;
    b.box(x, 1.069, z, r - l - 0.39, 2.06, s - n - 0.084, 0x73797c);
    for (const side of [-1, 1]) {
      const u = side < 0 ? l + width / 2 : r - width / 2;
      shelves(b, u, z, s - n, PI / 2, 0, true);
    }
    b.walls.rect(x, z, r - l, s - n);
    for (let i = 0; i < count; i++) {
      const u = l + width * (i + 0.5);
      b.box(u, 2.129, z, width - 0.024, 0.046, s - n - 0.16, bone);
      b.box(u, 1.086, n, width - 0.016, 2.123, 0.052, 0x9ea7a5);
      b.box(u, 1.681, n - 0.031, 0.328, 0.134, 0.017, 0xdddace);
      b.box(u, 1.664, n - 0.042, 0.211, 0.013, 0.009, bronze);
      b.box(u, 1.706, n - 0.043, 0.241, 0.024, 0.012, 0x3b515b);
      b.box(u, 1.029, n - 0.047, 0.086, 0.082, 0.061, bronze);
      const angle = [-0.24, 0.4, -0.909, 1.542, 1.611, -0.093, 0.757][i];
      const a = 0.129 * Math.cos(angle),
        d = 0.129 * Math.sin(angle);
      b.box(
        u + a * 0.5,
        1.029 + d * 0.5,
        n - 0.088,
        0.154,
        0.024,
        0.028,
        0x3f4547,
        0,
        0,
        angle,
      );
      b.box(u + a, 1.029 + d, n - 0.127, 0.038, 0.035, 0.083, 0x242b2b);
    }
    for (const end of [n - 0.001, s + 0.011]) {
      b.box(x, 0.071, end, r - l, 0.137, 0.1, bronze);
      b.box(x, 0.011, end, r - l + 0.463, 0.015, 0.117, 0x919697);
    }
  }
}

export function periodicals(b: Build) {
  compactStacks(b);
  const run = (x: number, n: number, s: number) =>
    shelves(b, x, (n + s) / 2, s - n, PI / 2);
  // South hall. Break both rows at every column and again around
  // the 0819 landing. The west wall bank terminates before the tables.
  for (const x of [
    203.149, 204.679, 206.209, 207.659, 210.397, 211.927, 213.457, 214.826,
    217.564, 219.174, 220.624, 222.073, 224.811, 226.335, 227.872, 229.321,
    232.14, 233.75, 235.119,
  ]) {
    run(x, -85.952, -80.732);
    if (x < 224.5 || x > 227.4) run(x, -93.293, -87.176);
  }
  for (const x of [201.573, 208.905, 216.235, 223.57, 230.907]) {
    run(x, -85.54, -81.703);
    run(x, -90.666, -87.188);
    run(x, -93.376, -91.733);
  }
  run(201.573, -80.338, -78.715);
  // Centre ranges have two long reading tables and a transverse
  // aisle west of the closer stack of columns.
  for (const x of [207.666, 210.397, 211.944, 217.602, 219.167, 224.83])
    run(x, -105.771, -94.889);
  for (const x of [208.912, 216.235, 223.568]) {
    run(x, -100.786, -96.775);
    run(x, -105.788, -101.736);
  }
  // North ranges. Leave the east cross-aisle open beside the column.
  for (const x of [206.209, 207.659, 213.457, 214.826, 220.624, 222.073])
    run(x, -116.623, -107.569);
  for (const x of [208.9, 216.235, 223.57]) {
    run(x, -110.763, -107.937);
    run(x, -115.788, -111.739);
  }
  run(230.902, -115.593, -111.982);
  run(230.902, -110.728, -109.602);
  run(232.14, -114.165, -109.594);
  for (const x of [233.75, 235.119]) run(x, -114.165, -107.557);
}
