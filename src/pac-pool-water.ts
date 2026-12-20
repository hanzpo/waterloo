import { own } from "./rho-own.ts";
import {
  DataTexture,
  LinearFilter,
  LinearMipMapLinearFilter,
  RepeatWrapping,
  MeshStandardMaterial,
} from "three";

// A tile of crossed waves. R and G hold surface slopes, B and A two
// caustic bands. Only the two sampling offsets move each frame.
function waterNormals() {
  const size = 128,
    texels = new Uint8Array(size * size * 4),
    cycle = (2 * Math.PI) / size;
  const waves = [
    [2, 3, 0.8],
    [-3, 1, 0.54],
    [4, -5, 0.56],
    [7, 2, 0.31],
    [3, 11, 0.21],
    [-10, 9, 0.14],
  ];
  for (let j = 0, k = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let dx = 0,
        dz = 0,
        h = 0;
      for (const [x, z, a] of waves) {
        const phase = cycle * (i * x + j * z);
        const gradient = a * Math.cos(phase);
        dx += gradient * x;
        dz += gradient * z;
        h += Math.sin(phase) * a;
      }
      texels[k++] = Math.round(128 + dx * 9);
      texels[k++] = Math.round(128 + dz * 9);
      texels[k++] = Math.round(255 * Math.max(0, 1 - Math.abs(h) * 5.5));
      texels[k++] = Math.round(255 * Math.max(0, 1 - Math.abs(dx + dz) * 0.68));
    }
  const map = new DataTexture(texels, size, size);
  map.generateMipmaps = true;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipMapLinearFilter;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

// The shading reads the place in PAC metres from the UVs. The bottom marks
// share the refracted ray, and the ceiling reflection uses the fixture bays.
export function poolWater() {
  const water = new MeshStandardMaterial({ name: "PAC · lane water" });
  water.onBeforeCompile = own("poolWater", { data: waterNormals() });
  return water;
}
