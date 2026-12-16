import type {
  BufferAttribute,
  BufferGeometry,
  Group,
  IUniform,
  InterleavedBufferAttribute,
  Object3D,
  SkinnedMesh,
  Vector3Like,
} from "three";
import type { Avatar } from "../src/actor-library.ts";
import type { SceneMesh, Sitting } from "../src/types.ts";

import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import {
  Frustum,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Vector3,
} from "three";
import { readFile } from "node:fs/promises";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import {
  actorId,
  appearance,
  outfitId,
  actors,
  dyes,
  hairColours,
  hairId,
  outerwear,
  randomLook,
  crowdLooks,
  validLook,
  lookCount,
  presetCount,
  customLook,
  traitsOf,
} from "../src/appearance.ts";
import {
  choices,
  initial,
  shuffle,
  standardFit,
  swatches,
} from "../src/traits.ts";
import { actorLibrary, loadRig } from "../src/actor-library.ts";
import { headwear, jewellery } from "../src/gear.ts";
import { eyewear } from "../src/eyewear.ts";
import { snapshot, validSnapshot } from "../src/session.ts";
import { groundY, Player } from "../src/motion.ts";
import { studentPose } from "../src/pose.ts";
import { pedestrianPaths } from "../src/pedestrian-paths.ts";
import { offlineWorld } from "../scripts/offline-world.ts";
type Uniforms = Record<string, IUniform>;

