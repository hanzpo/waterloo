import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { World } from "./world.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus, Point } from "./types.ts";
import type { PlanDoor } from "./plan.ts";
import { cycleReturn } from "./rock-steps.ts";
import { DoubleSide } from "three";
import { Build, textures as t } from "./build.ts";
import { breakDetail } from "./break.ts";
import { creekTime } from "./water-surface.ts";
import { furnishRoom } from "./room-detail.ts";
import { courtBenches } from "./rock-seats.ts";
import { basinWater, redPavers } from "./rock-surface.ts";
import {
  breakPool as pool,
  courtSurface,
  cycleWell,
  gardenEdges,
} from "./rock-court-grade.ts";
import { gardenPlanting, streetFurniture } from "./rock-planting.ts";

export function installBreak(world: World, loader: GLTFLoader) {
  furnishRoom(
    world,
    loader,
    breakDetail(pool.x, pool.waterY, pool.z, creekTime),
  );
}

const rect = (
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const pad = rect(pool.x - 4, pool.x + 4, pool.z - 4, pool.z + 4);

function square(b: Build, cast: MeshStandardMaterial) {
  const { x, z, halfX, halfZ, waterY, deck } = pool;
  const opening = rect(x - halfX, x + halfX, z - halfZ, z + halfZ);
  const lip = rect(x - 1.8, x + 1.8, z - 1.7, z + 1.7);
  const brick = redPavers(t.pebbled);
  b.floor(pad, deck, brick, [lip]);
  // Pavers stop at a shallow recessed concrete rebate. In particular, no
  // water, lane polygon, turf or pavement spans the opening above this.
  const returnY = deck - 0.052;
  b.floor(lip, returnY, cast, [opening]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    b.wall(lip[i], lip[j], returnY, deck - returnY, t.clay);
    b.wall(
      opening[i],
      opening[j],
      waterY - 0.18,
      returnY - waterY + 0.18,
      cast,
    );
  }
  b.face(
    opening.map(([u, v]) => [u, waterY, v]),
    basinWater(t.water),
    opening.map(([u, v]) => [u - x, v - z]),
    [0, 2, 1, 0, 3, 2],
  );
  b.walls.between(deck - 0.35, deck + 0.14).rect(x, z, 3.603, 3.403);
  b.walls.between(deck - 0.5, waterY + 1.96).add([x, z], [x, z], 0.753);
}

// The weathered planks run continuously across the two bays. Use the
// narrow strip of grain along each board for the exposed end and edge.
function plank(
  b: Build,
  material: MeshStandardMaterial,
  point: (u: number, v: number) => Point,
  half: number,
  offset: number,
  u0: number,
  v0: number,
) {
  const w = 0.053,
    h = pool.deck + 0.432;
  const corners = [
    [-half, offset - w],
    [half, offset - w],
    [half, offset + w],
    [-half, offset + w],
  ];
  const vertex = (i: number, y: number): [number, number, number] => {
    const [x, z] = point(...(corners[i] as [number, number]));
    return [x, y, z];
  };
  b.face(
    corners.map((_, i) => vertex(i, h)),
    material,
    corners.map(([u, v]) => [u0 + v, v0 + u]),
    [0, 2, 1, 0, 3, 2],
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = i % 2 === 0 ? half : w;
    b.face(
      [vertex(i, h), vertex(i, h - 0.045), vertex(j, h - 0.045), vertex(j, h)],
      material,
      [
        [u0, v0 - a],
        [u0 + 0.045, v0 - a],
        [u0 + 0.045, v0 + a],
        [u0, v0 + a],
      ],
    );
  }
}

// Sweep one continuous eight-sided galvanized rail over the timber, with
// short radiused bends, both end returns and the circular anchor collars.
export interface FrameParts {
  length: number;
  places: number;
  angle: number;
  point: (u: number, v: number) => Point;
  local: (x: number, z: number) => Point;
  door: (
    building: string,
    u: number,
    v: number,
    a: number,
    width: number,
    y: number,
    internal?: boolean,
  ) => PlanDoor;
}

function divider(
  b: Build,
  mat: MeshStandardMaterial,
  frame: FrameParts,
  u: number,
) {
  const { point, angle } = frame;
  const path = [[-0.294, 0.099, -1, 0]];
  for (let i = 0; i <= 4; i++) {
    const a = (i * Math.PI) / 8,
      c = Math.cos(a),
      s = Math.sin(a);
    path.push([-0.239 - 0.055 * c, 0.631 + 0.055 * s, -c, s]);
  }
  for (let i = 0; i <= 4; i++) {
    const a = (i * Math.PI) / 8,
      c = Math.cos(a),
      s = Math.sin(a);
    path.push([0.239 + 0.055 * s, 0.631 + 0.055 * c, s, c]);
  }
  path.push([0.294, 0.099, 1, 0]);
  const pos: number[][] = [],
    uv: number[][] = [],
    indices: number[] = [];
  for (const [i, [v, h, n, k]] of path.entries()) {
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4,
        r = 0.0175 * Math.cos(a);
      const [x, z] = point(u + 0.0175 * Math.sin(a), v + r * n);
      pos.push([x, pool.deck + h + r * k, z]);
      uv.push([j / 8, i / 11]);
      if (i) {
        const last = 8 * (i - 1) + j,
          next = 8 * (i - 1) + ((j + 1) % 8);
        indices.push(last, last + 8, next + 8, last, next + 8, next);
      }
    }
  }
  b.face(pos, mat, uv, indices);
  for (const side of [-1, 1]) {
    for (const [d, r, l] of [
      [0.228, 0.038, 0.157],
      [0.167, 0.079, 0.016],
    ]) {
      const [x, z] = point(u, d * side);
      b.pole(
        x,
        pool.deck + 0.104,
        z,
        r,
        l,
        0x979994,
        angle,
        Math.PI / 2,
        0,
        t.zinc,
      );
    }
  }
}

