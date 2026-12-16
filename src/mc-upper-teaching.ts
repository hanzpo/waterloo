import type { RunRoom } from "./mc-room.ts";
import type { Walls } from "./motion.ts";
import type { Frame } from "./plan.ts";
import type { steppedFourth } from "./mc-four-floor.ts";
import type { World } from "./world.ts";
import { MeshStandardMaterial } from "three";
import { Build, canvas, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { fourthClasses, treadHeight } from "./mc-four-floor.ts";
import { roomSeats } from "./mc-classrooms.ts";
import {
  board,
  consoleDesk,
  deskChair,
  fixedTable,
  looseTable,
  registerClass,
  screen,
} from "./mc-teaching.ts";

const timber = 0xb39a74,
  steel = 0x5a5755,
  black = 0x333539;
const plate = (
  a: number,
  c: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [a, n],
  [c, n],
  [c, s],
  [a, s],
];
let rubber: MeshStandardMaterial;
function tiers(b: Build, r: RunRoom) {
  if (!r.breaks) return;
  if (!rubber) {
    rubber = t.broadloom.clone();
    rubber.color.setHex(0x969083);
  }
  const edge = r.width / 2;
  let base = 0;
  for (const [i, z] of r.breaks.entries()) {
    const next = r.breaks[i + 1] ?? r.depth;
    const top = base + r.rise!;
    b.box(0, base + r.rise! / 2, z + 0.011, r.width, r.rise!, 0.022, 0x736e65);
    let outline: number[][] = plate(-edge, edge, z, next);
    if (i === r.breaks.length - 1) {
      // Both back doors are set into the last tier. The three-step
      // return belongs to 4129 and stays clear between them.
      if (r.number === "4059")
        outline = [
          [-edge, z],
          [edge, z],
          [edge, next],
          [-4.294, next],
          [-4.294, 14.893],
          [-edge, 14.893],
        ];
      if (r.number === "4061")
        outline = [
          [-edge, z],
          [edge, z],
          [edge, 14.889],
          [4.294, 14.889],
          [4.294, next],
          [-edge, next],
        ];
      if (r.number === "4021")
        outline = [
          [-edge, z],
          [edge, z],
          [edge, 16.741],
          [4.11, 16.741],
          [4.11, next],
          [-edge, next],
        ];
    }
    b.floor(outline, top, rubber);
    for (const side of [-1, 1]) {
      const x = side * (edge - 0.633);
      b.box(x, top + 0.003, z + 0.025, 1.266, 0.012, 0.064, 0x473e32);
      b.box(x, top + 0.01, z + 0.046, 1.261, 0.005, 0.017, 0xc6b695);
    }
    base = top;
  }
  const l = r.number === "4059" ? -4.294 : -edge,
    h = r.number === "4061" ? 4.294 : r.number === "4021" ? 4.11 : edge;
  b.box((l + h) / 2, base / 2, r.depth - 0.011, h - l, base, 0.022, 0x928b7f);
}
function seating(b: Build, r: RunRoom) {
  const banks: { l: number; r: number; front: number; back: number }[] = [];
  for (const [z, a, c, n] of r.runs) {
    const level = treadHeight(r, z),
      width = c - a;
    if (r.loose) {
      const colour = ["4040", "4042", "4064"].includes(r.number)
        ? 0xb1a48d
        : 0xcfc8b3;
      for (let i = 0; i < n; i += 2) {
        const size = Math.min(2, n - i);
        looseTable(
          b,
          a + ((i + size * 0.5) * width) / n,
          z,
          (width * size) / n,
          colour,
        );
      }
    } else fixedTable(b.raised(level), a, c, z, n);
    // Match the continuous desk envelope where no aisle fits. Keep
    // the clipped corner runs separate from the long middle rows.
    const bank = banks.find(
      (t) => t.l === a && t.r === c && z - 0.2875 - t.back < 0.522,
    );
    if (bank) bank.back = z + 0.7235;
    else banks.push({ l: a, r: c, front: z - 0.2875, back: z + 0.7235 });
    b.contact((a + c) / 2, z + 0.17, width * 1.19, 1.948, level + 0.012);
  }
  for (const { l, r: edge, front, back } of banks)
    b.walls.rect(
      (l + edge) / 2,
      (front + back) / 2,
      edge - l,
      back - front,
      false,
    );
  for (const s of roomSeats(r)) {
    const floor = s.y - r.y - 0.467;
    deskChair(b.raised(floor), s.u!, s.v!, r.loose);
  }
}
function chalkRail(b: Build, at: number, length: number) {
  b.box(at, 2.491, 0.075, length, 0.049, 0.136, 0x86857e);
  for (const s of [-1, 1])
    b.box(
      at + s * (length / 2 - 0.027),
      1.548,
      0.037,
      0.042,
      1.968,
      0.073,
      0xb4b2a9,
    );
}
function induction(b: Build) {
  // The paired screens in the student account of a MATH 135 lecture.
  board(b, -2.536, 4.981, "induction");
  board(b, 2.481, 4.995);
  chalkRail(b, -0.02, 10.22);
  screen(b, -2.678, 3.746, 0);
  screen(b, 2.229, 3.325, 1.773);
  const map = canvas(640, 328, (g, w, h) => {
    g.fillStyle = "#ebe8df";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#4b2241";
    g.fillRect(0, 0, w, 15);
    g.fillStyle = "#272329";
    g.font = "bold 28px Georgia";
    g.fillText("Introduction to induction", 46, 73);
    g.font = "20px Georgia";
    g.fillText("How much is 1 + 2 + ··· + n ?", 47, 122);
    g.font = "italic 24px Georgia";
    g.fillText("S(n) = n(n + 1) / 2", 47, 177);
    g.fillStyle = "#773e61";
    for (let i = 0; i < 5; i++)
      for (let j = 0; j <= i; j++)
        g.fillRect(w - 194 + j * 21, 86 + i * 21, 18, 18);
    g.fillStyle = "#4b2241";
    g.font = "15px sans-serif";
    g.fillText("MATH 135", 47, h - 24);
  });
  const projection = new MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0x62605b,
    roughness: 0.89,
  });
  b.face(
    [
      [0.6245, 0.9195, 0.201],
      [3.8335, 0.9195, 0.201],
      [3.8335, 2.5645, 0.201],
      [0.6245, 2.5645, 0.201],
    ],
    projection,
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  );
  consoleDesk(b, 2.721, 1.481);
}
function demonstration(b: Build, x: number, z: number) {
  b.walls.rect(x, z, 1.666, 0.675, false);
  b.box(x, 0.784, z, 1.666, 0.045, 0.675, timber);
  b.box(x, 0.57, z + 0.268, 1.591, 0.411, 0.045, 0x855f44);
  for (const side of [-1, 1]) {
    b.box(x + side * 0.719, 0.386, z, 0.047, 0.77, 0.461, steel);
    b.box(x + side * 0.719, 0.035, z, 0.081, 0.06, 0.642, black);
  }
}
function fixtures(
  b: Build,
  r:
    | {
        number: string;
        y: number;
        frame: Frame;
        width: number;
        depth: number;
        loose: boolean;
        lights: number[][];
        runs: number[][];
      }
    | (typeof steppedFourth)[number],
) {
  for (const x of r.lights[0])
    for (const z of r.lights[1]) {
      b.box(x, 3.081, z, 0.613, 0.055, 1.218, 0x96948e);
      b.box(x, 3.045, z, 0.552, 0.025, 1.157, 0xffffff, 0, 0, 0, t.lit);
    }
  if (r.depth < 5) return;
  for (const side of [-1, 1]) {
    const x = side * (r.width / 2 - 1.267);
    b.box(
      x,
      2.677,
      0.196,
      0.258,
      0.371,
      0.234,
      black,
      side * -0.218,
      0,
      side * 0.044,
    );
    for (const z of [2.186, r.depth - 2.173]) {
      b.box(side * 0.956, 3.067, z, 0.53, 0.063, 0.481, 0x76736e);
      b.box(side * 0.956, 3.033, z, 0.41, 0.053, 0.351, 0xd4d0c6);
      b.box(side * 0.956, 2.988, z, 0.244, 0.057, 0.175, 0xc3bfb7);
    }
  }
}
function writingEnd(
  b: Build,
  r:
    | {
        number: string;
        y: number;
        frame: Frame;
        width: number;
        depth: number;
        loose: boolean;
        lights: number[][];
        runs: number[][];
      }
    | (typeof steppedFourth)[number],
) {
  switch (r.number) {
    case "4021":
      induction(b);
      return;
    case "4020":
      board(b, -2.498, 4.835, "flows");
      board(b, 2.47, 5.017);
      chalkRail(b, 0.052, 10.23);
      screen(b, 2.57, 3.276, 0.671);
      screen(b, -2.293, 3.799, 0);
      consoleDesk(b, -2.789, 1.517);
      return;
    case "4059":
      board(b, -2.925, 4.269);
      board(b, 2.017, 5.59, "heap");
      screen(b, -2.469, 3.227, 1.852);
      consoleDesk(b, 2.672, 1.573);
      demonstration(b, -1.337, 1.837);
      return;
    case "4061":
      board(b, -2.601, 5.291, "basis");
      board(b, 2.585, 4.979);
      chalkRail(b, -0.154, 10.39);
      screen(b, -2.492, 3.973, 0);
      screen(b, 2.431, 3.512, 0.288);
      consoleDesk(b, -2.573, 1.487, false);
      return;
    case "4045":
      board(b, -2.632, 5.097);
      board(b, 2.416, 4.917, "calculus");
      screen(b, -2.556, 3.357, 1.862);
      consoleDesk(b, 2.758, 1.591);
      return;
    case "4040":
      board(b, -1.628, 3.405, "flows");
      board(b, 1.76, 3.284);
      screen(b, 1.781, 2.963, 0.517);
      consoleDesk(b, -1.96, 1.12, false);
      return;
    case "4041":
      board(b, -2.643, 4.99, "basis");
      board(b, 2.447, 5.113);
      screen(b, 2.687, 3.66, 0);
      consoleDesk(b, -2.732, 1.234);
      return;
    case "4042":
      board(b, -2.346, 4.49);
      board(b, 2.437, 4.863, "induction");
      screen(b, -2.19, 3.385, 1.967);
      consoleDesk(b, 2.774, 1.287, false);
      return;
    case "4044":
      board(b, 0.049, 5.633, "basis");
      demonstration(b, -1.799, 0.906);
      return;
    case "4058":
      board(b, -1.898, 3.912);
      board(b, 1.999, 3.795, "flows");
      screen(b, -2.004, 3.217, 0);
      consoleDesk(b, 1.827, 1.039, false);
      return;
    case "4060":
      board(b, -2.028, 3.69, "calculus");
      board(b, 1.797, 3.878);
      screen(b, 1.796, 3.238, 1.591);
      consoleDesk(b, -1.484, 1.038, false);
      return;
    case "4062":
      board(b, -1.775, 3.933, "induction");
      board(b, 1.916, 3.393);
      demonstration(b, 2.175, 1.061);
      return;
    case "4063":
      board(b, -1.785, 3.713, "basis");
      board(b, 2.034, 3.781);
      screen(b, 1.789, 3.057, 0.791);
      consoleDesk(b, 1.839, 1.087);
      return;
    case "4064":
      board(b, -0.68, 5.241, "calculus");
      screen(b, 1.505, 2.809, 0);
      demonstration(b, -1.248, 1.013);
  }
}

export function installFourthClasses(world: World | Build) {
  for (const r of fourthClasses) {
    const b = new Build(Infinity);
    b.walls = floorWalls(
      world.walls.between(r.y - 0.345, r.y + 1.693),
      r.frame,
    ) as Walls;
    tiers(b, r);
    seating(b, r);
    fixtures(b, r);
    writingEnd(b, r);
    registerClass(world, r, b.finish());
  }
}
