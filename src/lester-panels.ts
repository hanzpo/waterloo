import type { SceneMesh } from "./types.ts";
import type { CanvasTexture } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { courtSheet } from "./lester-court-finish.ts";
import { entries } from "./lester-entries.ts";
import { paint } from "./lester-paint.ts";

// The 192 × 128 cells span one storey. The same surface runs across
// the structural bays and around the sides. Ground-level reveals use
// the centre crop, with separate masonry cut to the outside of the frame.
// prettier-ignore
const finishes: [string, string, number][] = [
  ["#ac543e", "#ce9c80", 2], // 295, fired clay
  ["#d1c3a8", "#968671", 2], // 321, limestone courses
  ["#747e8c", "#404956", 2], // steel between the red towers
  ["#504a4a", "#86817d", 2], // Sage, charcoal brick
  ["#b49072", "#755943", 3], // older walk-ups
  ["#bcaf9d", "#887c71", 2], // split face podium
  ["#879791", "#bcc6c7", 3], // sliding doors behind the balconies
  ["#80949d", "#d1d4cd", 2], // curtain wall
  ["#bb9278", "#896a59", 3], // cellar
  ["#e1e0db", "#8a8e98", 2], // silver panels at 295A
  ["#ba5e40", "#8b4835", 2], // orange brick
  ["#914f45", "#cd9b8d", 2], // dark red brick
  ["#c9bfb1", "#978e83", 2], // pale precast
  ["#e1ddcf", "#a7a196", 3], // clapboard
  ["#c4b79e", "#dfdbc9", 2], // glazed balcony doors
  ["#49484c", "#2f3032", 2], // dark spandrels
];

function walls() {
  const image = canvas(1536, 2048, (g) => {
    const { pane, rect, courses } = paint(g);
    for (const [r, [fill, mortar, count]] of finishes.entries()) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(192 * i, 128 * r);
        g.beginPath();
        g.rect(0, 0, 192, 128);
        g.clip();
        rect(0, 0, 192, 128, fill);
        if (r === 13) {
          for (let y = 0; y < 128; y += 8) {
            rect(0, y, 192, 1.1, mortar);
            rect(0, y + 1, 192, 1, "#ffffff66");
          }
        } else if ([0, 3, 4, 5, 8, 10, 11].includes(r)) {
          courses(192, 128, r === 5 ? 8 : 4, mortar, i);
        } else {
          rect(0, 0, 1.1, 128, mortar);
          rect(0, 0, 192, 1.3, mortar);
          if (r === 1) {
            rect(0, 120, 192, 2, "#887e70");
            rect(0, 122, 192, 3, "#e3d7c6");
            rect(0, 125, 192, 3, "#a49888");
          }
        }
        const sliding = r === 6 || r === 14;
        const ribbon = r === 7;
        const infill = r === 2 || r === 9;
        const pale = r === 13 || r === 4 || r === 8 || r === 6 || ribbon;
        const frame = pale ? "#dfded8" : "#37393c";
        const wide = r === 4 || r === 11 || r === 8;
        const w = ribbon ? 192 : sliding ? 155 : wide ? 126 : r === 0 ? 89 : 97;
        const h = ribbon
          ? 128
          : sliding
            ? 109
            : r === 8
              ? 46
              : infill
                ? 78
                : 70;
        const x = (192 - w) / 2;
        const y = ribbon ? 0 : sliding ? 13 : r === 8 ? 33 : 22;
        rect(x - 3, y - 3, w + 6, h + 6, "#45393048");
        rect(x, y, w, h, frame);
        for (let n = 0; n < count; n++)
          pane(
            x + 2 + (n * w) / count,
            y + 2,
            w / count - 3.5,
            h - 4,
            7 * i + r * 11 + n,
            !ribbon,
          );
        if (ribbon || infill || r === 5 || r === 14)
          rect(
            x,
            y + h * (ribbon ? 0.66 : 0.35),
            w,
            2.5,
            ribbon ? "#bfc7c7" : frame,
          );
        if (!ribbon) {
          rect(
            x - 3,
            y + h,
            w + 6,
            3.1,
            infill || r === 0 ? "#615b55" : "#cec5b4",
          );
          rect(x - 3, y + h + 3, w + 6, 2.5, "#231f1f34");
        }
        if (ribbon) {
          rect(0, 0, 192, 23, "#9bb3af62");
          rect(0, 21, 192, 2, mortar);
          rect(0, 0, 192, 2, mortar);
          rect(0, 0, 2.6, 128, mortar);
        }
        if (infill) {
          rect(161, 57, 21, 42, "#474e52");
          for (let j = 0; j < 9; j++)
            rect(162, 59 + j * 4.7, 19, 1.8, "#323940");
          rect(0, 99, 192, 1.8, mortar);
        }
        if (sliding) {
          rect(0, 0, 192, 19, "#14121337");
          rect(0, 18, 192, 14, "#1c1d201e");
          rect(0, 123, 192, 5, "#49433d");
        }
        g.restore();
      }
    }
  });
  image.wrapS = RepeatWrapping;
  image.flipY = false;
  return image;
}

