import type { Group } from "three";
// Distances are measured to the footprint, including projections of the
// skywalks. Eight pairs of parallel support lines also handle long diagonal
// buildings without loading the whole strip from across the parking lot.
export function planDistance(
  positions: Uint16Array,
  scale: number,
  x0: number,
  z0: number,
) {
  const faces = Array.from({ length: 8 }, (_, i) => {
    const x = Math.cos((i * Math.PI) / 8),
      z = Math.sin((i * Math.PI) / 8);
    let min = Infinity,
      max = -Infinity;
    for (let j = 0; j < positions.length; j += 3) {
      const s = x * positions[j] + z * positions[j + 2];
      min = Math.min(min, s);
      max = Math.max(max, s);
    }
    return { x, z, min: min * scale, max: max * scale };
  });
  return ({ x, z }: { x: number; z: number }) => {
    let d = 0;
    for (const f of faces) {
      const s = f.x * (x - x0) + f.z * (z - z0);
      d = Math.max(d, s - f.max, f.min - s);
    }
    return d;
  };
}

// This queue is independent of frame rate and network order. Only one
// preview is kept for the open map. Recheck distance *after* every download
// so a rapid sequence of jumps cannot reattach models from the last stop.
// Keep some overlap in both directions. The download starts twelve metres
// before the change in detail, with room for a short reversal after leaving.
export const detailRadii = { show: 36, hide: 41, load: 48, unload: 61 };

export const desktopRadii = { show: 80, hide: 86, load: 98, unload: 120 };
export interface Kit {
  entry: {
    code: string;
    group: Group;
    caster: Group;
    distance: (value0: any) => number;
  };
  d: number;
  retry: number;
  ready: boolean;
  loading: boolean;
}

export interface Options {
  load: (value0: any) => Promise<any>;
  release: (model: any) => void;
  attach: (entry: any, model: any) => void;
  clock?: () => any;
  warn?: (a: string, e: any) => void;
  parallel?: number;
  radii?: typeof detailRadii;
}

export function buildingCache(
  entries: any[],
  {
    load,
    release,
    attach,
    clock = () => performance.now(),
    warn = console.warn,
    parallel = 2,
    radii = detailRadii,
  }: Options,
) {
  let limit = 0,
    preview: {
      entry: {
        code: string;
        group: Group;
        caster: Group;
        distance: (value0: any) => number;
      };
      d: number;
      retry: number;
      ready: boolean;
      loading: boolean;
    } | null = null;
  const pending = new Set<Promise<void>>();
  const tasks = entries.map((entry) => ({
    entry,
    d: Infinity,
    retry: 0,
    ready: !!entry.model,
    loading: false,
  }));
  const wanted = (t: Kit) => t.d <= radii.load || preview === t;
  function pump() {
    const now = clock();
    while (limit < parallel) {
      let score = Infinity,
        job!: {
          entry: {
            code: string;
            group: Group;
            caster: Group;
            distance: (value0: any) => number;
          };
          d: number;
          retry: number;
          ready: boolean;
          loading: boolean;
        };
      for (const t of tasks) {
        if (t.loading || t.ready || t.retry > now || !wanted(t)) continue;
        const value = t === preview ? -1 : t.d;
        if (value < score) {
          score = value;
          job = t;
        }
      }
      if (!job) break;
      limit++;
      job.loading = true;
      const task = run(job);
      pending.add(task);
      task.finally(() => {
        pending.delete(task);
        pump();
      });
    }
  }
  async function run(t: Kit) {
    let mesh: any;
    try {
      mesh = await load(t.entry);
      if (wanted(t)) {
        attach(t.entry, mesh);
        (t.entry as any).model = mesh;
        t.ready = true;
      } else release(mesh);
    } catch (e) {
      if (mesh) release(mesh);
      t.retry = clock() + 4500;
      warn("Showing distant mesh pending retry for " + t.entry.code, e);
    } finally {
      limit--;
      t.loading = false;
    }
  }
  function step(p: { x: number; z: number; yaw: number }) {
    preview = null;
    for (const t of tasks) {
      t.d = t.entry.distance(p);
      if (t.ready && t.d > radii.unload) {
        release(t.entry.model);
        t.ready = false;
        t.entry.model = null;
      }
    }
    pump();
  }
  function previewPlace(p: any) {
    let distance = 18;
    preview = null;
    for (const t of tasks) {
      const d = t.entry.distance(p);
      if (d < distance || (t.entry.code === p.id && d <= distance)) {
        distance = d;
        preview = t;
      }
    }
    for (const t of tasks) {
      if (t.ready && t.d > radii.unload && t !== preview) {
        release(t.entry.model);
        t.entry.model = null;
        t.ready = false;
      }
    }
    pump();
  }
  async function settle() {
    while (pending.size) await Promise.all([...pending]);
  }
  return { step, previewPlace, settle };
}
