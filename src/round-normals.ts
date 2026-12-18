import type { InterleavedBufferAttribute, Matrix4 } from "three";
import { BufferAttribute, BufferGeometry, Vector3 } from "three";

type Numbers =
  | Int8Array
  | Uint8Array
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array
  | Float32Array;
type Attribute = BufferAttribute | InterleavedBufferAttribute;

// The numbers of an attribute and where each vertex starts in them.
export function layout(from: Attribute) {
  return "isInterleavedBufferAttribute" in from
    ? {
        array: from.data.array as Numbers,
        stride: from.data.stride,
        start: from.offset,
      }
    : { array: from.array as Numbers, stride: from.itemSize, start: 0 };
}

// A geometry with the listed vertices of `g`, in that order.
export function gather(g: BufferGeometry, source: number[], skip?: string) {
  const result = new BufferGeometry();
  for (const [name, from] of Object.entries(g.attributes)) {
    if (name === skip) continue;
    const { array, stride, start } = layout(from),
      size = from.itemSize;
    const to = new (array.constructor as new (length: number) => Numbers)(
      source.length * size,
    );
    for (let i = 0; i < source.length; i++)
      for (let j = 0; j < size; j++)
        to[i * size + j] = array[source[i] * stride + start + j];
    result.setAttribute(name, new BufferAttribute(to, size, from.normalized));
  }
  return result;
}

const steepest = Math.cos((32 * Math.PI) / 180),
  level = Math.cos((1.5 * Math.PI) / 180);
const widest = 0.35;

// Open addressing on pairs of integers. A building has up to a million
// edges, and a Map of numbers that size is several times slower.
function pairs(capacity: number) {
  let size = 16;
  while (size < capacity * 2) size *= 2;
  const first = new Int32Array(size).fill(-1),
    second = new Int32Array(size),
    values = new Int32Array(size);
  let slot = 0;
  return {
    find(u: number, v: number) {
      slot = (Math.imul(u, 0x9e3779b1) ^ Math.imul(v + 1, 0x85ebca6b)) >>> 0;
      slot = (slot ^ (slot >>> 15)) & (size - 1);
      while (first[slot] >= 0 && (first[slot] !== u || second[slot] !== v))
        slot = (slot + 1) & (size - 1);
      return first[slot] < 0 ? -1 : values[slot];
    },
    put(u: number, v: number, value: number) {
      first[slot] = u;
      second[slot] = v;
      values[slot] = value;
    },
  };
}

