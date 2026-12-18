import type { Painter, SceneMesh } from "./types.ts";
import type { Build } from "./build.ts";
import type { CanvasTexture } from "three";
import { groundY } from "./ground-height.ts";
import {
  BufferAttribute,
  MeshStandardMaterial,
  RepeatWrapping,
  Vector3,
} from "three";
import { canvas, textures } from "./build.ts";

// Keep the plant, shops and Commissary on one set of finishes. No new
// geometry for blinds, roller slats or masonry joints.
const samples = new Map<string, CanvasTexture>();
function sample(
  key: string,
  w: number,
  h: number,
  paint: (g: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  if (!samples.has(key)) {
    const map = canvas(w, h, paint);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.flipY = false;
    samples.set(key, map);
  }
  return samples.get(key);
}

function blocks(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#95958c";
  g.fillRect(0, 0, w, h);
  for (let row = 0; row < 16; row++)
    for (let col = -1; col < 8; col++) {
      const x = col * 48 + (row % 2) * 24,
        y = row * 24;
      const t =
        180 +
        ((row * 71 + ((col + 8) % 8) * 13 + row * ((col + 8) % 8) * 3) % 11);
      g.fillStyle = `rgb(${t},${t - 2},${t - 10})`;
      g.fillRect(x, y, 47, 23);
      g.fillStyle = "#ffffff23";
      g.fillRect(x, y, 47, 1);
      g.fillStyle = "#372f2819";
      g.fillRect(x, y + 22, 47, 1);
    }
}

function stripes(o: SceneMesh, roller: boolean) {
  // Millimetres stay uniform across different-size apertures, even when
  // the mesh uses a quantized position stream and no authored UVs.
  const { position, normal } = o.geometry.attributes;
  const uv = new Float32Array(position.count * 2);
  const p = new Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
    uv[2 * i] = (Math.abs(normal.getX(i)) > 0.5 ? p.z : p.x) / 0.121;
    uv[2 * i + 1] = p.y / 0.112;
  }
  o.geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  o.material.map = sample(
    roller ? "slat" : "shade",
    roller ? 4 : 32,
    roller ? 32 : 4,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      const t = g.createLinearGradient(0, 0, roller ? 0 : w, roller ? h : 0);
      for (const [d, c] of roller
        ? ([
            [0, "#372e27"],
            [0.08, "#695947"],
            [0.18, "#55473c"],
            [0.88, "#4e4238"],
            [1, "#352b24"],
          ] satisfies [number, string][])
        : ([
            [0, "#908f86"],
            [0.24, "#aba99d"],
            [0.8, "#a09e93"],
            [1, "#908f86"],
          ] satisfies [number, string][]))
        t.addColorStop(d, c);
      g.fillStyle = t;
      g.fillRect(0, 0, w, h);
    },
  )!;
  o.material.color.setHex(0xffffff);
}

export function facilitiesFinish(o: SceneMesh, name: string) {
  const m = o.material;
  if (name === "Facilities • ash block") {
    m.map = sample("block", 384, 384, blocks)!;
    m.color.setHex(0xffffff);
  } else if (
    name === "Facilities • shutter" ||
    name === "Facilities • folded shade"
  ) {
    stripes(o, name.endsWith("shutter"));
  } else if (
    name === "Facilities • clear grey" ||
    name === "Facilities • anodised vision"
  ) {
    // The enamelled panes are the outer wall and must stay completely sealed.
    m.transparent = false;
    m.opacity = 1;
    m.roughness = 0.31;
    m.metalness = 0.26;
  } else {
    let surface: MeshStandardMaterial, tint: number[];
    if (name === "Facilities • nut brown") {
      surface = textures.clay;
      tint = [0.95, 0.865, 0.85];
    } else if (name === "Facilities • radial tile") {
      surface = textures.buff;
      tint = [1.19, 0.948, 0.86];
    } else if (name === "Roof membrane") {
      surface = textures.pebbled;
      tint = [1.09, 1.1, 1.18];
    } else return;
    m.map = surface.map;
    m.normalMap = surface.normalMap;
    m.normalScale.setScalar(0.24);
    m.color.setRGB(...(tint as [number, number, number]));
  }
}

const ink = "#15171d",
  paper = "#f2f1eb",
  gold = "#f6ca49";
