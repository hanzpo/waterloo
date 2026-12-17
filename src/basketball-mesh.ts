import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshStandardMaterial,
  RedFormat,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
} from "three";
import { ballRadius } from "./basketball-flight.ts";

function leather() {
  const width = 1024,
    height = 512;
  const color = new Uint8Array(width * height * 4),
    relief = new Uint8Array(width * height);
  const metric = (x: number, c: number) => Math.abs(Math.abs(x) - c);
  let seed = 8329;
  for (let j = 0; j < height; j++) {
    const phi = (Math.PI * (j + 0.5)) / height;
    const y = Math.cos(phi),
      r = Math.sin(phi),
      row = phi * 53;
    const count = Math.max(2, Math.round(333 * r));
    for (let i = 0; i < width; i++) {
      const u = (i + 0.5) / width,
        x = r * Math.cos(2 * Math.PI * u);
      const gap = Math.min(
        Math.abs(x),
        Math.abs(y),
        metric(x, 0.425 + 0.375 * y * y),
      );
      const channel = Math.min(1, Math.max(0, (gap - 0.019) * 200));
      const a = u * count + 0.5 * (Math.round(row) % 2);
      const d = (a - Math.round(a)) ** 2 + (row - Math.round(row)) ** 2;
      const pebble = Math.max(0, 1 - 4.2 * d);
      seed = (seed * 16807) % 2147483647;
      const tone =
        (0.902 + 0.12 * pebble + (0.076 * seed) / 2147483647) *
        (0.81 + 0.19 * Math.min(1, gap * 26));
      const k = j * width + i;
      color[k * 4] = (33 + channel * 172) * tone;
      color[k * 4 + 1] = (26 + channel * 61) * tone;
      color[k * 4 + 2] = (22 + channel * 14) * tone;
      color[k * 4 + 3] = 255;
      relief[k] = Math.min(
        255,
        32 + Math.min(1, gap * 28) * 142 + channel * 77 * pebble,
      );
    }
  }
  const map = new DataTexture(color, width, height);
  map.colorSpace = SRGBColorSpace;
  const bumpMap = new DataTexture(relief, width, height, RedFormat);
  for (const tex of [map, bumpMap]) {
    tex.wrapS = RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  }
  return new MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.0016,
    roughness: 0.627,
  });
}

export function basketballMesh() {
  const mesh = new Mesh(new SphereGeometry(ballRadius, 40, 28), leather());
  mesh.name = "Basketball";
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
