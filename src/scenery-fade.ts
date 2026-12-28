import type { Material } from "three";
import { level } from "./graphics.ts";

export const vehicleRange =
  level === "high" ? 190 : level === "medium" ? 160 : 145;

// Complementary screen coverage keeps the depth buffer solid through a
// change of model. The mask is fixed and uses no frame history.
export function distanceMask(start: number, end: number, distant = false) {
  return `
#ifdef USE_FOG
  float coverage = smoothstep(${start}., ${end}., length(vFogWorld));
  float sampleAt = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
  if (sampleAt ${distant ? ">=" : "<"} coverage) discard;
#endif
`;
}

// Buses and trains share materials between models.
const masked = new WeakSet<Material>();
export function fadeAtRange(material: Material, start: number, end: number) {
  if (masked.has(material)) return;
  masked.add(material);
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + "-range-" + start + "-" + end;
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      "#include <alphatest_fragment>\n" + distanceMask(start, end),
    );
  };
}

export function fadeVehicle(material: Material) {
  fadeAtRange(material, vehicleRange - 58, vehicleRange - 24);
}
