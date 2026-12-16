import type { BufferGeometry } from "three";
import assert from "node:assert/strict";
import { test } from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.ts";
import { indexRoutes } from "../scripts/route-geometry.ts";
import { walks } from "../scripts/walk-routes.ts";
import { walkBothWays } from "./walk.ts";
import {
  flex,
  flock,
  mainLevel,
  studentLevel,
  studentLocation,
  union,
} from "../src/student-floor.ts";

const { world, doors } = await offlineWorld({ withBuildings: ["SLC"] });
const { pad, tub } = await import("../src/student-hall-seating.ts");
const at = (u: number, v: number, y = mainLevel): [number, number, number] => [
  ...union.point(u, v),
  y,
];
const cast = indexRoutes(world.group);
const visible = ["SLC", "SLC Great Hall", "SLC Market", "SLC Brubakers"].map(
  (name) => world.group.getObjectByName(name),
);

for (const [title, path] of walks.filter(([name]) =>
  /^SLC (Ring Road|ramp to Flock|1502|1503|1534|Bomber|1510 and multipurpose|Marketplace to Great|1124)/.test(
    name as string,
  ),
)) {
  test(title + " with original hall furnishings", () => {
    walkBothWays(
      world.walls,
      path as number[][],
      path[0][2]! as number | undefined,
      doors,
    );
  });
}
test("1504 has level turns, no gap in the ramp and clearance under the joinery", () => {
  for (const [name, route] of walks.filter(([name]) =>
    /^SLC (ramp to Flock|1502)/.test(name as string),
  )) {
    for (let i = 1; i < route.length; i++) {
      const [a, b] = route[i - 1],
        [u, v] = route[i];
      const count = Math.ceil(Math.hypot(u! - a!, v! - b!) / 0.18);
      for (let j = 0; j <= count; j++) {
        const x = a! + ((u! - a!) * j) / count,
          z = b! + ((v! - b!) * j) / count;
        const y = studentLevel(x, z, flock);
        if (y === undefined) continue;
        const origin = new Vector3(x, y + 0.24, z);
        const floor = cast(
          visible,
          new Raycaster(origin, new Vector3(0, -1, 0), 0, 0.268),
        );
        const overhead = cast(
          visible,
          new Raycaster(origin, new Vector3(0, 1, 0), 0, 1.71),
        );
        assert.ok(
          floor && Math.abs(floor.point.y - y) < 0.02,
          `${name} at ${union.local(x, z)} expected ${y} but got ${floor?.point.y}`,
        );
        assert.ok(
          !overhead,
          `${name} at ${union.local(x, z)} obstructed at ${overhead?.point.y}`,
        );
      }
    }
  }
});
test("The open desk and both upholstered seating banks can be approached from 1505", () => {
  const route = [
    [-11.61, 8.137],
    [-11.72, 4.982],
    [-7.012, 4.982],
    [-6.412, -3.735],
    [-5.388, -3.735],
    [-5.419, -9.451],
    [0.053, -9.451],
    [0.052, -6.588],
  ];
  walkBothWays(
    world.walls,
    route.map(([x, z]) => at(x, z)),
    mainLevel,
    doors,
  );
});
test("The Great Hall cushions retain the outline of the seat at both distances", () => {
  for (const far of [false, true]) {
    const parts = [pad, tub].map((g): BufferGeometry =>
      far ? g.userData.furnitureLod : g,
    );
    assert.ok(
      parts.reduce((n, p) => n + p.index!.count / 3, 0) <= (far ? 76 : 360),
    );
    for (const part of parts) {
      part.computeBoundingBox();
      assert.ok(part.boundingBox!.max.x <= 0.42);
      assert.ok(part.boundingBox!.min.z >= -0.447);
    }
    assert.ok(Math.abs(parts[0].boundingBox!.max.y - 0.87) < 0.005);
  }
});

test("A visitor can pass the 0101 desk into the front repair bay", () => {
  const path = [
    [-21.65, 23.68],
    [-17.115, 23.687],
    [-16.602, 25.372],
    [-15.219, 25.828],
    [-13.113, 25.882],
  ];
  walkBothWays(
    world.walls,
    path.map(([u, v]) => at(u, v, flex)),
    flex,
    doors,
  );
  for (const [u, v] of path.slice(1)) {
    assert.match(studentLocation(...at(u, v, flex)), /0101/);
    assert.equal(studentLevel(...at(u, v, flex)), flex);
  }
});

test("The 1124 landing and both 1501 pairs are free of the old paving and basement headers", () => {
  const group = [...visible, world.group.getObjectByName("SLC B")];
  const probes: number[][] = [];
  for (let u = 34.31; u <= 40.71; u += 0.067) probes.push([u, 20.333]);
  for (let v = 20.294; v <= 29.92; v += 0.07) probes.push([13.929, v]);
  for (const [u, v] of probes) {
    const [x, z, y] = at(u, v, studentLevel(...at(u, v, flock)));
    const base = new Vector3(x, y + 0.187, z);
    const surface = cast(
      group,
      new Raycaster(base, new Vector3(0, -1, 0), 0, 0.214),
    );
    const head = cast(
      group,
      new Raycaster(base, new Vector3(0, 1, 0), 0, 1.738),
    );
    assert.ok(
      surface && Math.abs(surface.point.y - y) < 0.027,
      `floor mismatch at ${u},${v}`,
    );
    assert.ok(!head, `opening at ${u},${v} obstructed at ${head?.point.y}`);
  }
});
