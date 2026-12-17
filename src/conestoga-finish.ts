import type { SceneMesh } from "./types.ts";
import type { Texture, MeshStandardMaterial } from "three";
import { ClampToEdgeWrapping, DoubleSide, FrontSide } from "three";

const finishes: Record<string, [string, number, number, number]> = {
  "Pale terrazzo": ["terrazzo", 1, 1, 1] satisfies [
    string,
    number,
    number,
    number,
  ],
  "Graphite tile": ["slateTile", 0.247, 0.258, 0.285] satisfies [
    string,
    number,
    number,
    number,
  ],
  "Split stone": ["stone", 0.36, 0.362, 0.384] satisfies [
    string,
    number,
    number,
    number,
  ],
  Limestone: ["pebbled", 1.64, 1.45, 1.167] satisfies [
    string,
    number,
    number,
    number,
  ],
  "Ribbed panels": ["shingle", 1.39, 1.53, 1.62] satisfies [
    string,
    number,
    number,
    number,
  ],
  Masonry: ["ironspot", 1.225, 0.79, 0.56] satisfies [
    string,
    number,
    number,
    number,
  ],
  Wood: ["wood", 1.13, 0.646, 0.375] satisfies [string, number, number, number],
  Broadloom: ["broadloom", 0.49, 0.334, 0.412] satisfies [
    string,
    number,
    number,
    number,
  ],
  "Built-up roof": ["path", 0.906, 0.937, 0.933] satisfies [
    string,
    number,
    number,
    number,
  ],
  "Brushed alloy": ["zinc", 0.71, 0.748, 0.757] satisfies [
    string,
    number,
    number,
    number,
  ],
};

let atlas: Texture;
export function finishConestoga(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
  texture: (name: string | number) => Texture,
) {
  const key = name.slice(5);
  const finish = finishes[key];
  if (finish) {
    const [surface, r, g, b] = finish;
    const m = (o.material = textures[surface].clone());
    m.side = FrontSide;
    m.name = name;
    if (key !== "Pale terrazzo") m.color.setRGB(r, g, b);
    if (surface === "stone") m.normalScale.setScalar(0.265);
    if (surface === "shingle") m.normalScale.setScalar(0.17);
    return;
  }
  if (key === "Corridor glazing") {
    const m = (o.material = textures.atrium.clone());
    m.name = name;
    m.side = DoubleSide;
    m.depthWrite = false;
    m.opacity = 0.241;
    m.color.set(0xb1c6c9);
    m.roughness = 0.164;
    m.envMapIntensity = 0.74;
    o.castShadow = false;
  }
  if (key === "Printed film" || key === "Masthead") {
    if (!atlas) {
      atlas = texture("art/CM");
      atlas.flipY = false;
      atlas.wrapS = atlas.wrapT = ClampToEdgeWrapping;
    }
    const m = o.material;
    m.map = m.emissiveMap = atlas;
    m.color.setScalar(1);
    m.emissive.setScalar(key === "Masthead" ? 0.63 : 0.192);
    if (key === "Masthead") m.alphaTest = 0.38;
    o.castShadow = false;
  } else if (key === "Milk glass") o.castShadow = false;
}