function masonry(
  finish?: string[] | (string | number)[],
  mottled = false,
  ashlar = false,
) {
  const map = canvas(192, 192, (g) => {
    const { rect, courses } = paint(g);
    const [base, mortar] = finish ?? ["#fff", "#c8c7c5"];
    rect(0, 0, 192, 192, base);
    if (ashlar) {
      for (let j = 0; j < 16; j++) {
        const w = j % 3 === 1 ? 48 : 32;
        for (let x = (j % 2 ? -0.5 : 0) * w; x < 192; x += w) {
          const shade = ((x / w) * 2 + 12 + j * 11) % 7;
          rect(
            x,
            12 * j,
            w,
            12,
            shade < 2 ? "#493c3424" : shade < 5 ? "#fffdf6a3" : "#82776427",
          );
          rect(x, 12 * j, 0.86, 12, mortar);
          rect(x, 12 * j, w, 0.85, mortar);
        }
      }
    } else courses(192, 192, finish ? 8 : 16, mortar, 6);
    if (mottled) {
      // 262 has scattered dark stretchers mixed with the buff brick.
      for (let j = 0; j < 24; j++) {
        for (let i = -1; i < 8; i++) {
          const k = (i + 8) % 8;
          const shade = (k * 23 + j * 7 + ((k * j) % 13)) % 19;
          if (shade > 5) continue;
          rect(
            (i + (j % 2) / 2) * 24 + 1,
            j * 8 + 1,
            23,
            7,
            shade < 3 ? "#512b2078" : "#f9d59768",
          );
        }
      }
    }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}

function sheets(siding: boolean, seam = false) {
  const tex = canvas(192, 192, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 192, 192, "#edebe7");
    if (seam) {
      for (let x = 0; x < 192; x += 32) {
        rect(x, 0, 1.73, 192, "#acadab");
        rect(x + 1.7, 0, 1.07, 192, "#fffdfb");
      }
      return;
    }
    for (let j = 0; j < 12; j++) {
      const y = j * 16;
      rect(0, y, 192, 1.7, "#b7b3ae");
      rect(0, y + 2, 192, 1.2, "#ffffff");
      if (siding) continue;
      for (let i = -1; i < 7; i++) {
        const x = (i + (j % 2) / 2) * 32;
        rect(x, y, 32, 16, (i + j * 3) % 5 ? "#2218090a" : "#180d0524");
        rect(x, y, 1.3, 9, "#949394");
      }
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

function tiles(granite: boolean, rough = false) {
  const tex = canvas(192, 192, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 192, 192, "#fffcf8");
    if (granite) {
      let n = 252;
      const noise = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 13400; i++) {
        rect(
          noise() * 192,
          noise() * 192,
          1.13,
          1.27,
          i % 6 === 0 ? "#362c2b88" : i % 2 ? "#8d7f794f" : "#4940412a",
        );
      }
    }
    if (rough) return;
    for (let x = 0; x < 192; x += granite ? 96 : 64) {
      rect(x, 0, 1, 192, "#554e4987");
      rect(x + 1, 0, 1, 192, "#d8d2c9");
    }
    for (let y = 0; y < 192; y += 64) {
      rect(0, y, 192, 1, "#554e4987");
      rect(0, y + 1, 192, 1, "#d8d2c9");
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

function leafClusters() {
  const tex = canvas(128, 128, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 128, 128, "#b3b6aa");
    let seed = 251;
    const sample = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1760; i++) {
      const x = sample() * 128,
        y = sample() * 128;
      const theta = sample() * Math.PI;
      const width = 1.6 + sample() * 3.2;
      const tint = ["#7d8478", "#afb69a", "#c8d3b5", "#fdf8dd"][i % 4];
      for (const u of [x, x + (x < 64 ? 128 : -128)]) {
        for (const v of [y, y + (y < 64 ? 128 : -128)]) {
          if (u < -6 || u > 134 || v < -6 || v > 134) continue;
          g.beginPath();
          g.ellipse(u, v, width, width * 0.53, theta, 0, Math.PI * 2);
          g.fillStyle = tint;
          g.fill();
        }
      }
    }
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

function slats() {
  const tex = canvas(64, 128, (g) => {
    const { rect } = paint(g);
    rect(0, 0, 64, 128, "#f6f5ef");
    for (let y = 0; y < 128; y += 4) rect(0, y, 64, 1, "#8c897e");
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  return tex;
}

// Each sheet is painted once, when the first block that uses it loads.
function once(draw: () => CanvasTexture) {
  let map: CanvasTexture | undefined;
  return () => (map ??= draw());
}
const elevations = once(walls),
  entry = once(entries),
  court = once(courtSheet),
  stone = once(() => masonry()),
  siding = once(() => sheets(true)),
  shingles = once(() => sheets(false)),
  leaves = once(leafClusters);
const brick = (row: number, mottled = false) =>
  once(() => masonry(finishes[row], mottled));

interface Finish {
  map: () => CanvasTexture;
  // The sheet has its own colours, so the model's tint is taken off.
  painted?: boolean;
  bothSides?: boolean;
}
const surfaces: Record<string, Finish> = {
  "Lester entries": { map: entry, painted: true },
  "Lester lettering": { map: entry, painted: true },
  "Lester window graphics": { map: entry, painted: true, bothSides: true },
  "Lester • court lettering": { map: court, painted: true, bothSides: true },
  "Lester • court glazing": { map: court, painted: true },
  "Lester brick • iron oxide": { map: brick(0), painted: true },
  "Lester brick • chestnut": { map: brick(11), painted: true },
  "Lester brick • manganese": { map: brick(3), painted: true },
  "Lester brick • oatmeal": { map: brick(4), painted: true },
  "Lester brick • sandstock": { map: brick(8), painted: true },
  "Lester brick • mottled": { map: brick(4, true), painted: true },
  "Lester • light ashlar": {
    map: once(() => masonry(["#fcf9f1", "#b2a894"], false, true)),
  },
  "Lester • splitface": { map: stone },
  "Lester • buff masonry": { map: stone },
  "Lester • ceramic tile": { map: once(() => tiles(false)) },
  "Lester • honed granite": { map: once(() => tiles(true)) },
  "Lester • fieldstone": { map: once(() => tiles(true, true)) },
  "Lester • green standing seam": { map: once(() => sheets(false, true)) },
  "Lester • lap siding": { map: siding },
  "Lester • graphite siding": { map: siding },
  "Lester • slate shingles": { map: shingles },
  "Lester • roof tiles": { map: shingles },
  "Lester • blind": { map: once(slats) },
};
const planting: Record<string, Finish> = {
  "Lester • hydrangea": { map: leaves },
  "Lester • blue spruce": { map: leaves },
  "Lester • serviceberry": { map: leaves },
};

export function lesterPanel(mesh: SceneMesh, name: string) {
  const m = mesh.material;
  const finish = name.startsWith("Lester elevations")
    ? { map: elevations, painted: true }
    : (surfaces[name] ??
      (mesh.geometry.attributes.uv ? planting[name] : undefined));
  if (finish) {
    m.map = finish.map();
    if (finish.painted) m.color.set(0xffffff);
    if (finish.bothSides) m.side = DoubleSide;
  }
  if (name === "Lester • balcony glass") {
    m.transparent = true;
    m.opacity = 0.49;
    m.side = DoubleSide;
    m.depthWrite = false;
  }
  // A map jump can evict one block while the next still uses this canvas.
  if (m.map) m.map.userData.sharedCampus = true;
}
