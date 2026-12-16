import type { SceneMesh } from "../src/types.ts";
import type { BusModel } from "../src/road-types.ts";
import type { World } from "../src/world.ts";
import type { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { roadTraffic } from "../src/traffic.ts";
import { createBus, lfs } from "../src/bus-model.ts";

const bytes = readFileSync(
  new URL("../public/art/GRT-LFS.glb", import.meta.url),
);
async function load() {
  const previous = globalThis.self;
  globalThis.self = globalThis as typeof globalThis.self;
  try {
    return await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader({
        load: (_: string, done: (t: T.Texture) => void) =>
          done(new T.Texture()),
      } as KTX2Loader)
      .parseAsync(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ),
        "",
      );
  } finally {
    if (previous === undefined) delete (globalThis as { self?: unknown }).self;
    else globalThis.self = previous;
  }
}
const model = await load();
const atRest = { x: 0, y: 0, z: 0, angle: 0 };
function visible(bus: ReturnType<typeof createBus>) {
  let triangles = 0,
    calls = 0;
  bus.root.traverseVisible((o) => {
    if (!(o as T.Mesh).isMesh) return;
    calls++;
    triangles += ((o as T.Mesh).geometry.index!.count / 3) * (o.count ?? 1);
  });
  return { triangles, calls };
}

test("Route 30 shares one packed fleet, with independent controls and fleet numbers", async () => {
  const world = { group: new T.Group() };
  const traffic = roadTraffic(world as World);
  let requests = 0;
  const loader = {
    async loadAsync(path: string) {
      assert.equal(path, "/art/GRT-LFS.glb");
      requests++;
      return model;
    },
  };
  await Promise.all([traffic.loadBuses(loader), traffic.loadBuses(loader)]);
  assert.equal(requests, 1);
  const [a, b] = traffic.plan.vehicles
    .filter((c) => c.kind === "bus")
    .map((c) => c.mesh as BusModel);
  assert.ok(a.root.getObjectByName("Roster"));
  assert.ok(b.root.getObjectByName("Spare"));
  const get = (bus: ReturnType<typeof createBus>, n: string) =>
    bus.root.getObjectByName(n) as SceneMesh;
  assert.equal(get(a, "Body")!.geometry!, get(b, "Body")!.geometry!);
  assert.equal(get(a, "Chair")!.count!, 34);
  assert.equal(get(a, "Glass")!.material!.depthWrite!, false);
  assert.equal(get(a, "LeafGlass")!.material!.depthWrite!, false);
  b.update(atRest);
  a.update({ ...atRest, brake: true, steer: 0.36, travel: 1.7, open: 1 });
  assert.ok(
    get(a, "Stop")!.material!.emissiveIntensity! >
      get(b, "Stop")!.material!.emissiveIntensity!,
  );
  for (const code of ["Steer", "Dual", "LeafFore", "LeafAft", "LeafGlass"]) {
    assert.notDeepEqual(
      get(a, code)!.instanceMatrix!.array!,
      get(b, code)!.instanceMatrix!.array!,
      code,
    );
  }
  assert.notDeepEqual(
    get(a, "Handwheel")!.parent!.quaternion!,
    get(b, "Handwheel")!.parent!.quaternion!,
  );
  assert.equal(get(a, "Steer")!.count!, 2);
  assert.equal(get(a, "Dual")!.count!, 2);
  for (const [key, z] of [
    ["Steer", lfs.front],
    ["Dual", lfs.rear],
  ] as [string, number][]) {
    const o = model.scene.getObjectByName(key)!;
    for (const anchor of o.userData.anchors as number[][])
      assert.ok(Math.abs(anchor[2] - z) < 0.001);
  }
  a.dispose();
  assert.equal(world.group.children.length, 1);
  assert.equal(get(b, "Chair")!.count!, 34);
});

test("The two pairs of GRT leaves clear actual entry and exit paths and reseal", () => {
  const bus = createBus(model.scene);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(1, 0, 0), 0, 1.42);
  for (const open of [0, 1, 0]) {
    bus.update({ ...atRest, open });
    bus.root.updateMatrixWorld(true);
    for (const mid of [4.897, -1.137])
      for (const delta of [-0.34, -0.18, 0.18, 0.34]) {
        for (const y of [0.65, 1.27, 1.9]) {
          ray.ray.origin.set(-2, y, mid + delta);
          const hits = ray.intersectObject(bus.root.children[0], true);
          assert.equal(
            hits.length > 0,
            !open,
            JSON.stringify({
              mid,
              delta,
              y,
              open,
              parts: hits.map((h) => h.object.name),
            }),
          );
        }
      }
  }
  bus.dispose();
});

test("One distant draw, with hysteresis and the current pose on return", () => {
  assert.ok(bytes.byteLength < 620 * 1024);
  for (const phone of [true, false]) {
    const bus = createBus(model.scene);
    const reach = phone ? 36 : 58;
    bus.detail(reach + 3, phone);
    assert.ok(visible(bus).triangles <= 21000 && visible(bus).calls <= 12);
    bus.detail(reach + 6, phone);
    const far = visible(bus);
    assert.ok(far.triangles < 2000);
    assert.equal(far.calls, 1);
    bus.update({ ...atRest, x: 19, open: 1, brake: true });
    assert.equal(bus.root.position.x, 19);
    bus.detail(reach + 3, phone);
    assert.deepEqual(visible(bus), far);
    bus.detail(reach - 1, phone);
    bus.update({ ...atRest, x: 20, open: 1, brake: true });
    assert.ok(
      (
        (bus.root.getObjectByName("Stop")! as T.Mesh)
          .material as T.MeshStandardMaterial
      ).emissiveIntensity > 1,
    );
    assert.ok(!bus.root.getObjectByName("Range")!.visible);
    bus.dispose();
  }
});
