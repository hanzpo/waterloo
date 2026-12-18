import type { Material, WebGLProgramParametersWithUniforms } from "three";
import type { Build } from "./build.ts";
import { collegeGrade } from "./college-grade.ts";
import { PI, textures as t } from "./build.ts";
import { frame, northStop, post, turn } from "./north-fixtures.ts";
import { islandSign, signalSet } from "./north-signals.ts";
import { utilitySpan } from "./columbia-fixtures.ts";
import { westmountAt } from "./westmount.ts";

const metal = 0x858c8e;
const dark = 0x464d4f;
const elevation = (x: number, z: number) => collegeGrade(x, z) ?? 0;

function shaft(
  b: Build,
  x: number,
  z: number,
  h: number,
  concrete = false,
): [number, number] {
  const r = concrete ? 0.184 : 0.117;
  turn(b, concrete ? t.pebbled : t.zinc, x, 0, z, [
    [-0.112, r],
    [h, 0.102],
  ]);
  post(b, x, z, r, h, 0);
  if (!concrete) b.box(x, 0.068, z, 0.371, 0.167, 0.371, metal);
  return [x, z];
}

function luminaire(
  b: Build,
  x: number,
  z: number,
  a: number,
  reach: number,
  y: number,
) {
  const at = frame(x, z, a);
  const [u, v] = at(0.747 * reach);
  const [X, Z] = at(reach);
  b.tube([x, y, z], [u, y + 1.134, v], 0.063, metal);
  b.tube([u, y + 1.134, v], [X, y + 1.154, Z], 0.057, metal);
  b.box(X, y + 1.136, Z, 0.562, 0.133, 0.283, dark, a);
  b.box(X, y + 1.061, Z, 0.491, 0.038, 0.243, 0xebe4cd, a);
}

function text(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  words: string,
  y: number,
  height: number,
  colour = "#fffef6",
) {
  g.fillStyle = colour;
  g.font = "bold " + h * height + "px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(words, w * 0.5, h * y, w * 0.89);
}

function banner(
  b: Build,
  at: (r: number, v?: number) => [number, number],
  angle: number,
  side: number,
  blue: boolean,
) {
  const [x, z] = at(side * 0.608);
  for (const y of [3.91, 5.96]) {
    const [u, v] = at(side * 0.536);
    b.box(u, y, v, 1.067, 0.034, 0.039, metal, angle);
  }
  const flag = b.panel(
    x,
    4.932,
    z,
    0.781,
    2.036,
    angle,
    (g, w, h) => {
      const light = side === 1 && !blue;
      const ink = light ? "#292b29" : "#fbfaf5";
      g.fillStyle = light ? "#eeede7" : blue ? "#3475bb" : "#263039";
      g.fillRect(0, 0, w, h);
      if (blue) {
        text(g, w, h, "BRINGING", 0.36, 0.095);
        text(g, w, h, "PEOPLE", 0.46, 0.095);
        text(g, w, h, "TOGETHER", 0.56, 0.095);
      } else {
        g.save();
        g.translate(w * 0.5, h * 0.376);
        g.rotate(PI / 2);
        g.translate(-h * 0.328, -w / 2);
        text(
          g,
          h * 0.656,
          w,
          light ? "INNOVATE" : "IMAGINE",
          0.326,
          0.412,
          ink,
        );
        text(g, h * 0.656, w, "TOGETHER", 0.713, 0.404, ink);
        g.restore();
      }
      g.fillStyle = light ? "#d7a436" : "#e7dac1";
      g.fillRect(0, h * 0.745, w, h * 0.019);
      text(g, w, h, blue ? "UWATERLOO.CA" : "UNIVERSITY OF", 0.841, 0.057, ink);
      text(g, w, h, blue ? "HTD" : "WATERLOO", 0.922, 0.083, ink);
    },
    94,
  );
  // Both sides carry the same printing. Reverse the back's UV rather
  // than placing another sheet in exactly the same plane.
  (flag.material as Material).onBeforeCompile = (
    shader: WebGLProgramParametersWithUniforms,
  ) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `vec2 ink = gl_FrontFacing ? vMapUv : vec2(1.0 - vMapUv.x, vMapUv.y);
       diffuseColor *= texture2D(map, ink);`,
    );
  };
}

