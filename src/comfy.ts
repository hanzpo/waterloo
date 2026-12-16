import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { SceneMesh } from "./types.ts";
import { Group, InstancedMesh, Matrix4, Color } from "three";

const blue = 0x31557c,
  red = 0x982b42,
  sand = 0xb49e75;
export const seats = [
  [29.17, 7.94, 0.22, blue],
  [30.41, 7.96, 0.1, red],
  [31.42, 9.18, -1.38, sand],
  [29.36, 10.34, 2.87, sand],
  [30.43, 10.34, -2.96, blue],
  [34.17, 8.12, 0.1, sand],
  [35.33, 8.08, -0.22, red],
  [33.09, 9.24, 1.42, blue],
  [34.23, 10.31, 3.08, red],
  [35.52, 10.44, 3.39, sand],
  [39.54, 8.14, -0.55, blue],
  [38.26, 8.24, 0.17, red],
  [40.38, 9.4, -1.66, red],
  [38.74, 10.56, 3.02, blue],
  [36.88, 9.47, 1.77, sand],
  [29.94, 12.86, 3.03, red],
  [33.41, 12.88, 2.98, blue],
  [36.45, 12.91, 3.24, red],
];

// The close-up and the back of the room use the same two instanced
// surfaces. Keep the export transform, including glTF quantization.
export function loungeChairs(asset: GLTF) {
  const group = new Group();
  group.name = "MC 3001 · Comfy";
  asset.scene.updateMatrixWorld(true);
  const m = new Matrix4();
  asset.scene.traverse((o: SceneMesh) => {
    if (!o.isMesh) return;
    const cloth = o.material.name === "Welted upholstery";
    const material = o.material;
    if (cloth) {
      material.color.set(0xffffff);
      material.roughness = 0.765;
      material.metalness = 0;
    }
    const batch = new InstancedMesh(o.geometry, material, seats.length);
    for (const [i, [x, z, angle, dye]] of seats.entries()) {
      m.makeRotationY(angle).setPosition(x, 0.019, z).multiply(o.matrixWorld);
      batch.setMatrixAt(i, m);
      if (cloth) batch.setColorAt(i, new Color(dye));
    }
    batch.computeBoundingBox();
    batch.castShadow = batch.receiveShadow = true;
    group.add(batch);
  });
  return group;
}
