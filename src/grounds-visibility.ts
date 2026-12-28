import type { SceneMesh } from "./types.ts";
import { level, sceneryRange } from "./graphics.ts";
import { grtFlags } from "./grt-flags.ts";
import { fixedBounds } from "./static-bounds.ts";
import * as T from "three";

export function distanceFilter(
  group: T.Group,
  flags: ReturnType<typeof grtFlags> | null,
) {
  // Static geometry is batched in campus coordinates. Keep distant silhouettes
  // while omitting small trim, furniture and sign text as they recede into fog.
  const cells = group.children.filter((o) => (o as SceneMesh).isMesh);
  group.updateMatrixWorld(true);
  // This runs over thousands of cells, so keep their bounds packed.
  const bounds = new Float32Array(cells.length * 6),
    ranges = [new Float32Array(cells.length), new Float32Array(cells.length)];
  cells.forEach((mesh, i) => {
    const box = fixedBounds(mesh);
    const type = (mesh as T.Mesh).geometry.type;
    let near: number, far: number;
    if ((mesh as T.InstancedMesh).isInstancedMesh) {
      near = type === "CylinderGeometry" ? 96 : 121;
      far = type === "CylinderGeometry" ? 96 : 173;
    } else if (type === "PlaneGeometry") {
      near = far = 95;
    } else {
      near = 245;
      far = 340;
    }
    if (level === "low") near *= 0.65;
    if (
      !(mesh as T.InstancedMesh).isInstancedMesh &&
      Math.max(box.max.x - box.min.x, box.max.z - box.min.z) >= 24
    )
      near = far = sceneryRange;
    box.min.toArray(bounds, i * 6);
    box.max.toArray(bounds, i * 6 + 3);
    ranges[0][i] = far * far;
    ranges[1][i] = near * near;
  });
  return function visibility(
    { x, y, z }: { x: number; y: number; z: number },
    mobile: boolean,
  ) {
    flags?.(x, z, mobile);
    const range = ranges[+!!mobile];
    for (let i = 0, j = 0; i < cells.length; i++, j += 6) {
      const dx = Math.max(bounds[j] - x, 0, x - bounds[j + 3]),
        dy = Math.max(bounds[j + 1] - y, 0, y - bounds[j + 4]),
        dz = Math.max(bounds[j + 2] - z, 0, z - bounds[j + 5]);
      cells[i].visible = dx * dx + dy * dy + dz * dz < range[i];
    }
  };
}
