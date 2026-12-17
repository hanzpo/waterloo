import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { RepeatWrapping } from "three";
import { canvas } from "./build.ts";

let fittings: CanvasTexture, ribs: CanvasTexture, ceiling: CanvasTexture;

// The upper half of the sheet carries cut-in labels. The lower half
// textures the insulated units recessed into the closed consulting rooms.
function panels(g: CanvasRenderingContext2D) {
  const ink = "#222124",
    gold = "#f1c552",
    paper = "#f8f7ef";
  const paint = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: string | CanvasGradient,
  ) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  function text(
    s: string,
    x: number,
    y: number,
    w: number,
    h: number,
    c = paper,
  ) {
    g.fillStyle = c;
    g.font = "bold " + h + "px Arial";
    g.fillText(s, x, y, w);
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  paint(0, 0, 1024, 512, ink);
  for (const [i, s] of ["Health Services", "Campus Wellness"].entries()) {
    const x = 512 * i;
    paint(x + 3, 4, 506, 8, gold);
    text(s, x + 256, 61, 447, 53);
  }
  // Preserve the height of both freestanding signs. Their lettering is
  // still visible on a phone near the automatic entrance.
  paint(6, 117, 140, 15, gold);
  paint(6, 132, 140, 10, "#b98c2b");
  text("HS", 76, 192, 97, 56, gold);
  text("Health", 76, 251, 119, 24);
  text("Services", 76, 278, 125, 24);
  paint(156, 118, 184, 4, gold);
  text("▷ ▷", 248, 156, 88, 31, gold);
  text("PLEASE", 248, 211, 136, 32, gold);
  text("CHECK-IN", 248, 246, 155, 32, gold);
  for (const [i, s] of ["for your", "appointment", "at the Kiosk"].entries())
    text(s, 248, 285 + 24 * i, 151, 24);
  text("UNIVERSITY OF", 248, 400, 108, 9);
  text("WATERLOO", 248, 416, 111, 16);
  for (let i = 0; i < 17; i++) {
    const w = i < 6 ? 18 : 24 - i;
    paint(248 - w, 431 + i * 1.7, 2 * w, 2, i < 5 ? "#ca463a" : gold);
  }
  text("Campus Wellness", 248, 476, 116, 12);
  paint(349, 116, 334, 8, gold);
  text("HS", 396, 163, 67, 48, gold);
  paint(438, 134, 2, 56, "#80796a");
  text("Health Services", 561, 150, 218, 29);
  text("CAMPUS WELLNESS", 549, 182, 177, 15);
  for (const [s, x, y, w, h] of [
    ["Reception", 344, 205, 344, 93],
    ["Waiting area", 344, 298, 344, 76],
    ["Staff only", 344, 374, 344, 76],
    ["▲   1   ▼", 344, 450, 171, 62],
    ["▲   2   ▼", 515, 450, 173, 62],
  ] satisfies [string, number, number, number, number][]) {
    paint(x + 6, y + 6, w - 12, 3, gold);
    text(s, x + w / 2, y + 0.542 * h, w * 0.85, h * 0.47);
  }
  // Single maple leaves in the public corridor. The metal kick plate,
  // hardware and narrow vision pane share the leaf's recessed wall face.
  for (const [i, x] of [688, 856].entries()) {
    g.save();
    g.translate(x, 112);
    paint(0, 0, 168, 400, "#392f26");
    paint(4, 4, 160, 392, "#978e78");
    paint(10, 10, 148, 385, "#362b24");
    const oak = g.createLinearGradient(12, 0, 154, 0);
    oak.addColorStop(0, "#a9845d");
    oak.addColorStop(0.42, "#cdaa79");
    oak.addColorStop(1, "#b99469");
    paint(12, 14, 144, 379, oak);
    for (let j = 0; j < 27; j++) {
      const u = 14 + 5.3 * j;
      paint(u, 15, 1, 375, j % 3 ? "#66412014" : "#f0d5b822");
    }
    paint(12, 14, 144, 8, "#44281438");
    if (i === 0) {
      paint(33, 49, 44, 169, "#82643e");
      paint(36, 52, 38, 163, "#393837");
      paint(39, 55, 32, 156, "#354749");
      paint(39, 60, 32, 35, "#5b7073");
      paint(39, 162, 32, 9, "#cccec9");
      paint(39, 206, 32, 5, "#1d2527");
    } else {
      paint(47, 113, 74, 21, ink);
      text("Staff only", 84, 124, 65, 11);
    }
    paint(13, 358, 142, 34, "#999b98");
    paint(13, 359, 142, 2, "#dcd9d3");
    paint(13, 388, 142, 4, "#777874");
    for (const k of [18, 149])
      for (const y of [364, 386]) paint(k, y, 2, 2, "#4f5051");
    paint(128, 214, 13, 41, "#706855");
    paint(129, 214, 11, 39, "#bec0ba");
    paint(132, 218, 6, 6, "#6a6962");
    paint(105, 240, 30, 6, "#72634c");
    paint(106, 236, 32, 5, "#e0dfd7");
    paint(135, 235, 3, 5, "#a7a8a2");
    g.restore();
  }
  const tones = [
    ["#8194a0", "#5a646d", "#313c40"],
    ["#b8af95", "#8e8775", "#66685d"],
    ["#5b707e", "#394d57", "#273538"],
    ["#b7a792", "#9a937e", "#545959"],
  ];
  for (const [row, colors] of tones.entries()) {
    for (let n = 1; n <= 4; n++) {
      g.save();
      g.translate(256 * (n - 1), 512 + row * 128);
      paint(0, 0, 256, 128, "#202325");
      paint(4, 5, 248, 119, "#413e3b");
      const w = 241 / n;
      for (let i = 0; i < n; i++) {
        const x = 7 + i * w;
        const pane = g.createLinearGradient(x, 0, x + 11, 126);
        pane.addColorStop(0, colors[0]);
        pane.addColorStop(0.67, colors[1]);
        pane.addColorStop(1, colors[2]);
        paint(x, 7, w, 114, pane);
        if (row === 1 || (row === 0 && (i + n) % 3 === 0)) {
          const low = row === 1 ? 114 : 55;
          for (let j = 11; j < low; j += 4.2) paint(x, j, w, 1.12, "#37332952");
          paint(x, low, w, 1.6, "#ede2bb58");
        } else {
          paint(x, 67 + Math.sin(i + 0.7) * 7, w, 43, "#1b30312f");
          paint(
            x + 9,
            17,
            w * 0.571,
            4.1,
            row === 3 ? "#ffefbfab" : "#e2ddd41c",
          );
        }
        paint(x, 7, w, 5, "#13191c4f");
        paint(x + 2.2, 10, 1.7, 110, "#0e191e3d");
        paint(x + w - 2, 10, 1.2, 110, "#d2e8f52e");
        if (i) {
          paint(x - 1.6, 6, 3.2, 115, "#2b2929");
          paint(x - 1.6, 6, 0.63, 115, "#aea9a1");
        }
      }
      paint(4, 120, 248, 1.75, "#a2a29c");
      g.restore();
    }
  }
}