// Original map lights occur at the concrete hydro poles, approximately
// 37 m apart on the grass divider. The LiDAR peaks include the pole top,
// insulators and three different heights of the suspended conductors.
function hydro(world: Build, lights: number[][]) {
  const points = lights
    .filter(
      ([x, z]) =>
        (x < -320 && z >= -110 && z < 488) ||
        [-325.22, -302.67, -280.42, -256.58].includes(x),
    )
    .sort((a, c) => a[1] - c[1]);
  const masts = [...points, [-234.48, 665.04], [-212.46, 695.41]];
  const span = utilitySpan(world, elevation);
  for (const [i, p] of masts.entries()) {
    const [x, z] = p;
    const b = world.raised(elevation(x, z));
    const prev = masts[i - 1] || p,
      next = masts[i + 1] || p;
    const angle = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
    const at = frame(x, z, angle);
    shaft(b, x, z, 13.43, true);
    b.box(x, 0.348, z, 0.416, 0.698, 0.416, metal, angle);
    b.box(x, 12.13, z, 1.572, 0.071, 0.076, dark, angle);
    for (const d of [-1, 1]) {
      const [u, v] = at(0.681 * d);
      b.pole(u, 12.203, v, 0.084, 0.188, dark);
      luminaire(b, x, z, angle, 3.667 * d, 8.557);
    }
    if (
      [
        -712.68, -603.02, -490.35, -470.61, -430.67, -396.7, -325.22, -280.42,
      ].includes(x)
    ) {
      const blue = x === -490.35 || x === -325.22;
      for (const side of [-1, 1]) {
        if (blue && side === -1) continue;
        banner(b, at, angle + PI, side, blue);
      }
    }
    if (!i) continue;
    span(prev, p, 13.32, 0, 0.029);
    for (const d of [-1, 1]) span(prev, p, 12.249, d * 0.684, 0.027);
    span(prev, p, 10.56, 0, 0.036);
  }
  return new Set(points);
}

function blade(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  label: string,
  w = 1.63,
  h = 0.257,
) {
  const [u, v] = frame(x, z, a)(0, 0.084);
  b.box(u, y, v, w + 0.034, h + 0.022, 0.031, metal, a);
  const [X, Z] = frame(u, v, a)(0, 0.022);
  b.panel(
    X,
    y,
    Z,
    w,
    h,
    a,
    (g, W, H) => {
      g.fillStyle = "#12604e";
      g.fillRect(0, 0, W, H);
      text(g, W, H, label, 0.536, 0.717);
    },
    238,
  );
}

function corner(b: Build, x: number, z: number, a: number, name: string) {
  b.pole(x, 1.539, z, 0.076, 3.084, metal);
  post(b, x, z, 0.05, 3.113, 0);
  for (const d of [0, PI]) {
    blade(b, x, 2.89, z, a + d, name);
    blade(b, x, 2.591, z, a + PI / 2 + d, "Westmount Rd N");
  }
}

function areaSign(b: Build, x: number, z: number, a: number) {
  b.pole(x, 1.26, z, 0.05, 2.55, metal);
  post(b, x, z, 0.036, 2.559, 0);
  b.box(x, 1.918, z, 0.573, 1.054, 0.068, metal, a);
  for (const d of [0, PI]) {
    const [u, v] = frame(x, z, a + d)(0, 0.041);
    b.panel(
      u,
      1.918,
      v,
      0.561,
      1.043,
      a + d,
      (g, w, h) => {
        g.fillStyle = "#f4f2e8";
        g.fillRect(0, 0, w, h);
        text(g, w, h, "MAXIMUM", 0.102, 0.13, "#272625");
        text(g, w, h, "40", 0.413, 0.413, "#1c1c1b");
        g.fillStyle = "#20539d";
        g.fillRect(0, h * 0.639, w, h * 0.194);
        text(g, w, h, "A R E A", 0.748, 0.165, "#f1d36f");
        g.fillStyle = "#222623";
        g.fillRect(0, h * 0.833, w, h * 0.167);
        text(g, w, h, d ? "BEGINS" : "ENDS", 0.923, 0.149);
      },
      112,
    );
  }
}

