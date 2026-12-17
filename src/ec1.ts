import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { eastGrade } from "./east-grade.ts";
import { ringPaving } from "./ring-paving.ts";
import { campusFlags } from "./south-gateway.ts";
import { roomPlates } from "./room-plates.ts";
import { tile, word } from "./shop-panel.ts";
import { ec1Doors, ec1Walls } from "./ec1-floor.ts";
import { ec1Point, ec1Frame } from "./ec1-frame.ts";
import { levels } from "./ec1-plan.ts";
import { ec1Approaches } from "./ec1-approaches.ts";

function signs(b: Build) {
  const [first, second] = levels;
  for (const y of levels)
    roomPlates(
      b,
      522,
      y,
      -378,
      ec1Doors.filter((d) => d.room && d.y === y),
      0.546,
      0.18,
    );
  function sign(
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    angle: number,
    draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  ) {
    const [x, z] = ec1Point(u, v);
    b.panel(x, y, z, w, h, angle + ec1Frame.angle, draw, 512);
  }
  const front = Math.PI;
  sign(
    775,
    311.55,
    first + 3.53,
    5.55,
    0.633,
    front,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#35332f");
      word(g, "EAST CAMPUS 1", w / 2, h * 0.54, h * 0.67, w * 0.89);
    },
  );
  sign(
    775,
    311.77,
    first + 1.491,
    1.744,
    1.12,
    front,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#232326");
      word(g, "EC1", w / 2, h * 0.314, h * 0.466, w * 0.79, "#f6c641");
      word(g, "175 Columbia Street West", w / 2, h * 0.74, h * 0.13, w * 0.85);
    },
  );
  sign(
    804,
    515.71,
    first + 1.474,
    1.18,
    0.816,
    0,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#282828");
      word(g, "EC1", w / 2, h * 0.347, h * 0.48, w * 0.79, "#f6c641");
      word(g, "East Campus 1", w / 2, h * 0.747, h * 0.169, w * 0.84);
    },
  );
  for (const [y, left, right] of [
    [first, "HUMAN RESOURCES", "GAMES INSTITUTE"],
    [second, "WORK-INTEGRATED LEARNING", "ADVANCEMENT"],
  ] satisfies [number, string, string][]) {
    sign(
      775,
      347.14,
      y + 2.927,
      3.54,
      0.301,
      0,
      (g: CanvasRenderingContext2D, w: number, h: number) => {
        tile(g, w, h, "#292b2c");
        word(g, "‹  " + left, w * 0.262, h * 0.55, h * 0.476, w * 0.451);
        word(
          g,
          right + "  ›",
          w * 0.745,
          h * 0.55,
          h * 0.476,
          w * 0.456,
          "#ffcf29",
        );
      },
    );
  }
  for (const [u, v, key, type] of [
    [628, 396.96, "1004", "OHD TRAINING"],
    [547, 323.06, "1023", "HR TRAINING"],
  ] satisfies [number, number, string, string][]) {
    sign(
      u,
      v,
      first + 1.653,
      1.795,
      0.469,
      v > 350 ? front : 0,
      (g: CanvasRenderingContext2D, w: number, h: number) => {
        tile(g, w, h, "#242426");
        word(g, key, w * 0.16, h * 0.51, h * 0.49, w * 0.26, "#ffc31f");
        word(g, type, w * 0.638, h * 0.505, h * 0.316, w * 0.64);
      },
    );
  }
  sign(
    1251.69,
    406.19,
    first + 1.718,
    1.639,
    0.429,
    Math.PI / 4,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#242426");
      word(
        g,
        "THE GAMES INSTITUTE",
        w / 2,
        h * 0.353,
        h * 0.341,
        w * 0.872,
        "#ffd53a",
      );
      word(
        g,
        "PRESENTATION ROOM    1237",
        w / 2,
        h * 0.726,
        h * 0.164,
        w * 0.886,
      );
    },
  );
}

