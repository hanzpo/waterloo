import type { Car, Edge, SceneMesh } from "./types.ts";
import * as T from "three";
import { bend, cracks, read, split } from "./car-crush.ts";

const limit = 5;
const panel = 1.2949;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// Adds a hit to the dents of a bus and returns the new list. The point and
// the way in are in the bus's own frame.
export interface Entry {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  speed: number;
  deep?: number;
}

export function busDent(
  dents: any[] = [],
  {
    x,
    z,
    nx,
    nz,
    speed,
  }: { x: number; z: number; nx: number; nz: number; speed: number },
  { body, end }: { body: number; end: number },
) {
  if (speed < 3) return dents;
  const side = Math.abs(nx) > Math.abs(nz);
  const d: Entry = {
    x: side ? -Math.sign(nx) * body : clamp(x, -body, body),
    y: 0.8,
    z: side ? clamp(z, -end, end) : -Math.sign(nz) * end,
    nx: side ? Math.sign(nx) : 0,
    nz: side ? 0 : Math.sign(nz),
    speed,
  };
  const next = dents.slice();
  const old = next.findIndex(
    (o) => o.nx === d.nx && Math.hypot(o.x - d.x, o.z - d.z) < 0.7,
  );
  if (old >= 0) {
    d.speed = Math.min(34, Math.hypot(speed, next[old].speed));
    next.splice(old, 1);
  }
  d.deep = Math.min(side ? 0.24 : 0.42, (d.speed - 1.5) * 0.018);
  next.push(d);
  return next.slice(-limit);
}

function press(
  dents: any,
  x: number,
  y: number,
  z: number,
  out: any[],
  seed: number,
) {
  let X = x,
    Y = y,
    Z = z,
    worn = 0;
  // The stripes are thin layers on the side panels. Keep them apart in a fold.
  const layer = Math.abs(x) - panel;
  const apart =
    layer > 5e-4 && layer < 0.02 ? 0.03 * (1 - Math.exp(-layer / 0.004)) : 0;
  for (const d of dents) {
    const dx = X - d.x,
      dy = Y - d.y,
      dz = Z - d.z;
    const into = dx * d.nx + dz * d.nz,
      off = dx * d.nz - dz * d.nx;
    const wide = 0.85 + d.deep * 2.6,
      tall = 0.6 + d.deep * 2.8;
    const spread = ease(1.2 * (1 - (off / wide) ** 2 - (dy / tall) ** 2));
    const zone = 0.4 + d.deep * 2;
    if (spread <= 0 || into > zone || into < -0.5) continue;
    // The lining is just inside the skin and moves in with it.
    const fade = 1 - clamp((into - 0.16) / (zone - 0.16), 0, 1);
    const crease =
      Math.sin(off * 8.3 + Y * 3.1 + seed) * Math.sin(Y * 9.7 - off * 2.9) +
      0.25 * Math.sin(off * 12.3 - Y * 10.1 + seed);
    const move =
      d.deep * spread * fade * (1 + 0.16 * crease * (1 - 0.5 * spread));
    X += d.nx * (move - apart * spread * Math.min(1, d.deep * 8));
    Z += d.nz * move;
    Y += 0.12 * d.deep * crease * spread * fade;
    worn = Math.max(worn, spread * fade);
  }
  out[0] = X;
  out[1] = Y;
  out[2] = Z;
  return worn;
}

const bases = new WeakMap<
  T.BufferGeometry,
  {
    parts: Record<string, any>;
    index: number[];
    spans: Float32Array;
    inverse: T.Matrix4;
  }