test("Every outfit, dye and hair colour round trips without changing existing profiles", () => {
  const ids = new Set<number>();
  for (const i of actors.keys()) {
    for (const j of outerwear.keys()) {
      for (let dye = 0; dye < dyes; dye++) {
        for (const hair of hairColours.keys()) {
          const look = appearance(i, j, dye, hair);
          assert.ok(validLook(look));
          assert.equal(actorId(look), i);
          assert.equal(outfitId(look), j);
          assert.equal(look % dyes, dye);
          assert.equal(hairId(look), hair);
          const upgraded = traitsOf(look);
          assert.equal(upgraded.sex, Number(i === 1));
          assert.equal(upgraded.outfit, j);
          assert.equal(upgraded.fabric, dye);
          if (hair)
            assert.equal(choices.shade[upgraded.shade], hairColours[hair][0]);
          assert.deepEqual(traitsOf(customLook(upgraded) as number), upgraded);
          if (!hair) {
            assert.equal(look, appearance(i, j, dye));
            assert.equal(look, ((j - i + 4) % 4) * 24 + i * 6 + dye);
          }
          ids.add(look);
        }
      }
    }
  }
  assert.equal(ids.size, 576);
  assert.equal(ids.size, presetCount);
});
test("New options round trip independently and original looks keep their numeric IDs", () => {
  assert.equal(lookCount, 4598415360000576);
  assert.equal(customLook(initial), 65577600576);
  assert.equal(customLook(traitsOf(lookCount - 1)), lookCount - 1);
  const max = Object.fromEntries(
    Object.entries(choices).map(([key, a]) => [key, a.length - 1]),
  );
  assert.equal(
    customLook(max),
    "v2.153544453bg785a444645558jj99j9999999444444",
  );
  assert.deepEqual(Object.keys(max).sort(), Object.keys(initial).sort());
  for (const base of [initial, max]) {
    for (const [key, values] of Object.entries(choices)) {
      for (const i of values.keys()) {
        const t = { ...base, [key]: i },
          look = customLook(t);
        assert.ok(validLook(look));
        assert.deepEqual(traitsOf(look as number), t);
        assert.equal(outfitId(look as number), t.outfit);
        assert.equal(actorId(look), t.sex);
        assert.ok(
          validSnapshot(
            snapshot({ ...new Player(), appearance: look } as Player, "world"),
          ),
        );
      }
    }
    const shuffled = shuffle(base);
    assert.equal(shuffled.sex, base.sex);
    for (const [key, value] of Object.entries(standardFit))
      assert.equal(shuffled[key], value);
  }
});
test("Only the appearance field can carry a checked profile code, including while driving", () => {
  const look = customLook({ ...initial, sex: 1, hair: 16, pattern: 8 });
  const state = snapshot(
    {
      ...new Player(),
      appearance: look,
      state: "drive",
      car: { id: 999, brake: true },
      steer: -1,
      x: -969.999,
      z: -969.999,
      y: 97.999,
      speed: 13.999,
    } as Player,
    "a".repeat(20),
  );
  assert.ok(validSnapshot(state));
  assert.ok(JSON.stringify(state).length <= 180);
  for (const key of [
    (look as string).slice(1),
    look + "0",
    (look as string).slice(0, -1),
    (look as string).toUpperCase(),
    "v2.2" + (look as string).slice(4),
    "v2.1?" + (look as string).slice(5),
    (look as string).slice(0, -1) + "z",
    String(customLook(initial)),
    "v3." + (look as string).slice(3),
    {},
  ]) {
    assert.equal(validLook(key as string), false);
    assert.equal(validSnapshot(state.with(10, key as string)), false);
  }
  for (let i = 0; i < state.length; i++)
    if (i !== 10) assert.equal(validSnapshot(state.with(i, look)), false);
});
test("Shuffle changes actor, travel keeps the look, and the room cannot pick an external asset", () => {
  const p = new Player();
  for (let i = 0; i < presetCount; i++) {
    for (const r of [0, 0.267, 0.79, 0.9999]) {
      const look = randomLook(i, () => r);
      assert.ok(validLook(look));
      assert.notEqual(actorId(look), actorId(i));
    }
    p.appearance = i;
    p.place(305, -135, 0);
    const s = snapshot(p, "world");
    assert.ok(validSnapshot(s));
    assert.equal(s[10], i);
    assert.ok(validSnapshot(s.slice(0, 10)));
    for (const value of [lookCount, -1, 1.5, null, "../hero", []]) {
      const invalid = s.slice();
      invalid[10] = value as string | number;
      assert.ok(!validSnapshot(invalid));
    }
  }
});
test("Each group of neighbours has every actor and no one duplicates the local player's outfit", () => {
  const looks = crowdLooks(actors.length * 6, 2, () => 0.52);
  assert.ok(looks.every((n) => n !== 2 && validLook(n)));
  for (let i = 0; i < looks.length; i += actors.length) {
    assert.equal(
      new Set(looks.slice(i, i + actors.length).map(actorId)).size,
      actors.length,
    );
  }
  for (let i = 1; i < looks.length; i++)
    assert.notEqual(actorId(looks[i - 1]), actorId(looks[i]));
});
test("Pedestrian lanes have room to turn and stay on the same walking surface", async () => {
  const { world } = await offlineWorld();
  for (const [x, z, u, v, h = 0] of pedestrianPaths) {
    const steps = Math.ceil(Math.hypot(x - u, z - v) / 0.08);
    let before: number | undefined;
    for (let i = 0; i <= steps; i++) {
      const a = x + ((u - x) * i) / steps,
        b = z + ((v - z) * i) / steps;
      const y = groundY(a, b, h);
      assert.ok(Number.isFinite(y));
      if (before !== undefined)
        assert.ok(Math.abs(y - before) < 0.13, "jump at " + [a, b, y]);
      before = y;
      assert.ok(
        !world.walls.resolve({ x: a, z: b, y }, 0.29),
        "blocked at " + [a, b, y],
      );
    }
  }
});
async function rig(name: string) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "geometryOnly",
    async beforeRoot() {
      parser.loadMaterial = async () => new MeshStandardMaterial();
    },
  }));
  const b = await readFile(
    new URL("../public/" + name + ".glb", import.meta.url),
  );
  return loader.parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
}
test("A missing full model borrows the outfit rig without changing the selected head", async () => {
  const look = appearance(0, 2, 3);
  const requests: string[] = [];
  const load = async (name: string) => {
    requests.push(name);
    if (name === "student") throw Error("Offline");
    return rig(name);
  };
  const { model, id } = await loadRig(look, load);
  assert.equal(id, 2);
  assert.deepEqual(requests, ["student", "player-3"]);
  const low = await rig("walker");
  const cast = actorLibrary(model, id, () => low);
  assert.equal(cast.available(look), false);
  await setImmediate();
  assert.equal(cast.available(look), true);
  const body = cast.make(look);
  const mesh = (root: Object3D | Group) =>
    root.getObjectByProperty("isSkinnedMesh", true);
  assert.equal(
    (mesh(body.scene)! as SceneMesh).material,
    (mesh(low.scene)! as SceneMesh).material,
  );
  assert.equal(body.animations, model.animations);
});

