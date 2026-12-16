import type { MeshStandardMaterial } from "three";
import type { CanvasTexture } from "three";
import { DoubleSide } from "three";
import { canvas, textures } from "./build.ts";

// A single sealed surface replaces each window and closed door. The Blender
// UVs reserve a three-pixel gutter around each 128 × 256 cell.
let sheet: CanvasTexture;
function drawBays(g: CanvasRenderingContext2D) {
  const dark = "#353738",
    gasket = "#242729",
    metal = "#aba9a1",
    rim = "#dedcd4";
  function fill(
    c: string | CanvasGradient,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function gradient(top: string, bottom: string, y: number, h: number) {
    const c = g.createLinearGradient(0, y, 0, y + h);
    c.addColorStop(0, top);
    c.addColorStop(1, bottom);
    return c;
  }
  const folds = [
    ["#6d818e", "#425055"],
    ["#a7a99e", "#656d6a"],
    ["#8c9495", "#555860"],
    ["#7d8b94", "#30383c"],
    ["#b2b0a4", "#777669"],
    ["#6f7d80", "#39464c"],
    ["#b7bbb4", "#686d61"],
    ["#92a3a5", "#49575a"],
  ];
  function pane(
    x: number,
    y: number,
    w: number,
    h: number,
    i: number,
    blind?: boolean,
  ) {
    const [sky, sill] = folds[i % 8];
    fill(gasket, x, y, w, h);
    fill(gradient(sky, sill, y, h), x + 2, y + 2, w - 4, h - 4);
    // Distant reflected roofs, window reveals and venetian blinds all live on
    // the same sealed surface. Avoid a second sheet behind a bedroom window.
    const horizon = y + h * (0.48 + 0.06 * (i % 3));
    fill("#24353928", x + 2, horizon, w - 4, y + h - horizon - 2);
    for (let n = 0; n < 6; n++) {
      const top = horizon - h * (0.03 + ((n * 7 + i * 5) % 11) * 0.009);
      fill(
        "#29343722",
        x + 2 + ((w - 4) * n) / 6,
        top,
        (w - 4) / 6 + 0.4,
        horizon - top,
      );
    }
    if (blind) {
      const n = (i * 7 + 2) % 6,
        shade = h * (0.18 + n * 0.125);
      fill(
        gradient("#dedcc780", "#b6b7b090", y, shade),
        x + 2,
        y + 2,
        w - 4,
        shade,
      );
      for (let dy = 6; dy < shade; dy += 5)
        fill("#5654431c", x + 2, y + dy, w - 4, 1);
      fill("#68635545", x + w * 0.785, y + 2, 1, shade);
      fill("#e1decd8a", x + 2, y + shade, w - 4, 2);
    }
    fill("#f2f8ff39", x + 2, y + 2, 2, h - 4);
    fill("#17151269", x + 3, y + 2, w - 5, 4);
  }
  function cell(i: number, j: number, paint: (i: number) => void) {
    g.save();
    g.translate(i * 128, j * 256);
    fill(metal, 0, 0, 128, 256);
    fill(rim, 3, 3, 2, 250);
    fill(dark, 123, 3, 2, 250);
    paint(i);
    g.restore();
  }
  for (let c = 0; c < 8; c++) {
    // V1 full-height casements with a low horizontal opener.
    cell(c, 0, (i) => {
      fill("#484843", 0, 0, 128, 11);
      for (const x of [9, 67]) {
        const k = (x > 50 && i % 2 ? i + 3 : i) % 8;
        pane(x, 12, 52, 164, k, k % 3 === 1);
        pane(x, 182, 52, 43, k);
      }
      fill(rim, 61, 12, 2, 211);
      fill("#e5dfcd", 4, 226, 120, 3);
      fill("#837d71", 0, 231, 128, 14);
      fill("#cfc4b0", 0, 245, 128, 11);
    });
    // Enclosed V1 galleries and ground-floor common rooms.
    cell(c, 1, (i) => {
      if (i < 4) {
        for (const y of [10, 135]) {
          for (let u = 0; u < 3; u++) {
            const x = 5 + u * 40;
            pane(x, y, 37, 109, (i + u + 3) % 8);
            fill(rim, x - 2, y, 1, 109);
          }
          fill("#77766f", 0, y + 110, 128, 7);
          fill("#ccc8bc", 0, y + 116, 128, 7);
        }
      } else {
        pane(7, 8, 114, 51, i);
        pane(7, 64, 114, 178, i);
        fill("#d5d4c7", 4, 242, 120, 3);
      }
    });
    // REV has continuous aluminium ribbon windows, typically with pale blinds.
    cell(c, 2, (i) => {
      pane(6, 11, 116, 234, i, i !== 0 && i !== 3);
      fill(rim, 3, 245, 122, 4);
      if (i % 3 === 1) {
        fill(metal, 5, 175, 118, 9);
        pane(8, 184, 112, 58, 5);
      }
    });
  }
  for (const c of [0, 1, 2]) {
    cell(c, 3, (i) => {
      fill(gasket, 8, 8, 112, 248);
      fill(["#564739", "#424345", "#746355"][i], 11, 12, 106, 244);
      if (i < 2) pane(22, 23, 84, i === 0 ? 109 : 152, i === 0 ? 7 : 5);
      fill(gradient(metal, "#747673", 223, 30), 13, 223, 102, 28);
      fill(gasket, 95, 132, 12, 33);
      fill(metal, 96, 134, 9, 29);
      fill(rim, 79, 147, 23, 4);
    });
  }
  cell(3, 3, () => {
    fill(dark, 0, 0, 128, 256);
    for (let y = 12; y < 250; y += 24) {
      fill(gradient("#b9b8ae", "#7d7b72", y, 23), 9, y, 110, 23);
      fill(rim, 9, y, 110, 1);
    }
  });
  for (const c of [4, 7]) cell(c, 3, () => pane(8, 13, 112, 230, 5));
  cell(5, 3, () => {
    for (let y = 12; y < 244; y += 12)
      fill(gradient("#535555", dark, y, 11), 10, y, 108, 11);
  });
  cell(6, 3, () => pane(7, 15, 114, 226, 6, true));
}
export function villageFinish(material: MeshStandardMaterial) {
  material.map = sheet ??= canvas(1024, 1024, drawBays);
  material.map.flipY = false;
  // Keep the sheet live while individual wings stream in and out.
  material.map.userData.sharedCampus = true;
  material.envMap = textures.glass.envMap;
  material.roughness = 0.253;
  material.metalness = 0.305;
  material.envMapIntensity = 0.731;
  material.side = DoubleSide;
  material.color.set(0xffffff);
}
