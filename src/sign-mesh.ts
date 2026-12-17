import type { InterleavedBufferAttribute, Object3D, TypedArray } from "three";
import type { StreetSign } from "./sign-list.ts";
import type { SceneMesh } from "./types.ts";
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  Vector3,
} from "three";

type Attribute = BufferAttribute | InterleavedBufferAttribute;
type Maker = new (length: number) => TypedArray;

// A mesh that can hold part of a sign. A mesh that is not loose is only
// drawn far away, so its part of the sign is hidden and never falls.
export interface Source {
  root: Object3D;
  o: SceneMesh;
  slack: number;
  loose: boolean;
}

// The part of a sign in one mesh: some instances, some corners of the
// triangles, or the whole panel.
export interface Cut {
  o: SceneMesh;
  flat: boolean;
  list?: number[];
  faces?: number[];
}

const box = new Box3(),
  inner = new Box3(),
  matrix = new Matrix4(),
  corner = new Vector3(),
  none = new Matrix4().makeScale(0, 0, 0);

function around({ box: b }: StreetSign, slack: number) {
  inner.min.fromArray(b).addScalar(-slack);
  inner.max.fromArray(b, 3).addScalar(slack);
  return inner;
}
const instanced = (o: SceneMesh) => o as unknown as InstancedMesh;

// The stored numbers of an attribute, with no change of format.
function lanes(attribute: Attribute) {
  if ("data" in attribute) {
    const { array, stride } = attribute.data;
    return { array, step: stride, start: attribute.offset };
  }
  return { array: attribute.array, step: attribute.itemSize, start: 0 };
}
const like = (array: TypedArray, length: number) =>
  new (array.constructor as Maker)(length);

function touched(attribute: Attribute, ids: number[]) {
  const { step } = lanes(attribute);
  const target = "data" in attribute ? attribute.data : attribute;
  let from = ids[0],
    last = from;
  for (const i of ids) {
    if (i - last > 64) {
      target.addUpdateRange(from * step, (last - from + 1) * step);
      from = i;
    }
    last = i;
  }
  target.addUpdateRange(from * step, (last - from + 1) * step);
  attribute.needsUpdate = true;
}

const full = new Map<unknown, number>([
  [Int8Array, 127],
  [Uint8Array, 255],
  [Int16Array, 32767],
  [Uint16Array, 65535],
]);

// The triangles with a corner in the box. Compare the stored numbers, which
// can be fractions of an integer range.
function facesIn(position: Attribute, index: ArrayLike<number> | undefined) {
  const { array, step, start } = lanes(position);
  const unit = position.normalized ? (full.get(array.constructor) ?? 1) : 1;
  const lo = box.min.addScalar(-1e-4).multiplyScalar(unit),
    hi = box.max.addScalar(1e-4).multiplyScalar(unit);
  const n = index?.length ?? position.count,
    faces: number[] = [];
  for (let i = 0; i < n; i += 3) {
    let near = false;
    for (let k = 0; k < 3 && !near; k++) {
      const v = start + step * (index ? index[i + k] : i + k),
        x = array[v];
      if (x < lo.x || x > hi.x) continue;
      const z = array[v + 2];
      if (z < lo.z || z > hi.z) continue;
      const y = array[v + 1];
      near = y >= lo.y && y <= hi.y;
    }
    if (near)
      for (let k = 0; k < 3; k++) faces.push(index ? index[i + k] : i + k);
  }
  return faces;
}

