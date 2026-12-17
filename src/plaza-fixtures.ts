import type { Material } from "three";
import type { Build } from "./build.ts";
import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";
import { textures as t } from "./build.ts";
import { marketPrint } from "./market-print.ts";
import { tile, word, circle, pen } from "./shop-panel.ts";

const dark = 0x343434,
  limestone = 0xc6b9a0;
const paper = "#fff7df",
  red = "#a22328",
  charcoal = "#222428";

// Project the lettering a short distance ahead of an opaque metal case.
function board(
  b: Build,
  frame: Frame,
  u: number,
  v: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  draw:
    | ReturnType<typeof directory>
    | ((g: CanvasRenderingContext2D, w: number, h: number) => void)
    | ((g: CanvasRenderingContext2D, W: number, H: number) => void),
  px = 128,
  back?: (g: CanvasRenderingContext2D, W: number, H: number) => void,
) {
  const { point, angle } = frame,
    [x, z] = point(u, v);
  b.box(x, y, z, w, h, depth, dark, angle);
  for (const sign of [1, -1]) {
    if (sign < 0 && !back) continue;
    const [cx, cz] = point(u, v + sign * (depth * 0.5 + 0.012));
    const panel = b.panel(
      cx,
      y,
      cz,
      w - 0.042,
      h - 0.042,
      angle + (sign < 0 ? Math.PI : 0),
      sign > 0 ? draw : back,
      px,
    );
    (panel.material as Material).side = 0;
    (panel.material as Material).depthWrite = false;
    panel.renderOrder = 3;
  }
}

// Reuse the actual storefront lettering on the illuminated tenant strips.
// Their relative positions change on the inward face of the entrance.
function directory(reverse: boolean, east: boolean) {
  return (g: CanvasRenderingContext2D, W: number, H: number) => {
    const w = east ? 204 : 320;
    g.scale(W / w, H / 300);
    tile(g, w, 300, charcoal);
    const ad = (key: string, x: number, y: number, a: number, h: number) => {
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.rect(0, 0, a, h);
      g.clip();
      marketPrint(g, a, h, key);
      g.restore();
    };
    const panel = (
      name: string,
      x: number,
      y: number,
      a: number,
      h: number,
      bg: string,
      c = paper,
    ) => {
      g.fillStyle = bg;
      g.fillRect(x, y, a, h);
      word(g, name, x + a * 0.5, y + h * 0.52, h * 0.47, a * 0.91, c);
    };
    if (east) {
      panel("UNIVERSITY", 46, 0, 112, 25, "#e6e2d8", charcoal);
      panel("SHOPS PLAZA", 46, 24, 112, 23, "#e6e2d8", charcoal);
      panel("AUNTY’S KITCHEN", 46, 50, 112, 52, red);
      panel("ROOSTERS", 0, 105, 100, 66, "#d38329");
      ad("FB", 103, 105, 101, 66);
      panel("Shawerma Plus", 0, 174, 100, 66, "#425139");
      ad("UCV", 103, 174, 101, 66);
      panel("D Spot", 0, 243, 100, 57, "#3a2722");
      panel("CAMPUS PIZZA", 103, 243, 101, 57, red);
    } else if (reverse) {
      ad("BG", 0, 0, 320, 91);
      tileBorder(g, 287, 108, red);
      word(g, "老娘水煎包", 155, 157, 42, 230, paper, "bold @ KaiTi, serif");
      word(g, "MOM’S PAN FRIED BUN", 160, 213, 24, 238, paper);
      word(g, "UNIVERSITY SHOPS PLAZA", 160, 278, 20, 277, paper);
    } else {
      panel("UNIVERSITY", 87, 2, 146, 37, charcoal);
      panel("SHOPS PLAZA", 87, 36, 146, 28, charcoal);
      panel("160", 87, 65, 146, 44, red);
      for (const start of [0, 236]) {
        panel("Molly", start, 0, 84, 56, "#154532");
        panel("Bloom’s", start, 55, 84, 54, "#154532");
      }
      panel("KISMET", 0, 112, 158, 90, "#1d3264");
      ad("MB", 161, 112, 159, 90);
      ad("PX", 0, 205, 320, 95);
    }
  };
}

function tileBorder(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  c: string,
) {
  g.fillStyle = c;
  g.fillRect((320 - w) * 0.5, h, w, 139);
  circle(g, 167, 127, 12, paper);
  pen(g, c, "M161 124L166 133L174 120", 3);
}

