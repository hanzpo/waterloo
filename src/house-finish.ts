import type { CanvasTexture } from "three";
import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { waterSurface } from "./water-surface.ts";

// All openings share a sheet. Each face closes its own wall cut,
// following the arch or rectangular jambs around a glazed or panelled leaf.
function openings() {
  return canvas(1024, 1024, (g) => {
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
    function bevel(
      x: number,
      y: number,
      w: number,
      h: number,
      d: number,
      light: string,
      shadow: string,
      face: string,
    ) {
      fill(shadow, x, y, w, h);
      fill(light, x + d, y + d, w - d, h - d);
      fill(face, x + d, y + d, w - 2 * d, h - 2 * d);
    }
    function glass(i: number, x: number, y: number, w: number, h: number) {
      const tone = g.createLinearGradient(x, y, x + 0.21 * w, y + h);
      tone.addColorStop(0, "#435663");
      tone.addColorStop(0.32, "#526569");
      tone.addColorStop(0.71, "#2c3935");
      tone.addColorStop(1, "#283036");
      fill(tone, x, y, w, h);
      const curtain = i % 6;
      if (curtain === 2 || curtain === 4) {
        const depth = h * (curtain === 4 ? 0.92 : 0.49);
        fill("#aaa599", x, y, w, depth);
        for (let j = 4; j < depth; j += 4) {
          fill("#716f68", x, y + j, w, 1.1);
          fill("#d1cfc0", x, y + j - 1.3, w, 1.1);
        }
      } else if (curtain === 3 || curtain === 5) {
        for (let j = 0; j < 8; j++) {
          const edge = j < 4 ? j : j - 8;
          const u = x + w * (j < 4 ? 0 : 1) + edge * w * 0.095;
          fill(j % 2 ? "#93928d" : "#bab5a7", u, y, w * 0.095, h);
        }
      }
      fill("#16243288", x, y, w, 4.5);
      fill("#24212377", x, y, 1.4, h);
      fill("#9aaab635", x + 0.11 * w, y, w * 0.18, h);
    }
    function casement(col: number, row: number, patio: boolean) {
      const frame = row === 7 ? "#dfdcd5" : "#ece8db";
      const n = col + 1;
      const border = 6.5 / Math.sqrt(n);
      bevel(1, 1, 118, 118, 2, "#f5f3ef", "#645b52", frame);
      const width = (120 - 2 * border) / n;
      for (let i = 0; i < n; i++) {
        const x = border + i * width;
        bevel(x, 5, width, 109, 1.13, "#d7d3c7", "#575750", frame);
        const left = x + 3.41,
          w = width - 6.82;
        glass(row + (row === 3 ? i : 0), left, 8.45, w, patio ? 90 : 101);
        if (row === 7) {
          for (const v of [32, 57, 82]) fill(frame, left, v, w, 2.2);
          fill(frame, left + w * 0.486, 8.45, 1.36, 101);
          fill("#c5c2b9", left, 55, w, 4.56);
        }
        if (patio && i === 0) {
          fill("#292729", x + width - 3.3, 53, 2.2, 13);
          fill("#a3a49f", x + width - 2.7, 54, 0.79, 11);
        }
      }
      fill("#e9e6da", 1, 113, 118, 4);
      fill("#847a70", 1, 117, 118, 2);
    }
    // The short fanlight spans the side jambs in the same frame.
    function fanlight() {
      glass(1, 0, 0, 120, 120);
      g.strokeStyle = "#e6e1d2";
      g.lineWidth = 3.42;
      for (let i = 1; i < 6; i++) {
        const a = (i * Math.PI) / 6;
        g.beginPath();
        g.moveTo(60, 119);
        g.lineTo(60 + 58 * Math.cos(a), 119 - 113 * Math.sin(a));
        g.stroke();
      }
      for (const r of [14, 56.5]) {
        g.beginPath();
        g.ellipse(60, 119, r, 1.98 * r, 0, Math.PI, 2 * Math.PI);
        g.lineWidth = r > 40 ? 6 : 3.42;
        g.stroke();
      }
      fill("#e6e1d2", 0, 115, 120, 5);
    }
    const modest = [
      "#d5c9b5",
      "#cac1b4",
      "#d1c8bb",
      "#cfc5b8",
      "#d5c9b5",
      "#cac1b4",
      "#454341",
      "#e5e2d9",
    ];
    function garage(col: number, row: number, hue?: string) {
      const face = hue ?? modest[row];
      const dark = hue || row === 6;
      const n = col === 4 ? 4 : 8;
      fill("#6b6156", 1, 1, 118, 117);
      const w = 110 / n,
        h = 27.5;
      for (let j = 0; j < 4; j++) {
        const y = 5 + j * h;
        fill(face, 4, y, 112, h - 0.81);
        for (let i = 0; i < n; i++) {
          const x = 5 + i * w;
          if (row === 7 && j === 0) {
            glass(1, x + 1.65, y + 6, w - 3.3, 16);
            fill(face, x + w / 2, y + 5, 0.84, 18);
          } else {
            bevel(
              x + 0.83,
              y + 3,
              w - 1.66,
              h - 6.9,
              1.146,
              dark ? "#ffffff3d" : "#e6decf",
              dark ? "#211f1e66" : "#94897b",
              face,
            );
          }
        }
      }
      fill("#463c3394", 4, 4, 112, 5.87);
      fill("#3b363255", 4, 4, 2.09, 111);
      fill("#51463f", 3.3, 115.59, 113, 2.13);
      fill("#d6cfc0", 0, 1, 120, 2);
    }
    function entry(kind: number) {
      bevel(1, 1, 118, 117, 3, "#dcd4c4", "#423834", "#e1d9cb");
      const colour = ["#b8ad9a", "#9f998d", "#734137", "#293a43", "#51362a"][
        kind
      ];
      fill("#41342c", 7, 4, 106, 112);
      fill(colour, 9, 6, 102, 109);
      if (kind === 1) glass(2, 21, 12, 78, 59);
      else {
        for (const x of [18, 66]) {
          bevel(x, 13, 36, 54, 2.53, "#eedfce71", "#2117118f", colour);
        }
      }
      bevel(18, 75, 84, 31, 2.91, "#eedfce71", "#2117118f", colour);
      fill("#282625", 96, 51, 8, 14);
      fill("#3a3531", 77, 58, 23, 2);
      fill("#b3a38b", 78, 57.36, 21, 0.93);
    }
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        g.save();
        g.translate(col * 128 + 4, row * 128 + 4);
        fill("#433931", -4, -4, 128, 128);
        if (row === 6 && col === 6) {
          for (let i = 0; i < 10; i++) {
            fill(i % 3 ? "#684b39" : "#73503d", i * 12 + 0.46, 0, 11, 120);
            fill("#887163", i * 12 + 1, 0, 1, 120);
          }
          for (const v of [18, 91]) fill("#2d2924", 0, v, 16.3, 4.68);
          fill("#292522", 103, 41, 4, 15);
        } else if (row === 7 && col === 6) fanlight();
        else if (col === 7 && row >= 6)
          garage(5, 6, row === 6 ? "#389ecc" : "#853d33");
        else if (row === 6 && col < 2) entry(col);
        else if (col < 4) casement(col, row, row === 6);
        else if (col < 6) garage(col, row);
        else entry(2 + (row % 3));
        g.restore();
      }
    }
  });
}

