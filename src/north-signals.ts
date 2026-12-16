import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { keepRight } from "./north-gate-fixtures.ts";
import { DoubleSide, MeshBasicMaterial } from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { frame, turn, post } from "./north-fixtures.ts";
import { northGrade } from "./north-grade.ts";
import { campusCount, campusPhase, states } from "./campus-signals.ts";

const pixel = 24;
const W = pixel * states.length,
  H = pixel * 14;
function lens(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
) {
  g.beginPath();
  g.arc(x, y, 9.72, 0, PI * 2);
  g.fillStyle = color;
  g.fill();
}
function walk(g: CanvasRenderingContext2D, x: number, y: number, kind: string) {
  if (kind === " ") return;
  g.save();
  g.translate(x, y);
  if (kind === "S") {
    g.lineWidth = 1.83;
    g.strokeStyle = "#ff8628";
    g.beginPath();
    g.moveTo(-4, 9);
    g.lineTo(-8, 0);
    g.lineTo(-4, 3);
    g.lineTo(-4, -7);
    g.lineTo(-2, -7);
    g.lineTo(-2, -1);
    g.lineTo(-1, -9);
    g.lineTo(1, -9);
    g.lineTo(1, -2);
    g.lineTo(3, -8);
    g.lineTo(4, -8);
    g.lineTo(4, -2);
    g.lineTo(6, -6);
    g.lineTo(6, 4);
    g.lineTo(4, 9);
    g.stroke();
  } else {
    g.fillStyle = "#fafff5";
    g.beginPath();
    g.arc(1, -7, 2.45, 0, PI * 2);
    g.fill();
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 2.77;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-6, 1);
    g.lineTo(-3, -2);
    g.lineTo(0, -3);
    g.lineTo(6, 0);
    g.moveTo(0.5, -3);
    g.lineTo(-0.3, 2);
    g.lineTo(-6, 8);
    g.moveTo(0, 2);
    g.lineTo(5, 8);
    g.stroke();
  }
  g.restore();
}
function paint(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#151919";
  g.fillRect(0, 0, w, h);
  const lamp = ["#ff3b29", "#ffc330", "#42eba6"];
  states.forEach((state, i) => {
    const x = i * pixel + pixel / 2;
    for (let dir = 0; dir < 3; dir++) {
      const a = dir * pixel * 4;
      for (let j = 0; j < 3; j++) {
        const y = a + pixel * (j + 0.5);
        const lit = state[dir] === "RAG"[j];
        lens(g, x, y, lit ? lamp[j] : ["#401d1a", "#362a1a", "#142f2d"][j]);
        if (lit) {
          g.fillStyle = "#fff5da9a";
          g.fillRect(x - 3, y - 5, 5, 3);
        }
      }
      const arrow = state[dir + 3],
        y = a + pixel * 3.5;
      lens(g, x, y, "#162728");
      if (arrow !== "R") {
        g.strokeStyle = arrow === "A" ? lamp[1] : lamp[2];
        g.lineWidth = 3.02;
        g.lineJoin = "round";
        g.beginPath();
        g.moveTo(x + 7, y);
        g.lineTo(x - 6, y);
        g.moveTo(x - 1, y - 6);
        g.lineTo(x - 7, y);
        g.lineTo(x - 1, y + 6);
        g.stroke();
      }
    }
    walk(g, x, 12.5 * pixel, state[6]);
    walk(g, x, 13.5 * pixel, state[7]);
  });
}
function numbers(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#101a19";
  g.fillRect(0, 0, w, h);
  g.font = "bold 22px Arial";
  g.textAlign = "center";
  g.fillStyle = "#ff9335";
  for (let i = 1; i <= 24; i++)
    g.fillText(String(i), pixel * (i + 0.5), 19, pixel - 3);
}
// One material for every face at the junction and one small strip of
// numerals per walking direction. Only the UV offset changes. No redraw
// of the signs or per-lamp update on the main loop.
function signalFaces(b: Build, location: string, key: string) {
  function sheet(
    w: number,
    h: number,
    draw: (g: any, w: any, h: any) => void,
    offset: () => number,
  ) {
    const map = canvas(w, h, draw);
    const m = new MeshBasicMaterial({
      map,
      toneMapped: false,
      name: location + " • " + draw.name,
    });
    m.onBeforeRender = () => {
      map.offset.x = offset();
    };
    return m;
  }
  const phases = sheet(W, H, paint, () => campusPhase(key) / states.length);
  const digits = [0, 1].map((side) =>
    sheet(25 * pixel, pixel, numbers, () => campusCount(key, side) / 25),
  );
  const uv = (
    y: number,
    n: number,
    w = W,
    h = H,
  ): [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
  ] => [
    [1 / w, 1 - (y + n - 1) / h],
    [(pixel - 1) / w, 1 - (y + n - 1) / h],
    [(pixel - 1) / w, 1 - (y + 1) / h],
    [1 / w, 1 - (y + 1) / h],
  ];
  function quad(
    at: (a: number, offset: number) => any,
    y: number,
    offset: number,
    w: number,
    h: number,
    m: MeshBasicMaterial,
    region: number[][],
  ) {
    const [x, z] = at(-w / 2, offset),
      [u, v] = at(w / 2, offset);
    b.face(
      [
        [x, y - h * 0.5, z],
        [u, y - h * 0.5, v],
        [u, y + h * 0.5, v],
        [x, y + h * 0.5, z],
      ],
      m,
      region,
    );
  }
  const shade = t.zinc.clone();
  shade.color.set(0x202625);
  shade.side = DoubleSide;
  return {
    shade,
    driver(
      at: (a: number, offset: number) => any,
      y: number,
      n: number,
      dir: number,
    ) {
      quad(
        at,
        y,
        0.164,
        0.285,
        0.305 * n,
        phases,
        uv(dir * pixel * 4, n * pixel),
      );
    },
    walker(at: (a: number, offset: number) => any, y: number, dir: number) {
      quad(
        at,
        y + 0.19,
        0.147,
        0.331,
        0.336,
        phases,
        uv((12 + dir) * pixel, pixel),
      );
      quad(
        at,
        y - 0.19,
        0.147,
        0.331,
        0.315,
        digits[dir],
        uv(0, pixel, 25 * pixel, pixel),
      );
    },
  };
}

