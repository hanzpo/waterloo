import type { Build } from "./build.ts";
import { repeatPanel } from "./repeat-panel.ts";

// Artwork for the screens and dry-erase board. All the Fred Church stations
// share the projector's image. One machine by the door has its screen off.
export function teachingDisplays(b: Build) {
  const church = [[274.428, 8.101, 26.276, 0, 2.86, 1.627]];
  for (const z of [29.376, 31.452, 33.402]) {
    for (const [x, w, count] of [
      [272.467, 4.152, 4],
      [277.235, 3.137, 3],
    ]) {
      for (let i = 0; i < count; i++) {
        if (i === 2 && count === 3 && z < 30) continue;
        church.push([
          x + w * ((i + 0.5) / count - 0.5),
          7.173,
          z - 0.069,
          0,
          0.49,
          0.267,
        ]);
      }
    }
  }
  repeatPanel(b, church, curveLab, 640).userData.range = 17;
  b.panel(
    280.641,
    8.405,
    21.062,
    3.19,
    0.855,
    -Math.PI / 2,
    pathSketch,
    640,
  ).userData.range = 12;
  b.panel(239.473, 3.204, 83.816, 2.85, 1.64, 0, bridge, 640).userData.range =
    16;
  b.panel(
    296.957,
    12.196,
    -5.826,
    2.411,
    1.408,
    0,
    motionStudy,
    512,
  ).userData.range = 12;
}

function line(
  g: CanvasRenderingContext2D,
  colour: string,
  width: number,
  path: number[][],
) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.beginPath();
  for (const [x, y] of path) g.lineTo(x, y);
  g.stroke();
}

function curveLab(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 640, h / 356);
  g.fillStyle = "#2c465e";
  g.fillRect(0, 0, 640, 356);
  g.fillStyle = "#1c2d3e";
  g.fillRect(0, 0, 640, 29);
  g.fillRect(0, 334, 640, 22);
  g.fillStyle = "#d0dce5";
  g.font = "bold 14px Arial";
  g.fillText("FRED CHURCH   /   LAB 01", 15, 19);
  g.font = "13px Arial";
  g.fillText("Interpolation     •     Motion study", 422, 19);
  g.fillStyle = "#bcbfc0";
  g.fillRect(14, 44, 610, 275);
  for (let y = 58; y <= 309; y += 25)
    line(g, "#a0a7a9", 1, [
      [14, y],
      [624, y],
    ]);
  for (let x = 39; x < 624; x += 25)
    line(g, "#a0a7a9", 1, [
      [x, 44],
      [x, 319],
    ]);
  const a = [
    [48, 258],
    [143, 105],
    [265, 116],
    [411, 231],
    [504, 255],
    [590, 89],
  ];
  line(g, "#596a80", 2, a);
  for (const [x, y] of a) {
    g.fillStyle = "#34517d";
    g.fillRect(x - 5, y - 5, 10, 10);
  }
  g.strokeStyle = "#943e23";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(48, 258);
  g.bezierCurveTo(143, 105, 265, 116, 338, 173.5);
  g.bezierCurveTo(411, 231, 504, 255, 590, 89);
  g.stroke();
  g.fillStyle = "#e3a739";
  g.fillRect(16, 341, 112, 7);
}

function pathSketch(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 640, h / 171);
  g.rotate(-0.019);
  g.font = "italic 26px cursive";
  g.fillStyle = "#2e4d73";
  g.fillText("Lab 3    /    odometry", 13, 39);
  g.fillText("Δs = ( dᵣ + dₗ ) / 2", 29, 93);
  g.fillText("Δθ = ( dᵣ − dₗ ) / b", 31, 137);
  line(g, "#344e69", 2.5, [
    [335, 39],
    [337, 151],
    [612, 152],
  ]);
  line(g, "#a14c41", 3, [
    [361, 125],
    [422, 88],
    [482, 131],
    [571, 48],
  ]);
  g.setLineDash([8, 5]);
  line(g, "#38586d", 3, [
    [361, 125],
    [421, 99],
    [482, 116],
    [563, 40],
  ]);
  g.setLineDash([]);
  for (const [x, y] of [
    [361, 125],
    [422, 88],
    [482, 131],
    [571, 48],
  ]) {
    g.beginPath();
    g.arc(x, y, 9, 0, 2 * Math.PI);
    g.stroke();
  }
}

function slide(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  heading: string,
  sub: string,
) {
  g.scale(w / 640, h / 368);
  g.fillStyle = "#c3c5c3";
  g.fillRect(0, 0, 640, 368);
  g.fillStyle = "#333e44";
  g.fillRect(0, 0, 640, 81);
  g.fillStyle = "#dac16a";
  g.fillRect(22, 21, 6, 39);
  g.fillStyle = "#d4d7d0";
  g.font = "bold 28px Arial";
  g.fillText(heading, 42, 50);
  g.font = "17px Arial";
  g.fillStyle = "#394650";
  g.fillText(sub, 33, 339);
  line(g, "#949a9e", 2, [
    [24, 306],
    [616, 306],
  ]);
}

function bridge(g: CanvasRenderingContext2D, w: number, h: number) {
  slide(
    g,
    w,
    h,
    "Loads on a Warren truss",
    "Structures     /     Force balance at a joint",
  );
  line(g, "#404c57", 6, [
    [59, 256],
    [580, 256],
  ]);
  line(g, "#4c6479", 6, [
    [124, 151],
    [515, 151],
  ]);
  for (let i = 0; i < 4; i++) {
    const x = 59 + i * 130;
    line(g, "#7e4c3b", 5, [
      [x, 255],
      [x + 65, 151],
      [x + 130, 255],
    ]);
    line(g, "#354963", 3, [
      [x + 65, 97],
      [x + 65, 139],
      [x + 57, 125],
      [x + 65, 139],
      [x + 73, 125],
    ]);
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = "#303937";
    g.beginPath();
    g.arc(59 + 65 * i, i % 2 ? 151 : 256, 6, 0, 2 * Math.PI);
    g.fill();
  }
  for (const x of [59, 579])
    line(g, "#3e515e", 4, [
      [x, 262],
      [x + 12, 278],
      [x - 12, 278],
      [x, 262],
    ]);
}

function motionStudy(g: CanvasRenderingContext2D, w: number, h: number) {
  slide(g, w, h, "Mechanisms and motion", "Seminar     /     Four-bar linkage");
  // Trace a rigid linkage. The coupler and follower meet where two circles intersect.
  for (const [i, a] of [2.367, 1.713, 1.115, 0.436].entries()) {
    const x = 148 + 86 * Math.cos(a),
      y = 258 - 86 * Math.sin(a);
    const dx = 452 - x,
      dy = 258 - y,
      d = Math.hypot(dx, dy);
    const l = (d * d + 234 ** 2 - 143 ** 2) / (2 * d);
    const t = Math.sqrt(234 ** 2 - l * l);
    const path = [
      [148, 258],
      [x, y],
      [x + (dx * l + dy * t) / d, y + (dy * l - dx * t) / d],
      [452, 258],
    ];
    line(
      g,
      ["#969fa5", "#7b8c97", "#495b6a", "#96412d"][i],
      i === 3 ? 9 : 4,
      path,
    );
    for (const [x, y] of path) {
      g.fillStyle = "#334655";
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fill();
    }
  }
}
