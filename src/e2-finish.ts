import type { WebGLProgramParametersWithUniforms } from "three";
import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
// The hall lights are 3.23 m above the vinyl. A reflected ray that meets
// the wall before it reaches the ceiling cannot see a diffuser. This gives
// the long specular streak at eye height without a second view of the scene.
function reflection(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `
    vec3 surface2=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 toEye2=cameraPosition-surface2;
    float dist2=length(toEye2);
    if(dist2<26. && toEye2.y>.025){
      vec2 hit2=surface2.xz-toEye2.xz*3.228/toEye2.y;
      vec2 light2=vec2(80.);
      if(abs(surface2.z-145.14)<1.32 && abs(hit2.y-145.14)<1.32 && surface2.y<6.){
        float i=clamp(floor((hit2.x-199.243)/3.43759),0.,33.);
        light2=hit2-vec2(199.243+(i+.5)*3.43759,145.14);
      }else if(surface2.y<0. && abs(surface2.x-268.01)<1.118 && abs(hit2.x-268.01)<1.118
             && surface2.z>166.156 && hit2.y>166.156 && hit2.y<225.25) {
        float i=clamp(floor((hit2.y-166.162)/3.47559),0.,16.);
        light2=hit2.yx-vec2(166.162+(i+.5)*3.47559,268.01);
      }
      vec2 blur2=vec2(.211,.377)+vec2(.229,.056)*dist2;
      vec2 delta2=abs(light2)-vec2(.267,.595);
      vec2 sheen2=1.-smoothstep(-blur2,blur2,delta2);
      float energy2=(1.-smoothstep(15.,26.,dist2))/(1.+.117*dist2);
      outgoingLight+=vec3(.321,.311,.294)*sheen2.x*sheen2.y*energy2;
    }
    #include <opaque_fragment>
    `,
  );
}

export function finishE2(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (
    name === "Engineering • waxed tile" ||
    name === "Engineering • gallery inset"
  ) {
    const inset = name === "Engineering • gallery inset";
    const finish = tx.terrazzo.clone();
    finish.normalScale.setScalar(0.045);
    finish.color.setRGB(
      ...((inset ? [0.293, 0.411, 0.532] : [1.725, 2.49, 2.984]) as [
        number,
        number,
        number,
      ]),
    );
    finish.roughness = 0.372;
    finish.envMapIntensity = 0.153;
    if (!inset) finish.onBeforeCompile = reflection;
    mesh.material = finish;
  } else if (name === "E3 cream block") {
    mesh.material.color.set(0xa29c77);
  } else if (name === "Davis broadloom") {
    mesh.material = tx.broadloom.clone();
    mesh.material.color.setRGB(1.213, 1.197, 1.069);
  }
}
