import type { SceneMesh } from "./types.ts";
import * as T from "three";
import { crumple, dentsOf, glassState } from "./car-damage.ts";
import { engineBay, engineMaterial } from "./car-engine.ts";

// Bends the meshes of one car by its dents. The undamaged geometry stays
// shared by every car, and only a damaged car gets its own copy.
const fine = 0.14;
interface Part {
  data: Float32Array;
  size: number;
}
interface Split {
  parts: Record<string, Part>;
  index: number[];
  inverse?: T.Matrix4;
}
const bases = new WeakMap<T.BufferGeometry, Split>();
const normal = new T.Vector3(),
  point = new T.Vector3();

export function read(
  attribute: T.BufferAttribute | T.InterleavedBufferAttribute,
  matrix: T.Matrix4,
  kind: string,
) {
  const n = attribute.itemSize,
    out = new Float32Array(attribute.count * n);
  const turn = kind === "normal" && new T.Matrix3().getNormalMatrix(matrix);
  for (let i = 0; i < attribute.count; i++) {
    if (kind) {
      point.fromBufferAttribute(attribute, i);
      if (turn) point.applyMatrix3(turn).normalize();
      else point.applyMatrix4(matrix);
      point.toArray(out, i * 3);
    } else
      for (let k = 0; k < n; k++) out[i * n + k] = attribute.getComponent(i, k);
  }
  return out;
}

// Large flat panels have few points, and a fold needs more. Each long edge is
// split at its middle in both faces that share it, so no gap can open.
export function split(
  { parts, index }: Split,
  {
    passes = 4,
    fine: longest = fine,
    wanted,
  }: {
    passes?: number;
    fine?: number;
    wanted?: (parts: Record<string, Part>, a: number, b: number) => boolean;
  } = {},
): Split {
  for (let pass = 0; pass < passes; pass++) {
    const { data } = parts.position;
    const middles = new Map<number, number[]>();
    const half = (a: number, b: number) => {
      const d = Math.hypot(
        data[a * 3] - data[b * 3],
        data[a * 3 + 1] - data[b * 3 + 1],
        data[a * 3 + 2] - data[b * 3 + 2],
      );
      if (d < longest || (wanted && !wanted(parts, a, b))) return -1;
      const key = a < b ? a * 1e6 + b : b * 1e6 + a;
      if (!middles.has(key))
        middles.set(key, [data.length / 3 + middles.size, a, b]);
      return middles.get(key)![0];
    };
    const next: number[] = [];
    for (let i = 0; i < index.length; i += 3) {
      let [a, b, c] = [index[i], index[i + 1], index[i + 2]];
      let ab = half(a, b),
        bc = half(b, c),
        ca = half(c, a);
      const n = +(ab >= 0) + +(bc >= 0) + +(ca >= 0);
      if (!n) next.push(a, b, c);
      else if (n === 3) next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else {
        while (n === 1 ? ab < 0 : ca >= 0)
          [a, b, c, ab, bc, ca] = [b, c, a, bc, ca, ab];
        if (n === 1) next.push(a, ab, c, ab, b, c);
        else next.push(ab, b, bc, a, ab, bc, a, bc, c);
      }
    }
    if (!middles.size) break;
    for (const [name, { data: old, size }] of Object.entries(parts)) {
      const grown = new Float32Array(old.length + middles.size * size);
      grown.set(old);
      for (const [at, a, b] of middles.values())
        for (let k = 0; k < size; k++)
          grown[at * size + k] = (old[a * size + k] + old[b * size + k]) / 2;
      parts[name] = { data: grown, size };
    }
    index = next;
  }
  return { parts, index };
}

function baseOf(geometry: T.BufferGeometry, matrix: T.Matrix4, dense: boolean) {
  if (bases.has(geometry)) return bases.get(geometry);
  const parts: Record<string, { size: number; data: Float32Array }> = {};
  for (const [name, a] of Object.entries(geometry.attributes))
    parts[name] = {
      size: a.itemSize,
      data: read(
        a,
        matrix,
        (name === "position" || name === "normal" ? name : null)!,
      ),
    };
  const index = geometry.index
    ? Array.from(geometry.index.array)
    : Array.from({ length: geometry.attributes.position.count }, (_, i) => i);
  const base: Split = dense ? split({ parts, index }) : { parts, index };
  base.inverse = matrix.clone().invert();
  bases.set(geometry, base);
  return base;
}

const here: number[] = [],
  right: number[] = [],
  over: number[] = [],
  front: number[] = [];
