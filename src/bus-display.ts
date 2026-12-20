import { own } from "./rho-own.ts";
import type { SceneMesh } from "./types.ts";
import type { BufferGeometry, MeshStandardMaterial } from "three";

import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
} from "three";

// The 560 x 103 atlas strip wraps the curved windscreen and is reused
// above the aisle and front axle. The rear window crops it to x = 5…128.
const width = 560,
  height = 103;
const fleets = new WeakMap<
  MeshStandardMaterial,
  { buses: number; routes: Map<string, MeshStandardMaterial> }
>();

function pixels(code: string, destination: string) {
  const plate = document.createElement("canvas");
  plate.width = width;
  plate.height = height;
  const g = plate.getContext("2d", { willReadFrequently: true })!;
  g.textAlign = "center";
  g.font = "700 88px Jost";
  g.fillText(code, 66.5, 83, Math.min(110, code.length * 39));
  g.font = "700 72px Jost";
  g.fillText(destination, 350, 78, 395);
  const ink = g.getImageData(0, 0, width, height).data;
  const dots = new Uint8Array(width * height);
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      const alpha = ink[i * 4 + 3];
      dots[i] = x % 4 && y % 5 ? alpha : alpha >> 2;
    }
  const map = new DataTexture(dots, width, height, RedFormat);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

// The edges of each chart show the route. Mirrors also sample the dark
// middle of the strip, between rows 128 and 137.
function displayStrip({ attributes: { uv } }: BufferGeometry) {
  const strip = new Uint8Array(uv.count * 4);
  for (let i = 0; i < uv.count; i++) {
    const x = uv.getX(i) * 1024,
      y = uv.getY(i) * 1024;
    const inside =
      x > 17.5 &&
      x < 578.5 &&
      ((y > 119.5 && y < 127.5) || (y > 219.5 && y < 223.5));
    if (inside) strip[i * 4] = 1;
  }
  return strip;
}

function displayMaterial(
  stock: MeshStandardMaterial,
  code: string,
  destination: string,
) {
  const material = stock.clone();
  material.name = "GRT " + code + " " + destination;

  const lights = pixels(code, destination);
  material.onBeforeCompile = own("busDisplay", {
    data: lights,
    extra: displayStrip,
  });
  material.addEventListener("dispose", () => lights.dispose());
  return material;
}

export function busDisplay(
  body: SceneMesh,
  interior: SceneMesh,
  far: SceneMesh,
) {
  const stock = body.material;
  let fleet = fleets.get(stock);
  if (!fleet) fleets.set(stock, (fleet = { buses: 0, routes: new Map() }));
  fleet.buses++;
  let number = 30,
    destination = "Ring Road";
  function setRoute(next = 30, name = "Ring Road") {
    if (next === number && name === destination) return;
    number = next;
    destination = name;
    const code = String(number);
    let material = stock;
    if (code !== "30" || name !== "Ring Road") {
      const key = code + " " + name;
      material = fleet!.routes.get(key)!;
      if (!material) {
        material = displayMaterial(stock, code, name);
        fleet!.routes.set(key, material);
      }
    }
    body.material = interior.material = far.material = material;
  }
  return {
    setRoute,
    dispose() {
      if (!fleet) return;
      if (--fleet.buses === 0) {
        for (const material of fleet.routes.values()) material.dispose();
        fleets.delete(stock);
      }
      fleet = undefined;
    },
  };
}
