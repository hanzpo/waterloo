import type { MeshStandardMaterial, Texture } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";

// South has tall divided lights and a sidelight beside its storm door.
// North uses a dark, single door and pairs of shorter double-hung sashes.
// Each rectangle is the back of a cut opening, including the house numbers.
function windows(g: CanvasRenderingContext2D) {
  const cream = "#ede9dd",
    shade = "#a49f95",
    iron = "#333a3f";
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    colour: string | CanvasGradient,
  ) {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  }
  function glass(x: number, y: number, w: number, h: number, look: number) {
    const tint = g.createLinearGradient(x, y, x + 0.1 * w, y + h);
    tint.addColorStop(0, look === 6 ? "#354348" : "#667689");
    tint.addColorStop(0.47, look === 1 ? "#385065" : "#425662");
    tint.addColorStop(1, "#1e2a30");
    rect(x - 2, y - 1, w + 4, h + 3, "#454747");
    rect(x, y, w, h, tint);
    rect(x, y + h * 0.48, w, h * 0.51, "#161b2336");
    rect(x + 2, y + 3, 1.5, h - 8, "#d8ddd84d");
    if ([2, 4, 7].includes(look)) {
      const len = h * (look === 2 ? 0.34 : look === 4 ? 0.75 : 0.97);
      rect(x, y, w, len, "#aaa797");
      for (let a = 4; a < len; a += 4.1) rect(x, y + a, w, 1.3, "#8b887b");
    }
    if (look === 5) {
      const folds = g.createLinearGradient(x, y, x + w * 0.35, y);
      for (let i = 0; i <= 6; i++)
        folds.addColorStop(i / 6, i % 2 ? "#908b7a" : "#bdb8a9");
      rect(x, y, w * 0.35, h, folds);
    }
    rect(x, y, w, 5, "#161c274d");
    rect(x, y, 3, h, "#161c2736");
    rect(x + w - 2, y, 2, h, "#e6e2cf27");
  }
  function rail(x: number, y: number, w: number, h: number) {
    rect(x, y + 1, w + 1, h + 1, shade);
    rect(x, y, w, h, cream);
  }
  function sash(style: number, look: number) {
    const short = style === 1,
      narrow = style === 7;
    const margin = narrow ? 14 : 10;
    const y = short ? 14 : 10;
    glass(margin, y, 128 - 2 * margin, 125 - 2 * y, look);
    if (!narrow) rail(61, y - 1, 6, 128 - y * 2);
    if (style === 0 || style === 2) {
      for (const h of [43, 78]) rail(9, h, 110, 3.2);
    } else {
      rail(margin - 1, 60, 130 - margin * 2, short ? 6 : 4.6);
      if (style === 6 || style === 7) {
        const bars = narrow ? [63] : [35, 90];
        for (const x of bars) rail(x, y, 2.6, 60 - y);
        rail(margin - 1, 34, 130 - margin * 2, 2.4);
      }
    }
  }
  function door(style: number, look: number) {
    const front = style === 4;
    const north = style === 3;
    const x = front ? 41 : 10;
    const w = 118 - x;
    if (look % 2) {
      g.translate(128, 0);
      g.scale(-1, 1);
    }
    if (front) {
      glass(10, 10, 24, 105, 6);
      for (const y of [31, 54, 78, 101]) rail(9, y, 26, 3.1);
    }
    rect(x - 2, 8, w + 4, 111, iron);
    rect(x, 9, w, 109, north ? "#293236" : "#d8d5cb");
    const u = x + 8;
    const span = w - 16;
    glass(u, 14, span, north ? 49 : 76, north ? 6 : look % 4);
    if (north) {
      for (let j = 1; j <= 2; j++) {
        rail(u - 1, 13 + j * 16.5, span + 2, 2.1);
        rail(u + (j * span) / 3 - 2, 13, 3.3, 50);
      }
      for (const v of [u + 2, u + 0.51 * span]) {
        rect(v, 74, span * 0.44, 37, "#141b1e");
        rect(v + 2, 75, span * 0.44 - 4, 35, iron);
      }
    } else {
      rail(u - 1, 49.5, span + 2, 3.6);
      rect(u, 95, span, 1.1, shade);
      rect(u, 96, span, 1, cream);
    }
    for (const y of [20, 59, 103]) rect(x + w - 1, y, 3, 6, shade);
    rect(x + 2, 59, 6, 11, iron);
    rect(x + 3, 60, 3, 8, "#b1a899");
    rect(x + 3, 63, front ? 9 : 12, 2.4, "#d8caa5");
    rect(7, 117, 114, 4, "#7f7870");
  }
  for (let row = 0; row < 8; row++) {
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(i * 128, row * 128);
      rect(0, 0, 128, 128, shade);
      rect(5, 5, 118, 118, cream);
      rect(6, 119, 116, 2, "#d6d2cc");
      if (i >= 3 && i <= 5) door(i, row);
      else sash(i, row);
      g.restore();
    }
  }
}

function numbers(g: CanvasRenderingContext2D) {
  g.fillStyle = "#49352a";
  g.fillRect(0, 0, 1280, 800);
  g.fillStyle = "#f5eee0";
  g.font = "bold 30px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 1; i < 400; i++)
    g.fillText(String(i), 64 * (i % 20) + 32, 40 * Math.floor(i / 20) + 21, 53);
}

function boards(g: CanvasRenderingContext2D) {
  for (let i = 0; i < 512; i += 32) {
    g.fillStyle = "#eae6db";
    g.fillRect(i, 0, 32, 512);
    g.fillStyle = "#b3b0a5";
    g.fillRect(i, 0, 3, 512);
    g.fillStyle = "#fffaf1";
    g.fillRect(i + 3, 0, 2, 512);
  }
}

// The courts stream independently, so a sheet stays resident while one
// model unloads and the other still uses it.
const sheets = new Map<string, Texture>();
export function facade(
  slot: MeshStandardMaterial,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
  siding: (g: CanvasRenderingContext2D) => void,
) {
  let map = sheets.get(name);
  if (!map) {
    if (name === "number plates") map = canvas(1280, 800, numbers);
    else if (name === "terrace glass") map = canvas(1024, 1024, windows);
    else {
      map = canvas(512, 512, name === "white boards" ? boards : siding);
      map.wrapS = map.wrapT = RepeatWrapping;
    }
    map.userData.sharedCampus = true;
    map.flipY = false;
    sheets.set(name, map);
  }
  slot.map = map;
  if (name === "terrace glass" || name === "number plates") {
    slot.color.set(0xffffff);
    slot.side = DoubleSide;
  }
  if (name === "terrace glass") {
    slot.envMap = textures.glass.envMap;
    slot.envMapIntensity = 0.571;
    slot.metalness = 0.169;
    slot.roughness = 0.34;
  }
}
