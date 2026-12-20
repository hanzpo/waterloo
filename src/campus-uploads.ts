import type { Object3D } from "three";
import { Group } from "three";
import { game } from "./game.ts";

type Distance = (p: { x: number; z: number }) => number;

// One building that the engine's worker prepares. It stays hidden until all
// its meshes and textures are on the GPU.
interface Job {
  root: Object3D;
  distance: Distance;
  ticket: { ready: boolean };
}

export function campusUploads() {
  const group = new Group();
  group.name = "Campus uploads";
  const jobs = new Set<Job>();
  function stage(root: Object3D, distance: Distance) {
    const ticket = { ready: false };
    jobs.add({ root, distance, ticket });
    return ticket;
  }
  function begin(p: { x: number; z: number }) {
    let best = Infinity,
      next: Job | undefined;
    for (const job of jobs) {
      if (job.root.userData.retired) {
        jobs.delete(job);
        continue;
      }
      const d = job.distance(p);
      if (d < best) [best, next] = [d, job];
    }
    if (!next || !game.renderer.prepare(next.root)) return;
    next.ticket.ready = true;
    jobs.delete(next);
  }
  function retire(root: Group, dispose: (model: Group) => void) {
    if (root.userData.retired) return;
    root.userData.retired = true;
    root.removeFromParent();
    dispose(root);
  }
  return { group, stage, begin, finish() {}, retire };
}
