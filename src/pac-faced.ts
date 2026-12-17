import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { canvas } from "./build.ts";

// Closed rooms use only an opaque face on the continuous wall. The
// clerestory, frames, labels and hardware share one printed sheet.
const rooms = [
  "1054",
  "1819",
  "1904",
  "1058A",
  "1058B",
  "1906",
  "1907",
  "3901",
  "3902",
  "2101A",
  "window",
  "pair",
];
let material: MeshStandardMaterial;

function finish() {
  const map = canvas(768, 1024, (g) => {
    for (const [i, room] of rooms.entries()) {
      g.save();
      g.translate((i % 4) * 192, Math.floor(i / 4) * 340);
      const rect = (
        x: number,
        y: number,
        w: number,
        h: number,
        colour: string | CanvasGradient,
      ) => {
        g.fillStyle = colour;
        g.fillRect(x, y, w, h);
      };
      rect(0, 0, 192, 340, "#242324");
      if (room === "window") {
        const day = g.createLinearGradient(0, 0, 90, 340);
        day.addColorStop(0, "#8a9caa");
        day.addColorStop(0.39, "#a0b0b9");
        day.addColorStop(1, "#7a8996");
        rect(15, 15, 162, 306, day);
        rect(10, 90, 172, 10, "#252324");
        rect(5, 321, 182, 12, "#b5b2a7");
      } else if (room === "pair") {
        for (const x of [6, 98]) {
          rect(x, 12, 88, 322, "#333336");
          rect(x + 5, 182, 78, 9, "#c2bdb2");
          rect(x + 4, 191, 80, 3, "#736d67");
          rect(x + 2, 306, 84, 24, "#454344");
        }
      } else {
        rect(11, 12, 170, 322, "#454445");
        rect(14, 297, 164, 32, "#afafa8");
        rect(134, 167, 21, 25, "#7a766d");
        rect(118, 177, 28, 6, "#dad6cd");
        if (room === "2101A") {
          rect(22, 23, 148, 129, "#2b2b2e");
          rect(27, 28, 138, 119, "#8795a2");
        }
        const y = room === "2101A" ? 166 : 84;
        rect(58, y, 76, 25, "#1c1c1e");
        g.font = "bold 15px Arial";
        g.textAlign = "center";
        g.fillStyle = "#fffef5";
        g.fillText(room, 96, y + 18);
      }
      g.restore();
    }
  });
  return new MeshStandardMaterial({
    map,
    roughness: 0.56,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
}

export function sealedPanel(
  b: Build,
  u: number,
  v: number,
  base: number,
  angle: number,
  id: string,
  w: number,
  height: number,
  depth = 0.0665,
) {
  const i = rooms.indexOf(id);
  const l = ((i % 4) * 192 + 2) / 768,
    r = l + 188 / 768;
  const t = 1 - (Math.floor(i / 4) * 340 + 2) / 1024,
    d = t - 336 / 1024;
  const dx = Math.sin(angle),
    dz = Math.cos(angle);
  const point = (side: number, y: number): [number, number, number] => [
    u + ((side * w) / 2) * dz + depth * dx,
    base + y,
    v - ((side * w) / 2) * dx + depth * dz,
  ];
  material ??= finish();
  b.face(
    [point(-1, 0), point(1, 0), point(1, height), point(-1, height)],
    material,
    [
      [l, d],
      [r, d],
      [r, t],
      [l, t],
    ],
  );
}
