import type {
  MeshStandardMaterial,
  WebGLProgramParametersWithUniforms,
} from "three";
import type { SceneMesh } from "./types.ts";
import {
  DataTexture,
  LinearFilter,
  LinearMipMapLinearFilter,
  RepeatWrapping,
} from "three";

// Relative to the waterline origin, in world axes. Only the lower lip
// pours into the pool. The upper rill runs back onto the broken surface.
export const breakSplashes = [[-0.248, 0.684]];

// One small tile shared by all three finishes. The shell's unwrap follows
// the changing girth of the moulding, while both sawn planes use planar UVs.
function fibreMap() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let state = 1971;
  for (let i = 0; i < data.length; i++) {
    state = Math.imul(state, 1664525) + 1013904223;
    data[i] = state >>> 24;
  }
  const map = new DataTexture(data, size, size);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function closeFinish(material: MeshStandardMaterial, fibres: DataTexture) {
  material.customProgramCacheKey = () => "break-weather";
  material.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    s.uniforms.fibreMap = { value: fibres };
    s.vertexShader =
      "varying vec2 cutUV;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncutUV = uv;",
      );
    s.fragmentShader =
      "uniform sampler2D fibreMap;\nvarying vec2 cutUV;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
          #include <color_fragment>
          vec3 stain=texture2D(fibreMap,cutUV*vec2(.63,.19)).rgb-.5;
          vec2 fibres=cutUV+vec2(.0014,.0036)*stain.xy;
          vec3 run=texture2D(fibreMap,fibres*vec2(5.25,.46)).rgb-.5;
          vec4 grain=texture2D(fibreMap,fibres*vec2(12.6,5.6))-.5;
          float weather=stain.x*.29+run.y*.43+grain.z*.62;
          float salts=smoothstep(.27,.55,grain.w+stain.z*.36+run.r*.21);
          diffuseColor.rgb *= 1.+weather;
          diffuseColor.rgb += vec3(.13,.128,.116)*salts;
          `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+grain.x*.11-run.x*.06,.15,.95);",
        )
        .replace(
          "#include <normal_fragment_maps>",
          "#include <normal_fragment_maps>\nnormal=normalize(normal+.126*grain.xyz+.09*run.yxz);",
        );
  };
}

// Travel through each part of the fall is encoded in the mesh. On the
// airborne section the distance between wavefronts grows with gravity.
function fallingWater(
  material: MeshStandardMaterial,
  clock: { value: number },
) {
  material.transparent = true;
  material.opacity = 0.76;
  material.depthWrite = false;
  material.customProgramCacheKey = () => "break-rill";
  material.onBeforeCompile = (s: WebGLProgramParametersWithUniforms) => {
    s.uniforms.breakTime = clock;
    const common = "uniform float breakTime;\nvarying float travel;\n";
    s.vertexShader =
      common +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        // Account for the unit conversion applied by mesh quantization.
        float metre=1./length(modelMatrix[1].xyz);
        travel=uv.y-breakTime;
        if(uv.x>1.25){
          float fall=fract(uv.y+breakTime/.292);
          transformed.y+=metre*.58*(uv.y-fall)*(.258+.742*(uv.y+fall));
        }else{
          float wave=sin(114.*travel)+.48*sin(239.*travel+1.2);
          transformed+=normal*metre*.00145*wave;
          transformed.x+=metre*.0012*sin(68.*travel);
        }
        `,
      );
    s.fragmentShader =
      common +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        float gleam=sin(137.*travel)+.65*sin(316.*travel+.41);
        float glint=smoothstep(.61,1.32,gleam);
        diffuseColor.rgb*=.61+.72*glint;
        diffuseColor.a*=.868+gleam*.166;
        totalEmissiveRadiance+=vec3(.24,.28,.29)*glint;
        `,
      );
  };
}

export function breakDetail(
  x: number,
  y: number,
  z: number,
  clock: { value: number },
) {
  return {
    file: "Break",
    x,
    z,
    radius: 68,
    install(scene: SceneMesh) {
      scene.name = "MC · Break";
      scene.position.set(x, y, z);
      const fibres = fibreMap();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        if (o.material.name === "Break spillway") {
          fallingWater(o.material, clock);
        } else {
          closeFinish(o.material, fibres);
          o.castShadow = o.receiveShadow = true;
        }
      });
      return scene;
    },
  };
}
