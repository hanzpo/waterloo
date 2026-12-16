import type { Detail } from "./types.ts";
import type { SceneMesh } from "./types.ts";
import type { World } from "./world.ts";
import { cullInstances } from "./instance-culling.ts";
import * as T from "three";
const meshes = new WeakMap<T.BufferGeometry, Promise<T.BufferGeometry>>();
const jobs = new Map<number, (value?: any) => void>();
let nextJob = 0,
  worker: Worker | null,
  stop: ReturnType<typeof setTimeout>;
function workerForGeometry() {
  if (!worker) {
    worker = new Worker(new URL("./detail-worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data: { id, warning, coarse } }: { data: any }) => {
      const done = jobs.get(id);
      jobs.delete(id);
      if (warning) console.warn("Keeping full geometry", warning);
      done?.(coarse);
      if (!jobs.size) {
        stop = setTimeout(() => {
          worker?.terminate();
          worker = null;
        }, 1900);
      }
    };
    worker.onerror = () => {
      for (const done of jobs.values()) done();
      jobs.clear();
      worker?.terminate();
      worker = null;
    };
  }
  clearTimeout(stop);
  return worker;
}
export interface Task {
  positions?: Float32Array;
  indices?: Uint32Array;
  foliage?: boolean;
  target?: number;
  limit?: number;
  depth?: boolean;
  sources?: any;
  phone?: boolean;
  shadowOnly?: boolean;
}

export function prepareDetail(task: Task, transfer: ArrayBuffer[] = []) {
  return new Promise<any>((resolve: (value?: any) => void) => {
    const id = nextJob++;
    jobs.set(id, resolve);
    try {
      workerForGeometry().postMessage({ id, ...task }, transfer);
    } catch {
      jobs.delete(id);
      resolve();
    }
  });
}
function reduce(g: T.BufferGeometry, foliage: boolean) {
  const known = meshes.get(g);
  if (known) return known;
  const position = g.getAttribute("position");
  const length = g.index?.count ?? position.count;
  if (length < 312) return Promise.resolve(g);

  const positions = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    positions[i * 3] = position.getX(i);
    positions[i * 3 + 1] = position.getY(i);
    positions[i * 3 + 2] = position.getZ(i);
  }
  const indices = g.index
    ? new Uint32Array(g.index.array)
    : Uint32Array.from({ length }, (_, i) => i);
  const ready = prepareDetail(
    {
      positions,
      indices,
      foliage,
      target: foliage ? 0.39 : 0.115,
      limit: foliage ? 0.014 : 0.009,
    },
    [positions.buffer, indices.buffer],
  ).then((coarse: any) => {
    if (!coarse) return g;
    const lod = new T.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes))
      lod.setAttribute(name, attr);
    lod.setIndex(
      new T.BufferAttribute(
        (position.count > 65535 ? coarse : new Uint16Array(coarse)) as any,
        1,
      ),
    );
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (!g.boundingBox) g.computeBoundingBox();
    lod.boundingBox = g.boundingBox;
    lod.boundingSphere = g.boundingSphere;
    return lod;
  });

  meshes.set(g, ready);
  return ready;
}

// Select distance once for each instance. The camera and the directional
// light can then select different subsets at that exact level of detail.
export interface CarsParts {
  revision: number;
  matrices: any;
  spheres: any;
  away: Uint8Array;
  distance: Float32Array;
  coarse: Uint8Array;
  select: (p: any, fine: number) => void;
}