function benches(b: Build, cast: MeshStandardMaterial) {
  const cedar = t.wood.clone();
  cedar.name = "Break · silvered cedar";
  cedar.color.setRGB(1.292, 1.919, 2.754);
  cedar.roughness = 0.87;
  cedar.normalScale.setScalar(0.35);
  const pipe = t.zinc.clone();
  pipe.side = DoubleSide;
  pipe.color.set(0xb5b6b4);
  const H = pool.deck;
  for (const [i, frame] of courtBenches.entries()) {
    const { point, length, angle } = frame;
    const half = length / 2,
      k = half - 0.083,
      d = 0.165;
    const [x, z] = point(0, 0);
    const ring = [point(-k, -d), point(k, -d), point(k, d), point(-k, d)];
    for (let j = 0; j < 4; j++)
      b.wall(ring[j], ring[(j + 1) % 4], H - 0.102, 0.474, cast);
    b.box(x, H + 0.378, z, 2 * k, 0.015, 0.353, 0x52463b, angle);
    b.contact(x, z, length * 1.097, 0.98, H + 0.009, angle);
    const supports = [0.119 - half, 0, half - 0.119];
    for (let j = 0; j < 4; j++) {
      const offset = (j - 1.5) * 0.114;
      plank(
        b,
        cedar,
        point,
        half,
        offset,
        0.057 * j + 0.23 * i,
        0.387 * j + 0.466 * i,
      );
      for (const u of supports) {
        const [a, c] = point(u + 0.046, offset);
        b.box(
          a,
          H + 0.433,
          c,
          0.012,
          0.002,
          0.012,
          0x615b4f,
          angle,
          0,
          0,
          t.zinc,
        );
      }
    }
    for (const u of supports) divider(b, pipe, frame, u);
    b.walls
      .between(H - 0.57, H + 0.733)
      .add(point(0.205 - half, 0), point(half - 0.205, 0), 0.259, false).top =
      0.675;
  }
}