// Fine battens catch the light differently on the cladding and the
// unpainted cedar screens. Keep the texture continuous between storeys.
function boards() {
  return canvas(256, 256, (g) => {
    g.fillStyle = "#f6f3ef";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = "#a9a6a1";
      g.fillRect(32 * i, 0, 2.4, 256);
      g.fillStyle = "#fffdf9";
      g.fillRect(32 * i + 2.4, 0, 3.1, 256);
      g.fillStyle = "#dbd7ce";
      g.fillRect(32 * i + 5.5, 0, 1.8, 256);
      for (let j = 1; j < 6; j++) {
        g.fillStyle = "#ab9b8a1c";
        g.fillRect(32 * i + j * 5, (154 * i + j * 63) % 117, 1.5, 80);
      }
    }
  });
}

// The trellis and return walls use a buff running bond, with about 16
// courses in 1.15 m.
function paleBrick() {
  return canvas(384, 384, (g) => {
    g.fillStyle = "#b8b2ab";
    g.fillRect(0, 0, 384, 384);
    const shades = ["#f2f0ee", "#ebe9e6", "#f7f5f0", "#eeedf0", "#f8f6f4"];
    for (let row = 0; row < 16; row++) {
      for (let i = -1; i < 6; i++) {
        const x = i * 64 + 32 * (row % 2),
          y = row * 24;
        g.fillStyle = shades[(i * i + row * 7 + i * row * 3 + 25) % 5];
        g.fillRect(x + 1.19, y + 1.4, 61.62, 21.2);
        g.fillStyle = "#fffef9";
        g.fillRect(x + 1.38, y + 1.4, 61.24, 1.26);
        g.fillStyle = "#dedbd6";
        g.fillRect(x + 1.38, y + 21.85, 61.24, 0.96);
      }
    }
  });
}
function courses() {
  return canvas(256, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      const y = i * 32;
      for (let j = -1; j < 8; j++) {
        const x = 32 * j + (i % 2) * 16;
        g.fillStyle = ["#e9e3df", "#f1ede4", "#f3f0e9"][(i + 2 * j + 3) % 3];
        g.fillRect(x, y, 32, 32);
        g.fillStyle = "#b7b1ae";
        g.fillRect(x, y, 1.6, 32);
      }
      g.fillStyle = "#8a8377";
      g.fillRect(0, y, 256, 1.96);
      g.fillStyle = "#b5b1ab";
      g.fillRect(0, y + 1.96, 256, 2.12);
    }
  });
}

