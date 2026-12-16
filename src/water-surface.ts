import type { WebGLProgramParametersWithUniforms } from "three";
import type { MeshStandardMaterial } from "three";
export const creekTime = { value: 0 };

// A streamed building may arrive after bounce() has wrapped the creek.
// Reuse the ripple effect alone so lighting is applied once per material.
export function waterSurface(source: MeshStandardMaterial) {
  const surface = source.clone();
  surface.onBeforeCompile = ripples;
  return surface;
}

// Mix the shorter wind chop with a slower counter-directional swell.
// Only the water shader samples it. No extra scene render for reflections.
export function ripples(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.creekTime = creekTime;
  shader.fragmentShader =
    "uniform float creekTime;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
    vec2 wind=vec2(-.011,.024)*creekTime;
    vec2 chop=texture2D(normalMap,vNormalMapUv + wind).xy-.5;
    vec2 swell=texture2D(normalMap,vNormalMapUv.yx*.526 - wind*.79).yx-.5;
    normal=normalize(tbn * vec3(.386*chop+.321*swell,1.0));
  `,
    );
}
