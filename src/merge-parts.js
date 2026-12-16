import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Vehicle sources have separate primitives for details such as individual
// wheel rims. Bake those transforms once and submit one draw per material.
const sources = new WeakMap();
export function mergeParts(root) {
  if (sources.has(root)) return sources.get(root);
  const groups = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (!groups.has(o.material)) groups.set(o.material, []);
    const part = o.geometry.clone();
    // Quantized source coordinates saturate outside [-1,1] when transformed.
    for (const key of ["position", "normal"]) {
      const a = part.attributes[key];
      if (!a || a.array instanceof Float32Array) continue;
      const values = new Float32Array(a.count * 3);
      for (let j = 0; j < a.count; j++)
        values.set([a.getX(j), a.getY(j), a.getZ(j)], j * 3);
      part.setAttribute(key, new T.BufferAttribute(values, 3));
    }
    part.applyMatrix4(o.matrixWorld);
    groups.get(o.material).push(part);
  });
  const parts = Array.from(groups, ([material, list]) => ({
    material,
    geometry: list.length === 1 ? list[0] : mergeGeometries(list),
  }));
  sources.set(root, parts);
  return parts;
}
