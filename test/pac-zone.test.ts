import type { SceneMesh } from "../src/types.ts";
import type { Intersection } from "three";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.ts";
import { Player } from "../src/motion.ts";
import { groundY } from "../src/ground-height.ts";
import { courtPoint } from "../src/pac.ts";
import { pacCeiling, pacLocation, playing } from "../src/pac-entry.ts";
import { courtLevel, galleryLevel } from "../src/pac-court-floor.ts";
import { walkBothWays } from "./walk.ts";

const { world, doors, elevators, pacLift } = await offlineWorld({
  withBuildings: ["PAC", "SLC"],
});
const { walls } = world;
const at = (u: number, v: number, h: number): [number, number, number] => [
  ...courtPoint(u, v),
  h,
];
function walk(y: number, ...route: number[][]) {
  walkBothWays(
    walls,
    route.map((q) => at(...(q as [number, number]), y)),
    y,
    doors,
  );
}
test("PAC East · All lift landings connect to their floor and leave the passenger clear", () => {
  walk(
    courtLevel,
    [24.92, -15.711],
    [24.92, -18.51],
    [36.87, -18.51],
    [36.87, -22.015],
  );
  walk(playing, [36.61, -27.56], [36.64, -24.36], [36.67, -22.015]);
  walk(
    galleryLevel,
    [25.112, -18.67],
    [28.771, -18.67],
    [36.752, -18.67],
    [36.89, -22.015],
  );
  walk(galleryLevel, [36.367, -18.207], [42.94, -18.207]);
  const p = new Player();
  const noop = () => {};
  p.place(...courtPoint(36.87, -22.015), 0, playing);
  const levels = [courtLevel, playing, galleryLevel];
  for (const i of [2, 0, 1]) {
    assert.equal(elevators.at(p), pacLift);
    pacLift.call(
      p,
      noop,
      (label: string, press: () => void) => {
        if (label.startsWith(String(i + 1))) press();
      },
      noop,
      noop,
    );
    assert.ok(pacLift.moving);
    for (let frame = 0; frame < 1700 && pacLift.moving; frame++)
      pacLift.advance(p, 1 / 90);
    assert.ok(!pacLift.moving);
    assert.equal(groundY(p.x, p.z, p.y), levels[i]);
    assert.ok(!walls.blocked(p, 0.31));
  }
});

test("PAC 3007 · East gallery and Red South connect through the Warrior Zone", () => {
  walk(
    galleryLevel,
    [21.517, -19.221],
    [25.169, -18.742],
    [25.169, -14.523],
    [27.374, -10.56],
    [27.374, 2.281],
    [26.386, 11.723],
    [25.238, 16.014],
    [25.238, 19.916],
    [22.211, 20.733],
  );
  walk(
    galleryLevel,
    [25.158, -15.31],
    [32.322, -15.31],
    [32.322, 15.923],
    [25.152, 15.923],
  );
  for (const [u, v] of [
    [25.283, -16.25],
    [30.932, 0.713],
    [25.143, 16.431],
  ]) {
    const p = at(u, v, galleryLevel);
    assert.match(pacLocation(...p), /Warrior Zone/);
    assert.ok(pacCeiling(...p)! > galleryLevel + 4.81);
    assert.equal(groundY(...at(u, v, playing)), playing);
  }
});

test("PAC 3007 · Both end apertures and the turf have real geometry matching the walk", () => {
  const mesh = world.group.getObjectByName("PAC · Carl Totzke Court");
  assert.ok(mesh);
  mesh.updateWorldMatrix(true, true);
  for (const [u, v] of [
    [25.15, -17.527],
    [25.08, -16.97],
    [32.53, -7.491],
    [32.1, 13.3],
    [25.08, 17.671],
  ]) {
    const [x, z] = courtPoint(u, v);
    const rc = new Raycaster(
      new Vector3(x, galleryLevel + 2.139, z),
      new Vector3(0, -1, 0),
      0,
      2.175,
    );
    const hits: Intersection[] = rc.intersectObject(mesh, true);
    assert.equal(hits.length, 1, "clear above " + u + "," + v);
    assert.ok(Math.abs(hits[0].point.y - galleryLevel) < 0.003);
  }
});

test("PAC 1058 · Both vestibule leaves, locker bench and washroom alcoves", () => {
  walk(
    courtLevel,
    [30.57, -18.81],
    [33.312, -18.861],
    [33.32, -21.616],
    [33.32, -22.505],
    [33.312, -24.3], // Step clear of the swinging door before turning.
    [34.031, -24.16],
    [36.971, -24.123],
    [37.349, -24.936],
    [39.424, -24.936],
  );
  walk(
    courtLevel,
    [33.829, -24.237],
    [33.75, -27.11],
    [34.56, -28.285],
    [36.92, -28.278],
    [37.074, -27.271],
    [38.375, -27.455],
    [39.372, -26.964],
  );
  assert.match(pacLocation(...at(36.544, -24.234, courtLevel)), /1058/);
});
test("PAC 1048 · East lift, changing rooms and northeast pool door", () => {
  walk(
    courtLevel,
    [36.811, -22.015],
    [36.811, -18.82],
    [42.917, -18.82],
    [42.917, -22.789],
    [42.917, -24.512],
    [42.917, -26.567],
    [42.917, -28.86],
    [42.833, -30.132],
    [36.492, -30.165],
    [36.514, -34.045],
    [36.467, -37.224],
    [29.42, -37.234],
    [27.026, -36.521],
    [21.661, -36.548],
    [15.961, -36.546],
    [16.823, -37.42],
    [16.846, -39.666],
  );
  assert.match(pacLocation(...at(28.511, -30.254, courtLevel)), /1048/);
});

test("PAC 3812 · Opaque window finishes share the sealed corridor wall", () => {
  const mesh = world.group.getObjectByName("PAC East")!;
  mesh.updateWorldMatrix(true, true);
  for (const u of [36.112, 38.534, 40.036, 42.824]) {
    const [x, z] = courtPoint(u, -18.41);
    const [a, c] = courtPoint(u, -17.5385);
    const rc = new Raycaster(
      new Vector3(x, 5.492, z),
      new Vector3(a - x, 0, c - z).normalize(),
      0,
      1.116,
    );
    const hits: Intersection[] = rc.intersectObject(mesh, true);
    assert.ok(
      hits.some(
        ({ object }) =>
          (object as SceneMesh).material.polygonOffset &&
          !(object as SceneMesh).material.transparent,
      ),
    );
    assert.ok(
      hits.some(
        ({ object }) =>
          !(object as SceneMesh).material.polygonOffset &&
          !(object as SceneMesh).material.transparent,
      ),
    );
    for (const hit of hits) assert.ok(Math.abs(hit.distance - 0.8715) < 0.002);
  }
});