// Some facades use a dark ironspot clay, others a taller split-faced
// block. Keep their mortar beds and the occasional dark stretcher.
function masonry(stone: boolean) {
  return canvas(384, 384, (g) => {
    let seed = 63043;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = stone ? "#b1aba7" : "#b9aaa1";
    g.fillRect(0, 0, 384, 384);
    const h = stone ? 24 : 12;
    const palette = stone
      ? ["#d0c7c0", "#ded7ce", "#d8d5ce", "#fcf4ea", "#e5ddd4"]
      : ["#e3dedc", "#f5ece6", "#cebeba", "#d2c9c5", "#f2eeeb"];
    for (let y = 0; y < 384; y += h) {
      const width = stone ? 48 : 32;
      const shift = ((y / h) % 2) * width * 0.5;
      for (let i = 0; i < 384; i += width) {
        const x = i + shift;
        const tone =
          random() < 0.025 ? "#b3a79e" : palette[Math.floor(5 * random())];
        for (const u of x + width > 384 ? [x, x - 384] : [x]) {
          g.fillStyle = tone;
          g.fillRect(u + 0.62, y + 0.71, width - 1.24, h - 1.42);
          g.fillStyle = "#fff6ea93";
          g.fillRect(u + 0.67, y + 0.76, width - 1.34, 0.73);
          g.fillStyle = "#685c523d";
          g.fillRect(u + 0.64, y + h - 1.45, width - 1.28, 0.87);
          for (let q = 0; q < 19; q++) {
            g.fillStyle = q % 2 ? "#504b471e" : "#fefbf93d";
            g.fillRect(
              u + 4 + random() * (width - 12),
              y + random() * (h - 4),
              5.8,
              2.7,
            );
          }
        }
      }
    }
  });
}
const ironspot = () => masonry(false);
const ledgestone = () => masonry(true);

function clapboard() {
  return canvas(256, 256, (g) => {
    for (let y = 0; y < 256; y += 16) {
      const tone = g.createLinearGradient(0, y, 0, y + 16);
      tone.addColorStop(0, "#b8b7b4");
      tone.addColorStop(0.119, "#e2e1df");
      tone.addColorStop(0.86, "#faf9f7");
      tone.addColorStop(1, "#eeeeeb");
      g.fillStyle = tone;
      g.fillRect(0, y, 256, 16);
    }
  });
}