>();
function baseOf(mesh: any) {
  const { geometry } = mesh;
  if (bases.has(geometry)) return bases.get(geometry);
  mesh.updateMatrix();
  const parts: Record<string, { size: any; data: Float32Array }> = {};
  for (const [name, a] of Object.entries(geometry.attributes))
    parts[name] = {
      size: (a as any).itemSize,
      data: read(
        a,
        mesh.matrix,
        (name === "position" || name === "normal" ? name : null)!,
      ),
    };
  const { data } = parts.position,
    index = Array.from(geometry.index.array);
  // The shader of the route sign needs the corners of its panels, so these
  // faces stay whole.
  if (parts.uv) {
    const sign = new Float32Array(data.length / 3);
    const uv = new T.Vector2();
    mesh.material.map?.updateMatrix();
    for (let i = 0; i < sign.length; i++) {
      uv.fromArray(parts.uv.data, i * 2);
      if (mesh.material.map) uv.applyMatrix3(mesh.material.map.matrix);
      const x = uv.x * 1024,
        y = uv.y * 1024;
      sign[i] = x > 17 && x < 579 && y > 119 && y < 224 ? 1 : 0;
    }
    parts.sign = { data: sign, size: 1 };
  }
  const spans = new Float32Array(index.length * 2);
  for (let i = 0; i < index.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const [a, b, c] = [0, 1, 2].map(
        (n) => data[(index[i + n] as any) * 3 + k],
      );
      spans[i * 2 + k * 2] = Math.min(a, b, c);
      spans[i * 2 + k * 2 + 1] = Math.max(a, b, c);
    }
  const base = {
    parts,
    index,
    spans,
    inverse: mesh.matrix.clone().invert(),
  };
  bases.set(geometry, base as any);
  return base;
}

// The separate windows: a group number for each triangle, and their boxes.
function panesOf(base: {
  parts: Record<string, any>;
  index: number[];
  spans: Float32Array;
  inverse: T.Matrix4;
  panes?: any;
}) {
  if (base.panes) return base.panes;
  const { data } = base.parts.position;
  const ids = new Map<string, number>(),
    up: number[] = [];
  const root = (i: number): number => (up[i] === i ? i : (up[i] = root(up[i])));
  const at = (v: number) => {
    const key = [0, 1, 2].map((k) => Math.round(data[v * 3 + k] * 200)).join();
    if (!ids.has(key)) {
      ids.set(key, up.length);
      up.push(up.length);
    }
    return ids.get(key);
  };
  const spots = base.index.map(at);
  for (let i = 0; i < spots.length; i += 3) {
    up[root(spots[i]!)] = root(spots[i + 1]!);
    up[root(spots[i + 1]!)] = root(spots[i + 2]!);
  }
  const boxes = new Map<any, T.Box3>();
  spots.forEach((spot, i) => {
    const r = root(spot!);
    if (!boxes.has(r)) boxes.set(r, new T.Box3());
    boxes
      .get(r)!
      .expandByPoint(new T.Vector3().fromArray(data, base.index[i] * 3));
  });
  return (base.panes = [...boxes.values()].map((box) =>
    box.expandByScalar(0.004),
  ));
}

// A side window cracks first and then falls out. The windscreen is laminated,
// so it only cracks.
const from = new T.Vector3();
function paneState(box: any, dents: any) {
  let worst = 0,
    hit: any;
  for (const d of dents) {
    const force =
      d.speed * (1 - box.distanceToPoint(from.set(d.x, d.y, d.z)) / 3);
    if (force > worst) [worst, hit] = [force, d];
  }
  const screen = box.max.x - box.min.x > 1;
  return { hit, level: worst < 4 ? 0 : worst < 16 || screen ? 1 : 2 };
}

const reach = 1.7;
function nearDent(dents: any) {
  return (
    { position: { data }, sign }: { position: any; sign: number },
    a: number,
    b: number,
  ) =>
    !((sign as any)?.data[a] > 0.5 && (sign as any).data[b] > 0.5) &&
    dents.some((d: Car) => {
      const x = data[a * 3],
        y = data[a * 3 + 1],
        z = data[a * 3 + 2];
      const u = data[b * 3] - x,
        v = data[b * 3 + 1] - y,
        w = data[b * 3 + 2] - z;
      const t = clamp(
        ((d.x - x) * u + (d.y - y) * v + (d.z - z) * w) /
          (u * u + v * v + w * w || 1),
        0,
        1,
      );
      return (
        (x + u * t - d.x) ** 2 +
          (y + v * t - d.y) ** 2 +
          (z + w * t - d.z) ** 2 <
        reach * reach
      );
    });
}

