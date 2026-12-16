import assert from "node:assert/strict";
import test from "node:test";
import { cityExtent } from "../src/city-extent.ts";
import { districts, mapGestures, mapView, parkStops } from "../src/map-view.ts";
import { arrival, places } from "../src/places.ts";
import { Player } from "../src/motion.ts";
import { groundY } from "../src/ground-height.ts";

test("the open map zooms around the pointer and stops at the city limits", () => {
  for (const [w, h] of [
    [660, 552],
    [348, 420],
    [483, 190],
  ]) {
    const view = mapView(w, h);
    view.fit(...(districts.Plaza as [number, number, number, number]));
    const anchor = view.at(145, 120);
    view.zoom(2, 145, 120);
    assert.ok(
      Math.hypot(
        anchor.x - view.at(145, 120).x,
        anchor.z - view.at(145, 120).z,
      ) < 1e-7,
    );
    view.zoom(1e-5);
    const [l, n, r, s] = cityExtent;
    assert.ok(view.at(0, 0).x <= l + 0.01 && view.at(0, 0).z <= n + 0.01);
    assert.ok(view.at(w, h).x >= r - 0.01 && view.at(w, h).z >= s - 0.01);
    view.move({ x: -50000, z: 50000 }, w / 2, h / 2, 1);
    assert.deepEqual(view.at(0, h), { x: l, z: s });
  }
});
test("two-finger zoom pans without selecting a destination on release", () => {
  const c = {
    getBoundingClientRect: () => ({ left: 17, top: 10 }),
    setPointerCapture() {},
  } as unknown as HTMLCanvasElement;
  const view = mapView(480, 300);
  const picks: number[][] = [];
  mapGestures(
    c,
    view,
    () => {},
    (...pt) => picks.push(pt),
  );
  const send = (type: string, pointerId: number, x: number) =>
    (c[("on" + type) as "onpointerdown"] as (e: object) => void)({
      type,
      pointerId,
      clientX: x + 17,
      clientY: 160,
      button: 0,
    });
  const anchor = view.at(200, 150);
  send("pointerdown", 1, 130);
  send("pointerdown", 2, 270);
  send("pointermove", 1, 100);
  send("pointermove", 2, 380);
  assert.equal(view.scale, 2);
  assert.deepEqual(view.at(240, 150), anchor);
  send("pointerup", 2, 380);
  send("pointerup", 1, 100);
  send("pointerdown", 3, 76);
  send("pointerup", 3, 76);
  assert.deepEqual(picks, [[76, 150]]);
});
test("outdoor map stops have unique keys and arrive on their marked ground", () => {
  const ids = new Set(places.map((p) => p.id));
  for (const stop of parkStops) {
    assert.ok(!ids.has(stop.id), stop.id);
    ids.add(stop.id);
    const { x, z, yaw } = arrival(stop);
    const p = new Player();
    p.place(x, z, yaw);
    p.bounds();
    assert.ok(
      Number.isFinite(yaw) && Number.isFinite(groundY(x, z)),
      stop.name,
    );
    assert.deepEqual([p.x, p.z], [stop.x, stop.z], stop.name);
  }
});
