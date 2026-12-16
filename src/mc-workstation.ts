// A computer in desk coordinates. The screen faces +Z. The keyboard slopes
// towards the sitter, with separate key and number pads. The iMac tapers
// from its glass rim to its rear housing above a bent aluminium foot.
import type { Build } from "./build.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MeshStandardMaterial,
} from "three";
import { canvas } from "./build.ts";
import { swivelChair } from "./lecture.ts";
import { chairShell } from "./student-chair.ts";

// One small shared atlas. Place both sets of keycaps in the top left.
// Leave the bottom white so the aluminium takes its full vertex tint.
function controls() {
  return canvas(512, 256, (g, w, h) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#444";
    g.fillRect(0, 0, 404, 124);
    const key = (x: number, y: number, width = 1, label = "") => {
      g.fillStyle = "#aaa";
      g.fillRect(x + 1, y + 2, width * 20 - 1, 18);
      g.fillStyle = "#fafafa";
      g.fillRect(x + 1, y, width * 20 - 1, 17);
      g.fillStyle = "#777";
      g.font = "9px Arial";
      g.fillText(label, x + 5, y + 11);
    };
    const rows: [number, string][] = [
      [1, "1234567890-="],
      [1, "1234567890-="],
      [1.5, "QWERTYUIOP[]"],
      [1.75, "ASDFGHJKL"],
      [2.25, "ZXCVBNM,./"],
    ];
    for (const [i, [start, letters]] of rows.entries()) {
      const y = 2 + 20 * i;
      key(0, y, start, i === 0 ? "esc" : "");
      for (let j = 0; j < letters.length; j++)
        key(20 * (start + j), y, 1, i === 0 ? "F" + (j + 1) : letters[j]);
      const end = start + letters.length;
      key(20 * end, y, 15 - end);
    }
    key(0, 102, 1.5);
    key(30, 102, 1.5);
    key(60, 102, 1);
    key(80, 102, 6);
    key(200, 102, 1);
    key(220, 102, 1.5);
    key(250, 102, 1.5);
    key(280, 102);
    for (const [i, line] of [
      "/ *=",
      "789+",
      "456-",
      "123*",
      "0  .",
      "    ",
    ].entries()) {
      for (const [j, c] of [...line].entries())
        key(320 + j * 20, 2 + 20 * i, 1, c);
    }
  });
}

const graphite = 0x28292a,
  plastic = 0x414345,
  black = 0x17181a,
  silver = 0xc7c7c2;
const finish = new MeshStandardMaterial({
  vertexColors: true,
  map: controls(),
  roughness: 0.441,
  metalness: 0.132,
});
const cloth = new MeshStandardMaterial({ roughness: 0.896 });
const cushion = swivelChair();
cushion.userData.furnitureLod = chairShell.userData.furnitureLod
  .clone()
  .rotateY(Math.PI)
  .translate(0, -0.432, 0);

function parts() {
  const vertices: number[] = [],
    faces: number[] = [],
    colours: number[] = [],
    uv: number[] = [];
  const part = (
    tone: number,
    pts: [number, number, number][] | number[][],
    keys?: number[],
  ) => {
    const base = vertices.length / 3,
      c = new Color(tone);
    for (const p of pts) {
      vertices.push(...p);
      colours.push(c.r, c.g, c.b);
    }
    if (keys) {
      const [l, r] = keys.map((x) => x / 512);
      uv.push(l, 0.524, r, 0.524, r, 0.996, l, 0.996);
    } else for (let j = 0; j < pts.length; j++) uv.push(0.88, 0.225);
    for (let i = 1; i < pts.length - 1; i++)
      faces.push(base, base + i, base + i + 1);
  };
  const join = (
    tone: number,
    a: [number, number, number][] | number[][],
    b: [number, number, number][] | number[][],
  ) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      part(tone, [a[i], b[i], b[j], a[j]]);
    }
  };
  const geometry = () => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    g.setAttribute("color", new Float32BufferAttribute(colours, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setIndex(faces);
    g.computeVertexNormals();
    return g;
  };
  return { part, join, geometry };
}