// Lamps, cups, posts and chair backs are exported with a flat normal on
// every facet. Share normals between narrow neighbouring facets that turn
// by less than 32 degrees. Walls, roofs and chamfers on wide faces stay flat.
export function roundNormals(g: BufferGeometry, matrix: Matrix4) {
  const { position, normal, uv } = g.attributes;
  const index = g.index;
  if (
    !index ||
    !normal ||
    !position ||
    !(layout(position).array instanceof Uint16Array) ||
    position.normalized
  )
    return g;
  const m = matrix.elements;
  const faces = index.count / 3,
    corners = index.count;
  const points = new Float32Array(position.count * 3),
    weld = new Uint32Array(position.count);
  const p = new Vector3();
  const places = pairs(position.count);
  let sites = 0;
  const { array, stride: step, start } = layout(position);
  for (let i = 0; i < position.count; i++) {
    const at = i * step + start;
    const x = array[at],
      yz = array[at + 1] + array[at + 2] * 65536;
    let id = places.find(x, yz | 0);
    if (id < 0) places.put(x, yz | 0, (id = sites++));
    weld[i] = id;
    const X = array[at],
      Y = array[at + 1],
      Z = array[at + 2];
    points[i * 3] = m[0] * X + m[4] * Y + m[8] * Z + m[12];
    points[i * 3 + 1] = m[1] * X + m[5] * Y + m[9] * Z + m[13];
    points[i * 3 + 2] = m[2] * X + m[6] * Y + m[10] * Z + m[14];
  }
  const normals = new Float32Array(faces * 3),
    area = new Float32Array(faces),
    flat = new Uint8Array(faces);
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    n = new Vector3();
  for (let f = 0; f < faces; f++) {
    a.fromArray(points, index.getX(f * 3) * 3);
    b.fromArray(points, index.getX(f * 3 + 1) * 3).sub(a);
    c.fromArray(points, index.getX(f * 3 + 2) * 3).sub(a);
    n.crossVectors(b, c);
    area[f] = n.length();
    if (area[f] < 1e-9) continue;
    n.divideScalar(area[f]);
    normals[f * 3] = n.x;
    normals[f * 3 + 1] = n.y;
    normals[f * 3 + 2] = n.z;
    flat[f] = 1;
    for (let k = 0; k < 3; k++) {
      p.fromBufferAttribute(normal, index.getX(f * 3 + k));
      if (p.transformDirection(matrix).dot(n) < 0.998) flat[f] = 0;
    }
  }
  const parent = new Int32Array(corners),
    curved = new Uint8Array(corners);
  for (let i = 0; i < corners; i++) parent[i] = i;
  const find = (i: number) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const join = (i: number, j: number, bend: number) => {
    const x = find(i),
      y = find(j);
    parent[y] = x;
    curved[x] |= curved[y] | bend;
  };
  const edges = pairs(corners);
  let rounded = false;
  for (let f = 0; f < faces; f++) {
    if (!flat[f]) continue;
    for (let k = 0; k < 3; k++) {
      const i = f * 3 + k,
        j = f * 3 + ((k + 1) % 3);
      const u = weld[index.getX(i)],
        v = weld[index.getX(j)];
      const mate = edges.find(v, u);
      if (mate < 0) {
        if (edges.find(u, v) < 0) edges.put(u, v, i);
        continue;
      }
      edges.put(v, u, -1);
      const o = Math.floor(mate / 3);
      const turn =
        normals[f * 3] * normals[o * 3] +
        normals[f * 3 + 1] * normals[o * 3 + 1] +
        normals[f * 3 + 2] * normals[o * 3 + 2];
      if (turn < steepest) continue;
      a.fromArray(points, index.getX(i) * 3);
      const length = a.distanceTo(b.fromArray(points, index.getX(j) * 3));
      if (Math.max(area[f], area[o]) > widest * length) continue;
      const bend = +(turn < level);
      if (bend) rounded = true;
      const next = o * 3 + ((mate + 1) % 3);
      join(i, next, bend);
      join(j, mate, bend);
    }
  }
  if (!rounded) return g;
  const sums = new Float32Array(corners * 3);
  for (let i = 0; i < corners; i++) {
    const root = find(i);
    if (!curved[root]) continue;
    const f = Math.floor(i / 3),
      k = i % 3;
    a.fromArray(points, index.getX(i) * 3);
    b.fromArray(points, index.getX(f * 3 + ((k + 1) % 3)) * 3).sub(a);
    c.fromArray(points, index.getX(f * 3 + ((k + 2) % 3)) * 3).sub(a);
    const angle = b.angleTo(c);
    for (let j = 0; j < 3; j++)
      sums[root * 3 + j] += normals[f * 3 + j] * angle;
  }
  const lookup = pairs(corners),
    source: number[] = [],
    owner: number[] = [];
  const ids = new Uint32Array(corners);
  for (let i = 0; i < corners; i++) {
    const id = index.getX(i),
      root = find(i),
      bent = curved[root];
    const key = bent && !uv ? weld[id] : id,
      group = bent ? root + 1 : 0;
    let out = lookup.find(key, group);
    if (out < 0) {
      out = source.length;
      lookup.put(key, group, out);
      source.push(id);
      owner.push(bent ? root : -1);
    }
    ids[i] = out;
  }
  const result = gather(g, source);
  const back = matrix.clone().invert();
  const out = result.getAttribute("normal");
  for (let i = 0; i < source.length; i++) {
    if (owner[i] < 0) continue;
    n.fromArray(sums, owner[i] * 3);
    if (n.lengthSq() < 1e-8) continue;
    n.transformDirection(back);
    out.setXYZ(i, n.x, n.y, n.z);
  }
  result.setIndex(
    new BufferAttribute(source.length < 65536 ? Uint16Array.from(ids) : ids, 1),
  );
  result.name = g.name;
  return result;
}
