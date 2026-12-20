import { own, perVertex } from "./rho-own.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";

import type {
  BufferGeometry,
  Skeleton,
  Bone,
  MeshStandardMaterial,
} from "three";
import type { SceneMesh } from "./types.ts";

import {
  BufferAttribute,
  Color,
  Group,
  Matrix4,
  Object3D,
  SkinnedMesh,
  Sphere,
  Vector3,
} from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import {
  actorId,
  actors,
  dyes,
  hairColours,
  hairId,
  naturalHair,
  outfitId,
  isCustom,
  traitsOf,
  type Look,
} from "./appearance.ts";
import { fitCollar, fitOutfit, fitPonytail } from "./wardrobe.ts";
import { dress } from "./portrait.ts";
import { swatches } from "./traits.ts";

// The natural hair of one face, read by its dye.
interface HairSource {
  colour: string;
  median: number;
  ponytail?: boolean;
  curls?: boolean;
}
type Loaded = Pick<GLTF, "scene">;
type Tailor = ReturnType<typeof dress>;
export type Avatar = ReturnType<ReturnType<typeof actorLibrary>["make"]>;

const finishes = new WeakMap<
  MeshStandardMaterial,
  Partial<Record<string | number, MeshStandardMaterial>>
>();
function finish<K extends string | number>(
  material: MeshStandardMaterial,
  index: K,
  apply: (tinted: MeshStandardMaterial, index: K, source: HairSource) => void,
  source?: HairSource,
) {
  if (!index) return material;
  if (!finishes.has(material)) finishes.set(material, {});
  const variants = finishes.get(material)!;
  if (variants[index]) return variants[index];
  const tinted = material.clone();
  apply(tinted, index, source!);
  variants[index] = tinted;
  return tinted;
}

// Preserve the lightness of seams, contact shadows and fold highlights.
function fabric(tinted: MeshStandardMaterial, index: string | number) {
  // Staff uniform swatches are local to their station. Keep the saved
  // and networked profile palette independent of any scripted outfits.
  const dye = new Color(
    (typeof index === "string" ? index : swatches.fabric[index][1])!,
  );
  tinted.onBeforeCompile = own("walkerCloth", {
    values: new Float32Array([...dye.toArray(), 0]),
    extra: perVertex("_cloth", 255),
  });
}
// The curl mesh uses intersecting, double-sided strips. Light both sides
// from the crown's ellipsoid instead of exposing dark bands on the backs
// of strips. Use the shared normalized head space before skinning.
export function roundCurls(geometry: BufferGeometry) {
  const { position, normal, uv } = geometry.attributes;
  const at = new Vector3();
  const round = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    at.fromBufferAttribute(normal, i);
    if (uv.getY(i) < 2 / 3) {
      at.fromBufferAttribute(position, i);
      at.set(at.x * 1.47, at.y - 0.762, at.z + 0.024).normalize();
    }
    at.toArray(round, i * 3);
  }
  geometry.setAttribute("normal", new BufferAttribute(round, 3));
}
function hair(
  tinted: MeshStandardMaterial,
  index: number,
  { median, curls }: HairSource,
) {
  const tint = new Color(hairColours[index][1]!);
  tinted.onBeforeCompile = own("walkerHair", {
    values: new Float32Array([...tint.toArray(), median]),
    b: curls ? 1 : 0,
  });
}
function parts(scene: Object3D) {
  const meshes: SceneMesh[] = [];
  scene.traverse((o) => {
    if (o.isSkinnedMesh) meshes.push(o);
  });
  if (!meshes.length) throw new Error("Actor contains no skinned surfaces");
  return meshes;
}

// Only the full models carry the complete animation set. If a saved face
// is temporarily unavailable, borrow another rig and stream the requested
// surfaces normally. Prefer an outfit we were going to download anyway.
export async function loadRig(look: Look, load: (a: string) => Promise<GLTF>) {
  const order = new Set([actorId(look), outfitId(look), ...actors.keys()]);
  let firstError: unknown;
  for (const id of order) {
    try {
      return { model: await load(actors[id][0]), id };
    } catch (error) {
      firstError ??= error;
    }
  }
  throw firstError;
}

