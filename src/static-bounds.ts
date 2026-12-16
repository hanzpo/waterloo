import type { InstancedMesh, Mesh, Object3D } from "three";
import { Box3 } from "three";

// Long flat batches frequently intersect the camera or the directional
// shadow volume by their enclosing sphere alone. The static world already
// has fixed transforms, so cache a second test in campus space.
export function fixedBounds(o: Object3D) {
  const g = (o as InstancedMesh).isInstancedMesh
    ? (o as InstancedMesh)
    : (o as Mesh).geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const box = new Box3()
    .copy(g.boundingBox!)
    .applyMatrix4(o.matrixWorld)
    .expandByScalar(0.039);
  const intersect = o.intersectsFrustum;
  o.intersectsFrustum = function (frustum) {
    return frustum.intersectsBox(box) && intersect.call(this, frustum);
  };
  return box;
}
