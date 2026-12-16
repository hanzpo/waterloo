import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.ts";
import { indexRoutes } from "../scripts/route-geometry.ts";
import { walkBothWays } from "./walk.ts";
import {
  mainLevel,
  balcony,
  upperNorth,
  studentLocation,
} from "../src/student-floor.ts";
import { studioEntries, studioSide } from "../src/student-studio-floor.ts";

const { world, doors } = await offlineWorld({ withBuildings: ["SLC", "PAC"] });
const east = [
  [-23.388, -207.07],
  [-23.3, -201.49],
  [-31.1, -201.49],
  [-34.737, -201.491],
  [-35.062, -205.126],
];
const corridor = [
  ...east,
  [-35.871, -207.22],
  [-36.53, -212.193],
  [-36.56, -214.12],
  [-36.955, -218.48],
  [-36.967, -221.56],
];
const through = (i: number) =>
  [0.811, -0.811].map((d) => studioSide.point(-studioEntries[i].offset, d));
for (const [name, route] of [
  ["1208", [...east, ...through(0), [-28.933, -206.2]]],
  ["1212", [...corridor, ...through(1), [-30.66, -220.752]]],
  [
    "1214",
    [
      ...corridor,
      [-36.878, -222.912],
      [-35.652, -224.212],
      [-33.882, -225.423],
      [-31.216, -227.994],
      [-26.14, -231.301],
      [-24.11, -234],
    ],
  ],
]) {
  test(
    "The east entrance reaches SLC " +
      name +
      " and returns past the studio screens",
    () => {
      walkBothWays(world.walls, route as number[][], mainLevel, doors);
      assert.match(
        studentLocation(...(route.at(-1) as [number, number]), mainLevel),
        new RegExp(name as string | RegExp),
      );
    },
  );
}

test("Chef and the Farmer serves the east walk, with separate approach and pickup space", () => {
  const actions = world.actions.filter(
    (a) => a.store?.name === "Chef and the Farmer",
  );
  assert.equal(actions.length, 1);
  const [{ x, y, z }] = actions;
  assert.ok(x > -29 && x < -27 && z < -162 && z > -167);
  walkBothWays(
    world.walls,
    [
      [-27.37, -156.82],
      [-26.134, -164.4],
      [x, z, y!],
      [-26.72, -165.1],
      [-26.72, -171.83, 0.487],
      [-28.23, -182.63, mainLevel],
    ],
    mainLevel,
    doors,
  );
});
test("1558A reaches the same landing by the window ramp and central stair", () => {
  for (const x of [-24.55, -22.602])
    walkBothWays(
      world.walls,
      [
        [x, -157, mainLevel],
        [x, -172, 0.487],
        [x, -183.5, mainLevel],
      ],
      mainLevel,
      doors,
    );
});

test("The gallery connects Black and Gold, the seating corner and the study tables", () => {
  walkBothWays(
    world.walls,
    [
      [-24.761, -152.46, balcony],
      [-24.787, -159.554],
      [-24.727, -161.877, upperNorth],
      [-27.692, -163.118],
      [-30.98, -163.118],
      [-35.577, -165.751],
      [-35.82, -176.21],
      [-31.888, -178.32],
      [-28.511, -178.775],
      [-27.987, -182.913],
      [-33.54, -182.962],
      [-38.85, -187.601],
      [-43.199, -193.303],
      [-42.633, -195.021],
      [-39.421, -199.556],
      [-36.205, -202.479, upperNorth],
    ],
    balcony,
    doors,
  );
});
test("The gallery and PAC soffit leave the atrium, both studios and climbing volume clear", () => {
  const cast = indexRoutes(world.group);
  const groups = ["SLC PAC", "SLC Market", "PAC", "SLC"].map((name) =>
    world.group.getObjectByName(name),
  );
  for (const [x, z, y] of [
    [-28, -191, 8.81],
    [-29, -210, 8.81],
    [-29, -219, 8.81],
    [-28, -229, 10.25],
  ]) {
    const hit = cast(
      groups,
      new Raycaster(
        new Vector3(x, 1.294, z),
        new Vector3(0, 1, 0),
        0.001,
        y - 1.294,
      ),
    );
    assert.ok(!hit, "Low ceiling at " + hit?.point.toArray());
  }
});