test("Packed close and distant characters can switch mesh without changing the live pose", async () => {
  const loaded = new Map<string, GLTF>();
  for (const name of actors.flat()) loaded.set(name, await rig(name));
  const requests: string[] = [];
  const first = loaded.get(actors[0][0])!;
  const cast = actorLibrary(first, 0, (name) => {
    requests.push(name);
    return loaded.get(name)!;
  });
  cast.preload();
  const person = new Player();
  person.place(224, -110, 0);
  person.stride = 0.36;
  person.speed = 1.5;
  person.change("walk");
  const body = cast.make(0, true);
  const update = studentPose(body, person);
  update(0.2);
  const mesh = () => body.scene.getObjectByProperty("isSkinnedMesh", true);
  const skeleton = (mesh() as SkinnedMesh).skeleton;
  const foot = skeleton.bones.find((b) => b.name === "foot_L");
  assert.ok(foot);
  const before = foot.getWorldPosition(new Vector3());
  const v = new Vector3();
  for (const [i, [full, light]] of actors.entries()) {
    const style = dyes * i + 1;
    for (const name of [full, light, full]) {
      const distance = name === light ? 33 : 4;
      body.detail(distance, style);
      await setImmediate();
      body.detail(distance, style);
      body.scene.updateMatrixWorld(true);
      assert.equal((mesh()! as SceneMesh).skeleton, skeleton);
      assert.ok(before.distanceTo(foot.getWorldPosition(new Vector3())) < 1e-6);
      const source = loaded
        .get(name)!
        .scene.getObjectByProperty("isSkinnedMesh", true) as SkinnedMesh;
      assert.equal((mesh()! as SkinnedMesh).geometry, source.geometry);
      const garment = (mesh()! as SceneMesh).geometry.getAttribute("_cloth");
      assert.ok(
        garment &&
          garment.count ===
            (mesh()! as SkinnedMesh).geometry.getAttribute("position").count,
        name,
      );
      let skin = false,
        coat = false;
      for (let i = 0; i < garment.count; i++) {
        if (garment.getX(i) === 0) skin = true;
        if (garment.getX(i) > 0.985) coat = true;
      }
      assert.ok(skin && coat, name);
      for (let j = 0; j < skeleton.bones.length; j++) {
        const alt = source.skeleton;
        assert.equal(alt.bones[j].name, skeleton.bones[j].name);
        for (let e = 0; e < 16; e++)
          assert.ok(
            Math.abs(
              skeleton.boneInverses[j].elements[e] -
                alt.boneInverses[j].elements[e],
            ) < 1e-5,
            "bind pose " + name,
          );
      }
      for (let j = 0; j < garment.count; j += 11) {
        (mesh()! as SkinnedMesh).getVertexPosition(j, v);
        assert.ok(Number.isFinite(v.length()) && v.length() < 2.6);
      }
    }
  }
  assert.equal(requests.length, new Set(requests).size);
});

// Every edge that crosses or follows the new neck seam has a matching
// edge in the opposite direction, even after animation and across UV seams.
function closedNeck(mesh: SceneMesh) {
  const {
    index,
    attributes: { position },
  } = mesh.geometry;
  const edges = new Map<string, boolean>(),
    ids = new Map<number, string>(),
    v = new Vector3();
  function point(i: number) {
    if (!ids.has(i)) {
      mesh.getVertexPosition(i, v);
      ids.set(
        i,
        v
          .toArray()
          .map((n) => Math.round(n * 1e5))
          .join(","),
      );
    }
    return ids.get(i);
  }
  for (let n = 0; n < index!.count; n += 3) {
    for (let j = 0; j < 3; j++) {
      const a = index!.array[n + j],
        b = index!.array[n + ((j + 1) % 3)];
      if (
        Math.abs(position.getY(a) - 0.601) > 0.01201 &&
        Math.abs(position.getY(b) - 0.601) > 0.01201
      )
        continue;
      const x = point(a),
        y = point(b);
      if (x === y) continue;
      if (!edges.delete(y + "/" + x)) edges.set(x + "/" + y, true);
    }
  }
  assert.ok(ids.size > 32);
  assert.equal(edges.size, 0, "Open edge " + edges.keys().next().value);
}

