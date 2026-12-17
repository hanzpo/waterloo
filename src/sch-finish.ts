import type {
  WebGLProgramParametersWithUniforms,
  MeshStandardMaterial,
} from "three";
import type { SceneMesh } from "./types.ts";
import { catalogue } from "./bookcase.ts";
import { texture } from "./build.ts";

// Six by twelve inch red quarry tiles in a running bond at 116 and 124.
// Cut the joints into the existing stone sample, keeping them a few
// millimetres wide near a foot and fading them out past the next bay.
function quarry(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `#include <map_fragment>
    vec2 tile = vMapUv*vec2(8.,4.);
    vec2 width = max(fwidth(tile),vec2(.0001));
    tile.y += .5 * mod(floor(tile.x),2.);
    vec2 edge = .5-abs(fract(tile)-.5);
    vec2 grout = 1. - smoothstep(vec2(.013,.006)-.55*width,vec2(.013,.006)+.55*width,edge);
    float bond = max(grout.x,grout.y);
    float fade = 1.-smoothstep(.075,.6,max(width.x,width.y));
    float square = fract(dot(floor(tile),vec2(.467,.119)));
    diffuseColor.rgb *= 1.+.142*(square-.5)*fade;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.278,.191,.132),fade*bond*.74);
    `,
  );
}

const surfaces: Record<
  string,
  [string, number, number, number, number, number]
> = {
  "South • Ironspot": [
    "ironspot",
    0.924,
    0.738,
    0.711,
    0.354,
    0.873,
  ] satisfies [string, number, number, number, number, number],
  "South • prefinished fascia": [
    "pebbled",
    4.421,
    4.95,
    5.572,
    0.051,
    0.686,
  ] satisfies [string, number, number, number, number, number],
  "South • exposed aggregate": [
    "pebbled",
    2.11,
    2.394,
    2.69,
    0.346,
    0.807,
  ] satisfies [string, number, number, number, number, number],
  "South • red quarry": [
    "terrazzo",
    1.13,
    0.622,
    0.451,
    0.045,
    0.351,
  ] satisfies [string, number, number, number, number, number],
  "South • contract vinyl": [
    "terrazzo",
    2.137,
    2.486,
    2.946,
    0.026,
    0.361,
  ] satisfies [string, number, number, number, number, number],
  "South • white vinyl": [
    "terrazzo",
    2.617,
    3.396,
    4.251,
    0.013,
    0.366,
  ] satisfies [string, number, number, number, number, number],
  "South • limestone": [
    "terrazzo",
    1.964,
    2.221,
    2.571,
    0.041,
    0.343,
  ] satisfies [string, number, number, number, number, number],
  "South • cedar seat": ["wood", 1.36, 1.102, 0.764, 0.24, 0.476] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • birch ply": ["wood", 1.77, 2.09, 2.082, 0.137, 0.491] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • table grain": ["wood", 1.129, 1.24, 1.341, 0.098, 0.508] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • maple strip": ["wood", 1.784, 1.965, 1.737, 0.072, 0.41] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • grey check": [
    "broadloom",
    0.506,
    0.542,
    0.57,
    0.111,
    0.886,
  ] satisfies [string, number, number, number, number, number],
  "South • walnut": ["wood", 0.853, 0.814, 0.836, 0.145, 0.537] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • membrane": ["pebbled", 1.064, 1.274, 1.49, 0.432, 0.811] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "South • felt cap": ["pebbled", 3.723, 4.112, 4.686, 0.126, 0.787] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
};

export function finishSouthHall(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  // The serving wells and the refrigerated case share a single 4 × 4
  // texture sheet. The metal rims and glass stay separate for reflections.
  if (name === "South • chilled trays") {
    mesh.material.color.set(0xffffff);
    mesh.material.map = texture("art/south-side");
    mesh.material.map.flipY = false;
    return;
  }
  if (name === "South • course bindings") {
    mesh.material = catalogue();
    return;
  }
  if (
    /^South • (marl grey|navy drill|natural cotton|fleece|crimson jersey|chambray)$/.test(
      name,
    )
  ) {
    const cloth = textures.broadloom.clone();
    cloth.name = name;
    cloth.color.copy(mesh.material.color).multiplyScalar(2.74);
    cloth.normalScale.setScalar(0.071);
    mesh.material = cloth;
    return;
  }
  const surface = surfaces[name];
  if (!surface) return;
  const [sample, r, g, b, normal, roughness] = surface;
  const finish = textures[sample].clone();
  finish.name = name;
  finish.color.setRGB(r, g, b);
  finish.normalScale.setScalar(normal);
  finish.roughness = roughness;
  if (name === "South • red quarry") {
    finish.onBeforeCompile = quarry;
    finish.customProgramCacheKey = () => "south-quarry";
  }
  if (name === "South • prefinished fascia") {
    // Painted concrete retains the fine aggregate under the finish.
    finish.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.799,.802,.76),.66);`,
      );
    };
    finish.customProgramCacheKey = () => "south-fascia";
  }
  mesh.material = finish;
}
