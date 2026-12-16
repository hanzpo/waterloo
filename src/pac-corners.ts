import type { Flight } from "./levels.ts";
import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { MeshStandardMaterial, RepeatWrapping } from "three";
import { canvas, textures as t } from "./build.ts";
import { pacFrame } from "./pac.ts";
import { floorWalls } from "./plan.ts";
import { storey } from "./pac-interior.ts";
import { stairs, balustrade } from "./pac-stairs.ts";
import { maple } from "./door-panels.ts";
import {
  north,
  south,
  west,
  southBay,
  westBay,
  cornerDoors,
  cornerLighting,
} from "./pac-corners-floor.ts";
import { upperEast as main, eastLanding as half } from "./pac-east-floor.ts";
import { courtLevel as low, galleryLevel as high } from "./pac-court-floor.ts";

const ash = 0xd3d0c7,
  concrete = 0xbdb6ab,
  iron = 0x292927,
  aluminium = 0xbcb7ae;
const red = 0x9f392f,
  blue = 0x1a4961,
  wood = 0xdb9f54;
const side = Math.PI / 2;
const rect = (
  a: number,
  c: number,
  l: number,
  r: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [a, l],
  [c, l],
  [c, r],
  [a, r],
];
function clayTile() {
  const tex = canvas(128, 128, (g, w, h) => {
    g.fillStyle = "#a89a8e";
    g.fillRect(0, 0, w, h);
    const colours = ["#af7558", "#ba7f60", "#ac6f51", "#bd7c5e"];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = colours[(i * 3 + j + i * j) % 4];
        g.fillRect(i * 32 + 0.487, j * 32 + 0.487, 31, 31);
      }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  const tile = new MeshStandardMaterial({
    map: tex,
    roughness: 0.462,
    envMapIntensity: 0.33,
  });
  tile.userData.scale = 0.624;
  return tile;
}
export function cornerFinishes() {
  const cast = t.stone.clone();
  cast.normalScale.setScalar(0.204);
  cast.roughness = 0.823;
  cast.color.setRGB(2.699, 2.598, 2.421);
  cast.userData.scale = 3.78;
  const polish = t.tile.clone();
  polish.color.setRGB(1.899, 1.797, 1.657);
  polish.roughness = 0.374;
  polish.normalScale.setScalar(0.037);
  const ceiling = new MeshStandardMaterial({
    color: 0xeae7df,
    roughness: 0.844,
  });
  return { cast, polish, ceiling, tile: clayTile(), oak: maple() };
}

// A single flight meets a double flight at the solid angular return.
// Keep the timber handrail continuous across the break in the slope.
function concreteRail(
  b: Build,
  f: Flight,
  x: number,
  oak: MeshStandardMaterial,
) {
  const from = f.at(0, x),
    to = f.at(f.run, x);
  const length = Math.hypot(f.run, f.high - f.low);
  const pitch = Math.atan2(f.high - f.low, f.run);
  const [u, v] = f.at(f.run / 2, x);
  b.box(
    u,
    (f.low + f.high) / 2 + 0.29,
    v,
    length,
    0.976,
    0.108,
    concrete,
    f.angle,
    0,
    pitch,
  );
  b.box(
    u,
    (f.low + f.high) / 2 + 0.91,
    v,
    length + 0.046,
    0.124,
    0.159,
    wood,
    f.angle,
    0,
    pitch,
    oak,
  );
  b.line(from, f.at(-0.107, x), f.low + 0.912, 0.158, 0.112, wood, oak);
  b.line(to, f.at(f.run + 0.107, x), f.high + 0.912, 0.158, 0.112, wood, oak);
}
function landings(
  b: Build,
  walls: Walls,
  site: typeof north,
  m: ReturnType<typeof cornerFinishes>,
) {
  const dir = site === south ? 1 : -1,
    bank = site === north ? -1 : 1;
  for (const [j, f] of site.flights.entries()) {
    stairs(b, f, 0x9a958e, 0x827d76);
    const rail = floorWalls(
      walls.between(f.low - 0.304, f.high + 0.832),
      pacFrame,
    );
    for (const sign of [-1, 1]) {
      const x = (f.width * 0.5 - 0.031) * sign;
      concreteRail(b, f, x, m.oak);
      rail.add(f.at(0, x), f.at(f.run, x), 0.052);
    }
    if (j === 0) {
      balustrade(b, f, 0, iron);
      rail.add(f.at(0, 0), f.at(f.run, 0), 0.026, false);
    }
  }
  const [short, long] = site.flights.slice(1, 3),
    corners = site.landing;
  const link = (a: number[], c: number[], h: number) => {
    b.line(a, c, h + 0.298, 0.141, 1.153, concrete);
    b.line(a, c, h + 0.918, 0.168, 0.118, wood, m.oak);
    floorWalls(walls.between(h - 0.346, h + 0.807), pacFrame).add(a, c, 0.067);
  };
  link(corners[3], corners[4], half);
  link(corners[5], corners[0], half);
  const end0 = long.at(long.run, 0),
    end1 = short.at(short.run, 0);
  for (const [a, c] of [
    [[corners[1][0], end0[1]], corners[1]],
    [corners[1], corners[2]],
    [corners[2], [end1[0], corners[2][1]]],
  ]) {
    b.line(
      a,
      c,
      (main + half) / 2 - 0.148,
      0.171,
      main - half + 0.296,
      concrete,
    );
    link(a, c, main);
  }
  const first = site.flights[0];
  const gate = cornerDoors[[north, west, south].indexOf(site)];
  const [u, v] = pacFrame.local(gate.x, gate.z);
  const along = gate.angle - pacFrame.angle;
  const jamb = (x: number): [number, number] => [
    u + Math.cos(along) * x,
    v - Math.sin(along) * x,
  ];
  const a = jamb(-2.39),
    c = jamb(2.39);
  b.line(a, c, 1.783, 0.161, 4.037, concrete);
  b.line(a, c, 0.183, 0.176, 0.387, iron);
  // Faces are oriented towards the landing. The narrow directional
  // board is set in the strip immediately above the pairs.
  const [x, z] = first.at(-0.345, 0);
  b.sign(
    x,
    0.192,
    z,
    4.53,
    0.318,
    along + Math.PI,
    "Main Gym      •      Court level",
    "#222329",
    "#ffd45c",
  );
  const [lx, lz] = first.at(-0.259, 0);
  b.box(lx, 0.452, lz, 4.695, 0.075, 0.103, aluminium, along);
  b.box(lx, 0.42, lz, 4.632, 0.03, 0.121, 0xffefc9, along, 0, 0, t.lit);
  const [far, near] = site.flights.slice(3);
  for (const [f, s] of [
    [far, -dir * bank],
    [near, dir * bank],
  ] as [Flight, number][]) {
    const x = f.width * 0.5 * s;
    const p = f.at(0, x),
      q = f.at(f.run, x);
    b.face(
      [
        [p[0], main - 0.275, p[1]],
        [q[0], high - 0.275, q[1]],
        [q[0], high + 0.417, q[1]],
        [p[0], main + 0.417, p[1]],
      ],
      m.cast,
      [
        [0, 0],
        [2.87, 0],
        [2.87, 0.416],
        [0, 0.416],
      ],
    );
  }
}
function upperPassage(
  b: Build,
  walls: Walls,
  site: typeof north,
  m: ReturnType<typeof cornerFinishes>,
) {
  const { run, head } = storey(b, walls, high, 6.423, ash);
  // The three single doorways occupy successively recessed jambs.
  const tag = site === north ? "3807" : site === west ? "3806" : "3809";
  const sequence = cornerDoors.filter((d) => d.portal.startsWith(tag));
  const end = site === south ? 1 : -1;
  const outer = site === north ? -1 : 1;
  let prev!: number[], start!: number[];
  for (const d of sequence) {
    const [u, v] = pacFrame.local(d.x, d.z);
    const first = [u - (end * d.width) / 2, v],
      last = [u + (end * d.width) / 2, v];
    if (prev) run(prev, [prev[0], v], first);
    else start = first;
    head(first, last);
    prev = last;
  }
  if (site === north) {
    run([-15.852, -20.677], [-15.852, -24.067], [-17.83, -24.067], start);
    run(prev, [prev[0], -20.414], [-21.69, -19.684], [-21.69, -17.616]);
  } else if (site === west) {
    run([-15.781, 21.73], [-15.781, 24.778], [-17.97, 24.778], start);
    run(prev, [prev[0], 20.531], [-21.619, 20.531], [-21.619, 18.461]);
  } else {
    run([20.352, 21.73], [20.352, 24.757], [22.694, 24.757], start);
    run(prev, [prev[0], 20.866], [26.417, 20.565], [26.417, 18.39]);
    b.sign(
      25.16,
      6.183,
      18.489,
      1.871,
      0.274,
      0,
      "Warrior Zone",
      "#252326",
      "#f8cf48",
    );
  }
  const fl = site.flights.slice(3);
  const u = fl[0].at(0, 0)[0],
    z = fl[1].at(0, 0)[1];
  const last = fl[0].at(fl[0].run, 0)[0],
    first = fl[1].at(fl[1].run, 0)[1];
  const xs = fl[1].at(0, 0)[0] - end * (fl[1].width / 2 + 0.112);
  const zs = fl[0].at(0, 0)[1] - outer * (fl[0].width / 2 + 0.112);
  run([xs, first], [xs, z], [u, z], [u, zs], [last, zs]);
  linkGuard(b, walls, fl, end, outer);
}
function linkGuard(
  b: Build,
  walls: Walls,
  [left, right]: Flight[],
  dx: number,
  dz: number,
) {
  const [u, v] = left.at(left.run, 0),
    [x, z] = right.at(right.run, 0);
  const p = [u, v + dz * (left.width * 0.5 - 0.026)],
    q = [x + dx * (right.width * 0.5 - 0.026), z];
  b.line(p, q, high + 0.303, 0.186, 1.206, ash);
  b.line(p, q, high + 0.954, 0.207, 0.096, wood, maple());
  floorWalls(walls.between(high - 0.271, high + 1.163), pacFrame).add(
    p,
    q,
    0.075,
  );
}

interface Layer {
  add: (
    a: number[],
    b: number[],
    r?: number,
    high?: boolean,
    travel?: number,
  ) => {
    x: number;
    z: number;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  };
  rect: (x: number, z: number, w: number, d: number, high?: boolean) => void;
}

function seat(
  b: Build,
  layer: Layer,
  u: number,
  v: number,
  length: number,
  a = 0,
  paint = wood,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const at = (x: number, d: number): [number, number] => [
    u + c * x + s * d,
    v - s * x + c * d,
  ];
  for (const d of [-0.132, 0, 0.132]) {
    const [x, z] = at(0, d);
    b.box(x, low + 0.441, z, length, 0.067, 0.129, paint, a, 0, 0, maple());
  }
  for (const n of [-1, 1]) {
    const end = n * (length / 2 - 0.2);
    for (const d of [-0.141, 0.141]) {
      const [x, z] = at(end, d);
      b.box(x, low + 0.222, z, 0.055, 0.408, 0.042, iron, a);
    }
    const [x, z] = at(end, 0);
    b.box(x, low + 0.022, z, 0.079, 0.045, 0.39, iron, a);
    b.box(x, low + 0.391, z, 0.077, 0.039, 0.39, iron, a);
  }
  layer.add(at(-length * 0.498, 0), at(length * 0.498, 0), 0.169, false);
  b.contact(u, v, length + 0.748, 0.943, low + 0.009, a);
}
function drinkMachine(
  b: Build,
  layer: Layer,
  x: number,
  v: number,
  a: number,
  paint: number,
  snacks = false,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const at = (u: number, d: number): [number, number] => [
    x + c * u + s * d,
    v - s * u + c * d,
  ];
  function cabinet(
    u: number,
    h: number,
    d: number,
    w: number,
    H: number,
    D: number,
    col: number,
    mat?: MeshStandardMaterial,
  ) {
    const [l, z] = at(u, d);
    b.box(l, low + h, z, w, H, D, col, a, 0, 0, mat);
  }
  cabinet(0, 0.039, 0, 0.873, 0.078, 0.735, iron);
  cabinet(0, 1.007, 0, 0.946, 1.882, 0.819, paint, t.painted);
  cabinet(0, 0.971, 0.418, 0.927, 1.771, 0.043, 0x232428);
  cabinet(-0.078, 1.164, 0.451, 0.692, 1.217, 0.041, 0x10121c);
  cabinet(-0.076, 1.786, 0.464, 0.679, 0.029, 0.053, 0xddddff, t.daylight);
  cabinet(0.331, 1.319, 0.456, 0.092, 0.254, 0.081, 0x505052, t.painted);
  cabinet(0.333, 1.382, 0.498, 0.073, 0.044, 0.01, 0x228f9c, t.lit);
  cabinet(0.333, 1.154, 0.456, 0.097, 0.031, 0.081, aluminium, t.zinc);
  cabinet(-0.081, 0.27, 0.453, 0.653, 0.221, 0.033, 0x414144);
  cabinet(-0.08, 0.297, 0.474, 0.551, 0.107, 0.016, iron);
  const [u, z] = at(-0.078, 0.478);
  b.panel(
    u,
    low + 1.17,
    z,
    0.664,
    1.18,
    a,
    (g, w, h) => {
      g.fillStyle = "#10141e";
      g.fillRect(0, 0, w, h);
      const tints = snacks
        ? ["#dec577", "#c64634", "#ea9d36", "#819a85", "#478ec5"]
        : ["#358ea4", "#a7cad8", "#561f39", "#cf563e", "#6487a1"];
      const gap = h / 6;
      for (let row = 0; row < 6; row++) {
        const top = row * gap;
        const n = snacks ? 5 : 6;
        const shine = g.createLinearGradient(0, top, 0, top + gap);
        shine.addColorStop(0, "#759ac5");
        shine.addColorStop(1, "#0b141f");
        g.fillStyle = shine;
        g.fillRect(0, top, w, gap * 0.986);
        for (let j = 0; j < n; j++) {
          const p = ((j + 0.5) * w) / n;
          g.fillStyle = tints[(j * 3 + row) % 5];
          g.fillRect(p - 12, top + 17, 24, gap - 28);
          if (!snacks) {
            g.fillRect(p - 6, top + 8, 12, 11);
            g.fillStyle = "#d4d8dc";
            g.fillRect(p - 5, top + 6, 10, 4);
          }
          g.fillStyle = "#ecded2";
          g.fillRect(p - 8, top + gap * 0.43, 16, 6);
          g.fillStyle = "#959093";
          g.fillRect(p - 17, top + gap - 8, 34, 3);
        }
      }
    },
    192,
  );
  layer.add(at(-0.407, 0), at(0.407, 0), 0.412);
  b.contact(x, v, 1.392, 1.275, low + 0.005, a);
}

function northWalls(b: Build, walls: Walls) {
  const l = storey(b, walls, low, 0.397, concrete),
    h = storey(b, walls, main, 3.492, ash);
  // Return around the recess at 1919 up to the start of the pool hall.
  l.run(
    [-15.86, -22.207],
    [-15.86, -24.638],
    [-17.108, -24.638],
    [-17.108, -29.788],
    [-18.837, -29.788],
    [-18.837, -24.227],
    [-19.144, -24.241],
  );
  l.run(
    [-22.233, -20.825],
    [-21.623, -20.177],
    [-21.623, -19.706],
    [-27.74, -19.706],
    [-27.74, -20.967],
    [-29.785, -20.967],
    [-29.785, -17.616],
    [-21.112, -17.616],
  );
  // Vending alcove and changing-room return in the 2020 North film.
  drinkMachine(b, l.layer, -17.963, -29.263, 0, 0x3d444c);
  drinkMachine(b, l.layer, -18.278, -27.981, side, 0x29292a, true);
  drinkMachine(b, l.layer, -18.278, -26.958, side, 0x982932);
  seat(b, l.layer, -16.451, -23.648, 1.321, side);
  seat(b, l.layer, -23.778, -19.356, 3.092);
  seat(b, l.layer, -27.937, -18.016, 2.583, 0, iron);
  l.blade(-17.97, -24.87, 0, 1.448, "North");
  h.run([-17.901, -34.501], [-19.627, -34.501]);
  h.run(
    [-24.378, -34.501],
    [-24.378, -32.58],
    [-26.09, -32.58],
    [-26.09, -31.347],
    [-28.99, -31.347],
    [-28.99, -29.391],
    [-30.729, -29.391],
    [-30.729, -26.024],
    [-32.988, -26.024],
    [-32.988, -21.01],
    [-29.631, -21.01],
    [-29.631, -20.597],
  );
  h.head([-29.631, -20.59], [-27.817, -20.59]);
  h.run(
    [-27.817, -20.59],
    [-27.817, -19.686],
    [-21.693, -19.686],
    [-17.827, -23.856],
    [-17.827, -24.067],
    [-15.86, -24.067],
  );
  h.run([-15.864, -22.406], [-15.864, -24.067]);
  h.wall([-17.827, -24.067], [-17.827, -29.817]);
  h.wall([-17.827, -29.817], [-18.696, -29.817]);
  h.wall([-27.822, -20.597], [-22.231, -20.597]);
  h.run([-29.63, -20.597], [-29.63, -17.616], [-21.121, -17.616]);
  h.blade(-28.729, -20.691, Math.PI, 1.866, "Squash courts");
  // Exposed header and finned heater beside the North exterior bank.
  b.box(-18.749, 1.161, -34.266, 1.52, 0.806, 0.276, 0xbcb6ab);
  b.box(-18.749, 1.592, -34.27, 1.571, 0.059, 0.349, aluminium);
  for (let i = 0; i < 19; i++)
    b.box(-19.373 + i * 0.069, 1.388, -34.121, 0.033, 0.261, 0.01, 0x514f4b);
  b.box(-18.748, 2.145, -34.411, 1.469, 0.891, 0.047, iron);
  b.sign(
    -18.748,
    2.53,
    -34.38,
    1.417,
    0.117,
    0,
    "Drop-In and All Open Gyms",
    "#facb33",
    "#181818",
  );
  h.layer.add([-19.51, -34.24], [-17.973, -34.24], 0.15, false);
}
function southWalls(b: Build, walls: Walls) {
  const l = storey(b, walls, low, 0.391, concrete),
    h = storey(b, walls, main, 3.429, ash);
  l.run(
    [25.868, 17.99],
    [26.424, 17.99],
    [26.424, 18.704],
    [32.59, 18.704],
    [32.59, 20.537],
    [26.394, 20.537],
    [26.394, 21.146],
    [27.085, 21.55],
  );
  l.run(
    [23.667, 24.947],
    [23.353, 24.672],
    [23.353, 35.354],
    [20.517, 35.354],
    [20.517, 21.73],
    [20.016, 21.73],
  );
  l.blade(25.255, 20.033, Math.PI, 1.907, "Small Gym");
  seat(b, l.layer, 29.432, 20.196, 4.167);
  seat(b, l.layer, 20.86, 28.237, 3.063, side, iron);
  h.run(
    [20.016, 21.73],
    [20.393, 21.73],
    [20.393, 33.727],
    [23.698, 33.727],
    [23.698, 36.444],
  );
  h.wall([22.715, 24.522], [22.715, 30.95]);
  h.head([22.715, 30.95], [22.715, 33.064]);
  h.wall([22.715, 33.064], [22.715, 33.727]);
  h.run(
    [29.485, 36.444],
    [29.485, 33.701],
    [31.243, 33.701],
    [31.243, 31.981],
    [34.146, 31.981],
    [34.146, 28.949],
    [35.737, 28.949],
    [35.737, 26.947],
    [37.186, 26.947],
    [37.186, 23.839],
    [38.222, 23.839],
  );
  h.run([38.222, 21.55], [35.364, 21.55], [35.364, 20.687], [35.896, 20.687]);
  h.head([37.212, 21.695], [37.212, 23.683]);
  h.wall([37.212, 21.55], [37.212, 21.695]);
  h.wall([37.212, 23.683], [37.212, 23.839]);
  h.wall([35.896, 20.687], [35.896, 19.985]);
  h.wall([35.896, 18.611], [35.896, 18.887]);
  h.wall([35.896, 18.611], [25.811, 18.611]);
  h.blade(37.102, 22.689, -side, 1.739, "SLC  •  2509");
  h.blade(33.901, 20.549, 0, 1.976, "Fitness Centre");
  h.wall([35.364, 20.448], [34.91, 20.448]);
  h.head([34.91, 20.448], [32.892, 20.448]);
  h.run([32.892, 20.448], [26.491, 20.433], [22.645, 24.48]);
  h.wall([27.104, 21.327], [32.655, 21.327]);
  // Red lacquered frame around the event exit by the loading court.
  b.box(26.572, 3.102, 36.328, 5.88, 0.449, 0.127, red);
  b.sign(
    26.572,
    3.105,
    36.255,
    1.941,
    0.286,
    Math.PI,
    "PAC SOUTH",
    "#9e332f",
    "#fff",
  );
  b.box(37.111, 3.256, 25.397, 0.228, 0.332, 3.053, red);
}
function westWalls(b: Build, walls: Walls) {
  const l = storey(b, walls, low, 0.373, concrete),
    h = storey(b, walls, main, 3.465);
  l.run(
    [-21.157, 18.461],
    [-29.84, 18.461],
    [-29.84, 21.131],
    [-27.834, 21.131],
    [-27.834, 20.511],
    [-21.577, 20.511],
    [-21.577, 21.058],
    [-22.23, 21.565],
  );
  l.run(
    [-18.85, 24.959],
    [-18.487, 24.632],
    [-18.487, 30.819],
    [-17.02, 30.819],
    [-17.02, 35.644],
    [-15.462, 35.644],
    [-15.462, 21.73],
    [-15.213, 21.73],
  );
  seat(b, l.layer, -25.264, 20.117, 3.881);
  seat(b, l.layer, -18.091, 27.328, 2.752, side);
  h.run([-21.036, 18.461], [-29.627, 18.461], [-29.627, 21.55]);
  h.head([-29.627, 21.535], [-27.736, 21.535]);
  h.run(
    [-27.736, 21.535],
    [-27.731, 20.638],
    [-21.605, 20.638],
    [-17.966, 24.518],
  );
  h.wall([-27.732, 21.55], [-22.153, 21.55]);
  h.wall([-17.958, 24.518], [-17.958, 30.973]);
  h.head([-17.958, 30.973], [-17.958, 33.061]);
  h.wall([-17.958, 33.061], [-17.958, 33.571]);
  h.run(
    [-29.627, 21.55],
    [-32.931, 21.55],
    [-32.931, 26.446],
    [-30.421, 26.446],
    [-30.421, 29.161],
    [-28.967, 29.161],
    [-28.967, 32.106],
    [-26.512, 32.106],
    [-26.512, 33.715],
    [-24.174, 33.715],
    [-24.174, 36.464],
  );
  h.run(
    [-19.278, 36.464],
    [-19.278, 33.571],
    [-15.73, 33.571],
    [-15.73, 21.73],
    [-15.2, 21.73],
  );
  b.box(-21.968, 3.11, 36.301, 6.379, 0.442, 0.14, blue);
  b.sign(
    -22.672,
    3.112,
    36.227,
    1.843,
    0.248,
    Math.PI,
    "PAC WEST",
    "#1b475a",
    "#fff",
  );
  h.blade(-28.683, 21.64, 0, 1.82, "Squash courts");
}
function lantern(
  b: Build,
  site: typeof north,
  m: ReturnType<typeof cornerFinishes>,
) {
  const {
    flights: [, , , f, g],
  } = site;
  const [u] = f.at(0, 0),
    [, v] = g.at(0, 0);
  const [x] = f.at(f.run, 0),
    [, z] = g.at(g.run, 0);
  const dx = Math.sign(u - x),
    dz = Math.sign(v - z);
  const endU = x - 3.912 * dx,
    endV = z - 3.881 * dz;
  const bounds = (a: number, c: number): [number, number] =>
    a < c ? [a, c] : [c, a];
  // The well opens into the raised stair lantern. Close its four edge
  // returns separately so no part of the ceiling crosses the upper steps.
  const [a, c] = bounds(endU, u),
    [l, r] = bounds(endV, v);
  const h = 6.348;
  b.floor(rect(a, c, l, r), h, m.ceiling, [], true);
  for (const [p, q] of [
    [
      [u, v],
      [u, endV],
    ],
    [
      [u, v],
      [endU, v],
    ],
  ])
    b.line(p, q, 4.898, 0.136, 2.981, ash);
  for (const [w, lower, higher] of cornerLighting(site).strips) {
    b.box(
      w,
      h - 0.064,
      (lower + higher) * 0.5,
      0.136,
      0.123,
      Math.abs(lower - higher),
      aluminium,
    );
    b.box(
      w,
      h - 0.133,
      (lower + higher) * 0.5,
      0.089,
      0.018,
      Math.abs(lower - higher) - 0.041,
      0xfff7df,
      0,
      0,
      0,
      t.lit,
    );
  }
}
export function cornerRooms(
  b: Build,
  walls: Walls,
  site: typeof north,
  m: ReturnType<typeof cornerFinishes>,
) {
  b.floor(site.lobby, main, m.tile);
  b.floor(site.crosshall, main, m.tile);
  b.floor(site.landing, half, m.cast);
  b.floor(site.ground, low, m.polish);
  b.floor(site.top, high, m.polish);
  b.floor(site.ground, 0.356, m.ceiling, [], true);
  b.floor(site.crosshall, 3.484, m.ceiling, [], true);
  b.floor(site.lobby, 3.416, m.ceiling, [], true);
  for (const [p, q] of [[site.top.at(-1), site.top[0]]]) {
    if (Math.hypot(p![0] - q![0], p![1] - q![1]) < 0.06) continue;
    b.line(p!, q!, high - 0.095, 0.127, 0.178, concrete);
  }
  if (site === north) (northWalls as any)(b, walls, m);
  else {
    const hall = site === south ? southBay : westBay;
    b.floor(hall, main, m.tile);
    b.floor(hall, 3.42, m.ceiling, [], true);
    if (site === south) (southWalls as any)(b, walls, m);
    else (westWalls as any)(b, walls, m);
  }
  landings(b, walls, site, m);
  upperPassage(b, walls, site, m);
  lantern(b, site, m);
  const { lights, clean } = cornerLighting(site);
  for (const [u, v] of lights) {
    const h = 3.372;
    b.pole(u, h, v, 0.203, 0.11, iron);
    b.pole(u, h - 0.061, v, 0.173, 0.013, 0xfff8de, 0, 0, 0, t.lit);
  }
  for (const [u, v] of clean) {
    const a = Math.abs(v) > 21 ? side : 0;
    b.box(u, 0.305, v, 2.324, 0.097, 0.144, ash, a);
    b.box(u, 0.249, v, 2.231, 0.018, 0.114, 0xfef8ea, a, 0, 0, t.lit);
  }
}