function monitor(mac: boolean, far: boolean, secondary = false) {
  const { part, join, geometry } = parts();
  const w = mac ? 0.264 : 0.271,
    bot = mac ? 0.084 : 0.147,
    top = mac ? 0.471 : 0.478;
  const trim = mac ? silver : graphite,
    rim = (x: number, y: number, z: number): [number, number, number] => [
      x,
      y,
      z - 0.092 - (y - 0.267) * 0.057,
    ];
  function bezel(w: number, b: number, t: number, z: number, bevel: number) {
    const q = bevel;
    return q > 0
      ? [
          rim(-w + q, b, z),
          rim(w - q, b, z),
          rim(w, b + q, z),
          rim(w, t - q, z),
          rim(w - q, t, z),
          rim(-w + q, t, z),
          rim(-w, t - q, z),
          rim(-w, b + q, z),
        ]
      : [rim(-w, b, z), rim(w, b, z), rim(w, t, z), rim(-w, t, z)];
  }
  const front = bezel(w, bot, top, 0, far ? 0 : 0.009);
  const back = bezel(
    w - 0.002,
    bot + 0.002,
    top - 0.001,
    mac ? -0.006 : -0.031,
    far ? 0 : 0.009,
  );
  const plate = mac && !far ? bezel(0.181, 0.167, 0.419, -0.048, 0.028) : back;
  join(trim, front, back);
  if (back !== plate) join(trim, back, plate);
  part(trim, [...plate].reverse());
  part(black, front);
  if (!far) {
    if (mac) part(silver, bezel(w - 0.001, bot + 0.002, 0.144, 0.0015, 0.004));
    const screen = bezel(w - 0.018, 0.162, top - 0.018, 0.002, 0);
    part(mac ? 0x222934 : 0x202328, screen);
    const line = mac ? 0.127 : 0.154;
    part(
      trim === silver ? plastic : 0x85888a,
      bezel(0.012, line - 0.004, line + 0.002, 0.002, 0),
    );
    if (mac) part(graphite, bezel(0.018, 0.357, 0.394, -0.05, 0.008).reverse());
  }
  // The stand foot rests directly on the worktop. The stand rises behind
  // the panel, so the keyboard remains clear of it.
  const post = (
    w: number,
    y: number,
    z: number,
    h: number,
  ): [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] => [
    [-w, y, z],
    [w, y, z],
    [w, y + h, z],
    [-w, y + h, z],
  ];
  const foot = post(mac ? 0.084 : 0.115, 0, 0.027, 0.011);
  const heel = post(mac ? 0.076 : 0.115, 0, -0.208, 0.011);
  part(trim, foot);
  join(trim, foot, heel);
  part(trim, heel.reverse());
  const upright = (
    w: number,
    y: number,
    z: number,
  ): [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] => [
    [-w, y, z],
    [w, y, z],
    [w, y, z - 0.024],
    [-w, y, z - 0.024],
  ];
  const base = upright(mac ? 0.069 : 0.038, 0.01, -0.163);
  const neck = upright(mac ? 0.052 : 0.038, 0.282, -0.111);
  join(trim, neck, base);
  part(trim, neck);
  if (!far && !secondary) {
    const keys = mac ? 0xe9e8df : plastic;
    const x = mac ? -0.03 : -0.022,
      w = mac ? 0.173 : 0.216;
    const bed = post(w, 0, 0.269, 0.012).map(([u, ...p]) => [u + x, ...p]);
    const rear = post(w, 0, 0.122, 0.024).map(([u, ...p]) => [u + x, ...p]);
    part(trim, bed);
    join(trim, bed, rear);
    part(trim, rear.reverse());
    const cap = (l: number, r: number, uv: number[]) =>
      part(
        keys,
        [
          [l, 0.016, 0.259],
          [r, 0.016, 0.259],
          [r, 0.026, 0.13],
          [l, 0.026, 0.13],
        ],
        uv,
      );
    cap(x - w + 0.009, x + w - 0.088, [0, 300]);
    cap(x + w - 0.074, x + w - 0.008, [320, 400]);
    // Cables follow the desktop, then disappear into the raceway.
    const lead = (line: number[][]) => {
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [u, v] = line[i];
        const d = 0.0024 / Math.hypot(x - u, z - v),
          a = (z - v) * d,
          c = (u - x) * d;
        part(mac ? 0xababaa : 0x1e1f20, [
          [x - a, 0.003, z - c],
          [x + a, 0.003, z + c],
          [u + a, 0.003, v + c],
          [u - a, 0.003, v - c],
        ]);
      }
    };
    lead([
      [0.27, 0.163],
      [0.267, 0.108],
      [0.202, 0.05],
      [0.198, -0.082],
      [0.164, -0.248],
      [0.112, -0.31],
    ]);
    lead([
      [-0.144, 0.146],
      [-0.148, 0.073],
      [-0.206, -0.018],
      [-0.21, -0.156],
      [-0.155, -0.315],
    ]);
    const hand = (
      w: number,
      h: number,
      z: number,
    ): [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ] => [
      [0.27 - w, 0.002, z],
      [0.27 + w, 0.002, z],
      [0.27 + w * 0.8, h, z],
      [0.27 - w * 0.8, h, z],
    ];
    const head = hand(0.029, 0.024, 0.258),
      body = hand(0.034, 0.037, 0.195),
      end = hand(0.027, 0.013, 0.15);
    part(keys, head);
    join(trim, head, body);
    join(keys, body, end);
    part(trim, end.reverse());
  }
  return geometry();
}