export function clinicFinish(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (!name.startsWith("HS • ")) return;
  const m = mesh.material;
  if (name === "HS • fittings") {
    const map = (fittings ??= canvas(1024, 1024, panels));
    map.flipY = false;
    map.userData.sharedCampus = true;
    m.map = map;
    m.color.set(0xffffff);
    m.roughness = 0.383;
    m.metalness = 0.185;
    return;
  }
  if (name === "HS • corrugated metal") {
    const map = (ribs ??= canvas(8, 512, (g) => {
      for (let y = 0; y < 512; y++) {
        const v =
          237 +
          Math.round(
            15 * Math.sin((y * Math.PI) / 8) - 3 * Math.cos((y * Math.PI) / 4),
          );
        g.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        g.fillRect(0, y, 8, 1);
      }
    }));
    map.wrapS = map.wrapT = RepeatWrapping;
    map.userData.sharedCampus = true;
    m.map = map;
    return;
  }
  if (name === "HS • warm ceiling") {
    const map = (ceiling ??= canvas(256, 256, (g) => {
      g.fillStyle = "#f6f5f2";
      g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 64) {
        g.fillStyle = "#aaa8a2";
        g.fillRect(0, y, 256, 1);
        g.fillStyle = "#fffefa";
        g.fillRect(0, y + 1, 256, 1);
      }
      for (let x = 0; x < 256; x += 128) {
        g.fillStyle = "#b2afa7";
        g.fillRect(x, 0, 1, 256);
        g.fillStyle = "#fffefa";
        g.fillRect(x + 1, 0, 1, 256);
      }
    }));
    map.wrapS = map.wrapT = RepeatWrapping;
    map.userData.sharedCampus = true;
    m.map = map;
    return;
  }
  const tint = (
    material: MeshStandardMaterial,
    color: number[],
    strength: number,
  ) => {
    const surface = material.clone();
    surface.color.setRGB(...(color as [number, number, number]));
    if (surface.normalMap) surface.normalScale.setScalar(strength);
    mesh.material = surface;
  };
  switch (name.slice(5)) {
    case "formwork":
      return tint(tx.pebbled, [2.962, 3.184, 3.411], 0.089);
    case "precast":
      return tint(tx.pebbled, [3.468, 3.805, 4.053], 0.059);
    case "stucco":
      return tint(tx.pebbled, [3.42, 3.53, 3.68], 0.047);
    case "porcelain":
      return tint(tx.terrazzo, [1.93, 2.31, 2.476], 0.078);
    case "honey oak":
      return tint(tx.wood, [3.71, 3.291, 2.274], 0.096);
    case "stair screen":
      return tint(tx.wood, [0.713, 0.641, 0.578], 0.056);
    case "entry mat":
      return tint(tx.broadloom, [0.966, 1.243, 1.431], 0.132);
    case "gravel":
      mesh.material = tx.ballast;
      break;
    case "bark":
      mesh.material = tx.humus;
      break;
    case "walk":
      mesh.material = tx.path;
      break;
    case "trail":
      return tint(tx.road, [1.805, 1.852, 1.887], 0.202);
    case "drive":
      return tint(tx.road, [1.37, 1.421, 1.462], 0.347);
  }
}