// Moves one point by the dents and returns how worn it is.
type Press<D> = (
  dents: D[],
  x: number,
  y: number,
  z: number,
  out: number[],
  seed: number,
) => number;
export function bend<D>(
  base: { parts: Record<string, Part> },
  dents: D[],
  seed: number,
  press: Press<D> = crumple as Press<D>,
  only?: number[],
) {
  const { position, normal: facing } = base.parts;
  const n = position.data.length / 3;
  const places = new Float32Array(position.data),
    turned = new Float32Array(facing.data),
    worn = new Float32Array(n);
  const e = 0.02;
  for (let j = 0; j < (only?.length ?? n); j++) {
    const i = only ? only[j] : j;
    const x = places[i * 3],
      y = places[i * 3 + 1],
      z = places[i * 3 + 2];
    worn[i] = press(dents, x, y, z, here, seed);
    if (!worn[i] && here[0] === x && here[1] === y && here[2] === z) continue;
    places.set(here, i * 3);
    press(dents, x + e, y, z, right, seed);
    press(dents, x, y + e, z, over, seed);
    press(dents, x, y, z + e, front, seed);
    for (let k = 0; k < 3; k++) {
      right[k] -= here[k];
      over[k] -= here[k];
      front[k] -= here[k];
    }
    const [nx, ny, nz] = [turned[i * 3], turned[i * 3 + 1], turned[i * 3 + 2]];
    const cross = (a: number[], b: number[], k: number) =>
      a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3];
    normal.set(
      nx * cross(over, front, 0) +
        ny * cross(front, right, 0) +
        nz * cross(right, over, 0),
      nx * cross(over, front, 1) +
        ny * cross(front, right, 1) +
        nz * cross(right, over, 1),
      nx * cross(over, front, 2) +
        ny * cross(front, right, 2) +
        nz * cross(right, over, 2),
    );
    if (normal.lengthSq() > 0) normal.normalize().toArray(turned, i * 3);
  }
  return { places, turned, worn };
}

const paneOf = (x: number, z: number, nx: number, nz: number) =>
  Math.abs(nx) > 0.62 ? (x > 0 ? "left" : "right") : z > 0 ? "front" : "rear";

// Broken glass shows by what it reflects. Each piece leans its own way, so it
// catches a different part of the sky, and the cut edges glint or go dark.
const crackPaint = new T.MeshStandardMaterial({
  name: "cracked glass",
  color: 0xffffff,
  vertexColors: true,
  transparent: true,
  metalness: 0,
  roughness: 0.08,
  envMapIntensity: 1.6,
  depthWrite: false,
  side: T.DoubleSide,
});

