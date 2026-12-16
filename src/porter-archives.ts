import type { Build } from "./build.ts";
import { PI, textures } from "./build.ts";
import { pane, vinyl } from "./door-joinery.ts";

// Trace the cut film in the SCA visitor guide elevation. The two triptychs,
// the door number and the oval header share one print sheet.
function film(g: CanvasRenderingContext2D) {
  const rect = (fill: string, x: number, y: number, w: number, h: number) => {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  };
  function oval(fill: string, x: number, y: number, rx: number, ry: number) {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
    g.fill();
  }
  function ribbon(fill: string, points: number[][]) {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(...(points[0] as [number, number]));
    for (const [x, y] of points.slice(1)) g.lineTo(x, y);
    g.closePath();
    g.fill();
  }
  function line(points: number[][]) {
    g.beginPath();
    g.moveTo(...(points[0] as [number, number]));
    for (const [x, y] of points.slice(1)) g.lineTo(x, y);
    g.stroke();
  }
  const ink = "#33286b",
    sky = "#aad6e7",
    lilac = "#d19dbe";
  rect("#bece4a", 11, 61, 90, 190);
  oval("#c12758", 86, 123, 68, 56);
  oval("#c6d44f", 93, 118, 13, 10);
  oval("#bb1954", 106, 225, 86, 20);
  ribbon("#bd2055", [
    [13, 176],
    [68, 204],
    [101, 209],
    [101, 245],
    [13, 245],
  ]);
  g.save();
  g.beginPath();
  g.rect(100, 60, 85, 192);
  g.clip();
  rect(lilac, 103, 59, 77, 196);
  oval("#1d5162", 103, 173, 73, 78);
  oval(lilac, 106, 199, 15, 9);
  ribbon("#1e6174", [
    [102, 61],
    [178, 61],
    [178, 129],
    [102, 108],
  ]);
  g.restore();
  rect(ink, 184, 63, 82, 190);
  oval("#56afdf", 267, 159, 87, 85);
  oval("#383287", 276, 158, 35, 49);
  rect(ink, 522, 63, 82, 192);
  ribbon(sky, [
    [522, 65],
    [586, 65],
    [586, 140],
    [522, 115],
  ]);
  ribbon(sky, [
    [522, 204],
    [542, 204],
    [565, 196],
    [578, 184],
    [585, 184],
    [584, 235],
    [560, 247],
    [522, 247],
  ]);
  ribbon("#f0ce27", [
    [583, 247],
    [604, 219],
    [604, 247],
  ]);
  rect("#e4cd30", 610, 63, 87, 196);
  ribbon("#bc2f52", [
    [610, 63],
    [663, 63],
    [610, 194],
  ]);
  rect("#dc8e52", 699, 63, 88, 194);
  ribbon("#e7b4bd", [
    [699, 63],
    [718, 63],
    [784, 243],
    [721, 250],
    [712, 222],
    [699, 222],
  ]);
  g.strokeStyle = "#f7e8e2";
  g.lineWidth = 1.36;
  line([
    [58, 60],
    [58, 88],
    [20, 88],
    [48, 101],
    [58, 130],
    [22, 130],
  ]);
  line([
    [102, 144],
    [66, 144],
    [66, 181],
    [131, 181],
    [139, 182],
    [139, 245],
  ]);
  line([
    [67, 248],
    [67, 215],
    [182, 215],
    [182, 189],
    [200, 189],
  ]);
  for (const r of [17, 30, 42]) {
    g.beginPath();
    g.arc(165, 68, r, -0.32, PI);
    g.stroke();
  }
  for (const r of [18, 33]) {
    g.beginPath();
    g.arc(174, 69, r, 0, PI * 0.49);
    g.stroke();
  }
  line([
    [262, 93],
    [238, 78],
    [230, 94],
    [259, 110],
    [230, 125],
    [237, 143],
    [264, 125],
  ]);
  line([
    [263, 188],
    [246, 188],
    [246, 226],
    [188, 226],
  ]);
  line([
    [521, 77],
    [571, 77],
    [582, 91],
    [546, 110],
    [577, 128],
    [568, 142],
    [537, 124],
    [537, 159],
    [522, 159],
  ]);
  line([
    [521, 226],
    [561, 226],
    [561, 248],
  ]);
  line([
    [631, 87],
    [668, 87],
    [668, 124],
    [631, 124],
    [631, 87],
  ]);
  line([
    [703, 86],
    [741, 86],
    [741, 123],
    [703, 123],
  ]);
  line([
    [777, 145],
    [724, 145],
    [731, 170],
    [749, 186],
    [724, 186],
    [724, 230],
    [778, 230],
  ]);
  g.beginPath();
  g.arc(671, 263, 49, PI, PI * 1.47);
  g.stroke();
  g.textAlign = "center";
  for (const p of [141, 650]) {
    rect("#211d22", p - 42, 139, 84, 30);
    g.fillStyle = "#fffdf3";
    g.font = "bold 5px Arial";
    g.fillText("Special Collections", p, 153);
    g.fillText("& Archives", p, 159);
  }
  oval("#393756", 394, 25, 74, 19);
  g.fillStyle = "#fffdf3";
  g.font = "bold 12px Georgia";
  g.fillText("Special Collections", 394, 23);
  g.fillText("& Archives", 394, 36);
  oval("#292533", 500, 186, 14, 6);
  g.fillStyle = "#fffdf3";
  g.font = "bold 7px Arial";
  g.fillText("131", 500, 188);
}