// The triangles of a merged mesh that belong to a sign: whole connected
// pieces inside its box that reach above the kerb.
function cutFaces(o: SceneMesh, sign: StreetSign, slack: number) {
  const { geometry: g, matrixWorld } = o,
    { position } = g.attributes;
  const index: ArrayLike<number> | undefined =
    o.userData.faces ?? g.index?.array;
  box.copy(around(sign, slack)).applyMatrix4(matrix.copy(matrixWorld).invert());
  const faces = facesIn(position, index);
  if (!faces.length) return null;
  const weld = new Map<string, number>(),
    ids = new Map<number, number>(),
    root: number[] = [],
    top: number[] = [],
    out: boolean[] = [];
  const find = (i: number) => {
    while (root[i] !== i) i = root[i] = root[root[i]];
    return i;
  };
  for (const v of new Set(faces)) {
    corner.fromBufferAttribute(position, v).applyMatrix4(matrixWorld);
    const key = corner
      .toArray()
      .map((c) => Math.round(c * 2000))
      .join();
    let w = weld.get(key);
    if (w === undefined) {
      weld.set(key, (w = root.length));
      root.push(w);
      top.push(corner.y);
      out.push(!inner.containsPoint(corner));
    }
    ids.set(v, w);
  }
  for (let i = 0; i < faces.length; i += 3) {
    const r = find(ids.get(faces[i])!);
    root[find(ids.get(faces[i + 1])!)] = r;
    root[find(ids.get(faces[i + 2])!)] = r;
  }
  for (let i = 0; i < root.length; i++) {
    const r = find(i);
    top[r] = Math.max(top[r], top[i]);
    out[r] ||= out[i];
  }
  const kept: number[] = [];
  for (let i = 0; i < faces.length; i += 3) {
    const r = find(ids.get(faces[i])!);
    if (!out[r] && top[r] > sign.box[1] + 0.45)
      kept.push(faces[i], faces[i + 1], faces[i + 2]);
  }
  return kept.length ? kept : null;
}

// The instances that are part of a sign. Its flat contact shadow lies under
// one of the two feet.
function cutInstances(o: SceneMesh, sign: StreetSign) {
  const { geometry: g } = o,
    foot = sign.box[1];
  if (!g.boundingBox) g.computeBoundingBox();
  const flat = g.type === "PlaneGeometry";
  around(sign, 0.03);
  const list: number[] = [];
  for (let i = 0; i < o.count!; i++) {
    o.getMatrixAt!(i, matrix);
    matrix.premultiply(o.matrixWorld);
    const e = matrix.elements;
    if (Math.abs(e[12] - sign.x) > 4 || Math.abs(e[14] - sign.z) > 4) continue;
    const { min, max } = box.copy(g.boundingBox!).applyMatrix4(matrix);
    if (!flat) {
      if (inner.containsBox(box) && max.y > foot + 0.45) list.push(i);
      continue;
    }
    if (max.y - min.y >= 0.2 || max.x - min.x >= 2) continue;
    if (Math.abs(min.y - foot) >= 0.6) continue;
    const x = (min.x + max.x) / 2,
      z = (min.z + max.z) / 2;
    if (
      Math.hypot(x - sign.x, z - sign.z) < 0.2 ||
      Math.hypot(x - sign.u, z - sign.v) < 0.2
    )
      list.push(i);
  }
  return list.length ? { o, list, flat } : null;
}

export function cutSign(
  { o, slack, loose }: Source,
  sign: StreetSign,
): Cut | null {
  if (o.isInstancedMesh) return cutInstances(o, sign);
  if (o.geometry.type === "PlaneGeometry") {
    box.copy(o.geometry.boundingBox!).applyMatrix4(o.matrixWorld);
    return around(sign, 0.03).containsBox(box) ? { o, flat: false } : null;
  }
  const faces = cutFaces(o, sign, slack);
  return faces && { o, faces, flat: !loose };
}