// Five offset pairs of wheels on a radial base. The lower edges of the
// tapered arms sit below the seat and remain hidden from standing height.
function base(far: boolean) {
  const { part, join, geometry } = parts();
  const ring = (w: number, y: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const t = (2 * Math.PI * i) / 5;
      return [w * Math.sin(t), y, w * Math.cos(t)];
    });
  const hub = ring(0.045, 0.088);
  join(graphite, ring(0.032, 0.439), hub);
  for (let i = 0; i < 5; i++) {
    const t = (2 * Math.PI * i) / 5,
      c = Math.cos(t),
      s = Math.sin(t);
    const arm = (x: number, y: number, z: number): [number, number, number] => [
      x * c + z * s,
      y,
      z * c - x * s,
    ];
    const a = arm(-0.033, 0.133, 0.026),
      b = arm(0.033, 0.133, 0.026),
      d = arm(-0.019, 0.084, 0.276),
      e = arm(0.019, 0.084, 0.276);
    part(plastic, [a, d, e, b]);
    if (far) continue;
    part(graphite, [
      d,
      a,
      arm(-0.033, 0.085, 0.026),
      arm(-0.019, 0.046, 0.276),
    ]);
    part(graphite, [b, e, arm(0.019, 0.046, 0.276), arm(0.033, 0.085, 0.026)]);
    part(graphite, [e, d, arm(-0.019, 0.046, 0.276), arm(0.019, 0.046, 0.276)]);
    const caster = (z: number): [number[], number[], number[], number[]] => [
      arm(-0.022, 0.002, z),
      arm(0.022, 0.002, z),
      arm(0.022, 0.057, z),
      arm(-0.022, 0.057, z),
    ];
    const front = caster(0.293),
      rear = caster(0.243);
    part(black, front);
    join(black, front, rear);
    part(black, rear.reverse());
  }
  return geometry();
}
const auxiliary = monitor(false, false, true);
const stand = base(false),
  aluminium = monitor(true, false),
  lcd = monitor(false, false);
stand.userData.furnitureLod = base(true);
aluminium.userData.furnitureLod = monitor(true, true);
lcd.userData.furnitureLod = monitor(false, true);
auxiliary.userData.furnitureLod = lcd.userData.furnitureLod;
export function chair(
  b: Build,
  x: number,
  z: number,
  a: number,
  colour = 0x622838,
) {
  b.shape(stand, x, 0, z, 1, 1, 1, 0xffffff, a, 0, 0, finish);
  b.shape(cushion, x, 0.424, z, 1.05, 1.276, 1.022, colour, a, 0, 0, cloth);
}
export function computer(
  b: Build,
  seat: any,
  mac: boolean,
  dual = false,
  colour: number,
) {
  const a = seat.side > 0 ? 0 : Math.PI;
  b.shape(
    mac ? aluminium : lcd,
    seat.u - (dual ? 0.28 * seat.side : 0),
    0.745,
    seat.desk,
    1,
    1,
    1,
    0xffffff,
    a,
    0,
    0,
    finish,
  );
  if (dual)
    b.shape(
      auxiliary,
      seat.u + 0.28 * seat.side,
      0.745,
      seat.desk,
      1,
      1,
      1,
      0xffffff,
      a,
      0,
      0,
      finish,
    );
  chair(b, seat.u, seat.v, a, colour);
}
