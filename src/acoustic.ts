import type { WebGLProgramParametersWithUniforms } from "three";
// 24-inch acoustic panels. Calculate filter widths before testing the face normal.
export function acousticTile(shader: WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    "varying vec3 ceilingPoint;\n" +
    shader.vertexShader.replace(
      "#include <worldpos_vertex>",
      "#include <worldpos_vertex>\nceilingPoint=(modelMatrix*vec4(transformed,1.)).xyz;",
    );
  shader.fragmentShader =
    "varying vec3 ceilingPoint;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_begin>",
      `#include <normal_fragment_begin>
                vec3 facing=(vec4(normal,0.)*viewMatrix).xyz;
                vec2 coords=ceilingPoint.xz/0.6096;
                vec2 fw=max(fwidth(coords),vec2(.0001));
                vec2 sides=abs(fract(coords+.5)-.5);
                vec2 seams=1.-smoothstep(vec2(.004)-fw*.5,vec2(.008)+fw*.5,sides);
                seams*=min(vec2(1.),vec2(.012)/fw);
                if(facing.y<-.97)diffuseColor.rgb*=1.-.379*max(seams.x,seams.y);`,
    );
}