function letters(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  h: number,
  w: number,
  align: CanvasTextAlign = "center",
  colour = ink,
  font = "bold Arial",
) {
  g.textBaseline = "middle";
  g.textAlign = align;
  g.fillStyle = colour;
  g.font = font.replace(" ", " " + h + "px ");
  g.fillText(s, x, y, w);
}
function shield(g: CanvasRenderingContext2D, x: number, y: number, d: number) {
  g.save();
  g.translate(x, y);
  g.scale(d, d);
  g.fillStyle = gold;
  g.beginPath();
  g.moveTo(-0.44, 0);
  g.lineTo(0.44, 0);
  g.quadraticCurveTo(0.46, 0.8, 0, 1);
  g.quadraticCurveTo(-0.46, 0.8, -0.44, 0);
  g.fill();
  g.clip();
  g.strokeStyle = ink;
  g.lineWidth = 0.079;
  for (const v of [0.27, 0.47]) {
    g.beginPath();
    g.moveTo(-0.46, v + 0.26);
    g.lineTo(0, v);
    g.lineTo(0.46, v + 0.26);
    g.stroke();
  }
  g.fillStyle = "#ac352e";
  for (const [a, b] of [
    [-0.26, 0.167],
    [0.26, 0.167],
    [0, 0.746],
  ]) {
    g.beginPath();
    g.arc(a, b, 0.086, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function constable(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#11131c";
  g.fillRect(0, 0, w, h);
  letters(
    g,
    "University of Waterloo",
    w * 0.046,
    h * 0.195,
    h * 0.169,
    w * 0.9,
    "left",
    paper,
  );
  letters(
    g,
    "Special Constable Service",
    w * 0.046,
    h * 0.395,
    h * 0.169,
    w * 0.9,
    "left",
    paper,
  );
  shield(g, w * 0.805, h * 0.803, h * 0.141);
  letters(
    g,
    "UNIVERSITY OF",
    w * 0.897,
    h * 0.835,
    h * 0.035,
    w * 0.115,
    "center",
    paper,
    "normal Georgia",
  );
  letters(
    g,
    "WATERLOO",
    w * 0.897,
    h * 0.9,
    h * 0.061,
    w * 0.132,
    "center",
    paper,
    "bold Georgia",
  );
}

function generalServices(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  front?: boolean,
) {
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  const size = (front ? 0.235 : 0.195) * h;
  letters(g, "GENERAL SERVICES", w * 0.5, h * 0.153, size, w * 0.812);
  letters(g, "COMPLEX", w * 0.5, h * 0.394, size, w * 0.503);
  if (!front) return;
  letters(
    g,
    "University of",
    w * 0.224,
    h * 0.58,
    h * 0.06,
    w * 0.153,
    "center",
    ink,
    "normal Georgia",
  );
  letters(
    g,
    "Waterloo",
    w * 0.224,
    h * 0.676,
    h * 0.16,
    w * 0.228,
    "center",
    ink,
    "normal Georgia",
  );
  shield(g, w * 0.224, h * 0.751, h * 0.202);
  for (const [i, s] of ["• HUMAN RESOURCES", "• PLANT OPERATIONS"].entries())
    letters(
      g,
      s,
      w * 0.53,
      h * (0.66 + i * 0.166),
      h * 0.113,
      w * 0.411,
      "left",
      ink,
      "normal Arial",
    );
}

function commissary(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = ink;
  g.fillRect(0, 0, w, h);
  g.save();
  g.transform(1, 0.24, 0, 1, 0, 0);
  g.fillStyle = gold;
  g.fillRect(0, 0, w, 0.129 * h);
  g.strokeStyle = ink;
  g.lineWidth = w * 0.008;
  for (let i = -8; i < 17; i++) {
    g.beginPath();
    g.moveTo((w * i) / 10, 0);
    g.lineTo((w * (i + 4)) / 10, 0.13 * h);
    g.moveTo((w * i) / 10, 0);
    g.lineTo((w * (i - 4)) / 10, 0.13 * h);
    g.stroke();
  }
  g.restore();
  letters(g, "COM", w * 0.066, h * 0.321, h * 0.118, w * 0.844, "left", gold);
  letters(
    g,
    "Commissary",
    w * 0.066,
    h * 0.421,
    h * 0.041,
    w * 0.868,
    "left",
    paper,
  );
}

function postSign(
  b: Build,
  x: number,
  z: number,
  w: number,
  h: number,
  rise: number,
  angle: number,
  paint: Painter,
  third: boolean,
) {
  const a = Math.cos(angle),
    c = Math.sin(angle),
    y = groundY(x, z) + rise;
  const at = (u: number): [number, number] => [x + u * a, z - u * c];
  for (const u of third ? [-0.433, 0, 0.433] : [-0.476, 0.476]) {
    const [X, Z] = at(w * u),
      base = groundY(X, Z) - 0.109;
    b.box(X, (base + y) / 2, Z, 0.067, y - base, 0.069, 0x202024, angle);
  }
  b.box(x, y + h * 0.5, z, w, h, 0.118, 0x212328, angle);
  for (const side of [1, -1]) {
    b.panel(
      x + side * c * 0.069,
      y + 0.5 * h,
      z + side * a * 0.069,
      w - 0.055,
      h - 0.057,
      angle + (side < 0 ? Math.PI : 0),
      paint,
    );
  }
  b.walls
    .between(y - rise - 0.26, y + h)
    .add(at(-0.5 * w), at(0.5 * w), 0.06, false);
}

function keyBoard(b: Build) {
  // Small folding sign just east of Key Control. The arrow points north.
  const x = 180.81,
    z = -186.62,
    y = groundY(x, z);
  b.box(x, y + 0.84, z, 0.084, 0.055, 0.36, 0xe6e5df);
  for (const side of [1, -1]) {
    const a = (side * Math.PI) / 2;
    b.box(
      x + side * 0.098,
      y + 0.422,
      z,
      0.662,
      0.847,
      0.031,
      0xf5f3eb,
      a,
      -0.215,
    );
    const face = b.panel(
      x + side * 0.123,
      y + 0.422,
      z,
      0.64,
      0.822,
      a,
      (g, w, h) => {
        const red = "#aa1434";
        g.fillStyle = paper;
        g.fillRect(0, 0, w, h);
        letters(
          g,
          "KEYS",
          w * 0.5,
          h * 0.386,
          h * 0.224,
          w * 0.805,
          "center",
          red,
          "900 Arial",
        );
        g.translate(w * 0.5, h * 0.617);
        g.scale(w * side, h);
        g.beginPath();
        for (const [u, v] of [
          [-0.365, -0.048],
          [0.176, -0.048],
          [0.176, -0.104],
          [0.383, 0],
          [0.176, 0.104],
          [0.176, 0.048],
          [-0.365, 0.048],
        ])
          g.lineTo(u, v);
        g.closePath();
        g.fill();
      },
      192,
    );
    if (face?.rotation) face.rotation.set(-0.215, a, 0, "YXZ");
  }
  b.walls
    .between(y - 0.05, y + 0.88)
    .add([x, z - 0.32], [x, z + 0.32], 0.15, false);
}

export function facilitiesSigns(b: Build) {
  postSign(b, 269.71, -290.81, 3.04, 1.04, 0.846, 0.314, constable, false);
  postSign(
    b,
    235.99,
    -186.77,
    1.928,
    0.737,
    0.674,
    0,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      generalServices(g, w, h, true),
    true,
  );
  postSign(
    b,
    270.083,
    -195.608,
    2.14,
    0.916,
    0.815,
    0.198,
    generalServices,
    true,
  );
  b.panel(264.978, 1.513, -275.755, 0.604, 1.75, Math.PI / 2, commissary, 192);
  keyBoard(b);
  bayPlates(b);
}

// West, north and east faces of the GSC yard share one numbered plate atlas.
// These are painted wall markers, not separate interactive doors.
function bayPlates(b: Build) {
  const map = canvas(320, 256, (g, w, h) => {
    g.fillStyle = paper;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      const u = (i % 5) * 64,
        v = Math.floor(i / 5) * 64;
      g.strokeStyle = "#616567";
      g.lineWidth = 1;
      g.strokeRect(u + 2, v + 2, 60, 60);
      letters(g, String(i + 1), u + 32, v + 35, 53, 53);
    }
  });
  const enamel = new MeshStandardMaterial({ map, roughness: 0.68 });
  const plate = (
    n: number,
    x: number,
    y: number,
    z: number,
    dx: number,
    dz: number,
  ) => {
    const u = (n - 1) % 5,
      v = Math.floor((n - 1) / 5);
    b.face(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t]) => [
        x + 0.148 * s * dx,
        y + 0.148 * t,
        z + 0.148 * s * dz,
      ]),
      enamel,
      [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ].map(([s, t]) => [
        (u + s * 0.97 + 0.015) / 5,
        1 - (v + t * 0.97 + 0.015) / 4,
      ]),
    );
  };
  for (const [i, [z, y]] of [
    [-241.858, 4.44],
    [-237.91, 3.635],
    [-228.931, 3.578],
    [-224.089, 3.584],
    [-219.682, 3.584],
  ].entries())
    plate(i + 1, 226.703, y, z, 0, 1);
  for (const [i, [x, y]] of [
    [222.22, 2.526],
    [218.483, 2.553],
    [212.086, 2.68],
    [210.281, 3.382],
    [207.196, 3.382],
    [199.875, 3.382],
    [194.356, 3.885],
    [186.09, 3.885],
  ].entries())
    plate(i + 6, x, y, -213.978, -1, 0);
  for (const [i, z] of [
    -218.255, -222.507, -226.515, -230.728, -234.935, -239.006, -243.049,
  ].entries())
    plate(i + 14, 179.682, 4.387, z, 0, -1);
  b.panel(
    226.701,
    2.166,
    -244.39,
    0.601,
    0.823,
    -Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = paper;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#b22432";
      g.beginPath();
      g.arc(w * 0.5, h * 0.334, w * 0.398, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = paper;
      g.fillRect(0.168 * w, h * 0.28, w * 0.664, h * 0.111);
      letters(g, "DO NOT", w * 0.5, h * 0.736, h * 0.163, w * 0.839);
      letters(g, "ENTER", w * 0.5, h * 0.891, h * 0.163, w * 0.839);
    },
    128,
  );
}
