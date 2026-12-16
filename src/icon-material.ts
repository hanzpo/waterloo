import type { Painter } from "./types.ts";
import type { CanvasTexture } from "three";
import { DoubleSide, MeshStandardMaterial } from "three";
import { iconVinyl } from "./icon-vinyl.ts";
import { visionGlass } from "./vision-glass.ts";

// Each tile covers one full storey between adjacent brick piers. Keep
// the bottom hopper, its hinge line and jambs aligned with the mesh cuts
// in the lowest floors. A second profile is used on Society's returns.
export function iconWindows(
  canvas: (w: number, h: number, draw: Painter) => CanvasTexture,
) {
  const map = canvas(512, 512, (g) => {
    const shade = [21, 86, 0, 0, 11, 0, 66, 3, 29, 0, 89, 43, 0, 0, 51, 0];
    const bar = (
      x: number,
      y: number,
      w: number,
      h: number,
      c: string | CanvasGradient,
    ) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    for (const [i, drop] of shade.entries()) {
      g.save();
      g.translate((i % 4) * 128, Math.floor(i / 4) * 128);
      bar(0, 0, 128, 128, "#171a20");
      const body = g.createLinearGradient(0, 0, 28, 110);
      body.addColorStop(0, i % 2 ? "#727e82" : "#61707a");
      body.addColorStop(0.54, i % 2 ? "#435863" : "#344750");
      body.addColorStop(1, i % 2 ? "#3e4448" : "#273138");
      bar(4, 4, 120, 111, body);
      // A few low blinds and the dark head pocket behind the glass.
      if (drop) {
        const blind = g.createLinearGradient(0, 0, 3, drop + 5);
        blind.addColorStop(0, "#53595d");
        blind.addColorStop(0.15, i === 1 ? "#adb1ac" : "#929799");
        blind.addColorStop(1, i % 2 ? "#818586" : "#727c7e");
        bar(5, 4, 118, drop, blind);
        if (i === 6 || i === 11)
          for (let y = 8; y < drop; y += 3) bar(5, y, 118, 1, "#1c284437");
        bar(5, drop + 4, 118, 2, "#3a4148");
      }
      for (const x of i < 12 ? [28, 98] : [35, 89]) {
        bar(x, 1, 3, 114, "#1b1d25");
        bar(x + 2, 5, 1, 108, "#3c414b");
      }
      bar(2, 90, 124, 4, "#1c1f26");
      bar(4, 90, 120, 1, "#666871");
      bar(3, 113, 122, 2, "#45474d");
      bar(3, 115, 122, 9, "#23252a");
      if (i < 12) {
        if ([0, 3, 7, 9].includes(i)) {
          bar(29, 93, 70, 19, "#0d161a");
          bar(31, 94, 66, 11, i % 2 ? "#64717a" : "#48535d");
          bar(31, 105, 66, 1, "#a3a6a3");
        } else bar(32, 111, 65, 1, "#23252b");
        for (const x of [33, 91]) bar(x, 114, 5, 1, "#15171c");
      }
      bar(2, 3, 124, 2, "#555a62");
      bar(1, 123, 126, 2, "#6b6c6e");
      g.restore();
    }
  });
  map.flipY = false;
  return new MeshStandardMaterial({
    map,
    envMapIntensity: 0.896,
    roughness: 0.236,
    metalness: 0.33,
  });
}
export function iconMaterial(
  name: string,
  m: MeshStandardMaterial,
  t: Record<string, MeshStandardMaterial>,
) {
  if (name === "ICON ivory stone") {
    const stone = t.marble.clone();
    stone.color.setRGB(1.69, 1.72, 1.78);
    stone.normalScale.setScalar(0.053);
    stone.roughness = 0.32;
    stone.aoMapIntensity = 0.09;
    stone.roughnessMap = null;
    stone.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        diffuseColor.rgb = .16 * diffuseColor.rgb + vec3(.676,.683,.691);`,
      );
    };
    return stone;
  }
  if (name === "ICON soffit light") {
    m.emissive.set(0xfff0d1);
    m.emissiveIntensity = 0.77;
  }
  if (name === "ICON vinyl") return iconVinyl().clone();
  if (name === "ICON suites") return t.iconWindows;
  if (name === "ICON guard glass") {
    m.side = DoubleSide;
    m.transparent = true;
    m.depthWrite = false;
    m.forceSinglePass = true;
    return m;
  }
  if (name === "ICON vision" || name === "Society vision") {
    const panel = visionGlass(
      t.atrium,
      name === "ICON vision" ? "Science vision" : "South entrance vision",
    );
    if (name === "Society vision") panel.color.set(0x536665);
    panel.name = name;
    return panel;
  }
  if (name === "ICON balustrade") m.side = DoubleSide;
  const grey = name === "Society grey brick";
  if (grey || name === "ICON charcoal brick" || name === "ICON glazed ivory") {
    const finish = t.pebbled.clone();
    const light = name === "ICON glazed ivory";
    finish.color.set(light ? 0xe8e3dd : grey ? 0x898790 : 0x3f3b40);
    finish.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec3 fleck = texture2D(map,vMapUv).rgb;
      float level = dot(fleck,vec3(.24,.65,.11));
      vec2 course = vec2(vMapUv.x*7., vMapUv.y*19.);
      vec2 blur = max(vec2(.0001),fwidth(course));
      course.x += mod(floor(course.y),2.)*.5;
      vec2 seam = abs(fract(course+.5)-.5);
      vec2 joint = (1.-smoothstep(vec2(.002),vec2(.024,.052)+.6*blur,seam))*(1.-smoothstep(vec2(.25),vec2(.98),blur));
      diffuseColor.rgb *= (.863+.548*level)-.327*max(joint.x,joint.y);`,
      );
    };
    finish.normalScale.setScalar(0.19);
    return finish;
  }
  return m;
}
