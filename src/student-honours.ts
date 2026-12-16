import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { LatheGeometry, Vector2 } from "three";
import { axes } from "./plan.ts";
import { textures as t } from "./build.ts";
import { shield } from "./pac-art.ts";
import { pane } from "./door-joinery.ts";
import { maple } from "./door-panels.ts";
import { studioSide } from "./student-studio-floor.ts";

const ink = 0x222327,
  walnut = 0x926644,
  steel = 0xb9bab5;

// The engraved boards have raised metal caps. The lines below the
// category headings suggest the inscriptions without inventing names.
function honours(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 1320, h / 324);
  g.fillStyle = "#222225";
  g.textAlign = "center";
  g.font = "800 59px Arial";
  g.fillText("WARRIORS HALL OF FAME", 660, 68, 1278);
  g.font = "bold 19px Arial";
  g.fillText("ATHLETES", 377, 110);
  for (const [i, kind] of ["TEAMS", "BUILDERS", "COACHES"].entries())
    g.fillText(kind, 915 + i * 160, 110);
  for (let i = 0; i < 8; i++) {
    const x = 44 + i * 159 + (i >= 5 ? 19 : 0);
    const rows = [19, 22, 19, 18, 13, 7, 11, 16][i];
    g.fillStyle = "#575750";
    for (let j = 0; j < rows; j++) {
      const y = 141 + j * 7;
      g.fillRect(x, y, 5, 2);
      g.fillRect(x + 11, y, 37 + 15 * Math.cos((i + j) * 2.897), 1.6);
    }
    g.fillStyle = "#777770";
    for (const x0 of [x - 4, x + 91])
      for (const y of [131, 302]) {
        g.beginPath();
        g.arc(x0, y, 2, 0, 2 * Math.PI);
        g.fill();
      }
  }
}

const cup = new LatheGeometry(
  [
    [0.12, 0],
    [0.125, 0.024],
    [0.042, 0.067],
    [0.039, 0.126],
    [0.135, 0.228],
    [0.163, 0.341],
    [0.152, 0.34],
    [0.117, 0.233],
    [0, 0.132],
  ].map(([x, y]) => new Vector2(x, y)),
  8,
);
function trophies(b: Build) {
  const a = 0.804;
  const { point } = axes(-39.677, -213.015, a);
  const part = (
    l: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = point(l, v);
    b.box(x, y, z, w, h, d, c, a, 0, 0, m);
  };
  part(0, 1.383, 0.134, 2.764, 2.244, 0.092, ink);
  for (const y of [0.321, 2.445]) part(0, y, 0.361, 2.767, 0.121, 0.516, ink);
  for (const u of [-1.333, 1.333])
    part(u, 1.383, 0.361, 0.112, 2.067, 0.516, ink);
  part(0, 2.372, 0.421, 2.526, 0.019, 0.103, 0xfff0ca, t.lit);
  part(0, 0.398, 0.363, 2.509, 0.033, 0.428, steel, t.zinc);
  part(0.48, 1.466, 0.217, 1.253, 1.608, 0.048, 0x245290);
  const [u, v] = point(0.48, 0.251);
  b.panel(
    u,
    1.728,
    v,
    0.888,
    0.931,
    a,
    (g, w, h) => {
      shield(g, w * 0.5, h * 0.3, w * 0.488);
      g.fillStyle = "#f9f7ed";
      g.textAlign = "center";
      g.font = "900 46px Arial";
      g.fillText("CHAMPIONS", w * 0.5, h * 0.854, w * 0.971);
    },
    284,
  );
  // The case contains a tall square trophy, a silver cup on its
  // tiered base and two small presentation boxes.
  for (const [y, w, h, c] of [
    [0.484, 0.633, 0.132, walnut],
    [0.781, 0.565, 0.461, walnut],
    [1.067, 0.629, 0.103, 0xd3a169],
    [1.348, 0.501, 0.454, walnut],
    [1.624, 0.561, 0.089, 0xbb9764],
    [1.727, 0.373, 0.112, 0xb78252],
  ]) {
    part(-0.793, y, 0.365, w, h, 0.322, c, maple());
  }
  for (const y of [0.812, 1.341])
    part(-0.794, y, 0.539, 0.325, 0.264, 0.022, 0xe4bc7e, t.zinc);
  for (let i = 0; i < 4; i++) {
    const [x, z] = point(0.726, 0.382);
    b.pole(x, 0.509 + 0.183 * i, z, 0.446 - 0.044 * i, 0.138, walnut);
    b.pole(
      x,
      0.596 + 0.183 * i,
      z,
      0.447 - 0.044 * i,
      0.043,
      0xe2be83,
      0,
      0,
      0,
      t.zinc,
    );
  }
  const [X, Z] = point(0.726, 0.382);
  b.shape(cup, X, 1.16, Z, 1.072, 1.543, 1.072, 0xe3d8ac, a, 0, 0, t.zinc);
  for (const u of [-0.245, 0.17]) {
    part(u, 0.482, 0.411, 0.317, 0.126, 0.228, 0x2b3038);
    part(u, 0.657, 0.326, 0.318, 0.231, 0.054, 0xd6d2c3, t.zinc);
  }
  const [x, z] = point(0, 0.602);
  pane(b, x, 1.382, z, 2.568, 2.039, t.insideGlass, 0xffffff, a);
  b.walls.add(point(-1.352, 0.338), point(1.352, 0.338), 0.305);
}