// All distance levels share one live skeleton. Replacing only its bound
// surfaces preserves the current action, foot phase and hand contacts.
export function actorLibrary(
  local: GLTF,
  original: number,
  load: (filename: string) => Loaded | Promise<Loaded>,
  phone = false,
  portrait?: Group | null,
  lime?: GLTF,
) {
  const ready = new Map<number, SceneMesh[]>(),
    pending = new Map<number, boolean>(),
    delayed = new Map<number, number>();
  const queue: number[] = [];
  let inFlight = 0,
    prepare: (group: Group) => Promise<unknown> | undefined;
  const originals = parts(local.scene);
  const meshCache = new WeakMap<
    SceneMesh,
    WeakMap<Skeleton, SkinnedMesh<BufferGeometry, MeshStandardMaterial>>
  >();
  const hairSource = new WeakMap<SceneMesh, HairSource>();
  function accept(id: number, root: Object3D) {
    const skins = parts(root);
    const joints = originals[0].skeleton!.bones;
    for (const mesh of skins) {
      const bones = mesh.skeleton!.bones;
      if (
        joints.length !== bones.length ||
        joints.some((b, i) => bones[i].name !== b.name)
      )
        throw Error("Incompatible actor skeleton " + id);
      if (mesh.geometry.hasAttribute("_cloth")) {
        fitCollar(mesh.geometry, id >> 1);
      } else {
        const hair = naturalHair[id >> 1];
        hairSource.set(mesh, hair);
        if (hair.ponytail && id & 1) fitPonytail(mesh.geometry);
        if (hair.curls) {
          mesh.material.roughness = 0.82;
          mesh.material.onBeforeCompile = own("curls");
          roundCurls(mesh.geometry);
        }
      }
    }
    ready.set(id, skins);
  }
  accept(original * 2, local.scene);
  function pump() {
    while (queue.length && inFlight < (phone ? 1 : 2)) {
      const key = queue.shift()!;
      inFlight++;
      const filename = actors[key >> 1][key & 1];
      Promise.resolve()
        .then(() => load(filename))
        .then(({ scene }: { scene: Object3D }) => accept(key, scene))
        .catch((error: unknown) => {
          console.warn(
            "Keeping current outfit until " + filename + " loads",
            error,
          );
          delayed.set(key, performance.now() + 30000);
        })
        .finally(() => {
          pending.delete(key);
          inFlight--;
          pump();
        });
    }
  }
  function request(key: number) {
    if (
      ready.has(key) ||
      pending.has(key) ||
      delayed.get(key)! > performance.now()
    )
      return;
    pending.set(key, true);
    if (key & 1) queue.push(key);
    else queue.unshift(key);
    pump();
  }
  // Reuse a fitted pair across all colours, room slots and preview changes.
  const fitted = new Map<number, SceneMesh[]>();
  function surfaces(
    look: number,
    high: boolean,
    tailor: Tailor | false | undefined,
  ): SceneMesh[] {
    const face = actorId(look) * 2 + Number(!high);
    const outfit = outfitId(look) * 2 + Number(!high);
    request(face);
    if (face === outfit && !tailor)
      return ready.get(face) ?? ready.get(face ^ 1) ?? originals;
    request(outfit);
    // Prefer a matching pair. If one download failed the two resolutions
    // can still share a skeleton and join along the same neck planes.
    const fallback = !ready.has(face) || !ready.has(outfit);
    const a = fallback && ready.has(face ^ 1) ? face ^ 1 : face;
    const b = fallback && ready.has(outfit ^ 1) ? outfit ^ 1 : outfit;
    if (!ready.has(a) || !ready.has(b)) return ready.get(a) ?? originals;
    if (tailor) return tailor(ready.get(a)!, ready.get(b)!, look, !high);
    const key = a * actors.length * 2 + b;
    if (!fitted.has(key))
      fitted.set(key, fitOutfit(ready.get(a)!, ready.get(b)!, outfitId(look)));
    return fitted.get(key)!;
  }
  function make(look: number | string, near = false, uniform?: string) {
    const scene = clone(local.scene);
    const cloned = parts(scene);
    const skeleton = cloned[0].skeleton!;
    const parent = cloned[0].parent!;
    for (const mesh of cloned) mesh.removeFromParent();
    // SkinnedMesh otherwise caches a sphere from the first rendered pose.
    // Track this rig's joints across outfit and LOD swaps, without skinning
    // every vertex again just to decide visibility.
    const headBounds = new Sphere(new Vector3(0, 1.6, 0), 0.5);
    const bodyBounds = new Sphere(new Vector3(0, 0.93, 0), 1.32);
    const toLocal = new Matrix4();
    function updateBounds({ head, hips }: Record<string, Object3D>) {
      head.updateWorldMatrix(true, false);
      parent.updateWorldMatrix(true, false);
      toLocal.copy(parent.matrixWorld).invert();
      headBounds.center
        .setFromMatrixPosition(head.matrixWorld)
        .applyMatrix4(toLocal);
      bodyBounds.center
        .setFromMatrixPosition(hips.matrixWorld)
        .applyMatrix4(toLocal);
    }
    // Between two poses the joints only move with the root. The bindings and
    // the uploaded joints cancel that motion out, so leave both as they are.
    let resting = false,
      uploaded = false;
    const held = (o: Object3D) => {
      const { updateMatrixWorld } = o;
      return function (this: Object3D & Partial<SceneMesh>, force?: boolean) {
        if (!resting) updateMatrixWorld.call(this, force);
        else if (this.isSkinnedMesh)
          Object3D.prototype.updateMatrixWorld.call(this, force);
      };
    };
    for (const bone of skeleton.bones)
      if (!(bone.parent as Bone | null)?.isBone)
        bone.updateMatrixWorld = held(bone);
    const { update } = skeleton;
    skeleton.update = function () {
      if (resting && uploaded) return;
      uploaded = true;
      update.call(this);
    };
    function hold(value: boolean) {
      resting = value;
      if (!resting) uploaded = false;
    }
    let current: SceneMesh[] | null = null,
      lastStyle: string | number,
      wardrobe: Tailor | undefined,
      high = near,
      views: ReturnType<typeof bindings> = [],
      spare: SceneMesh[] | null = null;
    // Cache only the bindings for a live rig. Geometry and materials
    // remain shared even when every pedestrian has a different outfit.
    function bindings(target: SceneMesh[], style: number, custom: boolean) {
      return target.map((source: SceneMesh) => {
        if (!meshCache.has(source)) meshCache.set(source, new WeakMap());
        const cache = meshCache.get(source)!;
        let mesh = cache.get(skeleton);
        if (!mesh) {
          mesh = new SkinnedMesh(source.geometry, source.material);
          mesh.name = source.name;
          mesh.position.copy(source.position);
          mesh.rotation.copy(source.rotation);
          mesh.scale.copy(source.scale);
          mesh.bind(skeleton, source.bindMatrix);
          mesh.boundingSphere =
            hairSource.has(source) || source.geometry.hasAttribute("_region")
              ? headBounds
              : bodyBounds;
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.updateMatrixWorld = held(mesh);
          cache.set(skeleton, mesh);
        }
        const m = source.material;
        if (custom && wardrobe) mesh.material = m;
        else if (source.geometry.hasAttribute("_cloth"))
          mesh.material = finish(
            m,
            uniform ?? (custom ? traitsOf(style).fabric : style % dyes),
            fabric,
          );
        else if (hairSource.has(source))
          mesh.material = finish(
            m,
            custom ? 0 : hairId(style),
            hair,
            hairSource.get(source),
          );
        else mesh.material = m;
        return mesh;
      });
    }
    function detail(range: number, style = look) {
      high = range < (phone ? 8 : 14) + (high ? 3 : 0);
      const custom = isCustom(style);
      if (custom && portrait) wardrobe ??= dress(portrait);
      const target = surfaces(style as number, high, custom && wardrobe);
      if (target === current && lastStyle === style) return false;
      lastStyle = style;
      current = target;
      for (const mesh of views) mesh.removeFromParent();
      views = bindings(target, style as number, custom);
      for (const mesh of views) parent.add(mesh);
      return true;
    }
    function warm(style = look) {
      if (!prepare) return;
      const custom = isCustom(style);
      const target = surfaces(style as number, !high, custom && wardrobe);
      if (target === current || target === spare) return;
      spare = target;
      const group = new Group();
      for (const mesh of bindings(target, style as number, custom))
        if (!mesh.parent) group.add(mesh);
      prepare(group)?.catch?.(() => {});
      group.clear();
    }
    detail(near ? 0 : 100);
    return {
      scene,
      animations: local.animations,
      get surfaces() {
        return views;
      },
      detail,
      hold,
      warm,
      updateBounds,
      lime,
      phone,
    };
  }
  function loaded(id: number) {
    if (ready.has(2 * id) || ready.has(2 * id + 1)) return true;
    request(2 * id + 1);
    return false;
  }
  return {
    make,
    get detailed() {
      return !!portrait;
    },
    async retryPortrait() {
      portrait = (await load("portrait")).scene;
    },
    available(look: Look) {
      return loaded(actorId(look)) && loaded(outfitId(look));
    },
    bind(compile: (group: Group) => Promise<unknown> | undefined) {
      prepare = compile;
    },
    preload() {
      for (let i = 0; i < actors.length; i++) request(2 * i + 1);
    },
  };
}
