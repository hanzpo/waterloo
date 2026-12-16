import type { MeshStandardMaterial } from "three";
import type { CanvasTexture } from "three";
import { canvas } from "./build.ts";

// The eight address panels and closed side doors share a sheet. The same
// black face is set into the entrance brickwork and the pedestrian pylon.
let courtSheet: CanvasTexture;
export function courtFinish(material: MeshStandardMaterial) {
  courtSheet ??= canvas(1024, 512, draw);
  courtSheet.flipY = false;
  courtSheet.userData.sharedCampus = true;
  material.map = courtSheet;
  material.color.set(0xffffff);
}

function draw(g: CanvasRenderingContext2D) {
  const dark = "#18191b",
    gold = "#efc123",
    paper = "#f4f4e9",
    silver = "#a5a6a0";
  function band(
    colour: CanvasGradient | string,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    width: number,
    colour = paper,
  ) {
    g.font = "bold " + size + "px Arial";
    g.fillStyle = colour;
    g.textBaseline = "middle";
    g.fillText(text, x, y, width);
  }
  function pane(
    left: number,
    right: number,
    top: number,
    height: number,
    tint = "#536366",
  ) {
    const light = g.createLinearGradient(left, top, right, top + height);
    light.addColorStop(0, tint);
    light.addColorStop(1, "#1d282b");
    band(light, left, top, right - left, height);
    band("#20222563", left, top, right - left, 8);
    band("#edeee874", left, top + height - 2, right - left, 2);
    band("#212423", left, top, 2, height);
  }
  for (const [i, name] of [
    "Waterloo",
    "Woolwich",
    "Wilmot",
    "Wellesley",
  ].entries()) {
    for (const side of ["North", "South"]) {
      const x = (i * 2 + (side === "South" ? 1 : 0)) * 128;
      const code = name.slice(0, 2).toUpperCase() + side[0];
      band(dark, x, 0, 128, 244);
      band(gold, x, 15, 128, 21);
      for (let k = 0; k < 8; k++) {
        g.save();
        g.translate(x + 8 + 16 * k, 25.5);
        g.rotate(Math.PI / 4);
        band("#956328", -4.3, -4.3, 8.6, 8.6);
        g.restore();
      }
      label(code, x + 15, 71, 29, 98, gold);
      label(name, x + 15, 106, 18, 99);
      label("Court", x + 15, 126, 17, 85);
      label(side, x + 15, 147, 17, 85);
      band("#5f625b", x + 15, 169, 94, 1);
      label("UW Place", x + 15, 185, 11, 79);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    band("#737771", x, 244, 128, 178);
    const white = [
      "#dedbd4",
      "#b6b3a7",
      "#e7e7df",
      "#c7c6b8",
      "#83847e",
      "#828582",
      "#a79e81",
      "#d6d6cd",
    ][i];
    band(white, x + 5, 249, 118, 169);
    if (i === 0 || i === 2 || i === 7) {
      if (i === 0) pane(x + 16, x + 111, 259, 69);
      else {
        pane(x + 9, x + 54, 253, 158, "#384644");
        band(silver, x + 55, 249, 5, 167);
        pane(x + 65, x + 115, 255, 77);
      }
      band(silver, x + 61, 401, 58, 14);
      band("#373c3a", x + 106, 337, 5, 31);
      band(paper, x + 104, 337, 4, 31);
      band("#235083", x + 78, 283, 18, 12);
      band(paper, x + 78, 287, 18, 9);
      band("#858880", x + 81, 291, 12, 2);
    } else if (i === 1) {
      for (let j = 0; j < 2; j++) {
        const u = x + j * 58;
        pane(u + 9, u + 61, 254, 155);
        band(silver, u + 9, 347, 52, 6);
        band("#383939", u + (j === 0 ? 54 : 11), 323, 5, 28);
      }
    } else if (i === 5 || i === 4) {
      band(dark, x + 18, 363, 90, 39);
      for (let y = 365; y < 401; y += 5) band(silver, x + 20, y, 86, 2);
      band(paper, x + 87, 330, 23, 5);
      band(dark, x + 22, 285, 47, 12);
      label("SERVICE", x + 24, 291, 8, 41);
    } else if (i === 3) {
      pane(x + 8, x + 121, 253, 156);
    } else {
      band(dark, x + 13, 273, 102, 20);
      label("Residence", x + 20, 283, 13, 85);
      band(silver, x + 101, 324, 9, 22);
      band(paper, x + 84, 332, 23, 4);
    }
  }
  band("#b9b7ad", 0, 422, 256, 90);
  pane(5, 251, 426, 82, "#373c3b");
  band(dark, 256, 422, 256, 90);
  label("UW Place", 270, 445, 18, 134, gold);
  label("Grand Commons", 270, 479, 23, 203);
  band("#dfd9c9", 512, 422, 256, 90);
  g.beginPath();
  g.moveTo(512, 422);
  g.lineTo(674, 422);
  for (let i = 0; i < 5; i++)
    g.bezierCurveTo(642, 429 + i * 18, 746, 431 + i * 18, 674, 440 + i * 18);
  g.lineTo(512, 512);
  g.fillStyle = "#91989a";
  g.fill();
  band(dark, 768, 422, 256, 90);
  for (const [i, text] of [
    "Wilmot Ct.",
    "University Ave. W.",
    "CMH, Eby Hall",
    "Beck Hall",
    "Wellesley Ct.",
  ].entries()) {
    const y = 434 + i * 16;
    if (i === 0 || i === 2) label(i ? "→" : "↑", 775, y, 19, 32, gold);
    g.font = "bold 14px Arial";
    g.save();
    g.translate(819, y);
    g.scale(1.68, 1);
    g.fillText(text, 0, 0, 112);
    g.restore();
  }
}