export function awardsHall(b: Build) {
  const { point, angle } = studioSide;
  const part = (
    l: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m: MeshStandardMaterial,
  ) => {
    const [x, z] = point(l, v);
    b.box(x, y, z, w, h, d, c, angle, 0, 0, m);
  };
  for (let i = 0; i < 11; i++) {
    part(
      -16.552 + i * 1.235,
      1.916,
      0.117,
      1.229,
      3.578,
      0.049,
      0xf1d5aa,
      maple(),
    );
  }
  const mid = -10.411;
  for (let i = 0; i < 8; i++) {
    const u = mid + (-570 + 159 * i + (i >= 5 ? 19 : 0)) * 0.0095;
    part(u, 1.325, 0.17, 1.051, 1.795, 0.052, 0xe5e6e4, t.zinc);
  }
  const [x, z] = point(mid, 0.204);
  b.panel(x, 1.841, z, 12.54, 3.078, angle, honours, 1320);
  trophies(b);
  // The crest reuses the game's own court illustration. The yellow
  // insert and black bevel stand off the maple on separate planes.
  const cx = -27.585;
  const panels = [
    [-0.962, 1.96],
    [-0.54, 0.89],
    [0, 0.496],
    [0.54, 0.89],
    [0.962, 1.96],
    [0.981, 2.341],
    [0.53, 2.519],
    [-0.53, 2.519],
    [-0.981, 2.341],
  ];
  const backing = t.painted.clone();
  backing.color.setHex(0x28282a);
  const bevel = panels.map(([x, y]) => [cx + x, y, -202.902]);
  b.face(
    bevel,
    backing,
    panels,
    [0, 1, 7, 7, 1, 6, 6, 1, 3, 1, 2, 3, 3, 4, 6, 4, 5, 6, 0, 7, 8],
  );
  b.panel(
    cx,
    1.601,
    -202.887,
    2.454,
    2.437,
    0,
    (g, w, h) => shield(g, w / 2, h / 2, w * 0.984),
    464,
  );
  for (const x of [cx - 1.439, cx + 1.443]) {
    b.box(x, 0.444, -202.914, 0.103, 0.163, 0.024, 0xbdb9b1);
    b.box(x, 0.444, -202.897, 0.051, 0.095, 0.012, ink);
  }

  // A low black bench runs parallel to the maple, leaving the corner
  // and the full approach from the east doors clear.
  const zBench = -202.244;
  b.box(cx, 0.517, zBench, 3.224, 0.118, 0.451, ink);
  for (const x of [cx - 1.475, cx + 1.475]) {
    b.box(x, 0.266, zBench, 0.074, 0.427, 0.398, ink);
    b.box(x, 0.072, zBench, 0.143, 0.036, 0.415, ink);
  }
  b.walls.add([cx - 1.397, zBench], [cx + 1.397, zBench], 0.223, false);
  b.contact(cx, zBench, 3.941, 1.018, 0.064);
}
