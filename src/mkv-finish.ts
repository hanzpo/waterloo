import type { MeshStandardMaterial } from "three";
import type { CanvasTexture } from "three";
import { canvas } from "./build.ts";

// Each UV island ends inside its own frame. The two residences use the
// same 1K sheet for their recessed sashes, fixed doors and printed signs.
let joinery: CanvasTexture;
export function kingFinish(material: MeshStandardMaterial) {
  joinery ??= canvas(1024, 1024, draw);
  joinery.flipY = false;
  joinery.userData.sharedCampus = true;
  material.map = joinery;
  material.color.set(0xffffff);
}

function draw(g: CanvasRenderingContext2D) {
  const steel = "#babbb6",
    silver = "#dcdfdc",
    graphite = "#303335",
    bronze = "#3e302a";
  function wash(top: string, base: string, y: number, h: number) {
    const paint = g.createLinearGradient(0, y, 0, y + h);
    paint.addColorStop(0, top);
    paint.addColorStop(1, base);
    return paint;
  }
  function fill(
    col: string | CanvasGradient,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  function text(
    s: string,
    x: number,
    y: number,
    width: number,
    size: number,
    col = "#f4eee3",
  ) {
    g.fillStyle = col;
    g.font = "bold " + size + "px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(s, x, y, width);
  }
  function tile(
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    fn: () => void,
  ) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    fill(col, 0, 0, w, h);
    fill("#ffffff59", 3, 3, w - 6, 2);
    fill("#27272475", 3, h - 6, w - 6, 2);
    fn();
    g.restore();
  }
  const shades = [0, 0.57, 0.9, 0.34, 0.73, 0.64, 0.18, 0.48];
  const sky = ["#738895", "#81949f", "#586d79", "#97a3a8"];
  function lite(
    x: number,
    y: number,
    w: number,
    h: number,
    i: number,
    shade = 0,
  ) {
    fill(graphite, x, y, w, h);
    fill(
      wash(sky[i % 4], i % 3 === 0 ? "#253437" : "#455051", y, h),
      x + 1,
      y + 1,
      w - 2,
      h - 2,
    );
    const down = Math.min(h - 2, shade);
    if (down > 1) {
      fill(wash("#dfded1", "#adaea6", y, h), x + 1, y + 1, w - 2, down);
      for (let u = 3; u < w - 3; u += 6) {
        fill("#716c662f", x + u, y + 1, 2, down);
        fill("#fff7dc70", x + u + 2, y + 1, 1, down);
      }
      fill("#fff9de85", x + 1, y + down, w - 2, 1);
    }
    fill("#f8fbff40", x + 1, y + 2, 2, h - 3);
    fill("#18212b56", x + 2, y + 1, w - 3, 4);
  }
  // Two small lower vents for the bedrooms and four across a living bay.
  for (let i = 0; i < 8; i++) {
    tile(i * 128, 0, 128, 128, steel, () => {
      const drop = shades[i] * 108;
      lite(8, 8, 112, 71, i, drop);
      for (let j = 0; j < 2; j++)
        lite(8 + j * 58, 84, 54, 35, i + j, drop - 76);
      fill(silver, 6, 80, 115, 2);
      fill(silver, 5, 120, 118, 2);
    });
  }
  for (let i = 0; i < 4; i++) {
    tile(i * 256, 128, 256, 128, steel, () => {
      for (let j = 0; j < 2; j++) {
        const drop = shades[i * 2 + j] * 108,
          x = 8 + 123 * j;
        lite(x, 8, 117, 67, i + j, drop);
        for (let k = 0; k < 2; k++)
          lite(x + k * 61, 80, 56, 39, i + j + k, drop - 72);
      }
      fill(silver, 7, 76, 242, 2);
      fill(silver, 7, 120, 242, 2);
    });
    tile(i * 256, 256, 256, 128, bronze, () => {
      for (let j = 0; j < 2; j++)
        lite(10 + 122 * j, 10, 115, 107, i + j, 117 * shades[2 * i + j]);
      fill("#967c67", 7, 117, 242, 3);
      fill("#745e50", 126, 9, 3, 108);
    });
    tile(i * 128, 384, 128, 256, steel, () => {
      const n = i === 2 ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const h = 246 / n;
        if (i === 0 || i === 2) {
          lite(5, 7 + j * h, 57, h - 4, i + j);
          lite(66, 7 + j * h, 57, h - 4, i + j + 1);
        } else lite(5, 7 + j * h, 118, h - 4, i + j, i === 3 ? 148 : 0);
      }
    });
  }
  for (let i = 0; i < 4; i++)
    tile(512 + 128 * i, 384, 128, 256, i === 0 ? bronze : steel, () => {
      fill(graphite, 7, 7, 114, 242);
      fill(
        i === 0 ? "#ada18f" : i === 2 ? "#b78359" : "#979893",
        9,
        9,
        110,
        238,
      );
      if (i === 0) lite(80, 17, 33, 152, 3);
      if (i === 2 || i === 3) lite(28, 21, 72, i === 2 ? 87 : 167, i);
      fill(graphite, 87, 123, 15, 26);
      fill(silver, 70, 133, 31, 5);
      fill(wash("#cecdc5", "#838580", 221, 23), 10, 221, 108, 23);
    });
  for (let i = 0; i < 2; i++)
    tile(i * 256, 640, 256, 128, graphite, () => {
      for (let j = 8; j < 119; j += 8)
        fill(
          wash(i ? "#b6b2a8" : "#6e6358", i ? "#8b887d" : "#252427", j, 7),
          6,
          j,
          244,
          7,
        );
    });
  tile(512, 640, 256, 128, bronze, () => {
    [
      "#94bf24",
      "#03a17f",
      "#452582",
      "#842375",
      "#dd3376",
      "#db652a",
      "#f6ad16",
    ].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(i * 50 - 30, 0);
      g.lineTo(i * 50 + 21, 0);
      g.lineTo(i * 50 - 49, 128);
      g.lineTo(i * 50 - 100, 128);
      g.fill();
    });
    fill("#342831", 91, 33, 74, 16);
    text("RECEPTION", 128, 41, 68, 10);
  });
  tile(768, 640, 256, 128, steel, () => {
    for (let j = 0; j < 3; j++) lite(8 + 81 * j, 8, 78, 111, j, 86);
  });
  for (const [i, label] of [
    "MAIN  EAST  ENTRANCE",
    "WEST  ENTRANCE",
    "FRONT  DESK",
    "MACKENZIE  KING  VILLAGE",
  ].entries()) {
    tile(
      (i % 2) * 512,
      768 + 64 * Math.floor(i / 2),
      512,
      64,
      i < 2 ? "#625e55" : "#332e32",
      () => text(label, 256, 34, 474, 39),
    );
  }
  for (const [i, title] of [
    "COMMUNITY",
    "STUDY ROOM",
    "LAUNDRY",
    "Mackenzie King Village",
  ].entries()) {
    tile(i * 256, 896, 256, 128, graphite, () => {
      text(title, 128, 20, 220, 18);
      if (i === 0) {
        fill("#ac815a", 8, 37, 240, 83);
        for (let j = 0; j < 6; j++) {
          const x = 16 + 39 * j,
            y = 42 + ((j * 17) % 18);
          fill(["#ecd871", "#c9d8d9", "#eedec6"][j % 3], x, y, 32, 47);
          for (let k = 0; k < 4; k++)
            fill("#564239a8", x + 5, y + 9 + k * 6, 22, 2);
        }
      } else if (i === 3) {
        fill("#d0cdb4", 8, 34, 240, 85);
        for (const x of [14, 43, 87, 141, 174, 214]) {
          fill("#757362", x, 41, 24, 43);
          fill("#869574", x, 91, 22, 16);
        }
        fill("#faf7e8", 17, 54, 217, 7);
        fill("#f8c845", 63, 38, 13, 55);
      } else {
        fill("#e6b334", 12, 40, 231, 4);
        text("MKV", 128, 84, 180, 52);
      }
    });
  }
}
