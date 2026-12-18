import type { BufferGeometry, Object3D } from "three";
import type { SceneMesh } from "./types.ts";
import { Group, Mesh } from "three";

function bytes(geometry: BufferGeometry) {
  let n = geometry.index?.array.byteLength ?? 0;
  for (const a of Object.values(geometry.attributes)) n += a.array.byteLength;
  return n;
}

// Submit cold geometry through the renderer's normal binding path. A
// zero-index draw uploads the actual buffers and prepares the material once,
// with the same lights and target as the game, without writing a pixel.
// Keep the entire close model hidden until the last packet is resident.
function primer({ geometry, material }: Pick<Mesh, "geometry" | "material">) {
  const o = new Mesh(geometry, material);
  o.name = "Campus buffer upload";
  o.layers.set(2);
  o.frustumCulled = false;
  o.receiveShadow = true;
  o.matrixAutoUpdate = false;
  let count: number;
  o.onBeforeRender = () => {
    count = geometry.drawRange.count;
    geometry.drawRange.count = 0;
  };
  o.onAfterRender = () => {
    geometry.drawRange.count = count;
    o.userData.submitted = true;
  };
  return o;
}
type Distance = (p: { x: number; z: number }) => number;

// One building whose buffers go to the GPU in small packets.
interface Job {
  root: Object3D;
  distance: Distance;
  parts: { mesh: SceneMesh; cost: number }[];
  index: number;
  ticket: { ready: boolean };
  compiling?: boolean;
  compiled?: boolean;
}

export function campusUploads({
  mobile = false,
  maxBytes = (mobile ? 640 : 1280) * 1024,
  maxParts = mobile ? 5 : 10,
}: { mobile?: boolean; maxBytes?: number; maxParts?: number } = {}) {
  const group = new Group();
  group.name = "Campus uploads";
  const jobs = new Set<Job>(),
    compiling = new WeakMap<object, Promise<unknown>>();
  let current: Job | null = null;
  function stage(root: Object3D, distance: Distance) {
    const parts: { mesh: SceneMesh; cost: number }[] = [];
    root.traverse((o) => {
      if (o.isMesh) parts.push({ mesh: o, cost: bytes(o.geometry) });
    });
    const ticket = { ready: parts.length === 0 };
    if (!ticket.ready) jobs.add({ root, distance, parts, index: 0, ticket });
    return ticket;
  }
  // The complete distant set is under 10 MiB. Bind it once while the
  // loading screen is up so a first look in any direction is already paid for.
  function seed(
    entries: {
      code: string;
      group: Group;
      caster: Group;
      distance: Distance;
    }[],
  ) {
    for (const { group: shell, caster } of entries)
      for (const m of [...shell.children, ...caster.children])
        group.add(primer(m as Mesh));
  }
  function begin(
    p: { x: number; z: number },
    prepare?: (root: Object3D) => Promise<unknown>,
  ) {
    let best = Infinity;
    for (const job of jobs) {
      if (job.root.userData.retired) {
        jobs.delete(job);
        continue;
      }
      const d = job.distance(p);
      if (d < best) {
        best = d;
        current = job;
      }
    }
    if (!current) return;
    if (prepare && !current.compiled) {
      const next = current;
      current = null;
      if (!next.compiling) {
        next.compiling = true;
        // Compile against the final scene and render target. Don't leave
        // a missing extension or failed precompile blocking geometry.
        const pending = Promise.resolve()
          .then(() => (next.root.userData.retired ? null : prepare(next.root)))
          .catch((e: unknown) =>
            console.warn("Using lazy shader compilation", e),
          )
          .finally(() => {
            compiling.delete(next.root);
            next.compiled = true;
          });
        compiling.set(next.root, pending);
      }
      return;
    }
    let total = 0;
    const { parts, index } = current;
    for (let i = index; i < Math.min(index + maxParts, parts.length); i++) {
      const { mesh, cost } = parts[i];
      // An older browser can fall back to the unpartitioned loader.
      if (i !== index && total + cost > maxBytes) break;
      group.add(primer(mesh));
      total += cost;
    }
  }
  function finish() {
    if (current) {
      for (const o of group.children) {
        if (!o.userData.submitted) break;
        current.index++;
      }
      if (current.index === current.parts.length) {
        current.ticket.ready = true;
        current.parts.length = 0;
        jobs.delete(current);
      }
      current = null;
    }
    if (group.children.length) group.clear();
  }
  // A map jump can evict a building while KHR_parallel_shader_compile
  // is still polling its programs. Hide it immediately, but keep the
  // materials alive until the renderer has released its last reference.
  function retire(root: Group, dispose: (model: Group) => void) {
    if (root.userData.retired) return;
    root.userData.retired = true;
    root.removeFromParent();
    for (const job of jobs) if (job.root === root) jobs.delete(job);
    const pending = compiling.get(root);
    if (pending) void pending.then(() => dispose(root));
    else dispose(root);
  }
  return { group, stage, seed, begin, finish, retire };
}