// The two roadside cabinets are perpendicular to one another. The tapered
// concrete plinths are visible below the tenant boards from the parking lot.
function directoryPost(
  b: Build,
  x: number,
  z: number,
  angle: number,
  top: number,
  east: boolean,
) {
  const frame = axes(x, z, angle),
    floor = eastGrade(x, z)!;
  const width = east ? 1.93 : 3.81;
  const headHeight = east ? 3.93 : 3.58;
  const lower = top - headHeight;
  function corners(y: number, w: number, d: number) {
    return [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ].map(([u, v]) => {
      const [X, Z] = frame.point(u, v);
      return [X, y, Z];
    });
  }
  const foot = corners(floor - 0.3, 0.51, 0.34);
  const neck = corners(lower - 0.86, 0.54, 0.34);
  const shoulder = corners(lower + 0.04, width * 0.427, 0.365);
  for (const [a, c] of [
    [foot, neck],
    [neck, shoulder],
  ]) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      b.face([a[i], c[i], c[j], a[j]], t.stone, [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ]);
    }
  }
  const front = directory(false, east);
  board(
    b,
    frame,
    0,
    0,
    top - headHeight * 0.5,
    width,
    headHeight,
    0.81,
    front,
    east ? 192 : 384,
    east ? front : directory(true, false),
  );
  b.box(x, top - 0.027, z, width + 0.053, 0.083, 0.897, 0x535155, angle);
  // Shallow horizontal extrusions break up the sign cabinet at its seams.
  for (const ratio of east ? [0.345, 0.576, 0.803] : [0.367, 0.68])
    b.box(
      x,
      top - ratio * headHeight,
      z,
      width + 0.018,
      0.043,
      0.869,
      0x43413d,
      angle,
    );
  if (!east) {
    b.box(x, top + 0.23, z, 1.44, 0.413, 0.66, dark, angle);
    for (const side of [-1, 1]) {
      const [u, v] = frame.point(side * 2.054, 0.036);
      b.box(
        u,
        top - 0.614,
        v,
        0.35,
        1.231,
        0.737,
        0x244233,
        angle + side * 0.336,
      );
    }
  }
  b.walls.below(top).add(frame.point(-0.3, 0), frame.point(0.3, 0), 0.375);
}

function pathLamp(b: Build) {
  const x = 479.294,
    z = 73.323,
    y = eastGrade(x, z)!;
  b.pole(x, y + 0.31, z, 0.412, 0.653, 0xc0ae93);
  b.pole(x, (10.47 + y) * 0.5, z, 0.119, 10.47 - y, dark);
  b.box(x + 0.236, 10.427, z, 0.674, 0.097, 0.248, dark);
  b.box(x + 0.316, 10.365, z, 0.433, 0.037, 0.204, 0xf8f0dc);
  b.walls.below(10.48).add([x, z], [x, z], 0.21);
  board(
    b,
    axes(x, z, Math.PI),
    0,
    0.081,
    y + 2.353,
    0.478,
    0.638,
    0.052,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      marketPrint(g, w, h, "permit"),
  );
}

function lotLamp(b: Build) {
  const x = 510.876,
    z = 140.451,
    y = eastGrade(x, z)!,
    top = 16.238;
  const paint = 0x524336;
  b.pole(x, y + 0.511, z, 0.692, 1.122, 0xb7a894);
  b.pole(x, y + 1.103, z, 0.491, 0.146, 0x726454);
  b.box(x, (top + y + 1.03) * 0.5, z, 0.199, top - y - 1.03, 0.199, paint);
  for (const a of [0, Math.PI, -Math.PI / 2]) {
    const f = axes(x, z, a);
    const [u, v] = f.point(0.331, 0),
      [r, s] = f.point(0.916, 0);
    b.box(u, top - 0.118, v, 0.526, 0.092, 0.106, paint, a);
    b.box(r, top - 0.069, s, 0.801, 0.148, 0.443, dark, a);
    b.box(r, top - 0.157, s, 0.748, 0.039, 0.373, 0xe4e1d6, a);
  }
  board(
    b,
    axes(x, z, -0.251),
    0,
    0.127,
    y + 2.59,
    0.598,
    0.823,
    0.059,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      marketPrint(g, w, h, "permit"),
  );
  b.walls.below(16.24).add([x, z], [x, z], 0.35);
}