function asphaltShingle() {
  return canvas(384, 384, (g) => {
    let seed = 2851;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#858483";
    g.fillRect(0, 0, 384, 384);
    const tones = ["#ece9e6", "#d9d7d6", "#fbf9f6", "#d8d5d2"];
    for (let row = 0; row < 12; row++) {
      for (let i = -1; i < 8; i++) {
        const x = i * 48 + (row % 2) * 24;
        g.fillStyle = tones[Math.floor(random() * tones.length)];
        g.fillRect(x + 0.9, row * 32 + 2.3, 46.2, 29.7);
        g.fillStyle = "#716f6c54";
        g.fillRect(x + 1, row * 32 + 2.3, 46, 2.5);
      }
    }
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = i % 2 ? "#ffffff31" : "#56565527";
      g.fillRect(random() * 384, random() * 384, 1.65, 1.65);
    }
  });
}

function wire() {
  return canvas(128, 128, (g) => {
    g.strokeStyle = "#babbb9";
    g.lineWidth = 1.02;
    g.beginPath();
    for (let i = -128; i <= 128; i += 8) {
      g.moveTo(i, 0);
      g.lineTo(i + 128, 128);
      g.moveTo(i, 128);
      g.lineTo(i + 128, 0);
    }
    g.stroke();
  });
}

const maps = new Map<() => CanvasTexture, CanvasTexture>();
export function finishHouses(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (name === "Old Post • pool") {
    mesh.material = waterSurface(tx.water);
    mesh.material.color.set(0x6fa8ac);
    return;
  }
  const shared = {
    "Old Post • tread": tx.path,
    "Old Post • apron": tx.road,
    "Old Post • potting mix": tx.humus,
    "Old Post • stained timber": tx.wood,
    "Old Post • membrane": tx.pebbled,
  }[name];
  if (shared) {
    const m = shared.clone();
    if (name.endsWith("apron")) m.color.setRGB(1.37, 1.32, 1.24);
    if (name.endsWith("membrane")) m.color.setRGB(0.513, 0.524, 0.562);
    if (name.endsWith("stained timber")) m.color.setRGB(0.56, 0.481, 0.432);
    mesh.material = m;
    return;
  }
  const family = name.split(" • ")[0];
  const draw =
    {
      "Lions siding": clapboard,
      "Lions shingle": asphaltShingle,
      "Lions brick": name.endsWith("Ledgestone") ? ledgestone : ironspot,
    }[family] ??
    {
      "Lions • split limestone": ledgestone,
      "Lions • field stone": ledgestone,
      "Lions • palings": boards,
      "Lions • paving brick": paleBrick,
      "Lions • plinth": courses,
      "Westmount • openings": openings,
      "Old Post • board and batten": boards,
      "Old Post • board and batten in shade": boards,
      "Old Post • palings": boards,
      "Old Post • cedar shake": courses,
      "Old Post • limestone": paleBrick,
      "Westmount • wire": wire,
    }[name];
  if (!draw) return;
  if (!maps.has(draw)) {
    const map = draw();
    // Several neighbourhood meshes can keep using one atlas after
    // a neighbouring building leaves the streaming cache.
    map.userData.sharedCampus = true;
    if (draw === openings) map.flipY = false;
    else map.wrapS = map.wrapT = RepeatWrapping;
    maps.set(draw, map);
  }
  mesh.material.map = maps.get(draw)!;
  if (draw === openings) mesh.material.color.set(0xffffff);
  if (draw === paleBrick || draw === ironspot || draw === ledgestone) {
    mesh.material.normalMap = tx.buff.normalMap;
    mesh.material.normalScale.setScalar(0.137);
  }
  if (name === "Lions • palings") mesh.material.side = DoubleSide;
  if (draw === wire) {
    mesh.material.side = DoubleSide;
    mesh.material.alphaTest = 0.32;
  }
}