// The campus MC shell has its own higher ground floor. Follow the existing
// projecting base course down to the gravel along the two exterior faces.
// The terrain turns back to zero behind this facing, inside the wall.
function foundation(b: Build) {
  const south = -58.419;
  const perimeter = [
    [65.546, south],
    [85.435, south],
    [85.435, -61.53],
    [84.308, -61.53],
    [84.308, -67.898],
    [85.851, -67.898],
    [85.851, -68.544],
    [84.308, -68.544],
    [84.308, -73.711],
    [87.701, -73.711],
    [87.701, -73.474],
  ];
  for (let i = 1; i < perimeter.length; i++) {
    const a = perimeter[i - 1],
      c = perimeter[i];
    const base = i === 1 ? 0.005 : 0.083;
    b.wall(a, c, -2.76, 2.76 + base, t.stone);
    b.walls.between(-3.15, 0.269).add(a, c, 0.018);
  }
  for (let x = 67.581; x < 85.42; x += 2.198) {
    const bottom = courtSurface.height(x, -58.412)!;
    const y = bottom + 0.016;
    b.box(x, y / 2, south + 0.003, 0.013, -y, 0.006, 0x716c60);
  }
}

function paths(b: Build) {
  const draw = (
    ...args: (
      | [[number, number], [number, number], [number, number], [number, number]]
      | MeshStandardMaterial
      | number
      | number[][][]
      | number[][]
    )[]
  ) =>
    courtSurface.draw(
      b,
      ...(args as [
        (
          | number
          | MeshStandardMaterial
          | number[][]
          | number[][][]
          | [
              [number, number],
              [number, number],
              [number, number],
              [number, number],
            ]
        ),
        (
          | number
          | MeshStandardMaterial
          | number[][]
          | number[][][]
          | [
              [number, number],
              [number, number],
              [number, number],
              [number, number],
            ]
        ),
      ]),
    );
  // Through route between MC and the east return of the garden. The gravel
  // banks, walking surface, concrete along MC and pavers meet at shared
  // surveyed edges. The aperture for the red pad includes the entire pool.
  const gravel = t.ballast.clone();
  gravel.name = "MC · limestone chips";
  gravel.color.setRGB(4.25, 4.287, 4.074);
  gravel.userData.scale = 3.26;
  draw(rect(85.621, 98.041, -81.795, -74.141), t.path, [], 0.022);
  draw(rect(80.368, 98.041, -74.141, -70.994), t.path, [cycleWell], 0.022);
  draw(rect(80.368, 84.31, -70.994, -58.775), t.path, [], 0.022);
  draw(rect(84.31, 88.214, -70.994, -58.775), gravel, [], 0.022);
  draw(rect(88.214, 98.041, -70.994, -58.775), t.path, [], 0.022);
  draw(rect(65.546, 85.437, -58.775, -56.052), gravel, [], 0.022);
  const concrete = [
    [65.546, -56.052],
    [85.437, -56.052],
    [85.437, -58.775],
    [98.041, -58.775],
    [98.041, -53.52],
    [84.47, -53.52],
    [84.47, -45.52],
    [82.706, -45.707],
    [81.788, -46.989],
    [80.559, -49.151],
    [79.501, -50.608],
    [77.988, -51.212],
    [74.17, -51.097],
    [70.147, -50.98],
    [67.928, -50.753],
    [66.293, -49.997],
    [65.546, -49.028],
  ];
  draw(concrete, t.path, [], 0.022);
  // West fork skirts the large marked stones. The opposite footway
  // narrows as it curves past the grassy corner of Earth Sciences.
  const verge = [
    [65.546, -49.028],
    [66.293, -49.997],
    [67.928, -50.753],
    [70.147, -50.98],
    [74.17, -51.097],
    [77.988, -51.212],
    [79.501, -50.608],
    [80.559, -49.151],
    [81.788, -46.989],
    [82.706, -45.707],
    [84.47, -45.52],
    [85.604, -44.669],
    [85.812, -42.188],
    [85.617, -40.684],
    [85.102, -39.403],
    [83.978, -38.388],
    [70.254, -33.052],
    [68.573, -36.649],
    [67.064, -41.066],
    [65.546, -47.825],
  ];
  const mulch = [
    [68.211, -50.614],
    [73.347, -50.963],
    [77.934, -51.127],
    [79.419, -50.571],
    [80.478, -49.087],
    [81.731, -46.944],
    [82.595, -45.642],
    [84.363, -45.468],
    [85.539, -44.596],
    [85.707, -42.236],
    [85.506, -40.685],
    [85.011, -39.471],
    [83.957, -38.465],
    [80.298, -37.112],
    [78.456, -37.619],
    [76.253, -40.221],
    [72.777, -40.94],
    [70.411, -42.134],
    [68.104, -45.31],
    [67.485, -48.549],
  ];
  draw(verge, t.grass, [mulch], 0.022);
  draw(mulch, t.humus, [], 0.022);
  const southBed = [
    [71.326, -30.437],
    [84.497, -35.53],
    [85.345, -35.565],
    [86.012, -35.28],
    [86.407, -34.368],
    [86.425, -32.679],
    [86.11, -30.266],
    [85.04, -25.529],
  ];
  const eastLawn = [
    [89.594, -25.529],
    [90.302, -30.922],
    [90.545, -34.553],
    [91.053, -36.278],
    [92.127, -37.366],
    [93.039, -37.744],
    [95.111, -38.052],
    [98.041, -38.052],
  ];
  draw([...southBed, [74.984, -25.529]], t.grass, [], 0.022);
  draw([...eastLawn, [98.041, -25.529]], t.grass, [], 0.022);
  const interlock = [
    [92.47, -53.52],
    [98.041, -53.52],
    [98.041, -48.57],
    [97.853, -48.57],
    [97.853, -38.052],
    ...eastLawn.slice(0, -1).reverse(),
    ...southBed.slice().reverse(),
    [70.254, -33.052],
    ...verge.slice(10, 16).reverse(),
    [92.47, -45.52],
  ];
  draw(interlock, t.court, [], 0.022);
  draw(
    [
      [65.546, -47.825],
      [67.064, -41.066],
      [68.573, -36.649],
      [70.254, -33.052],
      [71.326, -30.437],
      [74.984, -25.529],
      [72.197, -25.529],
      [69.096, -31.119],
      [65.546, -29.043],
    ],
    t.path,
    [],
    0.022,
  );
  draw(
    [
      [65.546, -29.043],
      [69.096, -31.119],
      [72.197, -25.529],
      [65.546, -25.529],
    ],
    t.grass,
    [],
    0.022,
  );
  draw(rect(97.853, 98.041, -48.57, -38.052), t.road, [], 0.022);
}

export function rockCourt(b: Build, data: Campus) {
  // Remove the old generalized water polygon before the outdoor water
  // pass adds its flat sheet and perimeter. All four benches are placed here.
  data.water = data.water.filter((p) => p[0][0] !== 86.65 || p[0][1] !== -50.4);
  data.benches = data.benches.filter(
    ([x, z]) => x < 83.8 || x > 93 || z < -54 || z > -31,
  );
  paths(b);
  gardenEdges(b, t.stone);
  foundation(b);
  gardenPlanting(b, data);
  const detail = new Build(120);
  detail.walls = b.walls;
  // The two apertures through the terrain always have a backing, even
  // beyond the visibility range of the court furniture.
  const cast = t.pebbled.clone();
  cast.name = "MC · cast concrete";
  cast.color.setRGB(2.323, 2.214, 2.046);
  cast.normalScale.setScalar(0.38);
  square(b, cast);
  cycleReturn(b, cast);
  benches(detail, cast);
  streetFurniture(detail);
  const group = detail.finish();
  group.name = "Peter Russell Rock Garden · Break";
  group.userData = {
    center: group.position.clone().set(pool.x, pool.deck, pool.z),
    range: 106,
  };
  b.group.add(group);
}
