import type { Point } from "../src/types.ts";
import type { Edge } from "../src/types.ts";
import { walkBothWays } from "./walk.ts";
import { offlineWorld } from "../scripts/offline-world.ts";
import { physicsStairs } from "../src/physics-stairs.ts";
import { physicsDoors } from "../src/physics-plan.ts";
import { groundY, Player } from "../src/motion.ts";
import { arrival, byId } from "../src/places.ts";
import { modelClearance } from "./model-clearance.ts";
import { physicsLocation } from "../src/physics-floor.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { indexRoutes } from "../scripts/route-geometry.ts";
import {
  takeSeat,
  advanceSeat,
  leaveSeat,
  seatNear,
} from "../src/campus-seat.ts";
import {
  phyRooms,
  phySeats,
  pods,
  lobbySeats,
} from "../src/physics-teaching.ts";
import { physicsGrade, physicsGround } from "../src/physics-grade.ts";
import { earthGrade } from "../src/earth-grade.ts";
import { e2Grade } from "../src/e2-grade.ts";
import { courtBase } from "../src/coutts-grade.ts";

const { world, doors } = await offlineWorld({
  withBuildings: ["PHY", "E2", "EIT"],
});
const { physicsBikePoses } = await import("../src/physics-court.ts");
const testModel = modelClearance(world, [
  "PHY",
  "E2",
  "EIT",
  "PHY lobby",
  ...phyRooms.map((r) => "PHY " + r.id),
]);
function check(
  label: string,
  points: number[][] | [number, number][],
  y = -0.25,
) {
  test("PHY · " + label, () => {
    walkBothWays(world.walls, points, y, doors);
    testModel(
      [[...points[0].slice(0, 2), y], ...points.slice(1)],
      (x: number, z: number, h: number) =>
        physicsLocation(x, z, h) || (x >= 191.35 && h > 5.5),
    );
  });
}
const spawn = arrival(byId.PHY);
check("from the library to the west doors of 145", [
  [spawn.x, spawn.z],
  [144.26, 139.43],
  [144.26, 130.54, -0.25],
  [144.26, 125.99],
  [134, 125.99],
  [134, 123.1],
  [131.31, 123.1],
  [131.31, 115.201, -0.25],
]);
check("150", [
  [138, 125.99],
  [124.367, 125.99],
  [124.367, 128.941],
  [115.743, 128.941, -0.25],
]);
check("151", [
  [127.08, 126],
  [127.08, 130],
]);
check("153", [
  [145.3, 128.56],
  [140, 128.56],
]);
check("101 to 301 via both turns of the glass stair", [
  [149, 125.34],
  [153, 125.34],
  [155.08, 125.34, 1.69],
  [155.08, 130.58, 3.63],
  [153.34, 130.58],
  [153.34, 125.47, 5.57],
  [155.1, 125.47],
  [155.1, 130.85, 7.51],
  [155.1, 131.23],
  [166, 131.23, 7.51],
]);
check(
  "201 to the active learning studio",
  [
    [154.64, 131.23],
    [165.737, 131.23],
    [165.737, 116.916],
    [163.13, 116.916, 3.63],
  ],
  3.63,
);
check(
  "301 to the front door of 313",
  [
    [154.64, 131.23],
    [165.737, 131.23],
    [165.737, 133.945],
    [169.33, 133.945, 7.51],
  ],
  7.51,
);
check(
  "E2 joint, over the pedestrian lane to the ramp in Engineering 2",
  [
    [165.38, 138.4],
    [165.38, 149.38],
    [170.701, 149.38],
    [170.701, 152.135],
    [174.56, 152.135],
    [176.16, 152.721],
    [180.13, 152.721],
    [180.13, 145.165],
    [192.048, 145.165, 7.51],
    [199.783, 145.165, 5.74],
  ],
  7.51,
);
check("lower west", [
  [165.82, 139.37],
  [165.82, 149.393],
  [169.157, 149.393],
  [169.155, 152.98],
  [179.69, 152.98],
]);
check("lower east", [
  [165.82, 149.375],
  [169.806, 149.375],
  [170.642, 150.36],
  [175.811, 150.36],
  [176.623, 149.42],
  [178.74, 149.42],
  [178.74, 155.27],
]);
check("service", [
  [181.86, 83.87],
  [176.68, 83.87],
  [175.5, 84.731],
  [170.367, 84.731],
  [169.561, 83.87],
  [165.923, 83.87],
]);
check("west stairs", [
  [115.2, 132.76],
  [112.42, 132.76],
  [110.816, 132.1],
  [108.53, 132.063],
]);
for (const s of physicsStairs) {
  if (s.style) continue;
  let {
    lower: a,
    upper: b,
    turn: [l, n, r, v],
  } = s;
  let t = (u: number): [number, number] => [...a.at(u, 0)] as any,
    h = (u: number): [number, number] => [...b.at(u, 0)] as any;
  const p = [
    [...t(-0.54), s.low],
    t(a.run + 0.54),
    h(-0.54),
    [...h(b.run + 0.54), s.high],
  ];
  check("paired flights in stair " + s.name, p, s.low);
}
for (const d of physicsDoors) {
  const { x, z, y, angle } = d;
  const nx = Math.sin(angle),
    nz = Math.cos(angle);
  for (let i = 0; i < (d.banks ?? 1); i++) {
    const u = d.banks ? (d.clear + d.post) * ((i + 0.5) / d.banks - 0.5) : 0;
    const a = (v: number): [number, number] => [
      x + u * nz + v * nx,
      z - u * nx + v * nz,
    ];
    check(
      "door " + d.name + (d.banks ? " bank " + (i + 1) : ""),
      [a(-0.713), a(0.713)],
      y,
    );
  }
}

