import type { MeshStandardMaterial } from "three";
import { visionFrit } from "./engineering-glass.ts";
// Only use on outward-wound single panes in a room with an actual interior.
// The two sides see different relative brightness. The reflection of an
// illuminated sky dominates from the pavement, while a dark interior gives
// only a faint reflection when looking out. No framebuffer refraction pass.
const finishes: Record<string, number[]> = {
  "Village vision": [0xa2b7b8, 0.162, 0.497, 0.989],
  "EC2 curved vision": [0x233550, 0.11, 0.824, 1.106],
  "EC2 bronze vision": [0x3e3a39, 0.14, 0.811, 0.892],
  "Elora vision": [0xb3c1c5, 0.086, 0.384, 1.16],
  "EV3 vision": [0x79a2a4, 0.106, 0.519, 1.103],
  "Hagey vision": [0x95a6a9, 0.121, 0.581, 1.045],
  "Tatham vision": [0x8eaaad, 0.117, 0.504, 1.074],
  "MC south vision": [0x98aaac, 0.116, 0.52, 0.96],
  "Engineering vision": [0x90b6c5, 0.134, 0.48, 1.17],
  "Science vision": [0x8ab0bf, 0.127, 0.48, 1.14],
  "Student bridge vision": [0x68a398, 0.119, 0.49, 1.16],
  "ERC vision": [0x527974, 0.116, 0.664, 1.009],
  "South entrance vision": [0x859c9d, 0.119, 0.455, 1.09],
  // The curved gallery reflects blue sky. The reading windows facing
  // the service lane have a much warmer reflective coating.
  "Davis gallery vision": [0x6e9cad, 0.114, 0.533, 1.06],
  "Davis study vision": [0xbfa483, 0.132, 0.686, 1.31],
  "PAC cardio lights": [0x8cc3bd, 0.108, 0.497, 1.084],
  "Porter clear lights": [0x8baeba, 0.121, 0.53, 1.13],
  "Shop ribbon glass": [0x354746, 0.183, 0.774, 0.447],
};
export const visionNames = Object.keys(finishes);

export function visionGlass(base: MeshStandardMaterial, name: string) {
  const [colour, inside, outside, strength] = finishes[name];
  const pane = base.clone();
  pane.name = name;
  pane.color.set(colour);
  pane.opacity = inside;
  pane.envMapIntensity = strength;
  pane.metalness = 0.49;
  pane.roughness = 0.108;
  pane.forceSinglePass = true;
  pane.depthWrite = false;
  pane.customProgramCacheKey = () =>
    name === "Engineering vision" ? "clear-frit" : "clear-light";
  pane.onBeforeCompile = (shader) => {
    shader.uniforms.exteriorOpacity = { value: outside };
    shader.fragmentShader =
      "uniform float exteriorOpacity;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `float paneDot = abs(dot(normalize(vViewPosition), normal));
        float grazing = pow(clamp(1.0 - paneDot, 0.0, 1.0), 4.0);
        diffuseColor.a = mix(gl_FrontFacing ? exteriorOpacity : opacity, 0.88, grazing);
        #include <opaque_fragment>`,
      );
    if (name === "Engineering vision") visionFrit(shader);
  };
  return pane;
}
