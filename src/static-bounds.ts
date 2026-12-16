import type { BufferGeometry, Mesh, Object3D } from "three";
import type { SceneMesh } from "./types.ts";
import { Box3 } from "three";

// Long flat batches frequently intersect the camera or the directional
// shadow volume by their enclosing sphere alone. The static world already
// has fixed transforms, so cache a second test in campus space.
export function fixedBounds(o: any) {
  const g = o.isInstancedMesh ? o : o.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const box = new Box3()
    .copy(g.boundingBox)
    .applyMatrix4(o.matrixWorld)
    .expandByScalar(0.039);
  const intersect = o.intersectsFrustum;
  o.intersectsFrustum = function (frustum: any) {
    return frustum.intersectsBox(box) && intersect.call(this, frustum);
  };
  return box;
}