check("145 rear cross aisle and centre gangway", [
  [131.321, 117.342],
  [131.321, 115.071],
  [135.971, 115.071],
  [135.971, 104.616],
]);
check("143 to the east pair of 145", [
  [141.343, 125.995],
  [140.553, 125.995],
  [140.553, 115.075],
]);
check(
  "313 rear entry and central gangway",
  [
    [165.906, 141.83],
    [168.027, 141.83],
    [168.027, 134.451],
    [172.313, 134.451],
    [172.313, 143.182],
  ],
  7.51,
);
check(
  "cross 235 between the four pairs of pods",
  [
    [165.793, 116.906],
    [160.778, 116.906],
    [160.778, 109.39],
  ],
  3.63,
);
check("the 1002 lobby and both ends of the addition", [
  [182.577, 117.681],
  [182.577, 123.267],
  [182.91, 142.708],
  [180.057, 142.708],
  [180.057, 144.813],
  [180.057, 149.881],
]);
check(
  "walk from the east court under the offices and between the bicycle racks",
  [
    [178.736, 149.461],
    [178.736, 156.854],
    [178.363, 157.668],
    [178.363, 160.544],
    [182.058, 160.5],
  ],
);
check(
  "walking path below the E2 span",
  [
    [194.181, 136.063],
    [194.181, 150.983],
    [194.026, 160.021],
  ],
  -0.31,
);

test("Physics survey ties to EIT, E2 and RCH and covers the entire court once", () => {
  const count = Math.ceil((191.35 - 95) / 0.086);
  for (let i = 0; i <= count; i++) {
    const x = 95 + (191.35 - 95) * (i / count);
    assert.ok(
      Math.abs(physicsGrade(x, 71.117)! - earthGrade(x, 71.117)!) < 1e-7,
      x.toString(),
    );
    if (x >= 157)
      assert.ok(
        Math.abs(physicsGrade(x, 162.6)! - courtBase(x, 162.6)!) < 0.006,
        x.toString(),
      );
  }
  for (let i = 0; i <= 600; i++) {
    const z = 110.31 + ((162.6 - 110.31) * i) / 600;
    assert.ok(
      Math.abs(physicsGrade(191.35, z)! - e2Grade(191.35, z)!) < 1e-7,
      z.toString(),
    );
  }
  let area = 0;
  physicsGround(
    {
      face(p: any[], m: any, u: number, I: Edge) {
        for (let k = 0; k < I.length; k += 3) {
          const [[x, , z], [a, , b], [j, , i]] = I.slice(k, k + 3).map(
            (q) => p[q!],
          );
          const twice = (j - x) * (b - z) - (a - x) * (i - z);
          assert.ok(twice > 0, "flipped court triangle at " + [x, z]);
          area += twice / 2;
        }
      },
    },
    {},
  );
  assert.ok(
    Math.abs(area - (191.35 - 95) * (162.6 - 71.117)) < 1e-4,
    area.toString(),
  );
  for (const [x, z, , , , h] of physicsBikePoses())
    assert.ok(
      Math.abs((h as number) - groundY(x as any, z as any, 0)) < 0.039,
      "floating bicycle at " + [x, z],
    );
});

