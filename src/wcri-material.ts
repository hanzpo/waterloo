import type { WebGLProgramParametersWithUniforms, CanvasTexture } from "three";
import type { Painter } from "./types.ts";
import { DoubleSide, MeshStandardMaterial } from "three";

// The dorm blocks use dark casements with a centre slider. The townhouses
// also have the much taller patio panels recessed behind each balcony.
// Share one atlas for the glazing, flyscreens and half-lowered blinds.
export function wcriCasements(
  canvas: (w: number, h: number, draw: Painter) => CanvasTexture,
) {
  const sheet = canvas(512, 512, (g) => {
    // Division positions, shade heights, top light and outer frame finish.
    const panes = [
      [[62], [12, 29], 0, "#353639"],
      [[60], [76, 77], 0, "#353638"],
      [[64], [97, 46], 0, "#473f3c"],
      [[64], [8, 8], 0, "#413e3b"],
      [[61], [16, 45], 0, "#222624"],
      [[64], [65, 108], 0, "#41403f"],
      [[64], [107, 109], 0, "#242525"],
      [[65], [59, 18], 0, "#484641"],
      [[44, 91], [42, 42, 83], 0, "#4c4d4a"],
      [[39, 88], [110, 46, 16], 0, "#4f514e"],
      [[62], [57, 19], 81, "#cbceca"],
      [[64], [103, 69], 81, "#c9c9c2"],
      [[], [36], 81, "#b6b4ab"],
      [[], [105], 81, "#c8c8c2"],
      [[65], [61, 61], 79, "#bbbebd"],
      [[63], [13, 44], 78, "#c3c4c1"],
    ];
    for (const [k, [bars, shades, transom, edge]] of panes.entries()) {
      g.save();
      g.translate((k % 4) * 128, Math.floor(k / 4) * 128);
      g.fillStyle = edge as string | CanvasGradient | CanvasPattern;
      g.fillRect(0, 0, 128, 128);
      const patio = k > 3 && k < 8;
      let last = 6;
      for (const [index, stop] of [...(bars as number[]), 122].entries()) {
        const x = last,
          d = stop - last;
        const field = g.createLinearGradient(x, 6, x + 9, 123);
        field.addColorStop(0, "#56616a");
        field.addColorStop(0.43, patio ? "#2f3331" : "#374149");
        field.addColorStop(0.73, "#44443e");
        field.addColorStop(1, "#363834");
        g.fillStyle = field;
        g.fillRect(x, 6, d, 116);
        const length = (shades as number[])[index];
        if (k === 8 || (k === 9 && index === 0)) {
          // Lounge windows have narrow vanes drawn towards either jamb.
          const extent = k === 9 ? d : [d - 2, 0, 11][index];
          for (let j = 0; j < extent; j += 4) {
            const left = index === 2 ? stop - j - 4 : x + j;
            g.fillStyle = "#6e6d65";
            g.fillRect(left, 6, 4, 115);
            g.fillStyle = "#a9aa9e";
            g.fillRect(left, 6, 2.8, 114);
            g.fillStyle = "#dedacc";
            g.fillRect(left, 6, 0.9, 114);
          }
          g.fillStyle = "#8b8981";
          g.fillRect(x, 6, d, 4);
        } else if (patio && index === 1) {
          g.fillStyle = "#655f57";
          g.fillRect(x + 1, 6, d * 0.39, 115);
          for (const p of [0.04, 0.17, 0.29]) {
            g.fillStyle = "#928a7e";
            g.fillRect(x + d * p, 6, 2.5, 115);
          }
        } else {
          g.fillStyle = index === 0 ? "#9c9c94" : "#83817d";
          g.fillRect(x, 6, d, length - 6);
          for (let y = 9; y < length; y += 3) {
            g.fillStyle = "rgba(48,41,35,.18)";
            g.fillRect(x, y, d, 0.84);
          }
          g.fillStyle = "#b7b6a9";
          g.fillRect(x, length, d, 2.2);
          g.fillStyle = "#333537";
          g.fillRect(x, length + 2, d, 2);
        }
        g.fillStyle = "rgba(19,22,19,.5)";
        g.fillRect(x, 6, d, 3);
        g.fillRect(x, 6, 2.5, 115);
        if (k === 1 || k === 7 || k === 9 || k === 14) {
          g.fillStyle = "#344146";
          g.fillRect(x + 1, 108, d - 2, 13);
          g.fillStyle = "#74695e";
          g.fillRect(x + 1, 105, d - 2, 4);
        }
        last = stop;
      }
      for (const x of bars as number[]) {
        g.fillStyle = "#252727";
        g.fillRect(x - 3, 4, 5.5, 119);
        g.fillStyle = edge as string | CanvasGradient | CanvasPattern;
        g.fillRect(x - 1.7, 5, 3.8, 117);
        if (patio) {
          g.fillStyle = "#a5a098";
          g.fillRect(x + 3, 61, 1.8, 16);
        }
      }
      if (transom) {
        g.fillStyle = "#3d4445";
        g.fillRect(4, transom as number, 120, 7);
        g.fillStyle = edge as string | CanvasGradient | CanvasPattern;
        g.fillRect(5, (transom as number) + 1, 118, 4);
      }
      g.fillStyle = "#181c1b";
      g.fillRect(4, 3, 120, 2.2);
      g.fillStyle = "#999994";
      g.fillRect(3, 124, 122, 1.2);
      g.restore();
    }
  });
  sheet.flipY = false;
  return new MeshStandardMaterial({
    map: sheet,
    envMapIntensity: 0.81,
    roughness: 0.239,
    metalness: 0.253,
  });
}
function boards(m: MeshStandardMaterial) {
  // A narrow dark lap, bright lip and broad face in one course.
  // The profile fades to its integrated colour past one texel per lap.
  m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader =
      "varying float boardPosition;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nboardPosition = (modelMatrix * vec4(transformed,1.)).y*6.562;",
      );
    shader.fragmentShader =
      "varying float boardPosition;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
   float phase = fract(boardPosition);
   float footprint = max(.004, fwidth(boardPosition));
   float lip = smoothstep(.83-footprint,.89+footprint,phase);
   float seam = 1.-smoothstep(.018,.068+footprint,abs(fract(phase+.503)-.5));
   float fac = 1.-smoothstep(.13,.57,footprint);
   diffuseColor.rgb *= .923 + fac * (.117*phase + .149*lip - .461*seam - .043);`,
      );
  };
  return m;
}
function ribbedMetal(m: MeshStandardMaterial) {
  m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader =
      "varying float rib;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
          vec3 wallPos = (modelMatrix * vec4(transformed, 1.)).xyz;
          rib = (wallPos.x+wallPos.z)*9.311;`,
      );
    shader.fragmentShader =
      "varying float rib;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
           float footprint=max(.003,fwidth(rib));
           float centre=fract(rib)-.5;
           float edge=1.-smoothstep(.022,.072+footprint,abs(centre));
           float tooth=1.-smoothstep(.012,.049+footprint,abs(centre+.11));
           float fade=1.-smoothstep(.22,.72,footprint);
           diffuseColor.rgb *= .963 + fade * (.159*tooth - .269*edge);`,
      );
  };
  return m;
}
// Fenwick's glazed yellow facing has much finer, continuous courses
// than the offset split blocks at grade. Use the world transform because
// quantization puts each GLB on a different local scale.
function joints(m: MeshStandardMaterial, large: boolean) {
  m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.blockFace = { value: large ? 1 : 0 };
    shader.vertexShader =
      "varying vec3 fBlock;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
          fBlock = (modelMatrix * vec4(transformed,1.)).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 fBlock; uniform float blockFace;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
          vec2 pitch = mix(vec2(.198,.098),vec2(.612,.307),blockFace);
          vec2 course = vec2(fBlock.x+fBlock.z,fBlock.y-.118)/pitch;
          vec2 width=max(fwidth(course),vec2(.001));
          course.x += mod(floor(course.y),2.)*.5;
          vec2 edge = abs(fract(course+.5)-.5);
          vec2 seam = 1.-smoothstep(vec2(0.),width*.5+vec2(.0049,.006)/pitch,edge);
          seam *= (1.-smoothstep(vec2(.28),vec2(.98),width));
          vec2 panel = abs(fract(course+.466)-.5);
          float lip = 1.-smoothstep(.009,width.y*.61+.031,panel.y);
          diffuseColor.rgb *= .983-max(seam.x,seam.y)*.321+lip*.083*(1.-smoothstep(.22,.63,width.y));`,
      );
  };
  return m;
}
export function wcriMaterial(
  name: string,
  m: MeshStandardMaterial,
  t: Record<string, MeshStandardMaterial>,
) {
  if (name === "WCRI casements") {
    return t.wcriCasements;
  } else if (name === "WCRI rail blades") {
    m.side = DoubleSide;
  } else if (name.startsWith("WCRI lap ")) {
    return boards(m);
  } else if (name.startsWith("WCRI rib ")) {
    return ribbedMetal(m);
  } else if (name === "WCRI block" || name.startsWith("WCRI tile ")) {
    return joints(m, name === "WCRI block");
  } else if (name === "WCRI graphite shingles") {
    const skin = t.shingle.clone();
    skin.normalScale.setScalar(0.366);
    skin.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
     float course=dot(diffuseColor.rgb,vec3(.28,.57,.15));
     diffuseColor.rgb=vec3(.029,.033,.034)+course*vec3(.49,.51,.56);`,
      );
    };
    return skin;
  } else if (name === "WCRI plinth") {
    const skin = t.pebbled.clone();
    skin.color.setRGB(1.453, 1.327, 1.19);
    skin.normalScale.setScalar(0.263);
    return skin;
  }
  return m;
}
