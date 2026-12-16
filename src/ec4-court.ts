import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { canvas, textures as t } from "./build.ts";
import { ec4Frame } from "./ec4-frame.ts";
import { eastGrade } from "./east-grade.ts";
import { ringPaving } from "./ring-paving.ts";

const { point, angle } = ec4Frame;

function entranceSign(b: Build) {
  // Wall-mounted directory on the west splay of the glazed lobby.
  const a = angle + Math.PI - Math.atan2(3.171, 2.979);
  const [x, z] = point(34.319, 1.453);
  b.box(x, 4.994, z, 1.101, 2.047, 0.095, 0x232225, a);
  b.panel(
    x + 0.058 * Math.sin(a),
    4.994,
    z + 0.058 * Math.cos(a),
    1.058,
    2.012,
    a,
    (g, w, h) => {
      g.fillStyle = "#161719";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fefefe";
      g.font = "bold " + 0.079 * w + "px Arial";
      g.fillText("UNIVERSITY OF", 0.06 * w, 0.079 * h);
      g.font = "bold " + 0.133 * w + "px Arial";
      g.fillText("WATERLOO", 0.058 * w, 0.151 * h, 0.876 * w);
      ["#ffef94", "#ffda41", "#ffcd05", "#edab00"].forEach((colour, i) => {
        g.fillStyle = colour;
        g.fillRect(w * 0.25 * i, 0.199 * h, 0.253 * w, 0.036 * h);
      });
      g.fillStyle = "#fffefa";
      g.font = "bold " + w * 0.393 + "px Arial";
      g.fillText("EC4", 0.044 * w, 0.517 * h);
      g.font = w * 0.104 + "px Arial";
      g.fillText("East Campus 4", 0.063 * w, 0.612 * h, 0.865 * w);
      g.font = w * 0.071 + "px Arial";
      g.fillText("295 Phillip Street", 0.064 * w, 0.744 * h);
      g.fillStyle = "#ffcd05";
      g.fillRect(0, 0.848 * h, w, 0.152 * h);
      g.fillStyle = "#171719";
      g.font = "bold " + w * 0.231 + "px Arial";
      g.fillText("←", 0.055 * w, 0.962 * h);
    },
    256,
  );
}

function chargingBays(
  b: Build,
  decal: (
    x: number,
    z: number,
    angle: number,
    w: number,
    l: number,
    tile: number,
    h?: number,
    atlas?: MeshStandardMaterial,
  ) => void,
) {
  // Three Level 2 charging posts and painted plugs at the bus-side curb.
  const ev = t.painted.clone();
  ev.map = canvas(256, 256, (g) => {
    g.fillStyle = "#fffbea";
    g.fillRect(3, 132, 120, 120);
    g.fillStyle = "#498357";
    g.fillRect(7, 136, 112, 112);
    g.fillStyle = g.strokeStyle = "#f8f7ec";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(38, 204);
    g.lineTo(38, 172);
    g.lineTo(80, 172);
    g.lineTo(80, 224);
    g.lineTo(38, 224);
    g.closePath();
    g.stroke();
    g.fillRect(46, 157, 7, 15);
    g.fillRect(66, 157, 7, 15);
    g.beginPath();
    g.moveTo(63, 179);
    g.lineTo(49, 201);
    g.lineTo(59, 201);
    g.lineTo(55, 219);
    g.lineTo(71, 193);
    g.lineTo(61, 193);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(81, 205);
    g.lineTo(93, 205);
    g.lineTo(93, 184);
    g.lineTo(100, 184);
    g.stroke();
  });
  ev.alphaTest = 0.45;
  for (const [x, z] of [
    [523.736, -208.211],
    [526.537, -208.188],
    [529.369, -208.181],
  ]) {
    decal(x, z, 0, 1.369, 1.362, 2, 0.04, ev);
    const v = z - 5.034;
    const y = eastGrade(x, v)! + 0.03;
    b.box(x, y + 0.063, v, 0.464, 0.198, 0.471, 0x968e7f);
    b.box(x, y + 0.967, v, 0.237, 1.662, 0.212, 0x292e30);
    b.box(x, y + 1.452, v, 0.307, 0.609, 0.266, 0x56838b);
    b.box(x, y + 1.454, v + 0.137, 0.238, 0.547, 0.029, 0x213235);
    b.box(x, y + 1.542, v + 0.161, 0.17, 0.121, 0.038, 0xaad8c8);
    b.box(x, y + 1.731, v + 0.168, 0.13, 0.032, 0.034, 0xb6e35d);
    b.walls.between(y - 0.6, y + 1.693).add([x, v], [x, v], 0.168);
    const loop = [
      [0.142, 1.19],
      [0.293, 0.861],
      [0.324, 0.436],
      [0.424, 0.283],
      [0.584, 0.356],
      [0.609, 0.573],
      [0.511, 0.899],
      [0.208, 1.368],
    ];
    for (let i = 1; i < loop.length; i++) {
      const [a, h] = loop[i - 1],
        [c, k] = loop[i];
      b.tube([x + a, y + h, v], [x + c, y + k, v], 0.027, 0x29282a);
    }
  }
}