function partBatch(
  source: any,
  castOnly = false,
  vegetation = false,
  cars: CarsParts,
) {
  const geometry = source.geometry;
  const n = source.count;
  const matrices = cars?.matrices ?? source.instanceMatrix.array.slice();
  const colours = source.instanceColor?.array.slice();
  if (!castOnly && source.castShadow) source.userData.bakeMatrices = matrices;
  const material = source.material;
  const leaves =
    material.alphaTest > 0 ||
    /leaves|twig|needle|sedge|bilberry|reed|flower/.test(material.name);
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const parked = source.userData.parkedLOD;
  if (parked && !parked.boundingSphere) parked.computeBoundingSphere();
  const bounds = parked
    ? geometry.boundingSphere.clone().union(parked.boundingSphere)
    : geometry.boundingSphere;
  const temp = new T.Matrix4();
  const spheres =
    cars?.spheres ??
    Array.from({ length: n }, (_, i) => {
      source.getMatrixAt(i, temp);
      return bounds.clone().applyMatrix4(temp);
    });
  const distance = cars ? null : new Uint8Array(n);
  const near = source,
    far = castOnly ? null : new T.InstancedMesh(geometry, material, n);
  near.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if (far) {
    far.name = source.name;
    far.userData.drawOnly = true;
    far.receiveShadow = source.receiveShadow;
    far.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (colours)
      far.instanceColor = new T.InstancedBufferAttribute(
        new Float32Array(colours.length),
        3,
      ).setUsage(T.DynamicDrawUsage);
    far.visible = false;
    far.count = 0;
  }
  let full = near.castShadow;
  let reduced = parked;
  if (!castOnly && !reduced)
    reduce(geometry, leaves).then((g) => {
      reduced = g;
    });
  const split = vegetation && full && n > 1;
  if (!source.boundingBox) source.computeBoundingBox();
  if (!source.boundingSphere) source.computeBoundingSphere();
  const parts = [near, far].filter(Boolean).map((mesh) => {
    mesh.boundingBox = source.boundingBox;
    mesh.boundingSphere = source.boundingSphere;
    const chosen = new Int32Array(n);
    let active = 0,
      pending = 0,
      casts = false;
    let light!: T.InstancedMesh;
    if (split) {
      // Leaves use the original alpha cutouts in the shadow map.
      light = new T.InstancedMesh(geometry, material, n);
      light.instanceMatrix.setUsage(T.DynamicDrawUsage);
      light.layers.set(1);
      light.castShadow = true;
      light.userData.drawOnly = true;
      light.userData.tree = mesh.userData.tree;
      light.raycast = () => {};
      light.boundingBox = mesh.boundingBox;
      light.boundingSphere = mesh.boundingSphere;
      mesh.add(light);
    }
    function install(target: T.Object3D | T.InstancedMesh) {
      const slots = new Int32Array(n).fill(-1);
      let revision = 0;
      target.intersectsFrustum = function (frustum) {
        if (cars && revision !== cars.revision) {
          // A driver can return to the same instance slot on the next
          // frame. Invalidate cached slot numbers even if order is stable.
          revision = cars.revision;
          slots.fill(-1);
        }
        // While a transport silhouette loads, both passes share a buffer.
        // Its contents must remain the same until the frame is finished.
        const shared = target === mesh && !castOnly && target.castShadow;
        let count = 0,
          changed = false,
          visible = false;
        for (let j = 0; j < active; j++) {
          const i = chosen[j];
          // A parked instance has been taken over by a moving vehicle.
          // This also runs for the shadow proxy, even if it loaded later.
          if (cars?.away[i]) continue;
          const inside = frustum.intersectsSphere(spheres[i]);
          if (!inside && !shared) continue;
          visible ||= inside;
          if (slots[count] !== i) {
            slots[count] = i;
            changed = true;
            (this as any).instanceMatrix.array.set(
              matrices.subarray(i * 16, i * 16 + 16),
              count * 16,
            );
            if ((this as any).instanceColor)
              (this as any).instanceColor.array.set(
                colours.subarray(i * 3, i * 3 + 3),
                count * 3,
              );
          }
          count++;
        }
        this.count = count;
        if (changed) {
          (this as any).instanceMatrix.needsUpdate = true;
          if ((this as any).instanceColor)
            (this as any).instanceColor.needsUpdate = true;
        }
        return visible;
      };
    }
    install(mesh);
    if (light) install(light);
    return {
      add(i: number, cast: boolean) {
        casts ||= cast;
        chosen[pending++] = i;
      },
      finish() {
        active = pending;
        mesh.visible = active > 0;
        mesh.castShadow = full && casts && !light;
        if (light) {
          light.visible = casts;
          light.geometry = mesh.geometry;
        }
        casts = false;
        pending = 0;
      },
    };
  });
  function match(p: T.Vector3, range: number, first: number, shadow: number) {
    if (reduced) far!.geometry = reduced;
    for (let i = 0; i < n; i++) {
      const sphere = spheres[i];
      const d = cars
        ? cars.distance[i]
        : Math.max(0, p.distanceTo(sphere.center) - sphere.radius);
      if (d < range) {
        // Hysteresis keeps a stopped or orbiting camera from toggling detail.
        const coarse =
          reduced &&
          reduced !== geometry &&
          (cars ? cars.coarse[i] : d > first + (distance![i] ? -1.25 : 1.25));
        if (distance) distance[i] = +!!coarse;
        parts[coarse ? 1 : 0].add(i, d < shadow);
      } else if (distance) distance[i] = 0;
    }
    for (const part of parts) part.finish();
  }
  return {
    far,
    match,
    unlit() {
      full = false;
      near.castShadow = false;
      if (far) far.castShadow = false;
    },
  };
}
// A parked vehicle only needs one silhouette in the directional depth
// map. The painted body, wheels, glass and trim share the same pose.
const silhouettes = new WeakMap<object, any>();
const depthMaterial = new T.MeshBasicMaterial();
function transportShadow(
  originals: any[],
  parts: {
    far: T.InstancedMesh | null;
    match: (p: any, range: any, first: number, shadow: any) => void;
    unlit: () => void;
  }[],
  batch: T.Group,
  cars: CarsParts,
) {
  const base = originals[0];
  if (!base) return;
  const placements = base.instanceMatrix.clone();
  let promise = silhouettes.get(base.geometry);
  if (!promise) {
    const transportGeometryForShadow = (mesh: any) =>
      mesh.userData.parkedLOD ?? reduce(mesh.geometry, false);
    promise = Promise.all(originals.map(transportGeometryForShadow)).then(
      async (all: any) => {
        const vertices: any[] = [],
          indices: any[] = [];
        for (const g of all) {
          const a = g.attributes.position;
          const compact = new Map<any, number>();
          const n = g.index?.count ?? a.count;
          for (let i = 0; i < n; i++) {
            const key = g.index?.getX(i) ?? i;
            if (!compact.has(key)) {
              compact.set(key, vertices.length / 3);
              vertices.push(a.getX(key), a.getY(key), a.getZ(key));
            }
            indices.push(compact.get(key));
          }
        }
        // A shadow has no UV, paint or normal seams. Weld coincident
        // vertices across materials and constrain the geometric error.
        const positions = new Float32Array(vertices);
        const coarse =
          indices.length > 9000 &&
          (await prepareDetail({
            positions,
            indices: new Uint32Array(indices),
            depth: true,
            target: 0.175,
            limit: 0.008,
          }));
        const out = new T.BufferGeometry();
        out.setAttribute("position", new T.BufferAttribute(positions, 3));
        if (coarse)
          out.setIndex(
            new T.BufferAttribute(
              (positions.length < 196608
                ? new Uint16Array(coarse as any)
                : coarse) as any,
              1,
            ),
          );
        else out.setIndex(indices);
        return out;
      },
    );
    silhouettes.set(base.geometry, promise);
  }
  promise.then((geometry: any) => {
    const proxy = new T.InstancedMesh(
      geometry,
      depthMaterial,
      placements.count,
    );
    proxy.instanceMatrix = placements;
    proxy.layers.set(1);
    proxy.visible = false;
    proxy.castShadow = true;
    proxy.userData.drawOnly = true;
    proxy.raycast = () => {};
    const { match } = partBatch(proxy, true, false, cars);
    for (const part of parts) part.unlit();
    parts.push({
      match: (p: T.Vector3, _r: any, _f: any, shadow: number) =>
        match(p, shadow, 0, shadow),
    } as any);
    batch.add(proxy);
  });
}