test("Every mixed outfit keeps the wearer's skin, hair and eyes with a closed neck while moving at both detail levels", async () => {
  const files = new Map<string, GLTF>();
  for (const name of actors.flat()) files.set(name, await rig(name));
  const cast = actorLibrary(files.get("student")!, 0, (name) =>
    files.get(name)!,
  );
  const body = cast.make(0, true);
  const meshes = (root: Object3D) => {
    const out: SceneMesh[] = [];
    root.traverse((o) => {
      if (o.isSkinnedMesh) out.push(o);
    });
    return out;
  };
  const player = new Player();
  player.place(0, 0, 0);
  const update = studentPose(body, player);
  for (const i of actors.keys())
    for (const j of outerwear.keys()) {
      if (i === j) continue;
      for (const lod of [0, 1]) {
        const style = appearance(i, j, 0);
        const range = lod ? 45 : 0;
        body.detail(range, style);
        await setImmediate();
        body.detail(range, style);
        const [skin, clothes, hair] = meshes(body.scene);
        const [face, trim] = meshes(files.get(actors[i][lod])!.scene);
        const [outfit] = meshes(files.get(actors[j][lod])!.scene);
        assert.equal(skin.material, face.material);
        assert.equal(clothes.material, outfit.material);
        assert.equal(hair.geometry, trim.geometry);
        assert.equal(skin.skeleton, hair.skeleton);
        assert.equal(skin.skeleton, clothes.skeleton);
        assert.ok(!skin.geometry.hasAttribute("_cloth"));
        assert.ok(clothes.geometry.hasAttribute("_cloth"));
        for (const state of ["walk", "run"]) {
          player.change(state);
          player.speed = state === "walk" ? 1.8 : 4.8;
          player.stride += 0.32;
          update(0.15);
          body.scene.updateMatrixWorld(true);
          closedNeck(skin);
        }
        body.detail(range, style + 1);
        const [reused, dyed] = meshes(body.scene);
        assert.equal(reused, skin);
        assert.equal(reused.material, face.material);
        assert.equal(dyed.geometry, clothes.geometry);
        assert.notEqual(dyed.material, outfit.material);
        const shirt = dyed.material,
          originalHair = hair.material;
        body.detail(range, appearance(i, j, 1, 3));
        const [sameFace, sameShirt, newHair] = meshes(body.scene);
        assert.equal(sameFace.material, face.material);
        assert.equal(sameShirt.material, shirt);
        assert.notEqual(newHair.material, originalHair);
        assert.equal(newHair.geometry, hair.geometry);
        body.detail(range, style);
        assert.equal(hair.material, originalHair);
      }
    }
});

function skinned(root: Object3D) {
  const result: SceneMesh[] = [];
  root.traverse((o) => {
    if (o.isSkinnedMesh) result.push(o);
  });
  return result;
}

function appearanceDigest(actor: Avatar) {
  return skinned(actor.scene).map(({ geometry, material }) => {
    const hash = createHash("sha256");
    hash.update(geometry.index!.array);
    for (const key of Object.keys(geometry.attributes).sort())
      hash.update(geometry.attributes[key].array);
    const shader = {
      uniforms: {} as Uniforms,
      vertexShader: "",
      fragmentShader: "",
    };
    (material.onBeforeCompile as (s: typeof shader) => void)(shader);
    hash.update(JSON.stringify(shader.uniforms));
    return hash.digest("hex");
  });
}

async function creatorLibrary() {
  const files = new Map<string, GLTF>();
  for (const name of [...actors.flat(), "portrait"])
    files.set(name, await rig(name));
  const cast = actorLibrary(
    files.get("student")!,
    0,
    (name) => files.get(name)!,
    false,
    files.get("portrait")!.scene,
  );
  cast.preload();
  return { files, cast };
}

