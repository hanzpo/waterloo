import { own } from "./rho-own.ts";
import type { Group, MeshStandardMaterial } from "three";
import {
  DataTexture,
  LinearFilter,
  LinearMipMapLinearFilter,
  RepeatWrapping,
} from "three";

// Relative to the waterline origin, in world axes. Only the lower lip
// pours into the pool. The upper rill runs back onto the broken surface.
export const breakSplashes = [[-0.248, 0.684]];

// One small tile shared by all three finishes. The shell's unwrap follows
// the changing girth of the moulding, while both sawn planes use planar UVs.
function fibreMap() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let state = 1971;
  for (let i = 0; i < data.length; i++) {
    state = Math.imul(state, 1664525) + 1013904223;
    data[i] = state >>> 24;
  }
  const map = new DataTexture(data, size, size);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function closeFinish(material: MeshStandardMaterial, fibres: DataTexture) {
  material.onBeforeCompile = own("weathered", { data: fibres });
}

// Travel through each part of the fall is encoded in the mesh. On the
// airborne section the distance between wavefronts grows with gravity.
function fallingWater(
  material: MeshStandardMaterial,
  clock: { value: number },
) {
  material.transparent = true;
  material.opacity = 0.76;
  material.depthWrite = false;
  material.onBeforeCompile = own("rill");
}

export function breakDetail(
  x: number,
  y: number,
  z: number,
  clock: { value: number },
) {
  return {
    file: "Break",
    x,
    z,
    radius: 68,
    install(scene: Group) {
      scene.name = "MC · Break";
      scene.position.set(x, y, z);
      const fibres = fibreMap();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        if (o.material.name === "Break spillway") {
          fallingWater(o.material, clock);
        } else {
          closeFinish(o.material, fibres);
          o.castShadow = o.receiveShadow = true;
        }
      });
      return scene;
    },
  };
}