// Cracks spread from the point of the pane that is nearest to the hit.
export function cracks(
  places: Float32Array,
  faces: number[][],
  from: T.Vector3,
  seed: number,
  size = 1,
) {
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  const n = new T.Vector3(),
    mid = new T.Vector3();
  const list = faces.map((face): [T.Vector3, T.Vector3, T.Vector3] => {
    a.fromArray(places, face[0] * 3);
    b.fromArray(places, face[1] * 3);
    c.fromArray(places, face[2] * 3);
    n.add(b.clone().sub(a).cross(c.clone().sub(a)));
    mid.add(a).add(b).add(c);
    return [a.clone(), b.clone(), c.clone()];
  });
  if (!list.length) return null;
  n.normalize();
  mid.divideScalar(list.length * 3);
  const u = new T.Vector3(0, 1, 0).cross(n).normalize(),
    v = n.clone().cross(u);
  const flat = list.map((t) =>
    t.map((p) => [p.clone().sub(mid).dot(u), p.clone().sub(mid).dot(v)]),
  );
  const lift = (s: number, t: number) => {
    for (let i = 0; i < flat.length; i++) {
      const [p, q, r] = flat[i];
      const d = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1]);
      if (Math.abs(d) < 1e-9) continue;
      const i0 = ((q[1] - r[1]) * (s - r[0]) + (r[0] - q[0]) * (t - r[1])) / d,
        i1 = ((r[1] - p[1]) * (s - r[0]) + (p[0] - r[0]) * (t - r[1])) / d;
      if (i0 < 0 || i1 < 0 || i0 + i1 > 1) continue;
      return new T.Vector3()
        .addScaledVector(list[i][0], i0)
        .addScaledVector(list[i][1], i1)
        .addScaledVector(list[i][2], 1 - i0 - i1)
        .addScaledVector(n, 0.004);
    }
    return null;
  };
  let step = seed * 7.31 + 1;
  const random = () => {
    step = Math.sin(step * 127.1 + 3.7) * 43758.5453;
    return (step -= Math.floor(step));
  };
  let best = flat[0][0],
    near = Infinity;
  for (const t of flat) {
    const s = (t[0][0] + t[1][0] + t[2][0]) / 3,
      w = (t[0][1] + t[1][1] + t[2][1]) / 3;
    const at = lift(s, w);
    const d = at ? at.distanceTo(from) + random() * 0.25 : Infinity;
    if (d < near) [best, near] = [[s, w], d];
  }
  const out: number[] = [],
    facing: number[] = [],
    tints: number[] = [];
  const paint = (lean: number, [shade, alpha]: [number, number]) => {
    const way = random() * Math.PI * 2;
    const m = n
      .clone()
      .addScaledVector(u, lean * Math.cos(way))
      .addScaledVector(v, lean * Math.sin(way))
      .normalize();
    for (let i = facing.length / 3; i < out.length / 3; i++) {
      facing.push(m.x, m.y, m.z);
      tints.push(shade, shade, shade * 1.02, alpha);
    }
  };
  const line = (p: T.Vector3, q: T.Vector3, wide: number) => {
    const along = q.clone().sub(p);
    const off = along.cross(n).normalize().multiplyScalar(wide);
    const [w, x, y, z] = [
      p.clone().sub(off),
      p.clone().add(off),
      q.clone().add(off),
      q.clone().sub(off),
    ];
    for (const k of [w, x, y, w, y, z]) out.push(k.x, k.y, k.z);
    const bright = random();
    paint(0.9, bright < 0.35 ? [0.02, 0.55] : [0.5, 0.25 + 0.4 * bright]);
  };
  // Glass turns to white grain at the hit and is clear a little further out.
  const shard = (corners: T.Vector3[], crushed: boolean) => {
    for (const k of corners) out.push(k.x, k.y, k.z);
    const tone = random();
    paint(
      0.3,
      crushed
        ? [0.42, 0.25 + 0.3 * tone]
        : tone < 0.4
          ? [0.01, 0.08 + 0.3 * tone]
          : [0.3, 0.02 + 0.2 * tone * tone],
    );
  };
  const rays = 17,
    rings: T.Vector3[][] = [];
  for (let k = 0; k < rays; k++) {
    let way = ((k + random() * 0.7) / rays) * Math.PI * 2;
    let [s, t] = best;
    let last = lift(s, t);
    const marks: T.Vector3[] = [];
    const reach = size * (0.35 + random() * 0.75);
    for (let d = 0; d < reach; d += 0.06) {
      way += (random() - 0.5) * 0.32;
      s += Math.cos(way) * 0.06;
      t += Math.sin(way) * 0.06;
      const next = lift(s, t);
      if (!next) break;
      if (last) line(last, next, 0.0025 * size * (1.2 - d / size));
      marks.push(next);
      last = next;
    }
    rings.push(marks);
  }
  for (const at of [0, 1, 2, 4, 7, 11, 16])
    for (let k = 0; k < rays; k++) {
      const p = rings[k][at],
        q = rings[(k + 1) % rays][at];
      if (p && q && random() < (at < 5 ? 0.85 : 0.5)) line(p, q, 0.002 * size);
    }
  if (!out.length) return null;
  for (let k = 0; k < rays; k++) {
    const a = rings[k],
      b = rings[(k + 1) % rays];
    for (let i = 0; i < 18; i += i < 2 ? 1 : 3) {
      const j = i + (i < 2 ? 1 : 3);
      if (!a[i] || !b[i]) break;
      const far = a[Math.min(j, a.length - 1)],
        side = b[Math.min(j, b.length - 1)];
      shard([a[i], far, b[i]], i < 1);
      shard([far, side, b[i]], i < 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(out, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(facing, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(tints, 4));
  const mesh = new T.Mesh(geometry, crackPaint);
  mesh.name = "Cracked glass";
  mesh.renderOrder = 2;
  return mesh;
}

const scratch = (x: number, y: number, z: number) =>
  0.5 + 0.5 * Math.sin(x * 31 + y * 57 + Math.sin(z * 23 + x * 9) * 2.4);

function shape(
  base: Split,
  name: string,
  dents: {
    x: number;
    y: number;
    z: number;
    nx: number;
    nz: number;
    deep: number;
  }[],
  glass: Record<string, number>,
  seed: number,
) {
  const { places, turned, worn } = bend(base, dents, seed);
  const { inverse, parts } = base;
  let { index } = base;
  const geometry = new T.BufferGeometry();
  const broken: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  if (name === "glass" || name === "glass_smoke") {
    const keep: number[] = [];
    const faces: Record<"front" | "rear" | "left" | "right", number[][]> = {
      front: [],
      rear: [],
      left: [],
      right: [],
    };
    for (let i = 0; i < index.length; i += 3) {
      const t = [index[i], index[i + 1], index[i + 2]];
      const sum = (data: Float32Array, k: number) =>
        (data[t[0] * 3 + k] + data[t[1] * 3 + k] + data[t[2] * 3 + k]) / 3;
      const { data } = parts.position,
        facing = parts.normal.data;
      const pane = paneOf(
        sum(data, 0),
        sum(data, 2),
        sum(facing, 0),
        sum(facing, 2),
      );
      if (glass[pane] === 2) continue;
      keep.push(...t);
      if (
        glass[pane] === 1 &&
        sum(facing, pane === "left" ? 0 : pane === "right" ? 0 : 2) *
          (pane === "right" || pane === "rear" ? -1 : 1) >
          0
      )
        faces[pane].push(t);
    }
    index = keep;
    for (const [pane, list] of Object.entries(faces)) {
      if (!list.length) continue;
      const hit = dents.find((d) =>
        pane === "front"
          ? d.nz < -0.5
          : pane === "rear"
            ? d.nz > 0.5
            : Math.abs(d.nx) > 0.6 && d.x > 0 === (pane === "left"),
      );
      const mesh =
        hit && cracks(places, list, point.set(hit.x, hit.y, hit.z), seed);
      if (mesh) broken.push(mesh);
    }
  } else if (/^(optics|trim|alloy)/.test(name)) {
    // The grille, the lamps and the badge break out of a crushed end.
    const { data } = parts.position;
    const gone = (v: number) => {
      const [x, y, z] = [data[v * 3], data[v * 3 + 1], data[v * 3 + 2]];
      if (Math.abs(z) < 1.95 || y < 0.4 || Math.abs(x) > 0.86) return false;
      return Math.abs(places[v * 3 + 2] - z) > 0.21;
    };
    index = index.filter((_: number, i: number) => {
      const at = i - (i % 3);
      return ![0, 1, 2].every((k) => gone(base.index[at + k]));
    });
  } else if (/^light_rear|^reverse/.test(name))
    index = index.filter((_: number, i: number) => {
      const at = i - (i % 3);
      return worn[base.index[at]] < 0.3;
    });
  for (const [key, { data, size }] of Object.entries(parts)) {
    if (key === "position") {
      for (let i = 0; i < places.length; i += 3)
        point.fromArray(places, i).applyMatrix4(inverse!).toArray(places, i);
      geometry.setAttribute(key, new T.BufferAttribute(places, 3));
    } else if (key === "normal") {
      const turn = new T.Matrix3().getNormalMatrix(inverse!);
      for (let i = 0; i < turned.length; i += 3)
        point
          .fromArray(turned, i)
          .applyMatrix3(turn)
          .normalize()
          .toArray(turned, i);
      geometry.setAttribute(key, new T.BufferAttribute(turned, 3));
    } else if (key === "color") {
      const colors = new Float32Array(data);
      const lamp = name === "optics",
        paint = /paint|body2/.test(name);
      const { data: at } = parts.position;
      for (let i = 0; i < worn.length; i++) {
        if (!worn[i]) continue;
        const marks = scratch(at[i * 3], at[i * 3 + 1], at[i * 3 + 2]);
        const dark = lamp
          ? 1 - 0.9 * Math.min(1, worn[i] * 1.6)
          : 1 - worn[i] * (paint ? 0.2 + 0.55 * marks : 0.35);
        for (let k = 0; k < 3; k++) colors[i * size + k] *= dark;
      }
      geometry.setAttribute(key, new T.BufferAttribute(colors, size));
    } else geometry.setAttribute(key, new T.BufferAttribute(data, size));
  }
  geometry.setIndex(index);
  return { geometry, broken };
}

// The parts behind the panels. The radiator and the beams fold with the body.
// The engine only moves back a little as one piece.
const engines = new Map<
  string,
  {
    geometry: T.BufferGeometry;
    bent: number;
    parts: {
      position: Part;
      normal: Part;
    };
  }
>();
function engine(
  layout: string,
  dents: {
    x: number;
    y: number;
    z: number;
    nx: number;
    nz: number;
    deep: number;
  }[],
  seed: number,
) {
  if (!engines.has(layout)) {
    const { geometry, bent } = engineBay(layout)!;
    const part = (name: string) => ({
      data: (geometry.attributes[name].array as Float32Array).subarray(
        0,
        bent * 3,
      ),
      size: 3,
    });
    engines.set(layout, {
      geometry,
      bent,
      parts: { position: part("position"), normal: part("normal") },
    });
  }
  const { geometry: whole, bent, parts } = engines.get(layout)!;
  const places = new Float32Array(whole.attributes.position.array),
    turned = new Float32Array(whole.attributes.normal.array);
  const folded = bend({ parts }, dents, seed);
  places.set(folded.places);
  turned.set(folded.turned);
  crumple(dents, 0, 0.55, 1.5, here, seed);
  const back = Math.max(-0.1, (here[2] - 1.5) * 0.3);
  // A hard hit breaks the top mounts of the radiator. It drops and leaves the
  // engine in view.
  const fall = 0.42 * Math.min(1, Math.max(0, (1.5 - here[2] - 0.12) * 5));
  let forward = 0;
  if (layout === "supercar" || layout === "electric") {
    crumple(dents, 0, 0.49, -1.4, here, seed);
    forward = Math.min(0.1, (here[2] + 1.4) * 0.3);
  }
  const data = whole.attributes.position.array;
  for (let i = 0; i < bent * 3; i += 3)
    if (data[i + 2] > 1.9 && data[i + 2] < 2.05 && Math.abs(data[i]) < 0.48)
      places[i + 1] -= fall * Math.max(0, data[i + 1] - 0.35);
  for (let i = bent * 3; i < data.length; i += 3) {
    if (data[i + 2] > 1) places[i + 2] += back;
    if (data[i + 2] < -1) places[i + 2] += forward;
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(places, 3));
  geometry.setAttribute("normal", new T.BufferAttribute(turned, 3));
  geometry.setAttribute("color", whole.attributes.color);
  geometry.setIndex(whole.index);
  const mesh = new T.Mesh(geometry, engineMaterial);
  mesh.name = "Engine bay";
  mesh.receiveShadow = true;
  return mesh;
}

interface Whole {
  mesh: SceneMesh;
  whole: T.BufferGeometry;
  matrix: T.Matrix4;
  name: string;
}

// One level of detail of one car. `root` is the car, whose scale turns the
// model's own units into metres.
export function crushable(root: T.Group, hulls: T.Object3D[], layout?: string) {
  const dense = !!layout;
  const own: T.BufferGeometry[] = [],
    extra: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const local = new T.Matrix4(),
    toCar = new T.Matrix4();
  let meshes: Whole[], frame: T.Matrix4;
  function collect() {
    meshes = [];
    root.updateWorldMatrix(true, true);
    const { x: scale } = root.scale;
    toCar.copy(root.matrixWorld).invert();
    toCar.premultiply(local.makeScale(scale, scale, scale));
    const visit = (o: SceneMesh) => {
      if (/^axle_/.test(o.name) || o.name === "handwheel") return;
      if (o.isMesh && o.material.name !== "handgrip")
        meshes.push({
          mesh: o,
          whole: o.geometry,
          matrix: new T.Matrix4().multiplyMatrices(toCar, o.matrixWorld),
          name: o.material.name,
        });
      for (const child of o.children) visit(child as SceneMesh);
    };
    for (const hull of hulls) visit(hull as SceneMesh);
    frame = toCar.clone().multiply(hulls[0].matrixWorld).invert();
  }
  function clear() {
    for (const geometry of own.splice(0)) geometry.dispose();
    for (const mesh of extra.splice(0)) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    for (const { mesh, whole } of meshes ?? []) mesh.geometry = whole;
  }
  return {
    set(list: number[], seed = 0) {
      if (!list?.length && !own.length) return;
      if (!meshes) collect();
      clear();
      if (!list?.length) return;
      const dents = dentsOf(list),
        glass = glassState(list);
      for (const { mesh, whole, matrix, name } of meshes) {
        const base = baseOf(
          whole,
          matrix,
          dense && /^(paint|trim|body2)/.test(name),
        )!;
        const { geometry, broken } = shape(base, name, dents, glass, seed);
        mesh.geometry = geometry;
        own.push(geometry);
        for (const crack of broken) {
          crack.geometry.applyMatrix4(base.inverse!);
          mesh.add(crack);
          extra.push(crack);
        }
      }
      if (!layout) return;
      const bay = engine(layout, dents, seed);
      frame.decompose(bay.position, bay.quaternion, bay.scale);
      hulls[0].add(bay);
      extra.push(bay);
    },
    clear,
  };
}
