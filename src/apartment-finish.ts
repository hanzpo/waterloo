import type { SceneMesh } from "./types.ts";
import type { CanvasTexture } from "three";
import { RepeatWrapping } from "three";
import { canvas } from "./build.ts";

let windows: CanvasTexture,
  siding: CanvasTexture,
  millar: CanvasTexture,
  dining: CanvasTexture,
  fronts: CanvasTexture;

// One opaque tile per slider group, with rails and frames painted in.
function sliders() {
  const sheet = canvas(1536, 384, (g) => {
    const finishes: [string, string, number, number][] = [
      ["#222a2e", "#344043", 0, 0],
      ["#22282b", "#576161", 0, 0.27],
      ["#3d4140", "#626964", 0.32, 0],
      ["#7e827e", "#a19e8e", 0.12, 0.18],
      ["#343d42", "#687782", 0.09, 0],
      ["#5d6973", "#91a0a9", 0.53, 0.23],
      ["#a8a597", "#bab8b1", 0.5, 0.5],
      ["#5a4f44", "#93816a", 0.15, 0.4],
    ];
    for (let n = 1; n <= 3; n++) {
      const width = 192 / n;
      for (const [i, [bottom, top, l, r]] of finishes.entries()) {
        g.save();
        // The bottom loop of each opening samples the top of its cell.
        g.translate(i * 192, n * 128);
        g.scale(1, -1);
        const colour = g.createLinearGradient(0, 5, 17, 128);
        colour.addColorStop(0, top);
        colour.addColorStop(1, bottom);
        g.fillStyle = colour;
        g.fillRect(0, 0, 192, 128);
        // Sheers, drawn and partly drawn. Leave a dark gap at the foot.
        for (const [side, fraction] of [
          [0, l],
          [1, r],
        ] as [number, string | number][]) {
          for (let x = 0; x < 192 * (fraction as number); x += width * 0.139) {
            const start = side ? 192 - x - width * 0.139 : x;
            const cloth = g.createLinearGradient(
              start,
              0,
              start + width * 0.14,
              0,
            );
            cloth.addColorStop(0, "#aaa5998e");
            cloth.addColorStop(0.38, "#d8d1bb9d");
            cloth.addColorStop(0.82, "#857f7596");
            cloth.addColorStop(1, "#79736a8c");
            g.fillStyle = cloth;
            g.fillRect(start, 5, width * 0.141, 111);
          }
        }
        g.fillStyle = "#1617193d";
        g.fillRect(0, 0, 192, 18);
        g.fillRect(0, 0, 192, 10);
        g.fillStyle = "#4e4b45";
        g.fillRect(0, 0, 192, 6);
        g.fillRect(0, 121, 192, 7);
        g.fillStyle = "#bbb6a5";
        g.fillRect(0, 121, 192, 3);
        for (let j = 0; j <= n; j++) {
          g.fillStyle = "#373936";
          g.fillRect(width * (j - 0.044), 0, width * 0.088, 128);
          g.fillStyle = "#999a93";
          g.fillRect(width * (j - 0.013), 1, width * 0.047, 124);
          g.fillStyle = "#c6c2b9";
          g.fillRect(width * (j - 0.017), 1, width * 0.011, 125);
        }
        g.restore();
      }
    }
  });
  sheet.flipY = false;
  return sheet;
}

function ribs() {
  // Cream roll-formed steel. The two narrow flutes catch less light than
  // the taller ribs where adjacent sheets meet.
  const tile = canvas(768, 128, (g) => {
    g.fillStyle = "#fbfaf9";
    g.fillRect(0, 0, 768, 128);
    for (let x = 0; x < 768; x += 64) {
      g.fillStyle = "#deddda";
      g.fillRect(x + 10, 0, 1.5, 128);
      g.fillRect(x + 54, 0, 1.5, 128);
      g.fillStyle = "#bdb9b3";
      g.fillRect(x, 0, 3.5, 128);
      g.fillStyle = "#f4f3ef";
      g.fillRect(x + 3, 0, 4, 128);
      g.fillStyle = "#e8e6e3";
      g.fillRect(x + 61, 0, 3, 128);
    }
  });
  tile.wrapS = tile.wrapT = RepeatWrapping;
  return tile;
}

// CMH has a slim operable lower light. Paint its rails and blinds into
// one sheet shared by every single-pane recess on the eleven suite floors.
function highSash() {
  const sheet = canvas(1024, 160, (g) => {
    const shades = [0, 24, 58, 3, 0, 89, 132, 14];
    for (const [i, shade] of shades.entries()) {
      g.save();
      g.translate(i * 128, 160);
      g.scale(1, -1);
      const glass = g.createLinearGradient(0, 7, 28, 156);
      glass.addColorStop(0, i % 3 ? "#293345" : "#43556c");
      glass.addColorStop(0.72, i % 3 ? "#465068" : "#465e75");
      glass.addColorStop(1, "#72787b");
      g.fillStyle = glass;
      g.fillRect(0, 0, 128, 160);
      if (shade) {
        g.fillStyle = "#afada4";
        g.fillRect(0, 0, 128, shade);
        g.fillStyle = "#777369";
        for (let y = 3; y < shade; y += 5) g.fillRect(0, y, 128, 1);
      }
      g.fillStyle = "#1f2029";
      g.fillRect(0, 118, 128, 38);
      g.fillStyle = "#12141a88";
      g.fillRect(0, 0, 128, 15);
      g.fillStyle = "#b5b3ab";
      for (const x of [1, 122]) g.fillRect(x, 0, 5, 160);
      for (const y of [0, 115, 154]) g.fillRect(0, y, 128, 6);
      g.fillStyle = "#e2dfd7";
      g.fillRect(0, 116, 128, 2);
      g.restore();
    }
  });
  sheet.flipY = false;
  return sheet;
}

