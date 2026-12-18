import type { Player, Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import type { World } from "./world.ts";
import type { Group } from "three";
import { sealedPanel } from "./pac-faced.ts";
import { stairCorners } from "./pac-corners-floor.ts";
import { cornerFinishes, cornerRooms } from "./pac-corners.ts";
import { stairs, balustrade } from "./pac-stairs.ts";
import { eastInterior } from "./pac-interior.ts";
import { poolWalls } from "./pac-pool-floor.ts";
import { westInterior } from "./pac-west.ts";
import { fitnessRoom } from "./fitness-room.ts";
import {
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  Vector2,
} from "three";
import { Build, canvas, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { pacFrame } from "./pac.ts";
import {
  playing,
  firePairs,
  northSteps,
  ramp,
  entryBounds,
  stair,
  cabinets,
  laneU,
} from "./pac-entry.ts";
import { concourse, partyWall } from "./pac-concourse.ts";
import { turnstiles } from "./pac-turnstiles.ts";
import { arenaWalls } from "./pac-court-floor.ts";
import { heldPair } from "./pac-doors.ts";
import { pane } from "./door-joinery.ts";
import { maple } from "./door-panels.ts";

const steel = 0xb0ada8,
  chalk = 0xecebe3,
  black = 0x252527,
  graphite = 0x373535;
const side = Math.PI / 2;
const [right, outer, inner, left] = entryBounds;
// Real module sizes keep the ceramic courses in line through the returns.
// A bevel in the normal map gives each tile a lip without separate meshes.
function tile(black: boolean, dark = false) {
  const sample = (normal: boolean) => {
    const map = canvas(256, 256, (g, w, h) => {
      g.fillStyle = normal
        ? "#8080ff"
        : dark
          ? "#cac0a6"
          : black
            ? "#aa9c8b"
            : "#96897a";
      g.fillRect(0, 0, w, h);
      const rise = black ? h / 4 : h;
      const ink = dark
        ? ["#1a1919", "#1c1b1a", "#201f1e", "#1b1a18"]
        : ["#2a292b", "#2d2b2a", "#2a2829", "#272728"];
      for (let i = 0; i < h; i += rise) {
        g.fillStyle = normal ? "#8080ff" : black ? ink[i / rise] : "#e6e0d4";
        g.fillRect(0.94, i + 0.95, w - 1.88, rise - 1.9);
        if (normal) {
          g.fillStyle = "#5990f4";
          g.fillRect(1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#ac86f3";
          g.fillRect(w - 2.1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#80b0f1";
          g.fillRect(1, i + 1, w - 2, 1.1);
          g.fillStyle = "#8051f6";
          g.fillRect(1, i + rise - 2.1, w - 2, 1.1);
        }
      }
    });
    if (normal) map.colorSpace = NoColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    return map;
  };
  const material = new MeshStandardMaterial({
    map: sample(false),
    normalMap: sample(true),
    normalScale: new Vector2(0.53, 0.53),
    roughness: black ? 0.27 : 0.43,
  });
  material.userData.scale = 0.608;
  return material;
}

function approach(b: Build, white: MeshStandardMaterial) {
  for (const [f, v, w] of [
    [northSteps, right, outer],
    [stair, inner, left],
  ] satisfies [Flight, number, number][]) {
    const top = f.at(f.run, 0)[0];
    const toe = f.at(0, 0)[0];
    b.floor(
      [
        [37.91, v],
        [top, v],
        [top, w],
        [37.91, w],
      ],
      playing,
      white,
    );
    stairs(b, f, 0xe9e7e2, 0x8b8374);
    b.box(
      top - 0.401,
      playing + 0.002,
      (v + w) / 2,
      0.53,
      0.004,
      w - v - 0.025,
      0xb2aa9b,
      0,
      0,
      0,
      t.painted,
    );
    for (const line of [v + 0.063, w - 0.063]) {
      const dz = (v + w) / 2 - line;
      balustrade(b, f, dz);
      b.walls.add([toe + 0.151, line], [top - 0.274, line], 0.032, false);
    }
  }
  balustrade(b, stair, 0);
  b.walls.add([52.01, -27.865], [50.264, -27.865], 0.033, false);
  b.floor(
    [
      [37.91, outer],
      [44.902, outer],
      [44.902, inner],
      [37.91, inner],
    ],
    playing,
    white,
  );
  const four = [
    [44.902, outer],
    [44.902, inner],
    [52.732, inner],
    [52.732, outer],
  ];
  b.face(
    four.map(([u, v]) => [u, u < 45 ? playing : 0.052, v]),
    t.slateTile,
    four,
  );
  for (const [v, f, s] of [
    [outer, northSteps, -1],
    [inner, stair, 1],
  ] satisfies [number, Flight, number][]) {
    const inset = v + s * 0.017;
    const foot = f.at(0, 0)[0];
    const top = f.at(f.run, 0)[0];
    const at = (u: number) => ramp.surface(52.732 - u);
    const fill = (a: number, c: number, y: number) => {
      const shape = [
        [a, at(a) - 0.009, v],
        [c, at(c) - 0.009, v],
        [c, y, inset],
        [a, y, inset],
      ];
      b.face(
        shape,
        white,
        shape.map(([x, y]) => [x, y]),
      );
    };
    fill(44.902, top, playing);
    for (let i = 0; i < 4; i++) {
      const a = top + (i * f.run) / 4;
      fill(a, a + f.run / 4, playing - i * 0.16);
    }
    fill(foot, 52.732, 0.052);
    balustrade(b, ramp, -s * (ramp.width / 2 - 0.039));
    b.walls.add([44.722, v], [52.826, v], 0.036, false);
  }
}
function blade(
  b: Build,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  angle: number,
  label: string,
  align: CanvasTextAlign = "center",
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  b.box(u, y, v, w, h, 0.043, black, angle);
  b.box(u, y - h / 2 + 0.009, v, w, 0.021, 0.046, 0xffd751, angle);
  b.panel(
    u + 0.024 * s,
    y + 0.005,
    v + 0.024 * c,
    w - 0.015,
    h - 0.044,
    angle,
    (g, w, h) => {
      g.fillStyle = "#ffe29c";
      g.font =
        "600 " + Math.round(h * (label.length > 24 ? 0.35 : 0.47)) + "px Arial";
      g.textBaseline = "middle";
      g.textAlign = align;
      g.fillText(label, align === "left" ? w * 0.05 : w / 2, h / 2, w * 0.917);
    },
  );
}

function canopy(b: Build) {
  const m = maple();
  // Baffle run and stepped front track the two actual stair widths.
  b.box(43.735, 3.659, -29.519, 11.72, 0.272, 6.916, 0x624330);
  for (let i = 0; i < 57; i++) {
    const v = right + 0.055 + 0.12 * i;
    const end = v < outer ? 49.829 : 51.776;
    b.box(
      (end + 37.921) / 2,
      3.453,
      v,
      end - 37.921,
      0.142,
      0.087,
      0xdba165,
      0,
      0,
      0,
      m,
    );
    if (end > 50)
      b.box((49.619 + end) / 2, 3.654, v, end - 49.619, 0.255, 0.113, 0x72553b);
  }
  for (const u of [39.55, 42.19, 44.824, 47.464, 50.104]) {
    const v1 = u < 50 ? right : outer;
    for (let i = 0; i < 2; i++) {
      const z = v1 + (left - v1) * (0.25 + 0.5 * i);
      b.box(u, 3.372, z, 0.081, 0.058, (left - v1) * 0.45, 0xe5e5e0);
      b.box(
        u,
        3.341,
        z,
        0.054,
        0.014,
        (left - v1) * 0.45 - 0.071,
        0xfffaf1,
        0,
        0,
        0,
        t.lit,
      );
    }
  }
  b.box(50.73, 3.642, -28.348, 2.321, 0.196, 4.494, chalk);
  b.box(51.793, 3.628, -28.349, 0.215, 0.449, 4.522, chalk);
  b.box(49.862, 3.626, -31.977, 0.219, 0.48, 1.989, chalk);
  blade(b, 51.907, 3.273, -28.551, 3.227, 0.345, side, "PAC", "left");
  blade(b, 51.665, 3.272, -28.551, 3.227, 0.345, -side, "←  SLC");
  blade(
    b,
    45.075,
    3.035,
    -26.167,
    3.614,
    0.48,
    Math.PI,
    "Athletics & Recreation Service Desk",
  );
}

function reception(b: Build, blackTile: MeshStandardMaterial) {
  // 2101. Low end between the pier and the first of the casework bays.
  b.box(42.981, 3.455, -24.659, 9.103, 0.281, 2.929, chalk);
  b.box(43.02, 1.093, -25.738, 9.003, 0.804, 0.705, chalk);
  b.box(
    43.02,
    1.518,
    -25.617,
    9.052,
    0.054,
    0.996,
    0xf9f6ed,
    0,
    0,
    0,
    t.painted,
  );
  b.box(43.908, 1.632, -25.981, 6.953, 0.221, 0.318, chalk);
  b.box(
    43.908,
    1.747,
    -25.996,
    6.971,
    0.033,
    0.336,
    0xfaf7f2,
    0,
    0,
    0,
    t.painted,
  );
  b.box(43.048, 0.747, -26.092, 8.914, 0.107, 0.022, 0xc1bbb2, 0, 0, 0, t.zinc);
  b.walls.rect(42.989, -25.701, 9.04, 0.831, false);
  // Staff-only 2101A is printed directly onto the sealed tile wall.
  b.wall([47.503, -23.377], [38.524, -23.377], playing, 2.762, blackTile);
  b.wall([38.537, -23.377], [38.537, -25.701], playing, 2.762, blackTile);
  b.wall([47.495, -25.701], [47.495, -23.377], playing, 2.762, blackTile);
  sealedPanel(b, 43.095, -23.377, playing, Math.PI, "2101A", 1.278, 2.196, 0);
  b.floor(
    [
      [38.51, -26.09],
      [47.495, -26.09],
      [47.495, -23.375],
      [38.51, -23.375],
    ],
    playing,
    t.slateTile,
  );
  b.box(47.582, 2.091, -24.696, 0.158, 2.793, 2.799, black);
  b.walls.add([47.582, -23.224], [47.582, -26.095]);
  b.pole(42.136, 2.042, -26.505, 0.685, 2.7, 0xcac6bb);
  b.walls.add([42.136, -26.505], [42.136, -26.505], 0.342);
  b.walls.add([38.459, -26.094], [38.459, -23.224]);
  b.box(38.406, 2.105, -24.698, 0.238, 2.861, 3.016, black);
  b.box(45.841, 2.342, -23.442, 1.285, 0.729, 0.099, black);
  b.panel(45.841, 2.34, -23.497, 1.234, 0.672, Math.PI, (g, w, h) => {
    g.fillStyle = "#0d111b";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffce39";
    g.fillRect(12, 18, 12, 33);
    g.font = "bold 21px Arial";
    g.fillText("WARRIOR RECREATION    /    PAC", 36, 43);
    for (const [i, text] of [
      "Warrior Zone",
      "Fitness Centre",
      "Main Gym  +  Pool",
    ].entries()) {
      const y = 94 + i * 60;
      if (i === 1) {
        g.fillStyle = "#276bba";
        g.fillRect(19, y - 34, w - 38, 47);
      }
      g.font = "bold 23px Arial";
      g.fillStyle = "#f1f1f4";
      g.fillText(text, 32, y);
      g.fillText("0" + (3 - i), w - 72, y);
    }
  });
  // The black-tiled wall stops at the kiosk. A full-height opening
  // beside the short stair looks through the glass guard into SLC.
  b.wall([37.928, right], [46.925, right], playing, 2.883, blackTile);
  b.box(42.42, 1.64, -33.04, 9.008, 3.267, 0.208, chalk);
  b.box(48.367, 0.334, -33.074, 2.886, 0.655, 0.283, chalk);
  b.box(48.367, 0.684, -33.066, 2.886, 0.081, 0.301, black);
  b.box(48.367, 1.778, -33.032, 2.886, 0.079, 0.104, black);
  for (const u of [46.948, 48.372, 49.789]) {
    b.box(u, 1.221, -33.033, 0.035, 1.082, 0.057, graphite);
  }
  for (const u of [47.66, 49.08])
    pane(b, u, 1.216, -33.033, 1.389, 1.059, t.insideGlass, 0xffffff, 0);
  b.box(48.367, 3.377, -33.124, 2.916, 0.913, 0.401, chalk);
  b.box(50.115, 1.951, -33.147, 0.579, 3.817, 0.43, graphite);
  b.wall([49.813, right], [50.416, right], 0.052, 3.884, blackTile);
  b.wall([50.417, right], [50.417, -33.369], 0.052, 3.884, blackTile);
  b.wall([50.418, -33.369], [49.813, -33.369], 0.052, 3.884, blackTile);
  b.wall([49.813, -33.369], [49.813, right], 0.052, 3.884, blackTile);
  b.wall([46.931, right], [46.931, -33.369], 0.052, 3.767, blackTile);
  b.walls.add([37.889, right], [49.846, right]);
  b.walls.rect(50.115, -33.147, 0.581, 0.428);
  b.walls.add([37.859, left], [47.55, left]);
  for (const [v, to] of [
    [cabinets[0], right],
    [cabinets[2], cabinets[3]],
    [cabinets[4], cabinets[5]],
    [cabinets.at(-1)!, -26.529],
  ] satisfies [number, number][]) {
    b.walls.add([laneU, v], [laneU, to], 0.018, false);
    pane(
      b,
      laneU,
      playing + 0.51,
      (v + to) / 2,
      Math.abs(to - v),
      0.927,
      t.insideGlass,
      0xffffff,
      side,
    );
    b.box(
      laneU,
      playing + 0.983,
      (v + to) / 2,
      0.037,
      0.038,
      Math.abs(to - v),
      steel,
      0,
      0,
      0,
      t.zinc,
    );
  }
}
function rear(b: Build, blackTile: MeshStandardMaterial) {
  const [one, two] = firePairs;
  for (const [a, c] of [
    [right, one - 1.032],
    [one + 1.032, two - 1.032],
    [two + 1.032, left],
  ]) {
    if (c <= a) continue;
    b.box(37.91, 2.068, (a + c) / 2, 0.182, 2.768, c - a, black);
    if (a < one || a > two)
      b.wall([38.009, c], [38.009, a], playing, 2.765, blackTile);
    b.walls.add([37.91, a], [37.91, c]);
  }
  heldPair(b, one);
  heldPair(b, two);
  const mid = (one + two) / 2;
  b.box(38.01, 2.039, mid, 0.047, 2.674, 1.374, 0x565959);
  b.box(38.069, 2.839, mid, 0.108, 0.279, 0.412, 0xe5e2d9);
  b.panel(
    38.127,
    2.839,
    mid,
    0.369,
    0.238,
    side,
    (g, w, h) => {
      g.scale(w / 180, h / 115);
      g.fillStyle = "#0ca678";
      g.fillRect(0, 0, 180, 115);
      g.fillStyle = "#fffef2";
      g.fillRect(72, 16, 57, 86);
      g.beginPath();
      g.arc(86, 31, 8, 0, 2 * Math.PI);
      g.fillStyle = "#107250";
      g.fill();
      g.strokeStyle = "#107250";
      g.lineWidth = 8;
      g.lineJoin = "round";
      g.stroke(
        new Path2D(
          "M69 50 L88 43 L109 57 M96 47 L86 67 L108 77 L118 68 M86 67 L65 91",
        ),
      );
      g.fillStyle = "#fffef2";
      g.fill(new Path2D("M46 39 L27 56 L46 74 L46 62 L63 62 L63 50 L46 50 Z"));
    },
    176,
  );
  b.box(38.061, 2.487, mid, 0.086, 0.187, 0.297, 0xd8cec2);
  b.box(38.105, 2.487, mid, 0.014, 0.136, 0.256, 0x813533);
  for (const h of [2.461, 2.489])
    b.box(38.116, h, mid, 0.01, 0.008, 0.23, 0xbaa7a3);
  b.box(38.057, 2.278, mid, 0.043, 0.115, 0.067, 0xbfb8a6);
}
export function installPAC(world: World) {
  const b = new Build(Infinity);
  b.walls = floorWalls(world.walls.between(-0.475, 2.982), pacFrame) as Walls;
  const porcelain = tile(false),
    charcoal = tile(true, true);
  approach(b, porcelain);
  reception(b, charcoal);
  const ceramic = tile(true);
  ceramic.color.setRGB(11.13, 11.08, 10.064);
  ceramic.roughness = 0.446;
  concourse(b, charcoal, ceramic);
  partyWall(b);

  canopy(b);
  rear(b, charcoal);
  poolWalls(world.walls);
  eastInterior(b, world.walls, porcelain, charcoal);

  arenaWalls(world.walls);
  const lanes = turnstiles(b, b.walls);
  // Keep complete collision data from the first frame. The finishes at
  // each corner are in separate batches, so a view of SLC need not draw
  // the cellar, equipment hall or far-side stairs.
  const areas: { group: Group; x: number; z: number; r: number }[] = [];
  function place(group: Group, name: string, u: number, v: number, r: number) {
    group.name = name;
    group.position.set(-97, 0, -206);
    group.rotation.y = pacFrame.angle;
    group.visible = false;
    world.group.add(group);
    const [x, z] = pacFrame.point(u, v);
    areas.push({ group, x, z, r });
  }
  const group = b.finish();
  group.add(lanes.group);
  place(group, "PAC East", 37, -26, 54);
  const fitness = new Build(Infinity);
  fitnessRoom(fitness, world.walls);
  place(fitness.finish(), "PAC · Fitness Centre", 37, 0.37, 53);
  const west = new Build(Infinity);
  westInterior(west, world.walls);
  place(west.finish(), "PAC · Squash courts", -25, 0.4, 49);
  const finishes = cornerFinishes();
  for (const site of stairCorners) {
    const c = new Build(Infinity);
    cornerRooms(c, world.walls, site, finishes);
    const [u, v] = site.landing[0];
    place(c.finish(), "PAC · " + site.label + " stairs", u, v, 49);
  }
  function update(p: Player) {
    for (const { group, x, z, r } of areas) {
      group.visible =
        p.y < 9 &&
        (x - p.x) ** 2 + (z - p.z) ** 2 < (r + (group.visible ? 3.5 : 0)) ** 2;
    }
  }
  return { ...lanes, update, areas };
}