export function archiveDoors(b: Build, h: number) {
  const ivory = 0xe9e0d4,
    edge = 0xd7cabb,
    bronze = 0x71665b;
  const front = 204.911,
    metal = 0x9a9085;
  // Keep the archive collection separate. Visitors ring at the right leaf.
  b.walls.add([58.067, front], [66.386, front], 0.08);
  const x = (u: number) => 63.462 - (u - 394) * 0.00756;
  const sheet = vinyl(800, 256, film);
  function frame(
    l: number,
    r: number,
    bottom: number,
    top: number,
    color = ivory,
    depth = 0.152,
    d = 0,
  ) {
    b.box(
      (x(l) + x(r)) * 0.5,
      (bottom + top) * 0.5,
      front - d,
      x(l) - x(r),
      top - bottom,
      depth,
      color,
    );
  }
  function print(
    l: number,
    r: number,
    top: number,
    bottom: number,
    depth: number,
  ) {
    const y = (p: number) => (343 - p) * 0.00756;
    const z = front - depth;
    b.face(
      [
        [x(l), y(bottom), z],
        [x(r), y(bottom), z],
        [x(r), y(top), z],
        [x(l), y(top), z],
      ],
      sheet,
      [
        [l / 800, 1 - bottom / 256],
        [r / 800, 1 - bottom / 256],
        [r / 800, 1 - top / 256],
        [l / 800, 1 - top / 256],
      ],
    );
  }
  const left = 394 - (66.386 - 63.462) / 0.00756,
    right = 394 + (63.462 - 58.067) / 0.00756;
  frame(left, right, 2.123, h);
  print(318, 470, 4, 47, 0.091);
  const bays = [
    [
      [24, 94],
      [106, 178],
      [189, 262],
    ],
    [
      [527, 602],
      [614, 689],
      [702, 775],
    ],
  ];
  for (const [i, lights] of bays.entries()) {
    const lo = i ? 518 : left,
      hi = i ? right : 270;
    frame(lo, hi, 0, 0.686);
    frame(lo, hi, 0, 0.083, 0x302b2a, 0.014, 0.083);
    frame(lo, hi, 0.686, 0.755, edge, 0.189);
    frame(lo, hi, 2.075, 2.123, edge, 0.184);
    let prev = lo;
    for (const [l, r] of lights) {
      frame(prev, l, 0.755, 2.075, edge, 0.184);
      print(l, r, 68, 244, 0.011);
      prev = r;
    }
    frame(prev, i ? 784 : hi, 0.755, 2.075, edge, 0.184);
  }
  frame(784, right, 0.755, 2.075);
  for (const [l, r, a, c] of [
    [276, 393.5, 306, 362],
    [394.5, 512, 424, 480],
  ]) {
    const hinge = l < 300 ? l : r;
    frame(
      Math.min(hinge, hinge === l ? 270 : 518),
      Math.max(hinge, hinge === l ? 270 : 518),
      0,
      2.123,
      edge,
      0.177,
    );
    frame(l, r, 2.072, 2.081, 0x574c47, 0.047, -0.026);
    // A real cutout through both leaves. The four sections meet at the beads.
    const rail = (left: number, right: number, bottom: number, top: number) => {
      frame(left, right, bottom, top, ivory, 0.059, 0.03);
    };
    rail(l, r, 0.012, 0.578);
    rail(l, r, 1.89, 2.072);
    rail(l, a, 0.578, 1.89);
    rail(c, r, 0.578, 1.89);
    frame(a - 3, c + 3, 0.555, 0.578, edge, 0.087, 0.03);
    frame(a - 3, c + 3, 1.89, 1.914, edge, 0.087, 0.03);
    for (const p of [a - 1.5, c + 1.5])
      frame(p - 1.5, p + 1.5, 0.578, 1.89, edge, 0.087, 0.03);
    pane(
      b,
      x((a + c) / 2),
      1.234,
      front - 0.022,
      x(a) - x(c),
      1.312,
      textures.insideGlass,
      0xffffff,
      PI,
    );
    for (const y of [0.245, 1.041, 1.821])
      b.pole(x(hinge), y, 204.831, 0.017, 0.123, bronze);
    const centre = x(hinge + (hinge === l ? 26 : -26));
    b.box(centre, 2.035, 204.801, 0.241, 0.081, 0.094, metal);
    b.box(centre, 2.04, 204.747, 0.217, 0.077, 0.024, edge);
    b.box(centre, 2.108, 204.772, 0.014, 0.021, 0.144, bronze);
  }
  frame(393.5, 394.5, 0.012, 2.081, 0x544840, 0.036, -0.022);
  frame(270, 518, 2.081, 2.123, edge, 0.184);
  print(484, 516, 178, 194, 0.067);
  b.pole(63.381, 1.367, 204.841, 0.043, 0.024, metal, 0, PI / 2);
  b.pole(63.381, 1.367, 204.826, 0.029, 0.012, ivory, 0, PI / 2);
  b.pole(63.544, 0.978, 204.846, 0.081, 0.024, bronze, 0, PI / 2);
  b.pole(63.544, 0.978, 204.803, 0.038, 0.069, metal, 0, PI / 2);
  b.box(63.597, 0.978, 204.77, 0.137, 0.022, 0.022, metal);
}
