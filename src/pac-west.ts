import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { MeshStandardMaterial, SphereGeometry } from "three";
import { textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { floorWalls } from "./plan.ts";
import { pacFrame } from "./pac.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";
import { stairs } from "./pac-stairs.ts";
import {
  north,
  south,
  hall,
  hallWall,
  courtBack,
  upper,
  hallDoors,
  hallFlights,
  squash,
} from "./pac-west-floor.ts";

const ball = new SphereGeometry(0.5, 8, 6);
const side = Math.PI / 2,
  white = 0xe8e6df,
  chalk = 0xf3f2ed,
  iron = 0x252729;
const silver = 0xa6a8a3,
  wine = 0xab2730;
const ceiling = 3.577;
const inner = -19.05;
const layer = (walls: Walls, lo: number, hi: number) =>
  floorWalls(walls.between(lo, hi), pacFrame);
const rectangle = (
  l: number,
  r: number,
  a: number,
  b: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, a],
  [r, a],
  [r, b],
  [l, b],
];

function block(
  b: Build,
  l: number,
  r: number,
  a: number,
  c: number,
  base: number,
  top: number,
  paint = white,
  material?: MeshStandardMaterial,
) {
  b.box(
    (l + r) / 2,
    (base + top) / 2,
    (a + c) / 2,
    r - l,
    top - base,
    c - a,
    paint,
    0,
    0,
    0,
    material,
  );
}
function strip(
  b: Build,
  x: number,
  y: number,
  v: number,
  w: number,
  d: number,
) {
  b.box(x, y + 0.045, v, w + 0.048, 0.092, d + 0.048, 0x8a8b85);
  b.box(x, y, v, w, 0.018, d, 0xe1e0dc, 0, 0, 0, t.daylight);
}
function fixedDoor(
  b: Build,
  x: number,
  v: number,
  y: number,
  angle: number,
  count = 1,
  w = 0.926,
) {
  const offset = (u: number, d: number): [number, number] => [
    x + u * Math.cos(angle) + d * Math.sin(angle),
    v - u * Math.sin(angle) + d * Math.cos(angle),
  ];
  const patch = (
    u: number,
    h: number,
    d: number,
    width: number,
    height: number,
    depth: number,
    colour: number,
  ) => {
    const [a, c] = offset(u, d);
    b.box(a, y + h, c, width, height, depth, colour, angle, 0, 0, t.painted);
  };
  patch(0, 1.071, 0.015, w * count + 0.103, 2.142, 0.051, iron);
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) * 0.5) * w;
    patch(u, 1.045, 0.052, w - 0.016, 2.072, 0.03, 0x434449);
    patch(u, 0.117, 0.071, w - 0.041, 0.198, 0.009, silver);
    const h = u + (i === 0 ? 1 : -1) * (w * 0.5 - 0.095);
    patch(h, 1.014, 0.078, 0.059, 0.235, 0.02, 0x292b2b);
    patch(h, 1.041, 0.114, 0.028, 0.151, 0.062, silver);
  }
}

