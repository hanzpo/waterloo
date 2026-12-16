import type { BufferAttribute, Mesh } from "three";
import type { SceneMesh } from "./types.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Uint8BufferAttribute,
  MathUtils,
} from "three";
import { deepCloneAttribute } from "three/addons/utils/BufferGeometryUtils.js";
import { outerwear } from "./appearance.ts";

// All eight MakeHuman exports share the same rig, quantization frame and
// skin atlas. Sleeves end at different heights, so keep the arms, hands
// and collar with the garment but sample them from the wearer's skin map.
const prepared = new WeakSet<BufferGeometry>();
// Simplifying the ponytail cap and scalp separately leaves the edges of
// the coarse triangles crossing each other. Give the cap about 5 mm of
// clearance, tapering to zero at the tie and nape. Brows share this mesh.
export function fitPonytail(geometry: BufferGeometry) {
  if (prepared.has(geometry)) return;
  prepared.add(geometry);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    if (uv.getY(i) >= 2 / 3) continue;
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const extra =
      0.072 *
      MathUtils.smoothstep(y, 0.69, 0.734) *
      MathUtils.smoothstep(z, -0.155, -0.113);
    position.setXYZ(
      i,
      x * (1 + extra),
      y + (y - 0.752) * extra,
      z + (z + 0.012) * extra,
    );
  }
}

export function fitCollar(geometry: BufferGeometry, style: number) {
  // Give the rear collar room for the neck when the head turns. Apply
  // once per loaded mesh before any shared views or combinations are made.
  if (!geometry.hasAttribute("_cloth") || prepared.has(geometry)) return;
  prepared.add(geometry);
  const { collar: depth, lift } = outerwear[style];
  if (!depth) return;
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const h = position.getY(i),
      z = position.getZ(i);
    if (h < 0.535 || h > 0.666 || z > -0.02 || uv.getY(i) < 0.5) continue;
    const inset =
      MathUtils.smoothstep(-z, 0.02, 0.065) *
      (1 - MathUtils.smoothstep(Math.abs(position.getX(i)), 0.07, 0.14)) *
      MathUtils.smoothstep(h, 0.535, 0.583);
    position.setZ(i, z - depth * inset);
    if (lift) position.setY(i, h + lift * inset);
  }
}

type Vertices = Record<
  "position" | "normal" | "uv" | "skinIndex" | "skinWeight",
  number[]
>;

function skin(
  g: BufferGeometry,
  head: boolean,
  vertices: Vertices,
  triangles: number[],
) {
  const { position, uv, normal, skinIndex, skinWeight } = g.attributes;
  const ids = new Map<number, number>(),
    ring: { v: number; angle: number }[] = [],
    clothing: number[] = [];
  // These planes lie inside the closed part of every exported neck, above
  // the shoulders and below the chin, in normalized mesh coordinates.
  const cut = head ? 0.613 : 0.589;
  function vertex(i: number, j = i) {
    const y = position.getY(i);
    const t = i === j ? 0 : (cut - y) / (position.getY(j) - y);
    const index = vertices.position.length / 3;
    for (const [name, attribute] of Object.entries({ position, normal, uv })) {
      for (let k = 0; k < attribute.itemSize; k++) {
        const a = attribute.getComponent(i, k);
        vertices[name as keyof Vertices].push(
          a + (attribute.getComponent(j, k) - a) * t,
        );
      }
    }
    if (i === j) {
      for (let k = 0; k < 4; k++) {
        vertices.skinIndex.push(skinIndex.getComponent(i, k));
        vertices.skinWeight.push(skinWeight.getComponent(i, k));
      }
    } else {
      const weights = new Map<number, number>();
      for (const [id, scale] of [
        [i, 1 - t],
        [j, t],
      ]) {
        for (let k = 0; k < 4; k++) {
          const joint = skinIndex.getComponent(id, k);
          weights.set(
            joint,
            (weights.get(joint) || 0) + scale * skinWeight.getComponent(id, k),
          );
        }
      }
      const top = [...weights].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = top.reduce((s, p) => s + p[1], 0);
      for (let k = 0; k < 4; k++) {
        vertices.skinIndex.push(top[k]?.[0] ?? 0);
        vertices.skinWeight.push((top[k]?.[1] ?? 0) / sum);
      }
    }
    return index;
  }
  const indices = g.index!.array;
  for (let n = 0; n < indices.length; n += 3) {
    const a = indices[n],
      b = indices[n + 1],
      c = indices[n + 2];
    const isSkin = uv.getX(a) < 0.5 && uv.getY(a) < 0.5;
    const eyes =
      position.getY(a) > 0.7 && uv.getX(a) > 0.75 && uv.getY(a) > 0.5;
    if (!isSkin && !eyes) {
      if (!head) clothing.push(a, b, c);
      continue;
    }
    const polygon: number[] = [];
    for (let k = 0; k < 3; k++) {
      const i = indices[n + k],
        j = indices[n + ((k + 1) % 3)];
      const above = position.getY(i) > cut;
      if (above === head) {
        if (!ids.has(i)) ids.set(i, vertex(i));
        polygon.push(ids.get(i)!);
      }
      const nextAbove = position.getY(j) > cut;
      if (above !== nextAbove) {
        // Interpolate in the same direction on both triangles of an edge.
        const v = above ? vertex(i, j) : vertex(j, i);
        polygon.push(v);
        if (above) {
          const x = vertices.position[3 * v],
            z = vertices.position[3 * v + 2];
          ring.push({ v, angle: Math.atan2(x, z + 0.023) });
        }
      }
    }
    for (let k = 2; k < polygon.length; k++)
      triangles.push(polygon[0], polygon[k - 1], polygon[k]);
  }
  ring.sort((a, b) => a.angle - b.angle);
  return { ring, clothing };
}