// The faces that a dent can reach, and the rest.
function around({ index, spans }: any, dents: any) {
  const close: any[] = [],
    rest: any[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const at = i * 2;
    const hit = dents.some(
      (d: Car) =>
        spans[at] < d.x + reach &&
        spans[at + 1] > d.x - reach &&
        spans[at + 2] < d.y + reach &&
        spans[at + 3] > d.y - reach &&
        spans[at + 4] < d.z + reach &&
        spans[at + 5] > d.z - reach,
    );
    (hit ? close : rest).push(index[i], index[i + 1], index[i + 2]);
  }
  return { close, rest };
}

// Bends the fixed meshes of one bus, one mesh for each call of `step`, so a
// crash does not hold up a frame. `moved` places the doors and the seats.
export function busCrush(
  meshes: any[],
  glass?: T.Object3D,
  near?: T.Group,
  moved?: (shift: any) => void,
) {
  const own = new Map<SceneMesh, T.BufferGeometry>(),
    extra: any[] = [];
  const [skin, lining] = meshes;
  const whole = new Map(meshes.map((mesh) => [mesh, mesh.geometry]));
  let queue: (number | undefined)[] = [],
    dents: any,
    seed: number;
  function wear(mesh: any, geometry?: T.BufferGeometry) {
    own.get(mesh)?.dispose();
    if (geometry) own.set(mesh, geometry);
    else own.delete(mesh);
    mesh.geometry = geometry ?? whole.get(mesh);
    if (mesh !== glass) return;
    for (const mark of extra.splice(0)) {
      mark.removeFromParent();
      mark.geometry.dispose();
    }
  }
  function set(list?: any, code = 0) {
    [dents, seed] = [list, code];
    const point: any[] = [];
    moved?.(
      dents?.length &&
        ((x: number, y: number, z: number): [number, number] => {
          press(dents, x, y, z, point, seed);
          return [point[0] - x, point[2] - z];
        }),
    );
    queue = dents?.length ? meshes.slice() : [];
    if (!queue.length) for (const mesh of meshes) wear(mesh);
  }
  // The windows that are left, and the cracks in them.
  function windows(
    base: any,
    parts: Record<string, any>,
    places: Float32Array,
    all: number[],
  ) {
    const panes = panesOf(base).map((box: any) => ({
      box,
      faces: [],
      ...paneState(box, dents),
    }));
    const faces: number[] = [];
    const { data } = parts.position;
    for (let i = 0; i < all.length; i += 3) {
      const face = [all[i], all[i + 1], all[i + 2]];
      const pane = panes.find(({ box }: { box: any }) =>
        face.every((v) => box.containsPoint(from.fromArray(data, v * 3))),
      );
      if (pane?.level === 2) continue;
      faces.push(...face);
      if (pane?.level === 1) pane.faces.push(face);
    }
    const marks = panes.map(
      ({ hit, faces: list }: { hit: Car; faces: number[][] }, i: number) =>
        list.length &&
        cracks(places, list, from.set(hit.x, hit.y, hit.z), seed + i, 1.5),
    );
    return { faces, marks: marks.filter(Boolean) };
  }
  function step() {
    const mesh = queue.shift();
    if (!mesh) return false;
    wear(mesh);
    const base = baseOf(mesh)!;
    const { close, rest } = around(base, dents);
    const { parts, index } = split(
      { parts: { ...base.parts }, index: close },
      { passes: 6, fine: mesh === skin ? 0.17 : 0.3, wanted: nearDent(dents) },
    );
    // The lining has fewer points than the skin. Keep it clear of the folds.
    const deeper =
      mesh === lining
        ? dents.map((d: any) => ({ ...d, deep: d.deep * 1.1 + 0.03 }))
        : dents;
    const { places, turned } = bend({ parts }, deeper, seed, press, [
      ...new Set(index),
    ]);
    const all = index.concat(rest);
    const { faces, marks } =
      (mesh as any) === glass
        ? windows(base, parts, places, all)
        : { faces: all, marks: [] };
    const geometry = new T.BufferGeometry();
    for (const [name, { data, size }] of Object.entries(parts))
      if (name !== "sign")
        geometry.setAttribute(
          name,
          new T.BufferAttribute(
            name === "position" ? places : name === "normal" ? turned : data,
            size,
          ),
        );
    geometry.setIndex(faces);
    geometry.applyMatrix4(base.inverse);
    wear(mesh, geometry);
    for (const mark of marks) {
      near!.add(mark);
      extra.push(mark);
    }
    return true;
  }
  return { set, step };
}