test("Seats keep hair, glasses and the body visible through pose and detail changes", async () => {
  const { cast } = await creatorLibrary();
  const p = new Player();
  p.place(0, 0, 0);
  const camera = new PerspectiveCamera(54, 852 / 393, 0.075, 500);
  camera.position.set(0, 0.873, -1);
  camera.lookAt(0, 0.43, 0);
  camera.updateMatrixWorld(true);
  const frustum = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ),
  );
  const v = new Vector3();
  for (const id of actors.keys()) {
    const looks = [
      appearance(id, id, 0),
      customLook({ ...initial, sex: id % 2, outfit: id, hair: 1, glasses: 1 }),
    ];
    for (const look of looks) {
      const actor = cast.make(look, true);
      const pose = studentPose(actor, p, () => 0);
      await setImmediate();
      for (const [blend, distance] of [
        [0, 1],
        [0.5, 1],
        [1, 1],
        [1, 40],
        [0, 40],
      ]) {
        actor.detail(distance);
        p.seated = blend ? ({ kind: "ion" } as Sitting) : null;
        p.seatBlend = blend;
        for (let i = 0; i < 12; i++) pose(1 / 60);
        actor.scene.updateMatrixWorld(true);
        for (const mesh of skinned(actor.scene)) {
          // Populate the standing-pose cache before sitting, then verify the
          // same low landscape camera actually sees each seated surface.
          const visible = frustum.intersectsObject(mesh);
          if (blend === 1) assert.ok(visible, mesh.name);
          for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
            assert.ok(
              (mesh as Object3D as SkinnedMesh).boundingSphere!.containsPoint(
                mesh.getVertexPosition(j, v),
              ),
              mesh.name,
            );
          }
        }
      }
    }
  }
});

test("Changing builds and returning to a look restores the same body, clothes and details as a fresh rig", async () => {
  const { cast } = await creatorLibrary();
  const preview = cast.make(customLook(initial), true);
  for (const outfit of outerwear.keys())
    preview.detail(0, customLook({ ...initial, outfit }));
  await setImmediate();
  const full = Object.fromEntries(
    Object.entries(choices).map(([key, values]) => [key, values.length - 1]),
  );
  for (const sex of choices.sex.keys()) {
    for (const outfit of outerwear.keys()) {
      const builds = new Set<string>();
      for (const build of choices.build.keys()) {
        const look = customLook({ ...initial, sex, outfit, build });
        const fresh = cast.make(look, true);
        for (const range of [0, 40]) {
          fresh.detail(range, look);
          const expected = appearanceDigest(fresh);
          if (range === 0) builds.add(expected[1]);
          for (const previous of [
            { ...full, sex, outfit, build: (build + 1) % choices.build.length },
            { ...full, sex: 1 - sex, outfit: (outfit + 1) % outerwear.length },
          ]) {
            preview.detail(range, customLook(previous));
            preview.detail(range, look);
            assert.deepEqual(
              appearanceDigest(preview),
              expected,
              JSON.stringify({ sex, outfit, build, range }),
            );
          }
        }
      }
      assert.equal(builds.size, choices.build.length);
    }
  }
});