// Nine ceramic squares per module. Align this floor to the dining
// room walls in the model so the two floor finishes meet at the doors.
function diningTiles() {
  const tile = canvas(288, 288, (g) => {
    const colours = [
      "#b3a998",
      "#cec5b6",
      "#b4ac9e",
      "#cfc5af",
      "#787270",
      "#dba54b",
      "#9e948b",
      "#cfc7ba",
      "#a39d94",
      "#d5cfc0",
    ];
    g.fillStyle = "#938b81";
    g.fillRect(0, 0, 288, 288);
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++) {
        const k = (35 * x + 13 * y + x * y * x + 7 * y * y) % colours.length;
        g.fillStyle = colours[k];
        g.fillRect(x * 32 + 0.32, y * 32 + 0.32, 31.36, 31.36);
      }
  });
  tile.wrapS = tile.wrapT = RepeatWrapping;
  return tile;
}

// The brick vestibules, Commons clerestory and Millar stair strips use
// one opaque sheet. Widths above one repeat over a run of six panels.
function residenceFronts() {
  const sheet = canvas(768, 768, (g) => {
    const band = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: CanvasGradient | string,
    ) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    const light = (
      x: number,
      y: number,
      w: number,
      h: number,
      tint: string,
      base: string,
    ) => {
      const fill = g.createLinearGradient(x, y, x + 0.46 * w, y + h);
      fill.addColorStop(0, tint);
      fill.addColorStop(1, base);
      band(x, y, w, h, fill);
      band(x, y, w, 5, "#24272b66");
      band(x, y, 3, h, "#2927254a");
    };
    // The closed residence entries have transoms, fixed side lights,
    // kick plates, a central pull and a blue notice on each leaf.
    for (const start of [0, 384]) {
      band(start, 0, 384, 297, "#898e8d");
      for (const [offset, width] of [
        [7, 62],
        [77, 111],
        [196, 111],
        [315, 62],
      ]) {
        const x = start + offset;
        light(x, 6, width, 32, "#596979", "#424d51");
        light(x, 45, width, 239, "#38474a", "#22272a");
        band(x, 185, width, 7, "#a2a6a6");
        if (width === 62) continue;
        band(x, 260, width, 29, "#a1a4a2");
        band(x + 43, 119, 25, 34, "#d7d8cc");
        band(x + 43, 119, 25, 7, "#294569");
        for (const dy of [132, 136, 141]) band(x + 46, dy, 18, 1, "#626466");
        const pull = x + (offset === 77 ? 92 : 14);
        band(pull - 1, 151, 7, 57, "#41403d");
        band(pull, 151, 3, 55, "#e1ded0");
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = i * 128;
      const tone = [
        "#758894",
        "#687883",
        "#839093",
        "#64717c",
        "#69828c",
        "#667989",
      ][i];
      band(x, 297, 128, 471, "#aeb0aa");
      light(x + 3, 301, 122, 44, tone, "#495863");
      light(x + 3, 351, 122, 129, tone, i % 2 ? "#263237" : "#323d3e");
      band(x + 3, 390, 122, 2, "#e4e7d477");
      light(x + 4, 490, 120, 92, tone, "#455765");
      light(x + 4, 586, 120, 55, tone, "#303e49");
      band(x + 4, 646, 120, 44, "#34414a");
      light(x + 2, 702, 124, 59, tone, "#35444e");
    }
  });
  sheet.wrapS = RepeatWrapping;
  sheet.flipY = false;
  return sheet;
}

export function apartmentFinish(o: SceneMesh, name: string) {
  if (name === "Residence enamel") {
    o.material.map = fronts ??= residenceFronts();
    o.material.color.set(0xffffff);
  }
  if (name === "Millar dining tiles") {
    o.material.map = dining ??= diningTiles();
    o.material.color.set(0xffffff);
  }
  if (name === "Court siding") o.material.map = siding ??= ribs();
  if (name === "Apartment sash" || name === "Millar high sash") {
    o.material.map =
      name === "Millar high sash"
        ? (millar ??= highSash())
        : (windows ??= sliders());
    o.material.color.set(0xffffff);
    o.material.envMapIntensity = 0.734;
    o.material.metalness = 0.42;
  }
  // The north and south courts share the slider and siding sheets.
  // An evicted model must leave those cached canvases intact.
  o.material.map!.userData.sharedCampus = true;
}
