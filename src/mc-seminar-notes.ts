// Small original examples for three talks listed against these rooms.
// They share an opaque atlas. Each panel replaces the board's front,
// leaving the rails, eraser and marker tray as physical geometry.
import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { canvas } from "./build.ts";

function paint(g: CanvasRenderingContext2D, w: number, h: number) {
  const chalk = "#d7d7d0",
    amber = "#ecd38d",
    sky = "#8db9ca";
  const blue = "#20497c",
    black = "#333437",
    red = "#a1373c";
  function stroke(
    colour: string,
    width: number,
    ...points: [number, number][]
  ) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    g.stroke();
  }
  function label(
    text: string,
    x: number,
    y: number,
    colour = chalk,
    size = 14,
  ) {
    g.font = "italic " + size + 'px "Bradley Hand", Georgia, serif';
    g.fillStyle = colour;
    g.fillText(text, x, y);
  }
  g.fillStyle = "#323638";
  g.fillRect(0, 0, w, 180);
  g.fillStyle = "#fffdf8";
  g.fillRect(0, 180, w, h - 180);
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const [x, y, end] of [
    [32, 36, 194],
    [155, 112, 288],
    [377, 47, 501],
    [443, 38, 609],
    [403, 145, 563],
  ]) {
    g.strokeStyle = "#c9d2d415";
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + end) / 2, y - 17, end, y + 5);
    g.stroke();
  }

  // 6029. A planar graph with two unsplit flows sharing one edge.
  const a: [number, number] = [119, 94],
    b: [number, number] = [204, 93];
  stroke("#a9acacd1", 1.2, [52, 52], [117, 34], [203, 36], [265, 50]);
  stroke("#a9acacd1", 1.1, [55, 138], [118, 151], [204, 149], [267, 142]);
  stroke("#aaadadcb", 1.2, [117, 34], a, [118, 151]);
  stroke("#aaadadcb", 1.3, [203, 36], b, [204, 149]);
  stroke(amber, 2, [52, 52], [119, 91], [204, 90], [265, 50]);
  stroke(sky, 2, [55, 138], [119, 97], [204, 96], [267, 142]);
  for (const [x, y] of [
    a,
    b,
    [52, 52],
    [55, 138],
    [265, 50],
    [267, 142],
    [117, 34],
    [203, 36],
    [118, 151],
    [204, 149],
  ]) {
    g.beginPath();
    g.fillStyle = chalk;
    g.arc(x, y, 3.7, 0, Math.PI * 2);
    g.fill();
  }
  label("s₁", 24, 52, amber);
  label("s₂", 29, 145, sky);
  label("t₁", 278, 52, amber);
  label("t₂", 278, 144, sky);
  label("u = 5", 147, 81);
  label("d₁ = 2    ,     d₂ = 3", 356, 47, amber, 17);
  label("Pᵢ   ⊆   E (G)", 356, 83, chalk, 17);
  label("Σ   dᵢ    ≤    uₑ", 355, 130, chalk, 21);
  label("i : e ∈ Pᵢ", 347, 149, chalk, 12);
  label("∀ e ∈ E", 530, 128);

  // 6460. A feedback loop. The second panel carries its closed-loop gain.
  for (const [x, y, word] of [
    [102, 213, "K(s)"],
    [197, 212, "G(s)"],
  ] satisfies [number, number, string][]) {
    stroke(
      blue,
      1.45,
      [x, y],
      [x + 52, y + 1],
      [x + 51, y + 32],
      [x - 1, y + 31],
      [x, y],
    );
    label(word, x + 9, y + 21, blue, 14);
  }
  g.beginPath();
  g.arc(62, 229, 10, 0, Math.PI * 2);
  g.stroke();
  stroke(black, 1.6, [17, 229], [52, 229]);
  stroke(black, 1.4, [72, 229], [101, 229]);
  stroke(black, 1.5, [154, 229], [197, 229]);
  stroke(black, 1.4, [249, 229], [297, 228]);
  stroke(black, 1.4, [271, 229], [272, 286], [62, 284], [62, 239]);
  for (const x of [52, 101, 197, 297])
    stroke(black, 1.34, [x - 6, 225], [x, 229], [x - 7, 233]);
  stroke(black, 1.42, [58, 245], [62, 239], [66, 245]);
  label("r", 23, 217, blue);
  label("e", 83, 217, blue);
  label("y", 285, 217, blue);
  label("−", 42, 255, red, 16);
  label("L(s) = K(s) G(s)", 353, 220, blue, 17);
  label("T(s)  =", 354, 269, black, 17);
  label("L(s)", 459, 251, black, 17);
  stroke(black, 1.47, [438, 261], [532, 262]);
  label("1 + L(s)", 451, 284, black, 17);
  label("=  Y / R", 546, 268, red, 16);

  // 6483. Distinct versus repeated factors over the field of order 3.
  label("F  ∈  𝔽₃ [ t ]", 37, 355, blue, 19);
  label("F = (t + 1)² (t² + 1)", 38, 405, black, 20);
  stroke(red, 1.4, [79, 414], [123, 416], [147, 414]);
  label("Ω(F)  =  2 + 1  =  3", 338, 367, blue, 18);
  label("ω(F)  =  2", 339, 406, red, 18);
}

let sheet: MeshStandardMaterial;
function panel(l: number, r: number, n: number, s: number, chalk: boolean) {
  return (b: Build, x: number, width: number) => {
    if (!sheet)
      sheet = new MeshStandardMaterial({
        map: canvas(640, 448, paint),
        roughness: 0.76,
      });
    const a = x - width / 2 + 0.029,
      c = x + width / 2 - 0.029,
      low = chalk ? 0.783 : 0.895,
      high = chalk ? 2.218 : 2.133,
      z = chalk ? 0.103 : 0.087;
    const u = (l + 3) / 640,
      v = (r - 3) / 640,
      top = 1 - (n + 3) / 448,
      base = 1 - (s - 3) / 448;
    b.face(
      [
        [a, low, z],
        [c, low, z],
        [c, high, z],
        [a, high, z],
      ],
      sheet,
      [
        [u, base],
        [v, base],
        [v, top],
        [u, top],
      ],
    );
  };
}
export const flowGraph = panel(0, 320, 0, 180, true);
export const capacities = panel(320, 640, 0, 180, true);
export const feedback = panel(0, 320, 180, 316, false);
export const transfer = panel(320, 640, 180, 316, false);
export const factors = panel(0, 640, 316, 448, false);