test("Narrow garment folds keep their orientation through extreme changes in proportions", async () => {
  const { files, cast } = await creatorLibrary();
  const preview = cast.make(customLook(initial), true);
  const a = new Vector3(),
    u = new Vector3(),
    v = new Vector3();
  const before = new Vector3(),
    after = new Vector3();
  function normal(
    target: Vector3,
    points: InterleavedBufferAttribute | BufferAttribute,
    index: number[],
    i: number,
  ) {
    a.fromBufferAttribute(points, index[i]);
    u.fromBufferAttribute(points, index[i + 1]).sub(a);
    v.fromBufferAttribute(points, index[i + 2]).sub(a);
    return target.crossVectors(u, v);
  }
  for (const [outfit, build, shoulders, chest, waist, hips] of [
    [0, 4, 0, 0, 4, 4],
    [1, 1, 0, 0, 0, 0],
    [2, 4, 4, 0, 4, 0],
    [2, 1, 0, 4, 0, 4],
    [3, 2, 4, 4, 4, 4],
  ]) {
    for (const sex of choices.sex.keys()) {
      const look = customLook({
        ...initial,
        sex,
        outfit,
        build,
        shoulders,
        chest,
        waist,
        hips,
      });
      preview.detail(0, look);
      await setImmediate();
      for (const [lod, range] of [0, 40].entries()) {
        preview.detail(range, look);
        const target = skinned(preview.scene)[1].geometry;
        const source = skinned(files.get(actors[outfit][lod])!.scene).find(
          (m) => m.geometry.hasAttribute("_cloth"),
        )!.geometry;
        const index = target.index!.array;
        for (let i = 0; i < index.length; i += 3) {
          normal(
            before,
            source.attributes.position,
            index as unknown as number[],
            i,
          );
          normal(
            after,
            target.attributes.position,
            index as unknown as number[],
            i,
          );
          assert.ok(
            before.dot(after) >= 0,
            [outfit, build, sex, lod, i].join("/"),
          );
        }
      }
    }
  }
});

test("Each body adjustment changes the worn garment at all five stops and preserves the head, wrists and feet", async () => {
  const source = await rig("student"),
    kit = await rig("portrait");
  const cast = actorLibrary(source, 0, () => source, false, kit.scene);
  const base = customLook(initial);
  const actor = cast.make(base, true);
  const original = appearanceDigest(actor);
  const [skin, coat] = skinned(actor.scene);
  const anchors: [number | Vector3, number, Vector3Like][] = [];
  for (const [part, mesh] of [skin, coat].entries()) {
    const p = mesh.geometry.attributes.position;
    for (const i of new Set(mesh.geometry.index!.array)) {
      if (p.getY(i) > 0.59 || p.getY(i) < -0.85 || Math.abs(p.getX(i)) > 0.59)
        anchors.push([part, i, new Vector3().fromBufferAttribute(p, i)]);
    }
  }
  const point = new Vector3();
  for (const key of Object.keys(standardFit)) {
    const variants = new Set<string>();
    for (const i of choices[key].keys()) {
      actor.detail(0, customLook({ ...initial, [key]: i }));
      const meshes = skinned(actor.scene);
      const suit = meshes[1].geometry;
      const values = new Float32Array(suit.index!.count * 3);
      for (const [n, index] of suit.index!.array.entries())
        point
          .fromBufferAttribute(suit.attributes.position, index)
          .toArray(values, n * 3);
      for (const [part, index, expected] of anchors) {
        point.fromBufferAttribute(
          meshes[part as number].geometry.attributes.position,
          index,
        );
        assert.ok(point.equals(expected), key);
      }
      variants.add(createHash("sha256").update(values).digest("hex"));
    }
    assert.equal(variants.size, choices[key].length, key);
    actor.detail(0, base);
    assert.deepEqual(appearanceDigest(actor), original);
  }
});

test("Headwear, frames and jewellery are closed and face outwards at both detail levels", async () => {
  const kit = (await rig("portrait")).scene;
  function check(g: BufferGeometry) {
    const { position } = g.attributes,
      { array } = g.index!;
    const a = new Vector3(),
      b = new Vector3(),
      c = new Vector3();
    const edges = new Set<number>();
    let volume = 0;
    for (let i = 0; i < array.length; i += 3) {
      a.fromBufferAttribute(position, array[i]);
      b.fromBufferAttribute(position, array[i + 1]).sub(a);
      c.fromBufferAttribute(position, array[i + 2]).sub(a);
      const cross = b.cross(c);
      assert.ok(cross.lengthSq() > 1e-26);
      volume += a.dot(cross);
      for (let j = 0; j < 3; j++) {
        const u = array[i + j],
          v = array[i + ((j + 1) % 3)];
        if (!edges.delete(v * position.count + u)) {
          const id = u * position.count + v;
          assert.ok(!edges.has(id));
          edges.add(id);
        }
      }
    }
    assert.equal(edges.size, 0);
    assert.ok(volume > 0);
  }
  for (const low of [true, false]) {
    const face = (kit.getObjectByName(low ? "low_face" : "face")! as SceneMesh)
      .geometry;
    for (const sex of choices.sex.keys()) {
      for (const hat of choices.hat.keys()) headwear({ sex, hat }, low, check);
      for (const glasses of choices.glasses.keys())
        if (glasses) check(eyewear({ sex, glasses }, low)[0]);
    }
    for (const key of ["earrings", "piercing"])
      for (const id of choices[key].keys())
        jewellery(face, { ...initial, [key]: id }, low, check);
  }
});