// A car body, its glazing, wheels and seals must change together. Part
// bounds still control frustum clipping, but never which model is selected.
export interface Cars {
  revision: number;
  matrices: any;
  spheres: T.Sphere[];
  away: Uint8Array;
  distance: Float32Array;
  coarse: Uint8Array;
  select: (p: T.Vector3, fine: number) => void;
  include?: (value0: { center: T.Vector3Like; radius: number }) => void;
}

function parkedCars(batch: T.Group, originals: any[]) {
  const base = originals[0];
  if (!base) return;
  const n = base.count;
  const away = new Uint8Array(n);
  const distance = new Float32Array(n);
  const coarse = new Uint8Array(n);
  const bounds = new T.Box3();
  for (const { geometry } of originals) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    bounds.union(geometry.boundingBox);
  }
  const sphere = bounds.getBoundingSphere(new T.Sphere());
  const matrix = new T.Matrix4();
  const spheres = Array.from({ length: n }, (_, i) => {
    base.getMatrixAt(i, matrix);
    return sphere.clone().applyMatrix4(matrix);
  });
  // One transform and one conservative sphere for every part of a
  // vehicle, including a shadow proxy that may finish after it moved.
  const matrices = base.instanceMatrix.array.slice();
  batch.userData.setParked = (
    index: number,
    parked: any,
    placement: T.Vector3,
  ) => {
    if (!Number.isInteger(index) || index < 0 || index >= n) return;
    away[index] = +!parked;
    if (placement) {
      placement.toArray(matrices, 16 * index);
      spheres[index].copy(sphere).applyMatrix4(placement as any);
      cars.revision++;
      cars.include!(spheres[index]);
    }
  };
  const cars: Cars = {
    revision: 0,
    matrices,
    spheres,
    away,
    distance,
    coarse,
    select(p: T.Vector3, fine: number) {
      for (let i = 0; i < n; i++) {
        const { center, radius } = spheres[i];
        const d = Math.max(0, p.distanceTo(center) - radius);
        distance[i] = d;
        coarse[i] = +(d > fine + (coarse[i] ? -1.25 : 1.25));
      }
    },
  };
  return cars;
}

