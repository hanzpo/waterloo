import type { SkinnedMesh } from "three";
import type { SceneMesh } from "../src/types.ts";
import type { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { Group, Line3, Scene, Texture, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { actorLibrary } from "../src/actor-library.ts";
import { actors, appearance } from "../src/appearance.ts";
import { limeLayout } from "../src/lime-layout.ts";
import { createLime } from "../src/lime-model.ts";
import { limeMotion, limeRigs } from "../src/lime-rider.ts";
import { groundY, Player } from "../src/motion.ts";
import { studentPose } from "../src/pose.ts";

async function model(name: string) {
  const data = await readFile(
    new URL("../public/" + name + ".glb", import.meta.url),
  );
  const loader = new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .setKTX2Loader({
      load: (_: string, done: (t: Texture) => void) => done(new Texture()),
    } as KTX2Loader);
  const previous = globalThis.self;
  globalThis.self = globalThis as typeof globalThis.self;
  try {
    return await loader.parseAsync(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
      "",
    );
  } finally {
    if (previous === undefined) delete (globalThis as { self?: unknown }).self;
    else globalThis.self = previous;
  }
}

const lime = await model("art/lime-v1");

test("Lime · all four skinned riders keep soles on the mat and fingertips over both moving brake levers", async () => {
  for (const [id, [name]] of actors.entries()) {
    const source = await model(name);
    const cast = actorLibrary(source, id, () => source, false, null, lime);
    const body = cast.make(appearance(id, id, 0), true);
    const bike = createLime(body.lime!);
    const p = new Player();
    const pose = studentPose(body, p, () => 0);
    const mesh = body.scene.getObjectByProperty("isSkinnedMesh", true)!;
    const at = (k: number) =>
      (mesh as SceneMesh)
        .getVertexPosition(k, new Vector3())
        .applyMatrix4(mesh.matrixWorld);
    body.scene.updateMatrixWorld(true);
    const soles = [[], [] as number[]];
    const pads = {
      index_L: [] as number[],
      middle_L: [] as number[],
      index_R: [] as number[],
      middle_R: [] as number[],
    };
    const { skinIndex } = (mesh as SceneMesh).geometry.attributes;
    for (let k = 0; k < skinIndex.count; k++) {
      const point = at(k);
      if (point.y < 0.018) soles[Number(point.x > 0)].push(k);
      const joint = (mesh as SkinnedMesh).skeleton.bones[skinIndex.getX(k)]
        .name;
      pads[joint.replace(/_0[23]_/, "_") as keyof typeof pads]?.push(k);
    }
    pose(0.2);
    Object.assign(p, { board: {}, speed: 1, ride: 1 });
    for (const turn of [0, -1, 1]) {
      p.turn = turn;
      for (const state of ["ride", "brake"]) {
        p.change(state);
        const sample = pose(0.62);
        bike.update(sample!);
        body.scene.updateMatrixWorld(true);
        bike.root.updateMatrixWorld(true);
        for (const side of [1, -1]) {
          const foot = soles[Number(side > 0)]
            .map(at)
            .filter(
              (v) =>
                Math.abs(v.x) < limeLayout.deckWidth / 2 &&
                v.z >= limeLayout.mat[0] &&
                v.z <= limeLayout.mat[1],
            );
          const height = Math.min(...foot.map((v) => v.y));
          assert.ok(
            Math.abs(height - limeLayout.deckHeight) < 0.005,
            name + " sole " + height,
          );

          // Measure actual skin vertices against the packed lever's local
          // centreline. These contacts move when either brake or steer changes.
          const suffix = side > 0 ? "L" : "R";
          const brake = bike.root.getObjectByName("Brake" + suffix)!;
          const line = new Line3(
            brake.localToWorld(new Vector3(side * 0.03, -0.001, 0.011)),
            brake.localToWorld(new Vector3(side * 0.108, -0.003, -0.014)),
          );
          const tmp = new Vector3();
          for (const digit of ["index", "middle"]) {
            const distances = pads[(digit + "_" + suffix) as keyof typeof pads]
              .map(at)
              .map((v: Vector3) =>
                line.closestPointToPoint(v, true, tmp).distanceTo(v),
              );
            const d = Math.min(...distances);
            assert.ok(d > 0.002 && d < 0.01, name + " " + digit + " at " + d);
          }
        }
      }
    }
  }
});

test("Lime · one scooter stays parked through the approach and returns to its new position at mobile LOD", () => {
  const scene = new Scene();
  const root = new Group();
  const camera = { position: new Vector3(255, 1, -107) };
  scene.add(root);
  const p = new Player();
  p.place(254, -107, -0.7);
  const stop = { x: 255, z: -107.2, angle: 1.9 };
  const update = limeRigs(scene, root, { lime, phone: true }, [stop], camera);
  update(p, null);
  const parked = scene.getObjectByName("ParkedLime")!;
  const [near, far] = parked.children;
  assert.ok(near.visible && !far.visible);
  assert.equal(root.children.length, 0);
  const original = parked.position.clone();
  p.mount(stop);
  for (let i = 0; i < 11; ++i) {
    p.x += 0.09;
    p.angle += 0.22;
    root.position.set(p.x, p.y, p.z);
    root.rotation.y = p.angle;
    update(p, limeMotion(null, p, 1 / 60));
    const mounted = root.getObjectByName("RiderLime")!;
    const pos = mounted.getWorldPosition(new Vector3());
    assert.ok(!parked.visible && mounted.visible);
    assert.ok(pos.distanceTo(original) < 0.00001);
  }
  Object.assign(stop, { x: 269, z: -108, angle: 0.32 });
  p.board = null;
  update(p, null);
  assert.ok(parked.visible && !root.children[0].visible);
  assert.equal(parked.position.x, stop.x);
  assert.ok(Math.abs(parked.position.y - groundY(stop.x, stop.z)) < 0.1);
  assert.ok(!near.visible && far.visible);
  camera.position.x += 100;
  update(p, null);
  assert.ok(!near.visible && !far.visible);
});

test("Lime · fast travel reuses nearby parked rigs and keeps distant stops out of the scene", () => {
  const scene = new Scene();
  const fleet = [
    { x: 255, z: -107.2, angle: 1.9 },
    { x: 58.21, z: 222.53, angle: 2.8 },
  ];
  const update = limeRigs(scene, new Group(), { lime }, fleet);
  update(fleet[0] as Player, null);
  assert.equal(scene.children.length, 1);
  const parked = scene.children[0];
  update(fleet[1] as Player, null);
  assert.equal(scene.children.length, 1);
  assert.equal(scene.children[0], parked);
  assert.equal(parked.position.x, fleet[1].x);
  assert.equal(parked.rotation.y, fleet[1].angle);
  update({ ...fleet[1], indoor: true } as Player, null);
  assert.equal(scene.children.length, 0);
});

test("Lime · signed travel excludes slip, approach and teleports, and peer steering wraps across π", () => {
  const p = {
    state: "ride",
    turn: 0,
    ride: 1,
    speed: 3,
    x: 0,
    z: 0,
    angle: Math.PI - 0.01,
  };
  const s = limeMotion(null, p, 0);
  p.z -= 0.1;
  p.angle = -Math.PI + 0.01;
  limeMotion(s, p, 1 / 30);
  assert.ok(s.steer > 0 && s.steer < 0.2);
  assert.ok(Math.abs(s.travel - 0.1) < 1e-6);
  p.z += 0.06;
  p.angle = Math.PI - 0.01;
  limeMotion(s, p, 1 / 30);
  assert.ok(Math.abs(s.travel - 0.04) < 1e-6);
  // Slide perpendicular to the current heading, then teleport.
  p.x += 0.1 * Math.cos(p.angle);
  p.z -= 0.1 * Math.sin(p.angle);
  limeMotion(s, p, 1 / 30);
  p.x += 100;
  p.angle = 0.2;
  limeMotion(s, p, 1 / 30);
  p.state = "dismount";
  p.z -= 0.19;
  limeMotion(s, p, 1 / 30);
  assert.ok(Math.abs(s.travel - 0.04) < 1e-6);
});
