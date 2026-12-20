import type { LotPlan } from "./city-buildings.ts";
import type { Built } from "./lot-interior.ts";
import type { Walls, WallEdge } from "./motion.ts";
import * as T from "three";
import { textures as t } from "./build.ts";
import { paintOf } from "./car-mods.ts";
import { createCar } from "./car-model.ts";
import { game } from "./game.ts";
import { styleOf } from "./home-cars.ts";
import { Interior, graphite, nickel } from "./icon-interior.ts";
import { sparesOf } from "./spare-cars.ts";

const pitch = 3.4,
  side = 1.1,
  depth = 9.6,
  height = 3,
  // The room is under the house, below every other floor.
  below = 7.5,
  carZ = 1.45;

interface Stand {
  kind: string;
  x: number;
  z: number;
}
export interface Garage extends Built {
  stands: Stand[];
}

// Where everyone's garage is: one bay for each car that the player owns.
export function buildGarage(
  lot: LotPlan,
  bays: number,
  inside: string[],
  walls: Walls,
): Garage {
  const n = Math.max(2, bays),
    w = n * pitch + 2 * side,
    y = lot.datum - below;
  let cx = 0,
    cz = 0;
  for (const [x, z] of lot.ring) {
    cx += x / lot.ring.length;
    cz += z / lot.ring.length;
  }
  const b = new Interior(0.01, 0.01, 0.01);
  b.instances.clear();
  const paint = new T.MeshStandardMaterial({
      color: 0xe9e8e3,
      roughness: 0.9,
      emissive: 0x3a3833,
    }),
    floor = new T.MeshStandardMaterial({
      map: t.stone.map,
      color: 0xd6d7d8,
      roughness: 0.4,
      emissive: 0x131314,
      side: T.DoubleSide,
    });
  const l = -w / 2,
    r = w / 2,
    f = -depth / 2,
    d = depth / 2;
  const corners = [
    [l, f],
    [r, f],
    [r, d],
    [l, d],
  ];
  floor.userData.scale = 3.4;
  b.floor(corners, 0, floor);
  b.box(0, height + 0.06, 0, w + 0.4, 0.12, depth + 0.4, 0xf2f1ec);
  for (const [x, z, sx, sz] of [
    [0, f - 0.1, w + 0.4, 0.2],
    [0, d + 0.1, w + 0.4, 0.2],
    [l - 0.1, 0, 0.2, depth],
    [r + 0.1, 0, 0.2, depth],
  ]) {
    b.box(x, height / 2, z, sx, height, sz, 0xffffff, 0, 0, 0, paint);
    const lean = sx > sz ? [sx - 0.4, 0.23] : [0.23, sz];
    b.box(x, 0.07, z, lean[0], 0.14, lean[1], 0x55585c);
  }
  const bayX = (i: number) => l + side + (i + 0.5) * pitch;
  for (let i = 0; i < n; i++) {
    const x = bayX(i);
    // The sectional door behind the car.
    for (let k = 0; k < 4; k++)
      b.box(
        x,
        0.3 + k * 0.59,
        d - 0.03,
        2.7,
        0.575,
        0.05,
        0xf4f4f1,
        0,
        0,
        0,
        t.painted,
      );
    for (const s of [-1, 1])
      b.box(x + s * 1.41, 1.2, d - 0.04, 0.09, 2.4, 0.08, 0xd9d9d4);
    b.box(x, 2.43, d - 0.04, 2.91, 0.09, 0.08, 0xd9d9d4);
    b.box(x, 0.25, d - 0.07, 0.3, 0.04, 0.03, nickel, 0, 0, 0, t.zinc);
    // A light above the nose of the car and one above the door.
    for (const z of [f + 1.6, 0.4, d - 1.4]) {
      b.box(x, height - 0.03, z, 1.5, 0.06, 0.16, 0xd8d8d4);
      b.box(x, height - 0.066, z, 1.4, 0.012, 0.11, 0xffffff, 0, 0, 0, t.lit);
    }
  }
  for (let i = 0; i <= n; i++)
    b.box(l + side + i * pitch, 0.003, carZ, 0.09, 0.006, 5.2, 0xf3f3ef);

  // The door to the house and the bench beside it.
  const doorX = l + 1.5;
  b.box(doorX, 1.03, f + 0.025, 0.92, 2.06, 0.05, 0x6d7f8c, 0, 0, 0, t.painted);
  for (const s of [-1, 1])
    b.box(doorX + s * 0.51, 1.06, f + 0.03, 0.09, 2.12, 0.08, 0xf4f2ec);
  b.box(doorX, 2.12, f + 0.03, 1.11, 0.09, 0.08, 0xf4f2ec);
  b.pole(
    doorX + 0.37,
    1,
    f + 0.09,
    0.055,
    0.06,
    nickel,
    0,
    Math.PI / 2,
    0,
    t.zinc,
  );
  const benchX = r - 2.1;
  b.box(benchX, 0.9, f + 0.36, 3, 0.07, 0.68, 0xffffff, 0, 0, 0, t.wood);
  for (const s of [-1, 1])
    b.box(benchX + s * 1.1, 0.43, f + 0.36, 0.7, 0.86, 0.62, 0x9c2a22);
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++)
      b.box(
        benchX + s * 1.1,
        0.17 + k * 0.2,
        f + 0.68,
        0.6,
        0.02,
        0.03,
        nickel,
        0,
        0,
        0,
        t.zinc,
      );
  b.box(benchX, 1.62, f + 0.02, 2.8, 0.9, 0.03, graphite);
  for (const [u, h, tall] of [
    [-1.1, 1.72, 0.34],
    [-0.85, 1.7, 0.28],
    [-0.6, 1.74, 0.4],
    [0.3, 1.68, 0.3],
    [0.55, 1.71, 0.36],
    [0.95, 1.7, 0.32],
  ])
    b.box(benchX + u, h, f + 0.05, 0.05, tall, 0.02, nickel, 0, 0, 0, t.zinc);
  const tyreZ = d - 0.5;
  for (let k = 0; k < 4; k++) {
    b.pole(r - 0.5, 0.12 + k * 0.225, tyreZ, 0.66, 0.215, 0x17181a);
    b.pole(r - 0.5, 0.12 + k * 0.225, tyreZ, 0.4, 0.219, 0x8c9094);
  }
  inside.forEach((_, i) => b.contact(bayX(i), carZ, 2.9, 5.6, 0.012));
  const group = b.finish();
  group.name = "Home garage";
  group.position.set(cx, y, cz);
  group.traverse((o) => {
    if (o instanceof T.Mesh && o.material !== t.contact)
      o.castShadow = o.receiveShadow = true;
  });

  const edges: WallEdge[] = [],
    room = walls.between(y - 1, y + height + 0.5),
    wall = (x0: number, z0: number, x1: number, z1: number, high = true) =>
      edges.push(room.add([cx + x0, cz + z0], [cx + x1, cz + z1], 0.05, high));
  corners.forEach(([x0, z0], i) => {
    const [x1, z1] = corners[(i + 1) % 4];
    wall(x0, z0, x1, z1);
  });
  wall(benchX - 1.5, f + 0.7, benchX + 1.5, f + 0.7, false);
  wall(benchX - 1.5, f, benchX - 1.5, f + 0.7, false);
  wall(r - 0.5, tyreZ, r - 0.5, tyreZ + 0.1, false);

  const stands: Stand[] = [],
    cars: ReturnType<typeof createCar>[] = [];
  inside.forEach((kind, i) => {
    const sample = game.world.fleet.cars[sparesOf(kind)[0]];
    if (!sample) return;
    const style = styleOf(kind),
      x = cx + bayX(i),
      z = cz + carZ,
      car = createCar(sample.model, {
        length: sample.length,
        paint: paintOf(kind, style),
        style,
      });
    car.detail(0);
    car.update({ x, y: y + sample.clearance, z, angle: Math.PI });
    group.attach(car.root);
    cars.push(car);
    stands.push({ kind, x, z });
    const end = sample.length / 2 - 0.9;
    edges.push(room.add([x, z - end], [x, z + end], 0.93, false));
  });

  const contains = (x: number, z: number) =>
    Math.abs(x - cx) <= w / 2 && Math.abs(z - cz) <= depth / 2;
  return {
    group,
    edges,
    stands,
    contains,
    floor: (x, z, h) => (contains(x, z) && h < y + height ? y : undefined),
    door: { x: cx + doorX, z: cz + f + 0.75, y, yaw: Math.PI },
    till: null,
    dispose() {
      for (const edge of edges) walls.remove(edge);
      for (const car of cars) car.dispose();
      group.removeFromParent();
      group.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      floor.dispose();
      paint.dispose();
    },
  };
}