export function distanceBatches(world: any, batch: T.Group, kind: string) {
  const originals = batch.children.filter((m) => (m as any).isInstancedMesh);
  const cars =
    kind === "car" || kind === "bike"
      ? parkedCars(batch, originals)
      : undefined;
  const parts = originals.map((m) =>
    partBatch(m, false, kind === "tree" || kind === "shrub", cars!),
  );
  for (const { far } of parts) batch.add(far!);
  const tree = kind === "tree",
    car = kind === "car",
    bike = kind === "bike";
  if (car || bike) transportShadow(originals, parts, batch, cars!);
  const first = tree ? 34 : car ? 18 : bike ? 14 : 13;
  const shadow = tree ? 56 : car ? 39 : bike ? 33 : 28;
  const lo = new T.Box3().setFromObject(batch).expandByScalar(0.1);
  if (cars) {
    cars.include = ({
      center,
      radius,
    }: {
      center: T.Vector3Like;
      radius: number;
    }) => {
      // An occlusion probe is fitted to the ORIGINAL parking row.
      // Expand the range check and stop hiding the row behind that probe
      // when one of its cars has been parked outside the initial bounds.
      const corner = new T.Vector3();
      for (const sign of [-1, 1])
        lo.expandByPoint(corner.copy(center).addScalar(sign * radius));
      batch.userData.relocated = true;
      batch.visible = true;
    };
  }
  const groups = (world.details ??= []);
  // Newly downloaded groups can arrive between two range checks. Never
  // submit the unfiltered instance count on their first frame.
  batch.visible = false;
  function select(pos: T.Vector3, mobile: boolean) {
    const range = tree ? (mobile ? 105 : 153) : batch.userData.range;
    const near = lo.distanceToPoint(pos) < range;
    batch.visible = near;
    if (!near) return;
    // At phone resolution the wheel and trim detail is visible only
    // on the closest row. Keep the same body silhouette and paint.
    const budget = mobile ? 0.79 : 1;
    const fine = mobile && car ? 5.9 : first * budget;
    cars?.select(pos, fine);
    for (const item of parts) item.match(pos, range, fine, shadow * budget);
  }
  const byView = (car || bike) && world.sight?.watch;
  if (byView) {
    groups.push((pos: T.Vector3) => {
      batch.visible = lo.distanceToPoint(pos) < batch.userData.range;
    });
  } else groups.push(select);
  batch.userData.perInstance = true;
  const total = batch.children.reduce(
    (v, o) =>
      v +
      (o.count! *
        ((o as T.Mesh).geometry.index?.count ??
          (o as T.Mesh).geometry.attributes.position.count)) /
        3,
    0,
  );
  if ((byView || total > 6000) && world.sight?.watch) {
    const models = batch.children.slice();
    let blocked = false;
    batch.userData.detail = (p: T.Vector3, mobile: boolean, hidden = false) => {
      if (byView) select(p, mobile);
      if (blocked === hidden) return;
      blocked = hidden;
      for (const mesh of models) mesh.layers.set(hidden ? 1 : 0);
    };
    world.sight.watch(batch);
  }
}

// With the camera across the courtyard, the edge fillet on a seat is
// sub-pixel. Change only the unit geometry. The original arrangement,
// colours and instance transforms are shared at both distances.
export function furnitureDetail(world: World) {
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  const box = new T.BoxGeometry();
  const ranges: {
      mesh: SceneMesh;
      bounds: T.Box3;
      original: T.BufferGeometry;
      lod: any;
    }[] = [],
    candidates: SceneMesh[] = [];
  world.group.updateMatrixWorld(true);
  world.group.traverse((mesh) => {
    if (!mesh.isInstancedMesh || !mesh.boundingBox) return;
    const custom = mesh.geometry.userData.furnitureLod;
    if (!custom && mesh.count < 48) return;
    if (mesh.count >= 48 && mesh.userData.fixedLayout && mesh.layers.mask === 1)
      candidates.push(mesh);
    const original = mesh.geometry,
      p = (original as any).parameters;
    const round =
      original.type === "RoundedBoxGeometry" &&
      p.width === 1 &&
      p.height === 1 &&
      p.depth === 1;
    const post =
      original.type === "CylinderGeometry" &&
      p.height === 1 &&
      p.radiusTop === 0.5 &&
      p.radiusBottom === 0.5 &&
      p.radialSegments === 12;
    if (!round && !post && !custom) return;
    const bounds = mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
    ranges.push({
      mesh,
      bounds,
      original,
      lod: custom ?? (round ? box : tube),
    });
  });
  for (const item of candidates) cullInstances(item);
  (world.details ??= []).push((p, mobile) => {
    for (const { mesh, bounds, original, lod } of ranges) {
      mesh.geometry =
        bounds.distanceToPoint(p) >
        (mobile ? 10 : 14) + (mesh.geometry === lod ? -1 : 1)
          ? lod
          : original;
    }
  });
}
