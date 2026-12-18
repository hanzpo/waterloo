import type { Player } from "./motion.ts";
import type { DoorFrame } from "./door-motion.ts";
import type { SceneMesh } from "./types.ts";
import type { World } from "./world.ts";
import * as T from "three";

// A closed door costs one transform per rail and pane when it is built.
// The same buffers then serve every entrance in the building, including
// paired doors. Only moving frames rewrite a range of transforms.
// All copies of one mesh in the doors of a building.
interface Batch {
  list: [T.Matrix4, T.Color][];
  source: SceneMesh;
  mesh: T.InstancedMesh;
}

export function collectDoors(world: World, frames: DoorFrame[]) {
  const groups = new Map<
    string,
    {
      root: T.Group;
      items: Map<string, Batch>;
      bounds: T.Box3;
      level?: number | undefined;
    }
  >();
  const local = new T.Matrix4(),
    item = new T.Matrix4(),
    inverse = new T.Matrix4(),
    color = new T.Color();
  for (const frame of frames) {
    const { pivot, d } = frame as DoorFrame & { pivot: T.Group };
    const id = (d.building ?? "MC") + (d.storey ? " / " + d.storey : "");
    if (!groups.has(id)) {
      const root = new T.Group();
      root.name = "Doors · " + id;
      groups.set(id, {
        root,
        items: new Map(),
        bounds: new T.Box3(),
        level: d.storey ? d.y : undefined,
      });
      world.group.add(root);
    }
    const { root, items, bounds } = groups.get(id)!;
    bounds.expandByPoint(pivot.position);
    pivot.updateMatrixWorld(true);
    const labels: SceneMesh[] = [];
    frame.transforms = [];
    pivot.traverse((o: SceneMesh) => {
      if (!o.isMesh) return;
      if (!o.isInstancedMesh) {
        labels.push(o);
        return;
      }
      const key = o.geometry.id + "-" + o.material.id;
      if (!items.has(key)) items.set(key, { list: [], source: o, mesh: null! });
      const batch = items.get(key)!;
      const swing = frame.leaves.find(
        ([group]) => group === o.parent || group === o.parent!.parent,
      )?.[0];
      if (swing) inverse.copy(swing.matrixWorld).invert();
      for (let i = 0; i < o.count; i++) {
        (o as unknown as T.InstancedMesh).getMatrixAt(i, local);
        item.multiplyMatrices(o.matrixWorld, local);
        (o as unknown as T.InstancedMesh).getColorAt(i, color);
        if (swing)
          frame.transforms!.push({
            swing,
            batch,
            at: batch.list.length,
            local: new T.Matrix4().multiplyMatrices(inverse, item),
          });
        batch.list.push([item.clone(), color.clone()]);
      }
    });
    // Lettering on a moving leaf follows its hinge. The frame
    // lettering stays fixed even when both leaves are open.
    frame.labels = [];
    for (const label of labels) {
      const swing = frame.leaves.find(([leaf]) => leaf === label.parent)?.[0];
      if (swing)
        frame.labels.push({ label, swing, local: label.matrix.clone() });
      root.attach(label);
    }
  }
  for (const { root, items } of groups.values()) {
    for (const batch of items.values()) {
      const { list, source } = batch;
      const mesh = new T.InstancedMesh(
        source.geometry,
        source.material,
        list.length,
      );
      // A tinted single sheet and adhesive lettering should never cast
      // an opaque rectangular shadow into the vestibule.
      mesh.castShadow =
        source.castShadow &&
        !source.material.transparent &&
        !source.material.alphaTest;
      mesh.receiveShadow = source.receiveShadow;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      for (const [i, [matrix, color]] of list.entries()) {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      }
      mesh.computeBoundingSphere();
      mesh.boundingSphere!.radius += 3;
      batch.mesh = mesh;
      batch.list = null!;
      batch.source = null!;
      root.add(mesh);
    }
  }
  const touched = new Set<T.InstancedMesh>();
  function update(frame: DoorFrame) {
    for (const [leaf] of frame.leaves) leaf.updateMatrixWorld(true);
    for (const { label, swing, local } of frame.labels!) {
      label.matrix.multiplyMatrices(swing.matrixWorld, local);
      label.matrix.decompose(label.position, label.quaternion, label.scale);
      label.matrixWorldNeedsUpdate = true;
    }
    for (const { swing, batch, at, local } of frame.transforms!) {
      const { mesh } = batch;
      mesh.setMatrixAt(at, item.multiplyMatrices(swing.matrixWorld, local));
      touched.add(mesh);
    }
  }
  function flush(player: T.Vector3 | Player) {
    for (const mesh of touched) mesh.instanceMatrix.needsUpdate = true;
    touched.clear();
    for (const { root, bounds, level } of groups.values())
      root.visible =
        (level === undefined || Math.abs(level - player.y) < 2.96) &&
        bounds.distanceToPoint(player as T.Vector3) < 90;
  }
  return { update, flush };
}
