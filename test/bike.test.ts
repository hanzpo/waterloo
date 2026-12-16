import type { SkinnedMesh } from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { MeshStandardMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import {
  bikeGrip,
  bikeLayout,
  bikePedal,
  setBikeModel,
} from "../src/bike-model.ts";
import { Player } from "../src/motion.ts";
import { studentPose } from "../src/pose.ts";

async function load(name: string) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "shapeOnly",
    async beforeRoot() {
      parser.loadMaterial = async () => new MeshStandardMaterial();
    },
  }));
  const file = await readFile(new URL("../public/" + name, import.meta.url));
  return loader.parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    "",
  );
}

test("A cyclist sits on the saddle with the feet on the turning pedals and the hands on the grips", async () => {
  setBikeModel(await load("art/city-bicycle.glb"), 1.75);
  const { saddle, grips, crank } = bikeLayout;
  assert.ok(saddle[1] > 0.75 && saddle[1] < 1.05, "saddle " + saddle);
  assert.ok(saddle[2] < crank[2]);
  assert.ok(grips[1][0] > 0.2 && grips[0][0] < -0.2, "grips " + grips);
  const rig = await load("student.glb");
  const player = new Player();
  const pose = studentPose(rig, player, () => 0);
  pose(0.2);
  const bones = Object.fromEntries(
    (
      rig.scene.getObjectByProperty("isSkinnedMesh", true) as SkinnedMesh
    ).skeleton.bones.map((b) => [b.name, b]),
  );
  const point = (n: string) => bones[n].getWorldPosition(new Vector3());
  player.board = { x: 0, z: 0, angle: 0, kind: "bike" };
  player.change("ride");
  player.ride = 1;
  const target = new Vector3();
  let worstFoot = 0,
    worstHand = 0,
    moved = 0;
  for (let i = 0; i < 40; i++) {
    player.x = 0;
    player.z += 0.05;
    player.speed = 5;
    const before = point("foot_L");
    pose(1 / 100);
    moved = Math.max(moved, point("foot_L").distanceTo(before));
    for (const side of [1, -1]) {
      const crankAngle = (player.z - 0.05) * 1.2;
      const suffix = side > 0 ? "_L" : "_R";
      bikePedal(side, crankAngle, target);
      worstFoot = Math.max(
        worstFoot,
        Math.hypot(
          point("foot" + suffix).y - target.y - 0.075,
          point("foot" + suffix).z - target.z + 0.06,
        ),
      );
      bikeGrip(side, 0, target);
      worstHand = Math.max(
        worstHand,
        point("hand" + suffix).distanceTo(target),
      );
    }
  }
  assert.ok(worstFoot < 0.08, "foot off pedal by " + worstFoot);
  assert.ok(worstHand < 0.14, "hand off grip by " + worstHand);
  assert.ok(moved > 0.005, "pedals do not turn");
});