function copyFaces(o: SceneMesh, faces: number[]) {
  const order = new Map<number, number>();
  const index = faces.map((v) => {
    if (!order.has(v)) order.set(v, order.size);
    return order.get(v)!;
  });
  const g = new BufferGeometry();
  for (const [name, a] of Object.entries(o.geometry.attributes)) {
    const { array, step, start } = lanes(a);
    const out = like(array, order.size * a.itemSize);
    for (const [v, w] of order)
      for (let k = 0; k < a.itemSize; k++)
        out[w * a.itemSize + k] = array[v * step + start + k];
    g.setAttribute(name, new BufferAttribute(out, a.itemSize, a.normalized));
  }
  g.setIndex(index);
  return new Mesh(g, o.material);
}
function copyInstances(o: SceneMesh, list: number[]) {
  const mesh = new InstancedMesh(o.geometry, o.material, list.length);
  list.forEach((i, k) => {
    o.getMatrixAt!(i, matrix);
    mesh.setMatrixAt(k, matrix);
  });
  if (o.instanceColor) {
    const { array, itemSize } = o.instanceColor;
    const colours = like(array, list.length * itemSize);
    list.forEach((i, k) =>
      colours.set(
        array.subarray(i * itemSize, (i + 1) * itemSize),
        k * itemSize,
      ),
    );
    mesh.instanceColor = new InstancedBufferAttribute(colours, itemSize);
  }
  return mesh;
}

// A loose copy of a cut with the same materials and number formats, so that
// it needs no new shader programs.
export function copyCut({ o, list, faces }: Cut) {
  const copy = list
    ? copyInstances(o, list)
    : faces
      ? copyFaces(o, faces)
      : new Mesh(o.geometry, o.material);
  copy.userData.own = !!faces;
  copy.matrixAutoUpdate = false;
  copy.matrix.copy(o.matrixWorld);
  copy.castShadow = !!(list || faces);
  copy.receiveShadow = o.receiveShadow;
  copy.renderOrder = o.renderOrder;
  return copy;
}
export function discard(piece: Group) {
  piece.removeFromParent();
  for (const o of piece.children as SceneMesh[])
    if (o.isInstancedMesh) instanced(o).dispose();
    else if (o.userData.own) o.geometry.dispose();
}

// Each of these hides part of a sign and returns the way to put it back.
function hideFaces(attribute: Attribute, faces: number[]) {
  const ids = [...new Set(faces)].sort((a, b) => a - b);
  const { array, step, start } = lanes(attribute);
  const held = like(array, ids.length * 3);
  let low = ids[0];
  ids.forEach((v, i) => {
    for (let k = 0; k < 3; k++) held[i * 3 + k] = array[v * step + start + k];
    if (array[v * step + start + 1] < array[low * step + start + 1]) low = v;
  });
  const at = [0, 1, 2].map((k) => array[low * step + start + k]);
  for (const v of ids)
    for (let k = 0; k < 3; k++) array[v * step + start + k] = at[k];
  touched(attribute, ids);
  return () => {
    ids.forEach((v, i) => {
      for (let k = 0; k < 3; k++) array[v * step + start + k] = held[i * 3 + k];
    });
    touched(attribute, ids);
  };
}
function hideInstances(o: InstancedMesh, list: number[]) {
  const held = list.map((i) => {
    const m = new Matrix4();
    o.getMatrixAt(i, m);
    o.setMatrixAt(i, none);
    return m;
  });
  o.instanceMatrix.needsUpdate = true;
  return () => {
    list.forEach((i, k) => o.setMatrixAt(i, held[k]));
    o.instanceMatrix.needsUpdate = true;
  };
}
function hidePanel(o: SceneMesh) {
  const { x, y, z } = o.scale;
  o.scale.setScalar(0);
  o.updateMatrix();
  return () => {
    o.scale.set(x, y, z);
    o.updateMatrix();
  };
}
// Meshes can share one list of corners, so those are hidden together.
export function hideCuts(cuts: Cut[]) {
  const restore: (() => void)[] = [],
    shared = new Map<Attribute, number[]>();
  for (const { o, list, faces } of cuts) {
    if (list) restore.push(hideInstances(instanced(o), list));
    else if (!faces) restore.push(hidePanel(o));
    else {
      const { position } = o.geometry.attributes;
      if (!shared.has(position)) shared.set(position, []);
      shared.get(position)!.push(...faces);
    }
  }
  for (const [position, faces] of shared)
    restore.push(hideFaces(position, faces));
  return restore;
}