export function fitOutfit(
  person: SceneMesh[],
  outfit: SceneMesh[],
  style: number,
  portrait?: BufferGeometry,
) {
  const opaque = (mesh: Mesh) => mesh.geometry.hasAttribute("_cloth");
  const face = person.find(opaque),
    body = outfit.find(opaque)!;
  const vertices: Vertices = {
    position: [],
    normal: [],
    uv: [],
    skinIndex: [],
    skinWeight: [],
  };
  const triangles: number[] = [];
  const { ring: top } = skin(
    portrait ?? face!.geometry,
    true,
    vertices,
    triangles,
  );
  const { ring: bottom, clothing } = skin(
    body.geometry,
    false,
    vertices,
    triangles,
  );
  // Stitch the rings in winding order. Each edge participates exactly once
  // even when the head and body have different vertex counts.
  let high = top.at(-1)!.v,
    low = bottom.at(-1)!.v;
  for (let i = 0, j = 0; i < top.length || j < bottom.length;) {
    if (
      j === bottom.length ||
      (i < top.length && top[i].angle < bottom[j].angle)
    ) {
      triangles.push(low, top[i].v, high);
      high = top[i++].v;
    } else {
      triangles.push(low, bottom[j].v, high);
      low = bottom[j++].v;
    }
  }
  const wearer = face!.clone(false),
    clothes = body.clone(false);
  wearer.geometry = new BufferGeometry();
  for (const [name, values] of Object.entries(vertices)) {
    const Attribute =
      name === "skinIndex" ? Uint8BufferAttribute : Float32BufferAttribute;
    wearer.geometry.setAttribute(
      name,
      new Attribute(values, face!.geometry.attributes[name].itemSize),
    );
  }
  wearer.geometry.setIndex(triangles);
  clothes.geometry = new BufferGeometry();
  // A custom outfit is disposed on the next fit. Give it independent
  // buffers so a refit can't evict a shared pedestrian's attributes.
  for (const [name, attr] of Object.entries(body.geometry.attributes)) {
    if (portrait && name === "normal") continue;
    clothes.geometry.setAttribute(
      name,
      portrait && name !== "position"
        ? deepCloneAttribute(attr as BufferAttribute)
        : attr,
    );
  }
  clothes.geometry.setIndex(clothing);
  if (!portrait && outerwear[style].fitted) {
    // Straighten the fitted ringer tee over the other three frames.
    const p = body.geometry.attributes.position;
    const xyz = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const torso =
        (1 - MathUtils.smoothstep(Math.abs(x), 0.095, 0.176)) *
        MathUtils.smoothstep(y, 0.06, 0.2) *
        (1 - MathUtils.smoothstep(y, 0.4, 0.535));
      xyz[i * 3] = x * (1 + 0.06 * torso);
      xyz[i * 3 + 1] = y;
      const front = 0.018 - 0.024 * MathUtils.smoothstep(y, 0.28, 0.4);
      xyz[i * 3 + 2] =
        z +
        torso *
          (MathUtils.smoothstep(z, 0.03, 0.09) * front -
            0.021 * MathUtils.smoothstep(-z, 0, 0.055));
    }
    clothes.geometry.setAttribute(
      "position",
      new Float32BufferAttribute(xyz, 3),
    );
    clothes.geometry.deleteAttribute("normal");
    clothes.geometry.computeVertexNormals();
  }
  if (portrait) return [wearer, clothes];
  return [wearer, clothes, ...person.filter((mesh: Mesh) => !opaque(mesh))];
}
