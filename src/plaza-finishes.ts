import { own, type LocalFinish } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
import { finishCourt } from "./court-finishes.ts";
import { finishWest } from "./west-finishes.ts";
import { finishPho } from "./pho-finishes.ts";
// Surface details specific to the Plaza. The repeating printed patterns use
// the actual shop axes. Derivative filtering keeps grout and laminates from
// crawling across the screen on a phone.
// The shop axes of each block. The shading keeps an origin and a turn for each.
const blocks = { court: 0, west: 1, row: 2, restaurant: 3 };
export function finishPlaza(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
  code: string,
) {
  const block =
    code === "Court"
      ? blocks.court
      : code === "PH"
        ? blocks.restaurant
        : code === "West"
          ? blocks.west
          : blocks.row;
  const finish: LocalFinish = (m, kind) => {
    m.onBeforeCompile = own(kind, { a: block });
  };
  if (code === "PH") finishPho(o, name, finish, textures);
  if (code === "West" || code === "Court") finishWest(o, name, finish);
  if (code === "Court") finishCourt(o, name, finish);

  if (name === "Plaza storefront") {
    o.material = textures.atrium.clone();
    o.material.color.set(0x453e33);
    const solid = code === "West" || code === "Court";
    o.material.opacity = solid ? 0.308 : 0.49;
    // West and Court have solid, closed glass panes. Render just the near face
    // from either direction so tint is applied once per crossing.
    if (solid) o.material.side = 0;
    o.material.roughness = 0.116;
    o.material.envMapIntensity = 0.931;
    o.material.depthWrite = false;
  }
  if (name === "Amber sconces") o.material.emissive.set(0xffdb8e);
  // Horizontal laps are visible from the car park and fade into the
  // colour of the fascia at a grazing angle. The exposed edges and
  // corner flashings keep their own profiles in the mesh.
  if (name === "Arcade siding") finish(o.material, "plazaSiding");
  if (name === "Heather brown shingles") finish(o.material, "plazaShingle");
  if (name === "Blue café mosaic") finish(o.material, "plazaDiamond");
  if (name === "Sand mosaic") finish(o.material, "plazaCubes");
  if (name === "Striped laminate") finish(o.material, "plazaStripes");
  if (name === "Honey stone cladding") {
    finish(o.material, "plazaStone");
  }
  if (name === "Pale fieldstone") {
    o.material = textures.marble.clone();
    o.material.normalScale.setScalar(0.118);
    finish(o.material, "plazaFieldstone");
  }
  if (name === "Shelburne cedar") o.material.color.set(0x4f453d);
  if (name === "Champagne siding") o.material.color.set(0xa08d7c);
  if (name === "Maple stain") o.material.color.set(0x554a42);
  if (name === "Café millwork") o.material.color.set(0x75634c);
  if (
    ["Snow grey tile", "Charcoal ceramic", "Ristorante grey"].includes(name)
  ) {
    finish(
      o.material,
      name === "Ristorante grey" ? "plazaGreyTile" : "plazaTile",
    );
  }
}