const charcoal = 0x252a2b,
  ochre = 0xe19a31,
  silver = 0x888e88;
function straight(
  b: Build,
  a: number[],
  c: number[],
  w: number,
  color: number,
) {
  const [x, y, z] = a,
    dx = c[0] - x,
    dy = c[1] - y,
    dz = c[2] - z;
  b.box(
    x + dx * 0.5,
    y + dy * 0.5,
    z + dz * 0.5,
    Math.hypot(dx, dy, dz),
    w,
    w,
    color,
    -Math.atan2(dz, dx),
    0,
    Math.atan2(dy, Math.hypot(dx, dz)),
  );
}
function support(b: Build, x: number, z: number, h: number, concrete = false) {
  const y = northGrade(x, z) ?? 0;
  const r = concrete ? 0.173 : 0.132;
  turn(b, concrete ? t.pebbled : t.zinc, x, y, z, [
    [-0.125, r],
    [h, r * 0.727],
  ]);
  if (!concrete) b.box(x, y + 0.074, z, 0.39, 0.176, 0.39, 0x7e8180);
  post(b, x, z, r, h);
}
function arm(b: Build, pole: number[], end: number[], width = 0.08) {
  const [x, y, z] = pole,
    [u, v, w] = end;
  const d = Math.hypot(x - u, z - w),
    rise = Math.min(0.721, d * 0.281);
  const high = [u + 0.244 * (x - u), v + 0.045, w + 0.244 * (z - w)];
  straight(b, [x, y - rise, z], high, width, silver);
  straight(b, high, end, width * 0.861, silver);
}
function lantern(
  b: Build,
  f: {
    shade: MeshStandardMaterial;
    driver: (at: any, y: any, n: any, dir: any) => void;
    walker: (at: any, y: any, dir: any) => void;
  },
  c: number,
  x: number,
  z: number,
  y: number,
  angle: number,
  left = false,
) {
  const n = left ? 4 : 3,
    at = frame(x, z, angle);
  const h = n * 0.305;
  b.box(x, y, z, 0.499, h + 0.162, 0.063, ochre, angle);
  const [u, v] = at(0, 0.094);
  b.box(u, y, v, 0.325, h + 0.058, 0.126, 0xc98326, angle);
  f.driver(at, y, n, c);
  // A single rolled sheet over each lens, open on the underside.
  for (let i = 0; i < n; i++) {
    const top = y + h * 0.5 - 0.004 - i * 0.305;
    const pts: number[][] = [],
      uv: number[][] = [],
      idx: number[] = [];
    for (const [r, k, v] of [
      [-0.14, -0.158, 0.245],
      [-0.112, -0.054, 0.33],
      [0, 0, 0.372],
      [0.112, -0.054, 0.33],
      [0.14, -0.158, 0.245],
    ]) {
      for (const d of [0.151, v]) {
        const [u, w] = at(r, d);
        pts.push([u, top + k, w]);
        uv.push([r, d]);
      }
      const j = pts.length - 1;
      if (j > 2) idx.push(j - 3, j - 1, j, j - 3, j, j - 2);
    }
    b.face(pts, f.shade, uv, idx);
  }
}
function motor(
  b: Build,
  f: ReturnType<typeof signalFaces>,
  dir: number,
  at: number[],
  end: number[],
  left = false,
  rotation = 0,
) {
  const [x, z] = at,
    [u, v, y] = end;
  const high = y + (left ? 0.7 : 0.553);
  if (Math.hypot(u - x, v - z) > 0.409) arm(b, [x, high, z], [u, high, v]);
  straight(b, [u, high + 0.015, v], [u, high - 0.123, v], 0.074, silver);
  lantern(
    b,
    f,
    dir < 2 ? dir : 2,
    u,
    v,
    y,
    [-PI / 2, PI / 2, 0, PI][dir] + rotation,
    left,
  );
}
function pedestrian(
  b: Build,
  f: ReturnType<typeof signalFaces>,
  dir: number,
  at: number[],
  to: number[],
  y = 3.142,
  rotation = 0,
) {
  const [x, z] = to,
    a = [-PI / 2, PI / 2, 0, PI][dir] + rotation;
  const p = frame(x, z, a);
  arm(b, [at[0], y + 0.486, at[1]], [x, y + 0.486, z], 0.047);
  b.box(x, y + 0.414, z, 0.063, 0.132, 0.063, silver);
  b.box(x, y, z, 0.372, 0.789, 0.221, 0xc98428, a);
  const [u, v] = p(0, 0.122);
  b.box(u, y, v, 0.386, 0.782, 0.044, charcoal, a);
  f.walker(p, y, dir < 2 ? 0 : 1);
  for (const offset of [0.384, 0.011]) {
    const [k, w] = p(0, 0.239);
    b.box(k, y + offset, w, 0.376, 0.02, 0.199, charcoal, a);
  }
}
export function islandSign(b: Build, x: number, z: number, a: number) {
  keepRight(b, x, z, a);
  const at = frame(x, z, a);
  const [u, v] = at(0, 0.032);
  b.box(u, 0.773, v, 0.393, 0.976, 0.018, 0x818885, a);
  const [X, Z] = at(0, 0.047);
  b.panel(
    X,
    0.773,
    Z,
    0.38,
    0.969,
    a,
    (g, w, h) => {
      g.fillStyle = "#1d211e";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#edb839";
      for (let i = 0; i < 4; i++) {
        const y = (i * h) / 3.29 - w * 0.69;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y + w);
        g.lineTo(w, y + w * 1.416);
        g.lineTo(0, y + w * 0.416);
        g.fill();
      }
    },
    48,
  );
}
function noEntry(b: Build, x: number, z: number, a: number) {
  const y = northGrade(x, z)!;
  const at = frame(x, z, a);
  b.box(x, y + 0.774, z, 0.047, 1.618, 0.043, 0x9a9e9d, a);
  const [u, v] = at(0, 0.033);
  b.box(u, y + 1.396, v, 0.52, 0.527, 0.021, 0x898d8a, a);
  const [X, Z] = at(0, 0.051);
  b.panel(
    X,
    y + 1.396,
    Z,
    0.511,
    0.519,
    a,
    (g, w, h) => {
      g.fillStyle = "#dfded7";
      g.fillRect(0, 0, w, h);
      g.beginPath();
      g.arc(w * 0.5, h * 0.5, w * 0.449, 0, 2 * PI);
      g.fillStyle = "#b73328";
      g.fill();
      g.fillStyle = "#efece2";
      g.fillRect(w * 0.093, h * 0.447, w * 0.814, h * 0.107);
      g.textAlign = "center";
      g.font = "bold 12px Arial";
      g.fillText("DO NOT", w * 0.5, h * 0.391);
      g.fillText("ENTER", w * 0.5, h * 0.723);
    },
    80,
  );
  post(b, x, z, 0.038, 1.675);
}
function lights(b: Build, poles: number[][]) {
  const [northwest, northeast, west, east] = poles;
  for (const [foot, dx, dz, h] of [
    [northwest, 2.64, 0.01, 7.771],
    [northeast, -2.64, 0.017, 7.74],
    [west, 0.079, 3.088, 8.179],
    [east, 0.021, -3.299, 8.191],
  ]) {
    const [x, z] = foot as any,
      u = x + dx,
      v = z + dz;
    arm(b, [x, h, z], [u, h, v], 0.07);
    const a = -Math.atan2(dz as any, dx as any);
    b.box(u, (h as number) - 0.026, v, 0.527, 0.109, 0.285, 0x81837c, a);
    b.box(u, (h as number) - 0.093, v, 0.419, 0.036, 0.223, 0xe8e2cb, a);
  }
  // Concrete utility poles carry the overhead along the campus walk.
  // Keep the lowest bundle above both separate mast arms.
  const westPole = [-11.434, -443.744],
    eastPole = [45.218, -443.039];
  const run = [[-63.787, -443.415], westPole, eastPole, [93.451, -442.819]];
  for (const [x, z] of run) support(b, x, z, 13.427, true);
  for (const h of [10.214, 11.635, 12.935]) {
    for (let j = 1; j < run.length; j++) {
      const [x, z] = run[j - 1],
        [u, v] = run[j];
      const bend = [(x + u) / 2, h - 0.526, (z + v) / 2];
      straight(b, [x, h, z], bend, 0.021, 0x454a4a);
      straight(b, bend, [u, h, v], 0.019, 0x454a4a);
    }
  }
}
function streetHardware(b: Build, sw: number[], se: number[]) {
  // Cabinet, foot plate, button and public-facing placard.
  const [x, z] = sw,
    y = northGrade(x, z)!;
  b.box(x - 0.167, y + 1.482, z + 0.157, 0.537, 1.24, 0.274, 0x82857d);
  b.box(x - 0.167, y + 2.127, z + 0.151, 0.579, 0.055, 0.316, 0x707572);
  b.box(x + 0.119, y + 1.377, z - 0.102, 0.154, 0.278, 0.095, 0xc2922b, 0.491);
  b.box(se[0] - 0.166, 1.227, se[1] - 0.029, 0.119, 0.279, 0.133, 0xd19b22);
  b.box(x + 0.228, 1.667 + y, z - 0.263, 0.309, 0.432, 0.021, 0x777872, 2.537);
  b.panel(
    x + 0.243,
    1.667 + y,
    z - 0.284,
    0.302,
    0.419,
    2.537,
    (g, w, h) => {
      g.fillStyle = "#eaece2";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#121c24";
      g.textAlign = "center";
      g.font = "bold 12px Arial";
      g.fillText("SMOKE-FREE", w * 0.5, h * 0.702, w - 5);
      g.fillText("CAMPUS", w * 0.5, h * 0.833, w - 5);
      g.fillRect(0.29 * w, h * 0.32, 0.42 * w, 0.046 * h);
      g.beginPath();
      g.arc(w * 0.5, h * 0.288, 0.237 * w, 0, 2 * PI);
      g.moveTo(w * 0.332, h * 0.168);
      g.lineTo(w * 0.668, h * 0.408);
      g.strokeStyle = "#bb3333";
      g.lineWidth = 4;
      g.stroke();
    },
    76,
  );
}

