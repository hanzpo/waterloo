import type {
  BufferGeometry,
  Mesh,
  MeshStandardMaterial,
  Texture,
} from "three";
import type { Masonry } from "./surface-uv.ts";
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { masonry } from "./surface-uv.ts";

interface Bond {
  map: Texture | null;
  normalMap: Texture | null;
  mean: number[];
  strength: number;
}
const bonds = new Map<string, Bond>();

function tile(
  pixels: Uint8Array<ArrayBuffer>,
  width: number,
  height: number,
  colour = false,
) {
  const map = new DataTexture(pixels, width, height);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  if (colour) map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

// A neutral running bond. The colour comes from the material, so the mortar
// of a pale or grey wall does not take a tint from a scan of red brick.
function courses(
  key: string,
  wide: number,
  high: number,
  columns: number,
  rows: number,
  spread: number,
  mortar: number,
) {
  const known = bonds.get(key);
  if (known) return known;
  const width = wide * columns,
    height = high * rows;
  const tone = new Uint8Array(width * height * 4),
    relief = new Uint8Array(width * height * 4);
  let sum = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const row = Math.floor(y / high);
      const along = (x + (row % 2) * (wide / 2)) % width;
      const u = (along % wide) + 0.5,
        v = (y % high) + 0.5;
      const dx = Math.min(u, wide - u),
        dy = Math.min(v, high - v);
      const edge = Math.min(dx, dy);
      const joint = edge < 1 ? 1 : edge < 2 ? 0.5 : 0;
      const unit = (row * 29 + Math.floor(along / wide) * 47) % 31;
      const level = Math.round(
        (248 - (unit / 30) * spread) * (1 - mortar * joint),
      );
      const slope = edge < 2 ? 0.5 : 0;
      const side = dx <= dy;
      const nx = side ? (u < wide / 2 ? -slope : slope) : 0,
        ny = side ? 0 : v < high / 2 ? -slope : slope;
      const k = 4 * (y * width + x);
      tone.set([level, level, level, 255], k);
      relief.set(
        [
          Math.round(127.5 + 127.5 * nx),
          Math.round(127.5 + 127.5 * ny),
          Math.round(127.5 + 127.5 * Math.sqrt(1 - slope * slope)),
          255,
        ],
        k,
      );
      sum += ((level / 255 + 0.055) / 1.055) ** 2.4;
    }
  const mean = sum / (width * height);
  const bond: Bond = {
    map: tile(tone, width, height, true),
    normalMap: tile(relief, width, height),
    mean: [mean, mean, mean],
    strength: 0.5,
  };
  bonds.set(key, bond);
  return bond;
}

// The mean is the scan's average linear colour. Dividing by it keeps the
// colour each building was given and takes only the pattern from the scan.
function scan(
  kind: Masonry,
  textures: Record<string, MeshStandardMaterial>,
): Bond {
  if (kind === "block") return courses(kind, 128, 64, 2, 4, 7, 0.11);
  if (kind === "paleBrick") return courses(kind, 64, 20, 4, 12, 30, 0.16);
  const brick = kind === "brick";
  const { map, normalMap } = brick ? textures.clay : textures.pebbled;
  return {
    map,
    normalMap,
    mean: brick ? [0.2768, 0.138, 0.0852] : [0.1562, 0.136, 0.102],
    strength: brick ? 0.36 : 0.12,
  };
}

export function grain(
  o: Mesh<BufferGeometry, MeshStandardMaterial>,
  original: MeshStandardMaterial,
  textures: Record<string, MeshStandardMaterial>,
) {
  const m = o.material;
  const kind = masonry(original);
  if (
    !kind ||
    m !== original ||
    m.map ||
    m.normalMap ||
    m.transparent ||
    Object.hasOwn(m, "onBeforeCompile") ||
    m.emissive.getHex() ||
    !o.geometry.attributes.uv
  )
    return;
  const { map, normalMap, mean, strength } = scan(kind, textures);
  m.map = map;
  m.normalMap = normalMap;
  m.normalScale.setScalar(strength);
  m.color.setRGB(m.color.r / mean[0], m.color.g / mean[1], m.color.b / mean[2]);
}