export function ec4Court(b: Build, data: Campus) {
  const { slab, decal } = ringPaving(b, eastGrade);
  const path = (p: number[][]) =>
    slab(
      p.map(([u, v]) => point(u, v)),
      t.path,
      0.038,
    );
  // The narrow path turns behind the annex and joins the lane facing
  // the bus platforms. Leave the landscaping west of the turning point.
  path([
    [28.234, 33.472],
    [30.089, 33.472],
    [30.089, 37.198],
    [34.061, 37.198],
    [34.061, 39.556],
    [33.269, 41.522],
    [27.283, 41.522],
    [28.234, 38.349],
  ]);
  path([
    [41.205, 36.602],
    [42.436, 36.602],
    [42.436, 39.336],
    [41.205, 39.336],
  ]);
  for (const x of [18.963, 27.812, 49.781, 58.71]) {
    const [u, v] = point(x, 1.711),
      y = eastGrade(u, v);
    b.box(u, y! + 0.102, v, 2.986, 0.285, 2.33, 0xa49788, angle);
    b.box(u, y! + 0.26, v, 2.735, 0.047, 2.11, 0x564435, angle);
    data.trees.push([
      u,
      v,
      x < 30 ? 0 : 1,
      x === 49.781 ? 0.43 : 0.391,
      x % 6.28,
      y! + 0.237,
    ]);
  }
  for (const [u, v, type, scale] of [
    [5.478, 35.631, 1, 0.405],
    [17.998, 37.22, 0, 0.562],
    [24.492, 36.493, 1, 0.621],
    [80.735, 23.701, 1, 0.487],
    [80.855, 31.885, 0, 0.349],
  ]) {
    const [x, z] = point(u, v);
    data.trees.push([x, z, type, scale, (x - z) % 6.28]);
  }
  // Standby cabinet in the screened pad at the southwest corner.
  const [x, z] = point(12.833, 35.431);
  const y = eastGrade(x, z);
  b.box(x, y! + 0.037, z, 4.184, 0.334, 3.54, 0x817d76, angle);
  b.box(x, y! + 0.864, z, 3.036, 1.368, 1.438, 0xd1c5a7, angle);
  b.box(x, y! + 1.583, z, 3.109, 0.082, 1.504, 0xebe0bf, angle);
  for (let i = 0; i < 7; i++)
    b.box(
      x - 0.844,
      y! + 0.496 + 0.13 * i,
      z + 0.734,
      0.896,
      0.078,
      0.057,
      0x4d473e,
    );
  b.walls
    .between(y! - 0.624, y! + 1.535)
    .add(point(11.679, 35.43), point(13.968, 35.43), 0.796);
  entranceSign(b);
  chargingBays(b, decal);
}
