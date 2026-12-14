import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { echPoint } from "../src/ech-frame.js";
import {
  echLocation,
  echDoors,
  echSeatNear,
  eastDoor,
} from "../src/ech-floor.js";
import { seats, footprints } from "../src/ech-plan.js";
import { groundY, Player } from "../src/motion.js";

const { world, doors, echLift } = await offlineWorld({
  withBuildings: ["ECH"],
});
const clear = modelClearance(world, ["ECH"]);
const [[A], [W], [E]] = footprints;

test("ECH · Entrance landings, openings and seat approaches", () => {
  for (const d of echDoors) {
    const clearance = [-0.769, 0.769].map((t) => [
      d.x + Math.sin(d.angle) * t,
      d.z + Math.cos(d.angle) * t,
      d.y,
    ]);
    clear(clearance, (x, z, y) => !!echLocation(x, z, y));
    for (const side of [-0.86, 0.86]) {
      const x = d.x + Math.sin(d.angle) * side,
        z = d.z + Math.cos(d.angle) * side,
        y = groundY(x, z, d.y);
      assert.ok(!world.walls.blocked({ x, z, y }, 0.3), d.name + " blocked");
      assert.ok(Math.abs(y - d.y) < 0.17, d.name + " elevation");
    }
  }
  for (const [u, v, h, , right] of seats) {
    const [x, z] = echPoint(u + (right ? -9 : 9), v),
      y = h - 0.456;
    assert.ok(!world.walls.blocked({ x, z, y }, 0.31));
    assert.ok(echSeatNear(x, z, y));
  }
  assert.equal(
    new Set(
      seats.map(
        ([u, v, h, , right]) =>
          echSeatNear(...echPoint(u + (right ? -9 : 9), v), h - 0.456).id,
      ),
    ).size,
    seats.length,
  );
});

function route(label, stations) {
  test("ECH · " + label, () => {
    const points = stations.map(([u, v, h = A]) => [...echPoint(u, v), h]);
    walkBothWays(world.walls, points, points[0][2], doors);
    clear(points, (x, z, y) => !!echLocation(x, z, y));
  });
}
route("Fine Arts to graduate studios and video", [
  [329, 671, 2.195],
  [371, 671],
  [392, 671],
  [392, 567],
  [413.25, 567],
  [413.25, 513.5, 4.215],
  [430.75, 513.5, 4.215],
  [430.75, 575, W],
  [431, 588, W],
  [590, 588, W],
  [590, 653, W],
]);
route("Yellow porch to the lift and computer lab", [
  [321, 511],
  [346, 511],
  [346, 544],
  [346, 511],
  [391, 500],
  [454, 500],
  [484, 511],
  [482, 537],
]);
const fineArts = [
  [343, 671],
  [391, 671],
  [403, 694],
  [436, 720],
  [550, 720],
];
route("Fine Arts to both lecture rooms and the drawing studio", [
  ...fineArts,
  [550, 618],
  [599, 618],
  [599, 558],
  [599, 618],
  [676, 618],
  [676, 686],
  [676, 618],
  [706, 618],
  [706, 611],
  [722, 611],
]);
route("Artery gallery to ceramics, sculpture, the print studio and UWAG", [
  [466, 660],
  [466, 720],
  [550, 720],
  [550, 766],
  [586, 766],
  [586, 740],
  [685, 740],
  [685, 758],
  [704, 758],
  [704, 717],
  [773, 717],
  [773, 750],
  [773, 717],
  [984, 717],
  [984, 771],
  [984, 717],
  [1139, 717],
  [1139, 781],
  [1167, 781],
  [1192, 756],
  [1195, 712],
]);
route("Gallery doors to the project room", [
  [1141, 849, 2.195],
  [1141, 785],
  [1163, 785],
  [1197, 751],
  [1265, 751],
  [1265, 776],
]);
route("Painting studio to darkroom and metal shop", [
  [809, 629],
  [809, 678],
  [789, 678],
  [789, 717],
  [734, 717],
  [734, 691],
  [734, 717],
  [1012, 717],
  [1012, 695],
]);
route("Phillip Street to fourth-year studios and east stair", [
  [1552, 347, E],
  [1509, 345, E],
  [1437, 345, E],
  [1437, 297, E],
  [1437, 345, E],
  [1384, 345, E],
  [1384, 463, E],
  [1367.75, 463, E],
  [1367.75, 408, 3.575],
  [1350.25, 408, 3.575],
  [1350.25, 462],
  [1386, 462],
  [1386, 382],
  [1309, 382],
]);
route("Print lab to upper studio lane via south stair", [
  [506, 760],
  [506, 828],
  [521, 828],
  [521, 741, W],
  [535, 741, W],
  [535, 690, W],
]);
test("ECH · Phillip crossing to inner vestibule", () => {
  const z = eastDoor[1];
  walkBothWays(
    world.walls,
    [
      [581, z, groundY(581, z, E)],
      [...eastDoor, E],
      [...echPoint(1504, 345), E],
    ],
    groundY(581, z, E),
    doors,
  );
});
test("ECH · Elevator 1503A returns to the west corridor at both levels", () => {
  const p = new Player();
  p.place(...echPoint(346, 543.5), 0, A);
  for (const h of [W, A]) {
    assert.ok(echLift.at(p));
    const noop = () => {};
    echLift.call(
      p,
      noop,
      (name, take) => {
        if (name !== "Cancel") take();
      },
      noop,
      noop,
    );
    assert.ok(echLift.moving);
    for (let i = 0; i < 1300 && echLift.moving; i++) echLift.advance(p, 1 / 90);
    assert.ok(!echLift.moving);
    assert.equal(groundY(p.x, p.z, p.y), h);
    assert.ok(!world.walls.blocked(p, 0.31));
  }
});
test("ECH · North steps, east landing and Longhouse Labs shelter", () => {
  const path = [
    [579.17, -121.66],
    [579.17, -117.2],
    [579.9, -101.05],
    [579.91, -94.49],
    [580, -79],
    [579.16, -76.2],
    [571.41, -73.14],
    [577.63, -67.51],
  ];
  walkBothWays(world.walls, path, groundY(...path[0], 4), doors);
});