// Flood from the physical threshold before selecting a seat. Testing a
// teleport at the chair alone misses rows cut off by desks or a column.
function flood([l, n, r, s]: number[], y: number, start: number[]) {
  const cellSize = 0.075;
  const w = Math.ceil((r - l) / cellSize),
    h = Math.ceil((s - n) / cellSize);
  const cells = new Uint8Array(w * h);
  const cell = (x: number, z: number) =>
    Math.round((x - l) / cellSize) + Math.round((z - n) / cellSize) * w;
  const queue = [cell(...(start as [number, number]))];
  while (queue.length) {
    const i = queue.pop()!;
    if (cells[i]) continue;
    const a = i % w,
      b = Math.floor(i / w);
    if (
      a < 1 ||
      b < 1 ||
      a >= w - 1 ||
      b >= h - 1 ||
      world.walls.blocked({ x: l + a * cellSize, z: n + b * cellSize, y }, 0.31)
    ) {
      cells[i] = 1;
      continue;
    }
    cells[i] = 2;
    queue.push(i - 1, i + 1, i - w, i + w);
  }
  return (x: number, z: number) => {
    const i = cell(x, z);
    return [i, i + 1, i - 1, i - w, i + w].some((j) => cells[j] === 2);
  };
}
const fromDoor: Record<string, number[]> = {
  101: [144.2, 132.04],
  143: [141.36, 125.974],
  145: [131.3225, 115.37],
  150: [124.376, 125.924],
  151: [127.076, 128.53],
  153: [142.392, 128.571],
  235: [163.723, 116.916],
  313: [167.899, 133.946],
};
const cast = indexRoutes(world.group as any);
const down = new Vector3(0, -1, 0);
const capacity: Record<string, number[]> = {
  101: [16, 16],
  143: [4, 4],
  145: [109, 28],
  150: [63, 28],
  151: [12, 12],
  153: [28, 20],
  235: [48, 48],
  313: [80, 32],
};
for (const { id, base, bounds } of [
  ...phyRooms,
  { id: "101", base: -0.25, bounds: [142.193, 124.45, 156.176, 133.5] },
  { id: "143", base: -0.25, bounds: [129.749, 116.18, 142.076, 127.524] },
]) {
  test(
    "PHY " + id + " · cushions, reachable seats and safe return to the aisle",
    () => {
      const room = world.group.getObjectByName(
        id === "101" || id === "143" ? "PHY lobby" : "PHY " + id,
      );
      const reachable = flood(bounds, base, fromDoor[id]);
      const seats = [...phySeats, ...lobbySeats].filter((s) => s.room === id);
      assert.deepEqual(
        [seats.length, seats.filter((s) => s.approach).length],
        capacity[id],
      );
      if (id === "235") assert.equal(pods.length, 8);
      for (const s of seats) {
        const hit = cast(
          [room],
          new Raycaster(new Vector3(s.x, s.y + 0.05, s.z), down, 0, 0.1),
        );
        assert.ok(hit, "cushion " + s.id);
        if (!s.approach) continue;
        const [x, z, y] = s.approach;
        assert.ok(reachable(x, z), "isolated " + s.id);
        const p = new Player();
        p.place(x, z, 0, y);
        assert.ok(!world.walls.blocked(p, 0.31), s.id);
        assert.equal(seatNear(p)?.id, s.id);
        assert.ok(takeSeat(p));
        for (let i = 0; i < 85; i++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
        assert.equal(p.y, s.y);
        leaveSeat(p);
        for (let i = 0; i < 75 && p.seated; i++)
          advanceSeat(p, 1 / 90, { x: 0, y: 0 });
        assert.equal(p.seated, null);
        assert.deepEqual([p.x, p.z], [x, z]);
        assert.ok(Math.abs(groundY(x, z, p.y) - p.y) < 0.005, s.id);
      }
    },
  );
}