function entranceCourt(b: Build, data: Campus) {
  const p = ringPaving(b, (x, z) => eastGrade(x, z)),
    at = ec1Point;
  // Complete Lot 31 from the mapped seam to the head of the approach.
  // Leave the pedestrian strip between the two pairs of marked stalls.
  p.slab(
    [
      [526.24, -425.12],
      [557.88, -392.79],
      at(969, 105),
      at(893, 173),
      at(663, 173),
      at(584, 162),
      at(447, 94),
    ],
    t.road,
    0.006,
  );
  for (const u of [658, 699, 717, 758, 806, 847, 865, 906]) {
    p.line(at(u, -35), at(u, 40), 0.084, p.yellow, 0.029);
  }
  for (const u of [678.5, 737.5, 826.5, 885.5]) {
    p.decal(...at(u, 29), ec1Frame.angle, 1.484, 1.556, 2, 0.036);
    const [x, z] = at(u, -36),
      y = eastGrade(x, z);
    b.pole(x, y! + 0.947, z, 0.067, 1.912, 0x828481);
    b.box(x, y! + 1.843, z, 0.337, 0.462, 0.038, 0x30557b, ec1Frame.angle);
    const [l, n] = at(u - 1.91, -35.43),
      [r, s] = at(u + 1.91, -35.43);
    b.face(
      [
        [l, y! + 1.737, n],
        [r, y! + 1.737, s],
        [r, y! + 2.048, s],
        [l, y! + 2.048, n],
      ],
      p.stencil,
      [
        [0.012, 0.012],
        [0.488, 0.012],
        [0.488, 0.488],
        [0.012, 0.488],
      ],
    );
    b.walls.below(y! + 2.08).add([x, z], [x, z], 0.055);
  }
  for (const u of [699, 847]) {
    for (let v = -33; v < 28; v += 8)
      p.line(at(u + 0.92, v), at(u + 17.08, v + 10), 0.08, p.yellow, 0.029);
  }
  // Hoists lie along the raised island visible behind the striped aisles.
  const tips = [688, 741, 828].map((u, i) => {
    const [x, z] = at(u, -55),
      y = eastGrade(x, z),
      h = i === 1 ? 10.35 : 9.41;
    b.pole(x, y! + h / 2, z, 0.108, h, 0xbbc1bc, 0, 0, 0, t.zinc);
    b.pole(x, y! + 0.163, z, 0.403, 0.35, 0x888479);
    b.walls.below(y! + h).add([x, z], [x, z], 0.191);
    return [x, z, y! + h];
  });
  campusFlags(b, "EC1 • flag court", tips);
  // Bike hoops at both sides of the arcade and the low stone returns.
  const guards = b.walls.between(3.815, 5.307);
  for (const u of [676, 874]) guards.add(at(u, 192), at(u, 210), 0.164, false);
  for (const u of [717, 833]) guards.add(at(u, 264), at(u, 291), 0.479, false);
  // The court flares through the trees toward both the parking walk
  // and the glass lobby. Leave the north escape and the laneway clear.
  data.trees.push(
    [562.05, -371.32, 2, 0.755, 1.22],
    [562.34, -350.01, 0, 0.893, 0.42],
    [561.82, -341.03, 1, 0.581, 3.57],
    [552.78, -382.61, 0, 0.651, 2.47],
    [524.81, -411.65, 2, 0.814, 0.71],
    [505.41, -373.58, 0, 0.537, 1.25],
    [519.17, -365.94, 1, 0.557, 0.33],
    [525.23, -348.67, 2, 0.791, 0.86],
    [490.88, -383.13, 1, 0.63, 0.53],
  );
}

export function eastCampusOne(b: Build, data: Campus) {
  ec1Walls(b.walls);
  ec1Approaches(b, t, drape);
  entranceCourt(b, data);
  signs(b);
}