test("All twelve sculpted heads fit every outfit at both resolutions while animating", async () => {
  const { cast } = await creatorLibrary();
  const person = new Player();
  person.place(0, 0, 0);
  const actor = cast.make(customLook(initial), true);
  const pose = studentPose(actor, person);
  const skeleton = skinned(actor.scene)[0].skeleton!;
  const foot = skeleton.bones.find((b) => b.name === "foot_L")!;
  const before = foot.getWorldPosition(new Vector3());
  const v = new Vector3();
  let index = 0;
  for (const sex of [0, 1]) {
    for (const face of choices.face.keys()) {
      for (const outfit of outerwear.keys()) {
        const t: Record<string, number> = { ...initial, sex, face, outfit };
        for (const key of [
          "build",
          "shape",
          "jaw",
          "eyes",
          "nose",
          "lips",
          "hair",
          "brow",
          "glasses",
          "hat",
          "earrings",
          "piercing",
        ])
          t[key] = index % choices[key].length;
        const look = customLook(t);
        for (const range of [2, 40]) {
          actor.detail(range, look);
          await setImmediate();
          actor.detail(range, look);
          const objects = skinned(actor.scene);
          assert.equal(objects.length, 3);
          const [skin, clothes, trim] = objects;
          const regions = new Set(trim.geometry.attributes._region.array);
          assert.deepEqual(
            [...regions],
            [
              ...(t.hair === 10 ? [] : [0]),
              1,
              2,
              ...(t.glasses ? [3] : []),
              ...([4, 6, 7].includes(t.glasses) ? [4] : []),
              ...(t.hat ? [5] : []),
              ...(t.hat === 5 ? [6] : []),
              ...(t.earrings || t.piercing ? [7] : []),
            ],
          );
          assert.ok(clothes.geometry.hasAttribute("_cloth"));
          assert.ok(!skin.geometry.hasAttribute("_cloth"));
          assert.equal(skin.material.customProgramCacheKey(), "portrait-face");
          assert.equal(
            trim.material.customProgramCacheKey(),
            "portrait-details",
          );
          for (const part of objects) {
            assert.equal(part.skeleton, skeleton);
            const { position, skinWeight } = part.geometry.attributes;
            for (let i = 0; i < position.count; i += 43) {
              assert.ok(
                Math.abs(
                  [0, 1, 2, 3].reduce(
                    (n, k) => n + skinWeight.getComponent(i, k),
                    0,
                  ) - 1,
                ) < 0.01,
              );
              part.getVertexPosition(i, v);
              assert.ok(Number.isFinite(v.length()) && v.length() < 2.6);
            }
          }
          assert.ok(foot.getWorldPosition(v).distanceTo(before) < 1e-6);
          for (const action of ["walk", "run"]) {
            person.change(action);
            person.speed = action === "walk" ? 1.8 : 4.8;
            person.stride += 0.3;
            pose(0.14);
            actor.scene.updateMatrixWorld(true);
            closedNeck(skin);
          }
          foot.getWorldPosition(before);
        }
        index++;
      }
    }
  }
});
test("Each face target changes the mesh, dyes preserve geometry and players stay independent", async () => {
  const source = await rig("student"),
    kit = await rig("portrait");
  const cast = actorLibrary(source, 0, () => source, false, kit.scene);
  const style = customLook(initial);
  const a = cast.make(style, true),
    b = cast.make(style, true);
  const [skin, suit, hair] = skinned(a.scene);
  const [other] = skinned(b.scene);
  function parameters(mesh: SceneMesh) {
    const shader = {
      uniforms: {} as Uniforms,
      vertexShader: "",
      fragmentShader: "",
    };
    (mesh.material.onBeforeCompile as (s: typeof shader) => void)(shader);
    return shader.uniforms;
  }
  const uniforms = parameters(skin),
    neighbour = parameters(other);
  const copy = uniforms.skinTint.value.clone();
  let disposed = false;
  skin.geometry.addEventListener("dispose", () => {
    disposed = true;
  });
  const t: Record<string, number> = {
    ...initial,
    skin: 7,
    shade: 5,
    iris: 2,
    lipColour: 2,
    fabric: 5,
    pants: 3,
    shoes: 2,
    beard: 4,
    complexion: 1,
    dye: 2,
    tips: 9,
    shadow: 6,
    liner: 2,
    otherEye: 6,
    blush: 3,
    scar: 2,
    ink: 4,
    pattern: 3,
    accent: 2,
    hatColour: 2,
    metal: 3,
  };
  a.detail(0, customLook(t));
  const changed = skinned(a.scene);
  for (const [i, part] of [skin, suit, hair].entries()) {
    assert.equal(changed[i].geometry, part.geometry);
    assert.equal(changed[i].material, part.material);
  }
  assert.equal(disposed, false);
  a.detail(0, customLook({ ...t, hair: 5, glasses: 1 }));
  const [sameBody, sameOutfit, styled] = skinned(a.scene);
  assert.equal(sameBody, skin);
  assert.equal(sameOutfit, suit);
  assert.notEqual(styled.geometry, hair.geometry);
  assert.equal(styled.material, hair.material);
  assert.equal(disposed, false);
  assert.ok(copy.equals(neighbour.skinTint.value));
  assert.ok(!copy.equals(uniforms.skinTint.value));
  assert.equal(uniforms.facialHair.value, 4);
  assert.equal(uniforms.complexion.value, 1);
  assert.equal(uniforms.hairDye.value, 2);
  assert.equal(uniforms.pattern.value, 3);
  assert.equal(
    "#" + uniforms.rightIris.value.getHexString(),
    swatches.iris[5][1],
  );
  for (const [uniform, key] of Object.entries({
    skinTone: "skin",
    irisTint: "iris",
    hairTint: "shade",
    tipTint: "tips",
    lipTint: "lipColour",
    hatTint: "hatColour",
    shadowTint: "shadow",
    metalTint: "metal",
    shirtTint: "fabric",
    patternTint: "accent",
    pantsTint: "pants",
    shoeTint: "shoes",
  }))
    assert.equal(
      "#" + uniforms[uniform].value.getHexString(),
      swatches[key][t[key]][1],
    );
  for (const key of ["shape", "jaw", "eyes", "nose", "lips", "face"]) {
    const meshes = new Set<string>();
    for (const i of choices[key].keys()) {
      a.detail(0, customLook({ ...initial, [key]: i }));
      const [surface] = skinned(a.scene);
      const positions = surface.geometry.attributes.position.array;
      meshes.add(createHash("sha256").update(positions).digest("hex"));
    }
    assert.equal(meshes.size, choices[key].length, key);
  }
  assert.equal(disposed, true);
  assert.equal(skinned(b.scene)[0], other);
});
test("Randomized looks favour common features over rare accessories", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const count = { piercing: 0, ink: 0, otherEye: 0, dyed: 0, beard: 0 };
  const n = 4000;
  for (const sex of [0, 1])
    for (let i = 0; i < n; i++) {
      const look = shuffle({ ...initial, sex }, random);
      count.piercing += Number(look.piercing > 0);
      count.ink += Number(look.ink > 0);
      count.otherEye += Number(look.otherEye > 0);
      count.dyed += Number(look.shade > 7);
      if (sex === 1) count.beard += Number(look.beard > 0);
    }
  assert.ok(count.piercing / (2 * n) < 0.1, String(count.piercing));
  assert.ok(count.ink / (2 * n) < 0.05);
  assert.ok(count.otherEye / (2 * n) < 0.01);
  assert.ok(count.dyed / (2 * n) < 0.05);
  assert.equal(count.beard, 0);
});