// One stair profile supplies the lower finish, the upper soffit and
// the handrail above each of the four seven-riser flights.
function corridors(b: Build, walls: Walls) {
  const low = layer(walls, -4.126, -1.123);
  const high = layer(walls, -1.123, 2.346);
  const wall = (v: number, d: any) => {
    const [u] = pacFrame.local(d.x, d.z);
    const start = u - d.width / 2,
      end = u + d.width / 2;
    const barrier = d.single ? low : high;
    const cap = d.single ? upper - 0.261 : ceiling;
    for (const [l, r] of [
      [hallWall, start],
      [end, inner],
    ]) {
      if (r - l < 0.001) continue;
      block(b, l, r, v - 0.071, v + 0.071, d.y, cap);
      barrier.add([l, v], [r, v], 0.071);
    }
    block(b, start, end, v - 0.07, v + 0.07, d.y + 2.19, cap);
    const sign = v > 0 ? -1 : 1;
    b.box(hall, d.y + 2.413, v + sign * 0.103, 1.169, 0.247, 0.07, iron);
    b.sign(
      hall,
      d.y + 2.413,
      v + sign * 0.141,
      1.144,
      0.218,
      sign < 0 ? Math.PI : 0,
      v > 0 ? "WEST" : "NORTH",
      "#232423",
      "#ffda68",
    );
    b.sign(
      hall,
      d.y + 2.413,
      v - sign * 0.073,
      1.286,
      0.22,
      sign > 0 ? Math.PI : 0,
      d.single ? "SQUASH COURTS" : "SQUASH GALLERY",
    );
  };
  for (const door of hallDoors) wall(pacFrame.local(door.x, door.z)[1], door);
  for (const [lev, flights] of hallFlights.entries()) {
    const [a, c] = flights;
    const y = a.high;
    for (const [l, r, h] of [
      [north, a.at(0, 0)[1], y],
      [a.at(a.run, 0)[1], c.at(c.run, 0)[1], a.low],
      [c.at(0, 0)[1], south, y],
    ]) {
      b.floor(rectangle(hallWall, inner, l, r), h, t.terrazzo);
      if (lev) block(b, hallWall, inner, l, r, h - 0.261, h - 0.005, 0xe1dfd8);
      block(b, inner - 0.148, inner - 0.129, l, r, h + 0.006, h + 0.132, iron);
    }
    for (const f of flights) {
      const z = f.at(0, 0)[1],
        end = f.at(f.run, 0)[1];
      // The stair builder expects an ascent.
      const run = {
        ...f,
        at: (u: number, v: number) => f.at(f.run - u, -v),
        surface: (u: number) => f.surface(f.run - u),
        angle: f.angle + Math.PI,
      };
      stairs(b, run, 0xa4a3a1, iron);
      const x = inner - 0.252;
      for (const t of [0.08, 0.502, 0.918]) {
        const v = z + (end - z) * t;
        b.tube(
          [inner - 0.1, f.surface(t * f.run) + 0.852, v],
          [x, f.surface(t * f.run) + 0.928, v],
          0.033,
          iron,
        );
      }
      const lo = z < end ? 1 : -1;
      b.tube([x, y + 0.928, z - 0.258 * lo], [x, y + 0.928, z], 0.046, silver);
      b.tube([x, y + 0.928, z], [x, f.low + 0.928, end], 0.046, silver);
      b.tube(
        [x, f.low + 0.928, end],
        [x, f.low + 0.928, end + 0.241 * lo],
        0.046,
        silver,
      );
    }
  }
  // The wall to the court is in the arena export. Its high windows open
  // onto 2806. Close the few returns beyond the ends of that export.
  for (const [a, c] of [
    [north, -16.878],
    [17.479, south],
  ]) {
    block(b, inner - 0.075, inner + 0.071, a, c, courtLevel, ceiling);
    low.add([inner, a], [inner, c], 0.071);
    high.add([inner, a], [inner, c], 0.071);
  }
  // The court starts at the main lower floor. A short plinth keeps
  // its foundation closed where 1809 drops below it between the stairs.
  block(
    b,
    inner - 0.103,
    inner + 0.052,
    -6.959,
    10.94,
    squash[1].y - 0.034,
    courtLevel - 0.04,
    0x99958c,
  );
  high.add([hallWall, north], [hallWall, south]);
  let from = north;
  for (const room of squash) {
    const half = room.entry.width / 2;
    low.add([hallWall, from], [hallWall, room.v - half]);
    from = room.v + half;
  }
  low.add([hallWall, from], [hallWall, south]);
  // Wall shared by the gallery and the viewing rooms. The four inset
  // windows are clear from the rear edge of the upper corridor.
  let last = north;
  for (const room of squash) {
    const a = room.sideDoor ? room.start - 1.173 : room.start;
    block(b, courtBack, hallWall, last, a, squash[1].y, ceiling);
    const y = room.y,
      v = room.v;
    const sill = y + 4.041;
    const opening = room.entry.width / 2;
    block(b, courtBack, hallWall, a, v - opening, y, sill);
    block(b, courtBack, hallWall, v + opening, room.end, y, sill);
    block(b, courtBack, hallWall, v - opening, v + opening, y + 2.19, sill);
    b.floor(
      rectangle(courtBack, hallWall, v - opening, v + opening),
      y,
      t.terrazzo,
    );
    const span = room.end - a;
    const n = room.sideDoor ? 6 : 4;
    block(
      b,
      courtBack - 0.028,
      hallWall + 0.019,
      a,
      room.end,
      sill - 0.016,
      sill + 0.063,
      0x858583,
      t.zinc,
    );
    block(b, courtBack, hallWall, a, room.end, ceiling - 0.105, ceiling, iron);
    for (let i = 0; i <= n; i++) {
      const z = a + (i * span) / n;
      b.box(
        hallWall - 0.046,
        (sill + ceiling) / 2,
        z,
        0.094,
        ceiling - sill - 0.014,
        0.045,
        0x484b49,
      );
    }
    pane(
      b,
      hallWall - 0.054,
      (sill + ceiling - 0.042) / 2,
      (room.end + a) / 2,
      span,
      ceiling - sill - 0.141,
      t.insideGlass,
      0xffffff,
      side,
    );
    const width = 1.033;
    block(
      b,
      hallWall,
      hallWall + 0.027,
      v - width / 2,
      v + width / 2,
      y + 2.281,
      y + 2.51,
      iron,
    );
    b.sign(
      hallWall + 0.029,
      y + 2.395,
      v,
      width - 0.01,
      0.212,
      side,
      "SQUASH  " + room.id,
    );
    last = room.end;
  }
  block(b, courtBack, hallWall, last, south, squash[1].y, ceiling);
  // The closed end rooms and the south service pair follow the surveys.
  for (const [v, y, id, leaves] of [
    [-13.804, courtLevel, "1016", 1],
    [14.985, courtLevel, "1008", 1],
    [-14.423, upper, "2012", 2],
    [15.027, upper, "2912", 1],
  ] as [number, number, string, number][]) {
    fixedDoor(b, hallWall, v, y, side, leaves, 0.884);
    b.sign(hallWall + 0.044, y + 2.302, v, 0.431, 0.174, side, id);
  }
  // Existing angular vestibules terminate at four different stations.
  // The short return after each one runs into the west door jamb.
  for (const [v, lo, hi] of [
    [north, -21.112, -21.121],
    [south, -21.157, -21.036],
  ]) {
    for (const y of [courtLevel, upper]) {
      const end = y === courtLevel ? lo : hi;
      const top = y === courtLevel ? upper - 0.26 : ceiling;
      block(b, end, hallWall, v - 0.067, v + 0.067, y, top);
      block(b, -29.71, end, v - 0.066, v + 0.066, y + 2.789, top);
      layer(walls, y - 0.49, y + 2.62).add([end, v], [hallWall, v]);
    }
  }
  fixedDoor(b, -26.008, south + 0.067, upper, 0, 2);
  fixedDoor(b, -27.224, south + 0.067, courtLevel, 0);
  fixedDoor(b, -28.65, south + 0.067, courtLevel, 0);
  for (const v of [
    -14.595, -10.874, -7.862, -3.359, 0.571, 4.303, 7.941, 11.765, 15.33,
  ]) {
    strip(b, hall, ceiling - 0.113, v, 0.203, 1.314);
    strip(b, hall, (v > -4 && v < 8 ? -0.458 : upper) - 0.389, v, 0.205, 1.307);
  }
}