// Longfellow has stop control at the side streets, with pedestrian
// signals across Westmount on the south leg.
function longfellow(b: Build) {
  const a = 0.498;
  const { motor, pedestrian } = signalSet(
    b,
    "Longfellow",
    "westmountLongfellow",
    a - PI / 2,
  );
  // The curb falls toward Grebel. Keep the signal arms level and
  // locate the base plates and push buttons on each local landing.
  function mast(s: number, d: number, h: number) {
    const p = westmountAt(s, d),
      y = elevation(...p);
    return shaft(b.raised(y), ...p, h - y);
  }
  const east = mast(835.48, 13.31, 7.01);
  const west = mast(841.17, -13.38, 9.376);
  const island = mast(835.47, -1.87, 7.106);
  luminaire(b, ...west, a, 3.34, 8.548);
  motor(0, west, [...westmountAt(841.17, -10.25), 5.841]);
  motor(0, island, [...westmountAt(835.47, -4.32), 5.941]);
  motor(1, east, [...westmountAt(835.48, 9.56), 5.859]);
  motor(1, island, [...westmountAt(835.47, 2.46), 5.963]);
  pedestrian(2, east, westmountAt(836.38, 13.31), 3.032 + elevation(...east));
  pedestrian(3, west, westmountAt(840.27, -13.38), 3.036 + elevation(...west));
  for (const [p, side, ang, label] of [
    [west, 1, a + PI, "Longfellow Dr  →"],
    [east, -1, a, "←  Longfellow Dr"],
  ] satisfies [[number, number], number, number, string][]) {
    const [x, z] = p;
    const [u, v] = frame(x, z, a)(side * 1.49);
    b.tube([x, 5.512, z], [u, 5.711, v], 0.079, metal);
    b.tube([x, 5.826, z], [u, 5.711, v], 0.053, metal);
    blade(b, u, 5.689, v, ang, label, 2.229, 0.434);
    const [U, V] = frame(x, z, a)(0.146 * side);
    b.box(U, 1.126 + elevation(...p), V, 0.092, 0.233, 0.132, 0xc58328, a);
    const [X, Z] = frame(x, z, a)(0.2 * side);
    b.pole(
      X,
      1.118 + elevation(...p),
      Z,
      0.075,
      0.022,
      0x282c2e,
      a + PI / 2,
      PI / 2,
    );
  }
  const [x, z] = westmountAt(813.16, -13.827);
  b.box(x, 1.077, z, 0.089, 2.24, 0.079, 0x805d41, a);
  const [backU, backV] = frame(x, z, a)(0, -0.043);
  b.box(backU, 1.748, backV, 0.471, 0.835, 0.023, metal, a);
  post(b, x, z, 0.054, 2.275, 0);
  const [u, v] = frame(x, z, a)(0, -0.062);
  b.panel(
    u,
    1.748,
    v,
    0.46,
    0.824,
    a + PI,
    (g, w, h) => {
      g.fillStyle = "#eeede3";
      g.fillRect(0, 0, w, h);
      ["STOP", "HERE", "ON", "RED", "SIGNAL"].forEach((s, i) =>
        text(g, w, h, s, 0.113 + 0.194 * i, 0.154, "#1f2729"),
      );
    },
    100,
  );
  northStop(b, -370.91, 480.49, -1.228, 0);
  northStop(b, -343.33, 456.63, 2.029, elevation(-343.33, 456.63));
  areaSign(b, -383.85, 484.12, -1.246);
  corner(b, -371.64, 481.71, 0.523, "Longfellow Dr");
}

