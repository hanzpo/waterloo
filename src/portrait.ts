import type { Edge } from "./types.ts";
import type { SceneMesh } from "./types.ts";
import * as T from "three";
import {
  deepCloneAttribute,
  mergeGeometries,
} from "three/addons/utils/BufferGeometryUtils.js";
import { cuts, standardFit } from "./traits.ts";
import { traitsOf } from "./appearance.ts";
import { fitBody } from "./physique.ts";
import { fitOutfit } from "./wardrobe.ts";
import { finishes } from "./portrait-materials.ts";
import { eyewear } from "./eyewear.ts";
import { fitHair, headwear, jewellery } from "./gear.ts";

const { smoothstep } = T.MathUtils;
// Mix the three MakeHuman bases for each sex. Apply the same weights to
// the eyes, brows and hair so the fitted parts follow the new contours.
const bases = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [0.53, 0.47, 0],
  [0, 0.45, 0.55],
  [0.5, 0, 0.5],
];
// Bake the few active MakeHuman targets once on a profile change, before
// skinning. No per-frame morph texture or uniform limits on mobile GPUs.
function sculpt(part: any, settings: any) {
  const source = part.geometry,
    { position, uv } = source.attributes;
  const dest = new T.BufferGeometry(),
    points = new Float32Array(position.count * 3);
  const { sex, face } = settings;
  const offsets: { target: any; weight: number }[] = [];
  function add(key: string, weight: number) {
    const target =
      source.morphAttributes.position[part.morphTargetDictionary[key]];
    if (weight && target) offsets.push({ target, weight });
  }
  bases[face].forEach((weight, i) => add("head" + (sex * 3 + i), weight));
  for (const name of ["shape", "jaw", "nose", "eyes", "lips"])
    if (settings[name as keyof typeof settings])
      add(name + settings[name as keyof typeof settings], 1);
  for (let i = 0; i < position.count; i++) {
    for (let k = 0; k < 3; k++) {
      let v = position.getComponent(i, k);
      for (const { target, weight } of offsets)
        v += weight * target.getComponent(i, k);
      points[i * 3 + k] = v;
    }
  }
  dest.setIndex(source.index.clone());
  dest.setAttribute("position", new T.BufferAttribute(points, 3));
  dest.setAttribute("uv", deepCloneAttribute(uv));
  dest.computeVertexNormals();
  return dest;
}

function attach(g: T.BufferGeometry, bones: ArrayLike<number>, part?: number) {
  const { position } = g.attributes;
  const ids = new Uint8Array(position.count * 4);
  const weights = new Float32Array(position.count * 4);
  const regions = new Uint8Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const h = position.getY(i);
    const head =
      part === undefined
        ? smoothstep(h, 0.609, 0.663)
        : part === 0
          ? smoothstep(h, 0.46, 0.664)
          : 1;
    const chest =
      part === undefined
        ? 0.37 * (1 - smoothstep(h, 0.61, 0.638))
        : part === 0
          ? 1 - smoothstep(h, 0.414, 0.59)
          : 0;
    ids.set(bones, i * 4);
    weights.set([head, (1 - head) * (1 - chest), (1 - head) * chest], i * 4);
    regions[i] = part!;
  }
  g.setAttribute("skinIndex", new T.BufferAttribute(ids, 4));
  g.setAttribute("skinWeight", new T.BufferAttribute(weights, 4));
  if (part !== undefined)
    g.setAttribute("_region", new T.BufferAttribute(regions, 1));
  return g;
}

function details(
  get: (name: string) => any,
  t: any,
  bones: ArrayLike<number>,
  low: number,
  head: T.BufferGeometry,
) {
  const items: T.BufferGeometry[] = [];
  const add = (g: T.BufferGeometry, region: number) =>
    items.push(attach(g, bones, region));
  const cut = cuts[t.hair][1];
  const hair = cut && sculpt(get(cut), t);
  if (hair) {
    fitHair(hair, t);
    add(hair, 0);
  }
  add(sculpt(get("high-poly"), t), 1);
  add(sculpt(get("eyebrow" + String(t.brow + 1).padStart(3, "0")), t), 2);
  if (t.glasses) {
    const [frames, lenses] = eyewear(t, low);
    add(frames, 3);
    if (lenses) add(lenses, 4);
  }
  headwear(t, low, add, hair);
  jewellery(head, t, low, add);
  return mergeGeometries(items);
}

// Bound the cache to one near and one distant suit per rig. Colour changes
// only update uniforms. Fitting glasses or changing hair can leave the
// much larger body, neck stitching and skinning buffers in place.
export function dress(kit: T.Group) {
  const cache: {
    views: any;
    person: any;
    outfit: any;
    style: any;
    traits:
      | Record<string, number>
      | {
          skin: number;
          shade: number;
          shoulders: number;
          chest: number;
          arms: number;
          waist: number;
          hips: number;
          legs: number;
        };
    tint: any;
  }[] = [];
  return (person: any[], outfit: SceneMesh[], style: number, low: number) => {
    const last = cache[+low];
    const sameRig = last?.person === person && last.outfit === outfit;
    if (sameRig && last.style === style) return last.views;

    const t = traitsOf(style);
    const changed = (...keys: string[]) =>
      !sameRig ||
      keys.some((k) => (last.traits as any)[k] !== t[k as keyof typeof t]);
    const bodyChanged = changed(
      "sex",
      "face",
      "build",
      ...Object.keys(standardFit),
      "shape",
      "jaw",
      "nose",
      "eyes",
      "lips",
    );
    const trimChanged =
      changed(
        "sex",
        "face",
        "hair",
        "brow",
        "glasses",
        "hat",
        "earrings",
        "piercing",
      ) ||
      (t.piercing && changed("nose", "lips", "shape", "jaw", "eyes"));
    if (!bodyChanged && !trimChanged) {
      last.tint(t);
      last.style = style;
      last.traits = t;
      return last.views;
    }

    const source = person.find((o: SceneMesh) =>
      o.geometry.hasAttribute("_cloth"),
    );
    const bones = ["head", "neck", "chest"].map((name) =>
      source.skeleton.bones.findIndex((b: any) => b.name === name),
    );
    const get = (name: string) =>
      kit.getObjectByName((low ? "low_" : "") + name);
    let [wearer, clothes, trim] = last?.views ?? [];
    if (bodyChanged) {
      const face = attach(sculpt(get("face"), t), bones);
      [wearer, clothes] = fitOutfit(person, outfit, t.outfit, face);
      fitBody(wearer.geometry, t);
      fitBody(clothes.geometry, t);
      clothes.geometry.computeVertexNormals();
    }
    if (trimChanged) {
      trim = source.clone(false);
      trim.geometry = details(get, t, bones, low, wearer.geometry);
      trim.material = (get("high-poly")! as T.Mesh).material;
    }
    const views = [wearer, clothes, trim];
    if (last)
      for (const [i, mesh] of last.views.entries()) {
        if (mesh === views[i]) continue;
        mesh.geometry.dispose();
        if (sameRig) views[i].material = mesh.material;
        else mesh.material.dispose();
      }
    const tint = sameRig ? last.tint : finishes(views, t.sex);
    tint(t);
    cache[+low] = { views, person, outfit, style, traits: t, tint };
    return views;
  };
}
