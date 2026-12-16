import type { MeshStandardMaterial } from "three";
import type { CanvasTexture } from "three";
import { DoubleSide } from "three";
import { canvas, textures } from "./build.ts";

// All closed parts of the colleges share an opaque sheet. Its UV islands
// replace sections of the masonry, keeping even the handles in the wall plane.
let sheet: CanvasTexture;
function drawPanels(g: CanvasRenderingContext2D) {
  const fill = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: string | CanvasGradient,
  ) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  function dividedLight(i: number, j: number) {
    const rail = j < 4 ? "#d5d1c8" : "#524b44";
    const shade = j < 4 ? "#888987" : "#332f2e";
    const n = [1, 2, 3, 4, 4, 5][i],
      w = 110 / n;
    const glass = g.createLinearGradient(0, 0, 9, 128);
    glass.addColorStop(0, j < 4 ? "#667989" : "#576268");
    glass.addColorStop(0.63, "#38494e");
    glass.addColorStop(1, "#253439");
    fill(0, 0, 128, 128, shade);
    fill(5, 6, 118, 117, rail);
    fill(6, 7, 116, 115, "#1b2125");
    fill(8, 10, 112, 108, glass);
    // Interior jamb shadow, pale ceiling behind the transom and a
    // reflected horizon. Keep the mullions continuous at the sill.
    fill(8, 11, 112, 2.5, "#bfc5bf43");
    fill(8, 63 + i * 3, 112, 42, "#151c2029");
    const edge = g.createLinearGradient(8, 0, 120, 0);
    edge.addColorStop(0, "#080c116e");
    edge.addColorStop(0.04, "#20232721");
    edge.addColorStop(0.77, "#c4deeb06");
    edge.addColorStop(1, "#1c1e214a");
    fill(8, 10, 112, 108, edge);
    for (let k = 0; k < n; k++) {
      const x = 9 + k * w;
      if (j % 4 === 3 || (k === n - 1 && j % 4 === 2)) {
        const b = 33 + ((k * 33 + 11 * i) % 77);
        fill(x, 10, w, b, "#aca699");
        for (let y = 14; y < 10 + b; y += 4) fill(x, y, w, 0.9, "#847f77");
      }
      if (j % 4 === 1 && k === 0) {
        const cloth = g.createLinearGradient(x, 0, x + w * 0.451, 0);
        for (let n = 0; n <= 6; n++)
          cloth.addColorStop(n / 6, n % 2 ? "#7d8581" : "#a9ada6");
        fill(x, 10, w * 0.45, 105, cloth);
      }
      fill(x, 10, w, 5, "#17191f37");
      fill(x + 1.1, 15, 1.3, 96, "#17222c4a");
      fill(x + w - 2.6, 13, 1.35, 101, "#d2d6db42");
      if (k) {
        fill(x - 1.4, 10, 3.9, 108, shade);
        fill(x - 1.5, 10, 2.4, 108, rail);
      }
    }
    const cross = j % 4 === 2 ? 43 : 87;
    if (j % 4 !== 0 || i === 4) {
      fill(8, cross, 112, 5, shade);
      fill(8, cross, 112, 3, rail);
    }
    fill(8, 10, 112, 8, "#17181d32");
    fill(5, 119, 118, 3, j < 4 ? "#e2e0d6" : "#817e74");
  }
  function lockedDoor(double: boolean, j: number) {
    const leaf = ["#916142", "#c5c1b6", "#674737", "#354242"][j % 4];
    fill(0, 0, 128, 128, "#292929");
    fill(6, 7, 116, 118, "#5e5c58");
    for (let i = 0; i <= +double; i++) {
      const w = double ? 53 : 108,
        x = 10 + i * 55;
      fill(x, 10, w, 113, leaf);
      if (j < 4) {
        fill(x + 6, 16, w - 12, 53, "#18282c");
        fill(x + 8, 18, w - 16, 47, "#415258");
        fill(x + 8, 22, w - 16, 13, "#5a6870");
        fill(x + 9, 43, w - 18, 2.2, "#e5e1d4bd");
        fill(x + 8, 63, w - 16, 1.5, "#c2bbae");
        // A small fire label high on the hinge side.
        const sx = i ? x + w - 20 : x + 10;
        fill(sx, 21, 10, 10, "#e4e1d8");
        fill(sx + 0.8, 22.5, 8.4, 2, "#99413e");
        fill(sx + 2, 26, 6, 0.9, "#45474e");
        fill(sx + 2, 28, 5, 0.8, "#505157");
      } else {
        fill(x + w * 0.312, 45, w * 0.376, 7, "#242626");
        fill(x + w * 0.334, 48, w * 0.332, 1, "#eeeeea");
      }
      const u = i ? x + 4 : x + w - 9;
      fill(u, 69, 5, 16, "#989892");
      fill(i ? u + 1 : u - 15, 74, 19, 2, "#dcdbd6");
      fill(x + 1, 111, w - 2, 12, "#878680");
      fill(x + 1, 111, w - 2, 1.4, "#bdbbb0");
      fill(x + 1, 119, w - 2, 3, "#525352");
      fill(x, 10, w, 2, "#0f101143");
    }
  }
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(i * 128, j * 128);
      if (i < 6) dividedLight(i, j);
      else lockedDoor(i === 7, j);
      g.restore();
    }
}

export function collegePanel(material: MeshStandardMaterial) {
  const map = (sheet ??= canvas(1024, 1024, drawPanels));
  // Nearby colleges can stream independently on a phone.
  map.userData.sharedCampus = true;
  map.flipY = false;
  material.map = map;
  material.color.set(0xffffff);
  material.envMap = textures.glass.envMap;
  material.envMapIntensity = 0.706;
  material.metalness = 0.246;
  material.roughness = 0.307;
  material.side = DoubleSide;
}
