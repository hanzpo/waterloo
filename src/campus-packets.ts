import type { MaterialJSON } from "three";
import type { World } from "./world.ts";
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Group,
  MaterialLoader,
  Matrix4,
  Mesh,
  Sphere,
} from "three";
import { pageBounds, rememberPages } from "./visible-pages.ts";

// Keep batches aligned with complete faces. Relabel vertex indices within
// a packet without changing any quantized bytes, normals or face order.
// A 32-bit source mesh becomes a sequence of small 16-bit index buffers.
export const packetLimit = 384 * 1024;
export function packets(
  g: BufferGeometry,
  world: World | Matrix4,
  limit = packetLimit,
) {
  const fields = Object.entries(g.attributes);
  const stride = fields.reduce(
    (n, [, a]) => n + a.array.BYTES_PER_ELEMENT * a.itemSize,
    0,
  );
  const source = g.index?.array;
  if (!source || g.groups.length || source.length % 3 || limit < stride * 3 + 6)
    throw new Error("Expected indexed single-material triangles");
  const lookup = new Int32Array(g.attributes.position.count).fill(-1);
  const keys: number[] = [],
    ids: number[] = [],
    parts: {
      fields: any;
      index: Uint16Array;
      lo: [number, number, number];
      hi: [number, number, number];
      pages: Float32Array | null;
    }[] = [];
  function flush() {
    const fieldsOut: Record<
      string,
      { array: any; size: number; normalized: boolean }
    > = {};
    for (const [name, a] of fields) {
      // Interleaved GLB positions and normals have a fourth padding lane.
      const step = (a as any).data?.stride ?? a.itemSize,
        start = (a as any).offset ?? 0;
      const array = new (a.array.constructor as any)(keys.length * a.itemSize);
      let out = 0;
      for (let i = 0; i < keys.length; i++) {
        const base = keys[i] * step + start;
        for (let j = 0; j < a.itemSize; j++) array[out++] = a.array[base + j];
      }
      fieldsOut[name] = { array, size: a.itemSize, normalized: a.normalized };
    }
    const index = Uint16Array.from(ids);
    const pos = fieldsOut.position;
    const points = new BufferAttribute(pos.array, pos.size, pos.normalized);
    const box = new Box3().setFromBufferAttribute(points);
    const pages = pageBounds(points, index, world);
    parts.push({
      fields: fieldsOut,
      index,
      lo: box.min.toArray(),
      hi: box.max.toArray(),
      pages,
    });
    for (const key of keys) lookup[key] = -1;
    keys.length = ids.length = 0;
  }
  for (let i = 0; i < source.length; i += 3) {
    if (
      (ids.length + 3) * 2 + (keys.length + 3) * stride > limit ||
      keys.length > 65531
    )
      flush();
    for (let j = i; j < i + 3; j++) {
      const id = source[j];
      if (id >= lookup.length) throw new Error("Invalid building vertex");
      if (lookup[id] < 0) {
        lookup[id] = keys.length;
        keys.push(id);
      }
      ids.push(lookup[id]);
    }
  }
  if (ids.length) flush();
  return parts;
}

// Campus GLBs contain solid base materials. The renderer adds the shared
// surface maps after decoding, so no texture or canvas crosses the worker.
export function packBuilding(scene: Group, origin: number[]) {
  const surfaces: {
      name: string;
      transform: [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      material: MaterialJSON;
      colour: number[];
      emission: number[];
      parts: any;
    }[] = [],
    transfer: (ArrayBuffer | SharedArrayBuffer)[] = [];
  const site = new Matrix4().makeTranslation(...(origin as [any, any, any]));
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (
      !m.isMeshStandardMaterial ||
      m.map ||
      o.isSkinnedMesh ||
      o.isInstancedMesh
    )
      throw new Error("Building needs the original glTF loader");
    const parts = packets(
      o.geometry,
      new Matrix4().multiplyMatrices(site, o.matrixWorld),
    );
    for (const { fields, index, pages } of parts) {
      for (const field of Object.values(fields))
        transfer.push((field as any).array.buffer);
      transfer.push(index.buffer);
      if (pages) transfer.push(pages.buffer);
    }
    surfaces.push({
      name: o.name,
      transform: o.matrixWorld.toArray(),
      material: m.toJSON(),
      colour: m.color.toArray(),
      emission: m.emissive.toArray(),
      parts,
    });
  });
  return { surfaces, transfer };
}
export function unpackBuilding(surfaces: any) {
  const scene = new Group(),
    loader = new MaterialLoader();
  for (const {
    name,
    transform,
    material,
    colour,
    emission,
    parts,
  } of surfaces) {
    const finish = loader.parse(material);
    (finish as any).color.fromArray(colour);
    (finish as any).emissive.fromArray(emission);
    for (const { fields, index, lo, hi, pages } of parts) {
      const geo = new BufferGeometry();
      for (const [key, f] of Object.entries(fields))
        geo.setAttribute(
          key,
          new BufferAttribute(
            (f as any).array,
            (f as any).size,
            (f as any).normalized,
          ),
        );
      geo.setIndex(new BufferAttribute(index, 1));
      geo.boundingBox = new Box3();
      geo.boundingBox.min.fromArray(lo);
      geo.boundingBox.max.fromArray(hi);
      geo.boundingSphere = geo.boundingBox.getBoundingSphere(new Sphere());
      if (pages) rememberPages(geo, pages);
      const o = new Mesh(geo, finish);
      o.matrixAutoUpdate = false;
      o.matrix.fromArray(transform);
      o.name = name;
      scene.add(o);
    }
  }
  return { scene };
}