// Each international court has four fixed glass plates, stiffened by
// three perpendicular fins. The route to the white leaf runs behind
// the side wall. The floor on the spectator side remains clear.
export interface Low {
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

function viewingRoom(b: Build, c: any, low: Low, finish: MeshStandardMaterial) {
  const { y, back, start, end, v, width } = c;
  const wall = start - 1.173;
  const passage = back - 1.927;
  const h = 2.132;
  b.floor(
    [
      [courtBack, end],
      [back, end],
      [back, start],
      [passage, start],
      [passage, wall],
      [courtBack, wall],
    ],
    y,
    finish,
  );
  pane(b, back, y + h / 2, v, width, h, t.insideGlass, 0xffffff, side);
  for (const height of [0.008, h - 0.008])
    b.box(back, y + height, v, 0.017, 0.012, width, 0x708982);
  for (let i = 1; i < 4; i++) {
    const z = start + (i * width) / 4;
    pane(b, back + 0.141, y + h / 2, z, 0.282, h, t.insideGlass);
    b.box(back + 0.009, y + h / 2, z, 0.013, h, 0.012, 0x58726e);
    b.box(
      back + 0.135,
      y + 0.009,
      z,
      0.334,
      0.018,
      0.131,
      silver,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(back + 0.026, y + h - 0.093, z, 0.076, 0.064, 0.064, 0x484a48);
  }
  for (const z of [start + 0.039, end - 0.039])
    for (const h of [0.411, 2.032])
      b.box(
        back + 0.001,
        y + h,
        z,
        0.065,
        0.062,
        0.099,
        silver,
        0,
        0,
        0,
        t.zinc,
      );
  low.add([back, start], [back, end], 0.019);
  for (let i = 1; i < 4; i++) {
    const z = start + (i * width) / 4;
    low.add([back, z], [back + 0.271, z], 0.008);
  }
  block(b, passage, courtBack, wall - 0.101, wall, y, ceiling);
  block(b, passage - 0.128, passage, wall, start - 0.121, y, ceiling);
  low.add([passage, wall], [courtBack, wall]);
  low.add([passage, wall], [passage, start]);
  low.add([back, end], [courtBack, end]);
  block(b, back, courtBack, end, end + 0.106, y, ceiling);
  // Dark wooden record boards on the solid side, opposite the entry.
  for (const [i, u] of [-24.33, -23.566, -22.824].entries()) {
    const height = i === 2 ? 0.239 : 0.73;
    const centre = y + 1.618;
    b.box(
      u,
      centre,
      end - 0.032,
      0.511,
      height,
      0.064,
      i === 2 ? 0x876131 : 0x55382c,
    );
    b.box(u, centre + height * 0.3, end - 0.069, 0.357, 0.029, 0.01, 0xc19e62);
    for (let j = 0; j < (i === 2 ? 3 : 11); j++) {
      b.box(
        u,
        centre + height * 0.185 - 0.036 * j,
        end - 0.069,
        0.218 - ((j + i) % 4) * 0.026,
        0.012,
        0.01,
        0xbba46e,
      );
    }
  }
}

export interface LowParts {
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

function playingCourt(
  b: Build,
  low: LowParts,
  c: any,
  maple: MeshStandardMaterial,
  finish: MeshStandardMaterial,
) {
  const { front, back, start, end, width, v, y, sideDoor } = c;
  b.floor(rectangle(front, back, start, end), y, maple);
  block(b, front - 0.123, front, start, end, y, ceiling, chalk);
  block(b, front, back, end, end + 0.118, y, ceiling, chalk);
  low.add([front, start], [front, end]);
  low.add([front, end], [back, end]);
  if (sideDoor) {
    const u = pacFrame.local(sideDoor.x, sideDoor.z)[0];
    const l = u - sideDoor.width / 2,
      r = u + sideDoor.width / 2;
    for (const [a, c] of [
      [front, l],
      [r, back],
    ]) {
      block(b, a, c, start - 0.122, start, y, ceiling, chalk);
      low.add([a, start], [c, start]);
    }
    block(b, l, r, start - 0.122, start, y + 2.19, ceiling, chalk);
    viewingRoom(b, c, low, finish);
  } else {
    block(b, front, back, start - 0.122, start, y, ceiling, chalk);
    low.add([front, start], [back, start]);
  }
  // The tin, service line and out line run across the full front wall.
  // The back service boxes and the short line meet without overlap.
  const outside = sideDoor ? 4.57 : 4.876;
  const rear = sideDoor ? 2.13 : 2.134;
  const mark = (l: number, r: number, a: number, c: number) =>
    block(b, l, r, a, c, y + 0.001, y + 0.004, wine);
  const short = back - (sideDoor ? 4.26 : 4.267);
  const service = sideDoor ? 1.6 : 1.372;
  mark(short - 0.025, short + 0.025, start, end);
  mark(short + 0.025, back, v - 0.025, v + 0.025);
  for (const [z, s] of [
    [start, 1],
    [end, -1],
  ]) {
    const outsideZ = z + service * s;
    mark(
      short + 0.025,
      short + service - 0.025,
      outsideZ - 0.025,
      outsideZ + 0.025,
    );
    mark(
      short + service - 0.025,
      short + service + 0.025,
      Math.min(z, outsideZ - 0.025),
      Math.max(z, outsideZ + 0.025),
    );
    const angle = Math.atan((rear - outside) / (back - front));
    b.box(
      (front + back) / 2,
      y + (outside + rear) / 2,
      z + 0.004 * s,
      Math.hypot(back - front, outside - rear),
      0.049,
      0.006,
      wine,
      0,
      0,
      angle,
    );
  }
  block(
    b,
    front,
    front + 0.012,
    start,
    end,
    y + 0.001,
    y + 0.454,
    0xe7e7de,
    t.painted,
  );
  for (const h of [0.48, 1.78, outside])
    block(
      b,
      front,
      front + 0.009,
      start,
      end,
      y + h - 0.025,
      y + h + 0.025,
      wine,
    );
  if (!sideDoor)
    block(
      b,
      back - 0.008,
      back,
      start,
      end,
      y + rear - 0.016,
      y + rear + 0.017,
      wine,
    );
  // Retain a continuous floor for 3003 above the four courts.
  for (const u of [front + 1.463, front + 4.874, front + 8.28])
    for (const z of [v - 1.51, v + 1.51])
      strip(b, u, ceiling - 0.118, z, 1.746, 0.215);
  if (sideDoor) strip(b, -22.714, ceiling - 0.13, v, 0.226, 1.92);
}

export function westInterior(b: Build, walls: Walls) {
  const maple = t.wood.clone();
  maple.color.setRGB(2.109, 2.14, 2.245);
  maple.roughness = 0.421;
  maple.roughnessMap = null;
  maple.normalScale.setScalar(0.146);
  const finish = t.terrazzo.clone();
  finish.color.setRGB(5.124, 5.302, 4.982);
  finish.normalScale.setScalar(0.045);
  const low = layer(walls, -4.203, -1.123);
  corridors(b, walls);
  for (const room of squash) playingCourt(b, low, room, maple, finish);
  activity(b, walls, finish);
}

// View of the club set-up, along the line of tables. The two tops
// meet at the net and fold onto independent caster rails.
export interface Layer {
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

function matchTable(
  b: Build,
  layer: Layer,
  x: number,
  v: number,
  index: number,
  mesh: MeshStandardMaterial,
) {
  const y = galleryLevel;
  const paint = index % 3 === 1 ? silver : 0x902929;
  const top = [0x445960, 0x51657a, 0x464c5a][index % 3];
  const box = (
    x0: number,
    h: number,
    z: number,
    w: number,
    t: number,
    d: number,
    colour: number,
  ) => b.box(x + x0, y + h, v + z, w, t, d, colour);
  box(0, 0.74, 0, 2.74, 0.04, 1.525, top);
  box(0, 0.763, 0, 2.701, 0.004, 0.006, white);
  for (const s of [-1, 1]) {
    box(1.36 * s, 0.763, 0, 0.02, 0.004, 1.525, white);
    box(0, 0.763, 0.7525 * s, 2.7, 0.004, 0.02, white);
    box(0, 0.686, s * 0.725, 2.628, 0.068, 0.064, iron);
    box(0, 0.765, s * 0.835, 0.023, 0.287, 0.031, iron);
    box(0, 0.694, s * 0.812, 0.037, 0.027, 0.137, silver);
    box(0.36 * s, 0.126, 0, 0.052, 0.063, 1.223, paint);
    for (const z of [-0.561, 0.561]) {
      box(s * 1.094, 0.362, z, 0.06, 0.715, 0.054, paint);
      box(s * 1.094, 0.021, z, 0.071, 0.042, 0.062, iron);
      box(s * 0.36, 0.412, z, 0.05, 0.525, 0.052, paint);
      b.pole(x + s * 0.36, y + 0.056, v + z, 0.104, 0.051, iron, 0, side);
      b.box(
        x + s * 0.663,
        y + 0.392,
        v + z,
        0.824,
        0.034,
        0.031,
        paint,
        0,
        0,
        s * 0.682,
      );
    }
    box(s * 1.094, 0.339, 0, 0.039, 0.04, 1.108, paint);
    box(s * 0.86, 0.459, 0, 0.552, 0.048, 0.043, iron);
  }
  // The tape, stretch and clamps stand above the play surface.
  pane(b, x, y + 0.839, v, 1.671, 0.145, mesh, 0xffffff, side);
  box(0, 0.912, 0, 0.011, 0.013, 1.665, white);
  if (index === 2 || index === 5) {
    const u = index === 2 ? 1 : -1;
    b.pole(x + u, y + 0.773, v + 0.496, 0.157, 0.019, u > 0 ? wine : iron);
    b.box(
      x + 1.086 * u,
      y + 0.774,
      v + 0.431,
      0.139,
      0.016,
      0.036,
      0xcba779,
      0.654 * u,
    );
    b.shape(ball, x + 0.687 * u, y + 0.781, v + 0.389, 0.04, 0.04, 0.04, white);
  }
  b.contact(x, v, 3.184, 1.765, y + 0.012);
  layer.rect(x, v, 2.74, 1.622);
}

function activity(b: Build, walls: Walls, finish: MeshStandardMaterial) {
  const y = galleryLevel;
  const wall = layer(walls, 2.346, 11.281);
  const left = -30.55,
    right = -19.54;
  const roof = (u: number) => 9.176 + (u - left) * 0.115;
  const lid = t.stone.clone();
  lid.color.setRGB(2.214, 2.102, 1.952);
  lid.normalScale.setScalar(0.1);
  // The full-width bay behind the central pair also covers two stores.
  for (const [x, a, c] of [
    [-31, north, -7.279],
    [-35.012, -7.279, 8.59],
    [-31, 8.59, south],
  ]) {
    b.floor(rectangle(x, -19.124, a, c), ceiling, lid, [], true);
  }
  b.floor(rectangle(left, right, north, south), y, finish);
  const span = right - left;
  b.box(
    (left + right) / 2,
    roof((left + right) / 2) + 0.062,
    (north + south) / 2,
    Math.hypot(span, span * 0.115) + 0.092,
    0.127,
    south - north,
    0xd7d6d1,
    0,
    0,
    Math.atan(0.115),
  );
  block(b, left - 0.157, left, north, south, y, roof(left) + 0.136, 0xc6bfb3);
  block(b, left, left + 0.026, north, south, y, y + 0.153, iron);
  wall.add([left, north], [left, south]);
  // Casting joints beside the store doors and a black and yellow room
  // marker, visible between the final tables from the club side.
  const formed = t.pebbled.clone();
  formed.color.setRGB(1.455, 1.314, 1.243);
  formed.normalScale.setScalar(0.073);
  b.wall(
    [left + 0.005, south],
    [left + 0.005, north],
    y,
    roof(left) - y,
    formed,
  );
  for (const v of [-15.447, -10.142, -4.033, 5.362, 11.321, 15.872])
    b.box(left + 0.011, y + 2.652, v, 0.014, 5.254, 0.014, 0x928b80);
  // Closed pairs into 3002 and 3002A interrupt the poured wall.
  for (const [i, v] of [-0.504, 1.721].entries()) {
    fixedDoor(b, left + 0.013, v, y, side, 2, 0.908);
    b.sign(
      left + 0.044,
      y + 2.279,
      v,
      0.514,
      0.171,
      side,
      i ? "3002A" : "3002",
    );
  }
  for (const v of [-13.108, -7.114, 8.44, 14.206]) {
    block(
      b,
      left,
      left + 0.174,
      v - 0.13,
      v + 0.13,
      y,
      roof(left) + 0.019,
      0xafa99f,
    );
  }
  for (const [v, e] of [
    [north, -21.69],
    [south, -21.619],
  ]) {
    const sign = v === north ? 1 : -1;
    const a = v === north ? v : v - 0.14;
    block(b, left, e, a, a + 0.14, y, roof(e), 0xb6afa2);
    block(b, e, right, a, a + 0.14, y + 2.666, roof(right), 0xcfc8bd);
    wall.add([left, v], [e, v], 0.098);
    block(b, e - 0.042, e + 0.019, a - 0.026, a + 0.172, y, y + 2.691, iron);
    const u = (e + right) / 2;
    b.box(u, y + 2.516, v + 0.064 * sign, right - e, 0.298, 0.176, 0x23252a);
    b.sign(
      u,
      y + 2.516,
      v - 0.028 * sign,
      1.796,
      0.233,
      sign === 1 ? Math.PI : 0,
      "ACTIVITY AREA",
      "#23252a",
      "#ffda68",
    );
    b.sign(
      u,
      y + 2.516,
      v + 0.157 * sign,
      0.766,
      0.241,
      sign === 1 ? 0 : Math.PI,
      "EXIT",
      "#1a644b",
    );
    const u1 = sign === 1 ? left : e;
    const u2 = sign === 1 ? e : left;
    b.wall(
      [u1, v + sign * 0.144],
      [u2, v + sign * 0.144],
      y,
      roof(left) - y,
      formed,
    );
    b.box(e - 1.103, y + 1.771, v + sign * 0.186, 0.642, 0.741, 0.078, iron);
    b.sign(
      e - 1.103,
      y + 1.935,
      v + sign * 0.227,
      0.61,
      0.374,
      sign === 1 ? 0 : Math.PI,
      "3003",
      "#efbd31",
      "#242424",
    );
    b.sign(
      e - 1.103,
      y + 1.594,
      v + sign * 0.227,
      0.614,
      0.205,
      sign === 1 ? 0 : Math.PI,
      "Activity Area",
    );
    for (let k = 1; k <= 6; k++) {
      b.box(
        left + k * 1.219,
        y + 2.536,
        v + sign * 0.149,
        0.008,
        4.978,
        0.009,
        0x8e8880,
      );
    }
  }
  // The blackout backing sits immediately behind the arena banner.
  // It hangs above the rear of the west bleachers on the court side.
  block(b, right - 0.067, right, north, south, y, roof(right), 0x1b1c20);
  wall.add([right - 0.067, north], [right - 0.067, south]);
  for (let i = 0; i < 94; i++) {
    const v = north + 0.173 + ((south - north - 0.341) * i) / 93;
    b.box(
      right - 0.087,
      y + 3.129,
      v,
      0.062,
      6.222,
      0.18,
      i % 4 === 0 ? 0x272932 : 0x222329,
      0.181,
    );
  }
  // The third bay is already lit by the court model’s seven pendant
  // fixtures on u −20.21, immediately behind the movable screen.
  for (const v of [
    -15.195, -11.314, -7.437, -3.558, 0.321, 4.2, 8.079, 11.958, 15.837,
  ]) {
    b.box(
      (left + right) / 2,
      roof((left + right) / 2) - 0.102,
      v,
      span + 0.067,
      0.216,
      0.122,
      0x696769,
      0,
      0,
      Math.atan(0.115),
    );
    for (const u of [-28.825, -24.926]) {
      strip(b, u, roof(u) - 0.322, v, 0.252, 2.039);
    }
  }
  const mesh = new MeshStandardMaterial({
    color: 0x23262a,
    transparent: true,
    opacity: 0.687,
    depthWrite: false,
    side: t.insideGlass.side,
  });
  mesh.forceSinglePass = true;
  for (const [i, v] of [
    -14.274, -10.223, -6.171, -2.124, 2.593, 6.813, 11.026, 15.24,
  ].entries())
    matchTable(b, wall, -24.91, v, i, mesh);
}