// The two green skips sit at angles to the return. One has a pair of black
// lids and the other's shorter open face reveals a dark interior.
function skip(b: Build, x: number, z: number, yaw: number, open: boolean) {
  const f = axes(x, z, yaw);
  const y = eastGrade(x, z)!,
    green = 0x205034;
  function piece(
    u: number,
    v: number,
    h: number,
    w: number,
    d: number,
    height: number,
    col: number,
    tilt = 0,
  ) {
    const [a, c] = f.point(u, v);
    b.box(a, y + h, c, w, height, d, col, yaw, tilt);
  }
  const h = open ? 1.04 : 1.432;
  piece(0, 0, h / 2, 1.931, 1.391, h, green);
  piece(0, 0, h + 0.026, 2.018, 1.48, 0.059, 0x264130);
  if (open) piece(0, 0, h + 0.06, 1.84, 1.33, 0.019, 0x251f1a);
  for (const side of [-1, 1]) {
    piece(side * 1.036, 0.023, 0.743, 0.186, 0.797, 0.175, green);
    piece(side * 1.04, 0.424, 0.746, 0.143, 0.018, 0.095, 0x20261e);
    if (!open) piece(side * 0.486, 0, h + 0.102, 0.957, 1.442, 0.103, 0x25262b);
  }
  piece(-0.334, 0.697, h * 0.71, 0.34, 0.014, 0.215, 0xbcb8ad);
  piece(0.268, 0.697, h * 0.76, 0.216, 0.017, 0.072, 0xd29234);
  const p = (
    [
      [-1, -0.71],
      [1, -0.71],
      [1, 0.71],
      [-1, 0.71],
    ] satisfies [number, number][]
  ).map((a) => f.point(...a));
  b.walls.below(y + h + 0.2).poly([...p, p[0]]);
}

// The black-and-gold café blade is still visible from the service lane.
function cafe(g: CanvasRenderingContext2D, W: number, H: number) {
  g.scale(W / 560, H / 92);
  tile(g, 560, 92, "#222226");
  const brass = "#d5b963";
  for (const s of [-1, 1]) {
    g.save();
    g.translate(s < 0 ? 560 : 0, 0);
    g.scale(s, 1);
    pen(
      g,
      brass,
      "M8 76 Q7 31 41 51 C61 61 57 81 41 73 Q35 68 43 63 M9 63 Q18 34 45 36 C67 37 83 22 77 11 Q73 3 66 14 M11 75 Q32 15 97 26",
      2.3,
    );
    pen(
      g,
      brass,
      "M13 63 Q20 28 7 8 Q41 20 30 37 L58 12 Q58 36 34 39 Q84 39 99 67 Q63 67 44 47Z",
    );
    g.restore();
  }
  const script = "bold italic @ Georgia, serif";
  word(g, "Aunty’s", 184, 52, 42, 150, brass, script);
  word(g, "Café", 389, 52, 42, 123, brass, script);
  pen(
    g,
    brass,
    "M269 41 Q272 78 301 67 L311 41Z M311 44Q331 43 308 57 M267 74 Q293 80 314 74 M291 36 C288 26 300 25 294 12 M284 34 Q276 29 282 19",
    2.3,
  );
}

function kitchen(b: Build) {
  board(
    b,
    axes(545.575, 118.47, Math.PI + 0.005),
    0,
    0,
    7.993,
    5.57,
    0.922,
    0.184,
    cafe,
    384,
  );
  skip(b, 559.12, 120.408, 2.624, true);
  skip(b, 561.648, 121.348, 2.65, false);
  // The block wall on the delivery side is uninterrupted in the shop
  // mesh. The utility door and condensing unit sit on its outer face.
  const y = 4.464;
  b.box(553.86, y + 1.106, 118.478, 1.024, 2.24, 0.092, 0xb09b7e);
  b.box(553.86, y + 2.258, 118.472, 1.12, 0.083, 0.131, 0x524236);
  b.box(553.507, y + 1.045, 118.392, 0.059, 0.238, 0.112, 0x6a6557);
  b.box(556.724, 5.616, 118.44, 1.235, 2.769, 0.126, 0xc1b397);
  for (let i = 0; i < 6; i++)
    b.box(556.21 + i * 0.206, 5.62, 118.369, 0.024, 2.706, 0.032, 0x9b8b70);
  b.box(556.707, 7.012, 118.396, 1.304, 0.076, 0.229, limestone);
  b.box(559.08, 7.038, 125.832, 0.964, 0.692, 0.498, 0xd2cabd);
  b.pole(559.133, 7.032, 125.567, 0.488, 0.04, 0x494645, 0, Math.PI / 2);
  b.pole(559.133, 7.032, 125.534, 0.126, 0.043, 0xa5a09a, 0, Math.PI / 2);
  b.box(562.05, 5.613, 126.025, 1.103, 2.609, 0.121, 0x8a3129);
  b.box(562.05, 6.959, 125.848, 1.41, 0.129, 0.624, 0xaf9d85);
}

export function plazaFixtures(b: Build) {
  lotLamp(b);
  pathLamp(b);
  directoryPost(b, 486.448, 159.043, 0.162, 10.231, false);
  directoryPost(b, 520.509, 159.298, Math.PI / 2, 10.862, true);
  board(
    b,
    axes(540.205, 150.102, -Math.PI / 2),
    0,
    0.044,
    6.27,
    0.364,
    0.501,
    0.055,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      marketPrint(g, w, h, "accessible"),
  );
  kitchen(b);
}