// On the residential streets the smaller lamps stand on the grass
// verge. The stop and street signs share the mast on the east corner.
function residentialLights(world: Build) {
  for (const [x, z, a] of [
    [-639.05, 58.92, -1.56],
    [-695.58, 69.71, 2.85],
    [-743.35, 58.98, -1.566],
    [-784.08, 58.83, -1.568],
    [-820.33, 77.06, 2.94],
    [-829.52, 119.38, 0.019],
    [-798.48, 157.49, 3.31],
    [-810.89, 176.08, 1.81],
    [-695.21, 103.67, 3.12],
    [-689.25, 151.29, 3.94],
    [-712.6, 169.87, 0.241],
    [-748.64, -33.82, 1.49],
    [-716.19, -30.18, 1.48],
  ]) {
    const b = world.raised(elevation(x, z));
    const height = 7.21;
    turn(b, t.pebbled, x, 0, z, [
      [-0.12, 0.126],
      [height, 0.083],
    ]);
    post(b, x, z, 0.116, height, 0);
    luminaire(b, x, z, a, 2.739, 6.764);
    if (x === -695.58) {
      northStop(b, x, z + 0.104, -0.019, 0);
      for (const d of [0, PI])
        blade(b, x + 0.888, 2.89, z, d, "THE LIONS GATE", 1.556, 0.231);
    }
  }
  for (const [x, z, a] of [
    [-654.5, 58.85, -1.243],
    [-696.64, 59.62, -1.337],
  ]) {
    const b = world.raised(elevation(x, z));
    b.pole(x, 1.244, z, 0.051, 2.522, metal);
    post(b, x, z, 0.032, 2.51, 0);
    b.box(x, 2.106, z, 0.319, 0.502, 0.024, metal, a);
    const [u, v] = frame(x, z, a)(0, 0.018);
    b.panel(
      u,
      2.106,
      v,
      0.312,
      0.493,
      a,
      (g: CanvasRenderingContext2D, w: number, h: number) => {
        g.fillStyle = "#f5f4ec";
        g.fillRect(0, 0, w, h);
        text(g, w, h, "P", 0.323, 0.427, "#262625");
        g.strokeStyle = "#b82d26";
        g.lineWidth = 0.075 * w;
        g.beginPath();
        g.arc(w / 2, h * 0.324, 0.382 * w, 0, PI * 2);
        g.moveTo(w * 0.236, h * 0.149);
        g.lineTo(w * 0.764, h * 0.499);
        g.stroke();
        text(g, w, h, "← →", 0.795, 0.233, "#222826");
      },
      96,
    );
  }
}

export function westmountFixtures(b: Build, lights: number[][]) {
  const replaced = hydro(b, lights);
  residentialLights(b);
  longfellow(b);
  for (const [s, d, a] of [
    [132.5, 0.61, 1.283],
    [152.67, 0.14, 1.276 - PI],
    [334.1, 0.02, 0.606],
    [354.58, -0.11, 0.566 - PI],
    [397.52, 0.22, 0.399],
    [421.69, -0.17, 0.27 - PI],
    [818.29, 1.22, 0.486],
    [835.1, -0.647, 0.488 - PI],
  ]) {
    const p = westmountAt(s, d);
    islandSign(b.raised(elevation(...p)), ...p, a);
  }
  for (const [x, z, a] of [
    [-656.42, -77.2, 1.288],
    [-479.77, 65.58, 0.36],
    [-378.91, 471.2, 0.391],
  ]) {
    const local = b.raised(elevation(x, z));
    shaft(local, x, z, 7.129);
    luminaire(local, x, z, a, 2.686, 6.765);
  }
  corner(b, -657.94, -76.07, 1.269, "Old Post Rd");
  northStop(b, -658.41, -74.56, -0.327, 0);
  areaSign(b, -672.67, -42.08, -0.792);
  return replaced;
}
