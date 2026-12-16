import type { MeshStandardMaterial } from "three";
import type { WebGLProgramParametersWithUniforms } from "three";
// The frit is printed on flat insulated glass. Keep sky and grazing
// reflections continuous between triangles of different ink density.
export function printedGlass(material: MeshStandardMaterial) {
  const densities: Record<string, number[]> = {
    "Ceramic • salt": [0xe7e9e6, 0.27],
    "Ceramic • frost": [0xd7dcd9, 0.31],
    "Ceramic • pearl": [0xb5c0c3, 0.36],
    "Ceramic • shadow": [0x92a5af, 0.43],
  };
  const [tint, metal] = densities[material.name];
  material.color.set(tint);
  material.roughness = 0.163;
  material.metalness = metal;
  material.envMapIntensity = 1.192;
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
    #include <color_fragment>
    vec3 efPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 efNormal=(vec4(normalize(vNormal),0.)*viewMatrix).xyz;
    vec2 efP=vec2(dot(efPos.xz,vec2(efNormal.z,-efNormal.x)),efPos.y);
    vec2 efUv=efP*77.;
    float efFade=1.-smoothstep(.06,.37,max(fwidth(efUv.x),fwidth(efUv.y)));
    efUv.x+=.5*mod(floor(efUv.y),2.);
    float dotCoverage=1.-smoothstep(.19,.44,length(fract(efUv)-.5));
    diffuseColor.rgb*=1.+efFade*(dotCoverage-.34)*.62;`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float efFresnel=1.-abs(dot(normalize(vViewPosition),normal));
    float efWash=pow(efFresnel,3.);
    outgoingLight=mix(outgoingLight,vec3(.441,.493,.541)+reflectedLight.indirectSpecular,.063+.467*efWash);
    #include <opaque_fragment>`,
    );
  };
}

// The few fritted bays in occupied rooms use a single vision pane. Their UVs
// advance across the full printed module, including pieces cut by jambs.
// U=0 is unprinted, 1..2 carries the four triangles and 3..4 omits the low
// triangle at the base of a curtain wall. V in the exported GLB runs down.
export function visionFrit(shader: WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    "varying vec2 panelCoordinates;\n" +
    shader.vertexShader.replace(
      "#include <uv_vertex>",
      "#include <uv_vertex>\npanelCoordinates = uv;",
    );
  shader.fragmentShader =
    "varying vec2 panelCoordinates;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    if (panelCoordinates.x > 0.5) {
      bool openBase = panelCoordinates.x > 2.5;
      vec2 p = panelCoordinates - vec2(openBase ? 3.5 : 1.5, 0.5);
      float density = abs(p.y) > abs(p.x)
        ? (p.y > 0.0 ? (openBase ? 0.0 : 0.21) : 0.79)
        : (p.x < 0.0 ? 0.62 : 0.45);
      vec2 dots = p * vec2(470.0, 169.0);
      float fade = 1.0 - smoothstep(0.06, 0.37, max(fwidth(dots.x), fwidth(dots.y)));
      dots.x += 0.5 * mod(floor(dots.y), 2.0);
      float dotInk = 1.0 - smoothstep(0.19, 0.44, length(fract(dots) - 0.5));
      float ink = density * (1.0 + fade * (dotInk - 0.34) * 0.62);
      outgoingLight = mix(outgoingLight, vec3(0.64, 0.66, 0.69) + reflectedLight.indirectSpecular,
                          ink * (gl_FrontFacing ? 0.82 : 0.32));
      diffuseColor.a = mix(diffuseColor.a, 1.0, ink * (gl_FrontFacing ? 0.84 : 0.28));
    }
    #include <opaque_fragment>`,
    );
}