// The two Columbia intersections use the same Region signal hardware.
// Their offsets, cycle lengths and pedestrian clearances are independent.
export function signalSet(
  b: Build,
  location: string,
  key: string,
  rotation = 0,
) {
  const f = signalFaces(b, location, key);
  return {
    motor: (dir: number, at: [number, number], end: number[], left?: boolean) =>
      motor(b, f, dir, at, end, left, rotation),
    pedestrian: (dir: number, at: number[], to: number[], y: number) =>
      pedestrian(b, f, dir, at, to, y, rotation),
  };
}

export function columbiaSignals(b: Build) {
  const f = signalFaces(b, "Columbia", "columbiaHagey");
  const sw = [-4.83, -439.881],
    se = [40.667, -443.203],
    ne = [43.618, -468.839],
    nw = [-11.837, -468.273];
  const west = [-11.368, -457.037],
    east = [42.31, -454.74];
  const south = [15.192, -434.886],
    north = [14.042, -479.511];
  support(b, ...(sw as [number, number]), 7.325);
  support(b, ...(se as [number, number]), 8.752, true);
  support(b, ...(nw as [number, number]), 8.783, true);
  support(b, ...(ne as [number, number]), 7.132);
  support(b, ...(west as [number, number]), 7.03);
  support(b, ...(east as [number, number]), 7.071);
  support(b, ...(north as [number, number]), 6.317);
  support(b, ...(south as [number, number]), 7.773);
  // Median heads carry protected arrows. Hagey also repeats the arrow
  // over the far-side left approach.
  motor(b, f, 0, east, [42.061, -453.917, 5.562], true);
  motor(b, f, 0, se, [40.736, -446.736, 5.347]);
  motor(b, f, 1, west, [-11.468, -457.81, 5.586], true);
  motor(b, f, 1, nw, [-11.936, -463.256, 5.356]);
  const nwl = [-1.839, -480.732],
    nel = [28.289, -480.293];
  support(b, ...(nwl as [number, number]), 7.942, true);
  support(b, ...(nel as [number, number]), 7.946, true);
  motor(b, f, 2, nwl, [0.683, -480.724, 5.228], true);
  motor(b, f, 2, north, [14.595, -478.936, 5.185], true);
  motor(b, f, 2, nel, [25.616, -480.342, 5.298]);
  motor(b, f, 3, sw, [1.213, -439.61, 5.991]);
  motor(b, f, 3, south, [9.716, -435.527, 5.779], true);
  motor(b, f, 3, se, [36.556, -442.573, 5.374], true);
  const left = [-10.537, -471.764],
    right = [38.974, -472.536];
  support(b, ...(left as [number, number]), 3.841);
  support(b, ...(right as [number, number]), 3.817);
  pedestrian(b, f, 0, se, [39.871, -442.438]);
  pedestrian(b, f, 0, right, [38.763, -471.402]);
  pedestrian(b, f, 1, sw, [-5.053, -441.162]);
  pedestrian(b, f, 1, left, [-10.133, -470.751]);
  pedestrian(b, f, 2, left, [-9.328, -471.823]);
  pedestrian(b, f, 2, right, [37.941, -472.276]);
  pedestrian(b, f, 3, se, [39.631, -443.181]);
  pedestrian(b, f, 3, sw, [-5.973, -440.134]);
  lights(b, [nwl, nel, nw, se]);
  streetHardware(b, sw, se);
  islandSign(b, -10.612, -456.947, PI * 0.5);
  islandSign(b, 41.736, -454.654, -PI * 0.5);
  islandSign(b, 15.027, -477.738, 0.059);
  keepRight(b, 12.937, -438.529, PI - 0.078);
  noEntry(b, 17.321, -435.5, PI - 0.25);
  noEntry(b, 31.411, -434.896, PI + 0.286);
}
