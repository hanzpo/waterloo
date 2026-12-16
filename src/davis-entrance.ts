import type { Group, MeshStandardMaterial } from "three";
import type { Door } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { pane, rail, vinyl } from "./door-joinery.ts";

function automatic(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#f7f5e9";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#ad3028";
  g.fillRect(40, 8, w - 80, h - 16);
  g.beginPath();
  g.moveTo(4, h / 2);
  g.lineTo(36, 6);
  g.lineTo(36, h - 6);
  g.moveTo(w - 4, h / 2);
  g.lineTo(w - 36, 6);
  g.lineTo(w - 36, h - 6);
  g.fill();
  g.fillStyle = "#fff8ee";
  g.textAlign = "center";
  g.font = "bold 21px Arial";
  g.fillText("AUTOMATIC SLIDING DOOR", w / 2, 39, w - 90);
}

// The wheelchair and smoke-free notices share the right moving panel.
// Their proportions and vertical placement come from the Ring Road photo.
function notices(g: CanvasRenderingContext2D) {
  g.fillStyle = "#f4f2e9";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#203f74";
  g.fillRect(4, 4, 120, 120);
  g.fillStyle = g.strokeStyle = "#fffdf4";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(49, 80, 31, 0.27, Math.PI * 1.38);
  g.stroke();
  g.beginPath();
  g.arc(41, 24, 10, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(42, 34);
  g.lineTo(49, 67);
  g.lineTo(80, 67);
  g.lineTo(97, 97);
  g.lineTo(110, 92);
  g.moveTo(46, 49);
  g.lineTo(68, 49);
  g.stroke();
  g.fillRect(1, 141, 54, 91);
  g.fillStyle = "#332e30";
  g.fillRect(12, 169, 24, 5);
  g.fillRect(38, 169, 4, 5);
  g.strokeStyle = "#bd2d29";
  g.lineWidth = 5;
  g.beginPath();
  g.arc(28, 169, 21, 0, Math.PI * 2);
  g.moveTo(12, 153);
  g.lineTo(44, 185);
  g.stroke();
  g.textAlign = "center";
  g.font = "bold 10px Arial";
  g.fillText("SMOKE", 28, 204);
  g.fillText("FREE", 28, 217);
}

let label: MeshStandardMaterial, access: MeshStandardMaterial;
export function davisSliders(pivot: Group, d: Door) {
  label ??= vinyl(256, 60, automatic);
  access ??= vinyl(128, 240, notices);
  const leaves: (
    | number
    | Group
    | { width: number; bank: number; slide: number; depth: number }
  )[][] = [];
  const width = d.width / 2 - 0.003;
  const casing = 0x474443;
  const fixed = new Build(Infinity);
  for (const [bank, depth] of [0, -d.vestibule].entries()) {
    const front = bank ? -1 : 1;
    const facing = bank ? Math.PI : 0;
    for (const side of [-1, 1]) {
      const b = new Build(Infinity);
      const heel = 0.072,
        meeting = 0.091;
      const clear = width - heel - meeting;
      const centre = (side * (meeting - heel)) / 2;
      const stile = (-side * (width - meeting)) / 2;
      rail(b, stile, 1.051, 0, meeting, 2.056, 0.056, casing);
      rail(
        b,
        (side * (width - heel)) / 2,
        1.051,
        0,
        heel,
        2.056,
        0.056,
        casing,
      );
      rail(b, centre, 0.078, 0, clear, 0.11, 0.053, casing);
      rail(b, centre, 0.962, 0, clear, 0.077, 0.052, casing);
      rail(b, centre, 2.031, 0, clear, 0.096, 0.053, casing);
      pane(
        b,
        centre,
        1.058,
        0,
        clear,
        1.85,
        bank ? t.insideGlass : t.atrium,
        0x9a9b94,
      );
      // Rubber meeting seal and lock cylinder below the break-out rail.
      b.box(
        -side * (width / 2 - 0.001),
        1.051,
        0,
        0.006,
        2.051,
        0.037,
        0x171719,
      );
      if (side === -1)
        b.pole(
          stile,
          0.833,
          0,
          0.031,
          0.071,
          0xc3beb2,
          0,
          Math.PI / 2,
          0,
          t.zinc,
        );
      pane(b, 0, 1.362, front * 0.006, 0.289, 0.066, label, 0xffffff, facing);
      if (side === 1 && !bank)
        pane(b, -side * 0.35, 1.238, front * 0.007, 0.277, 0.519, access);
      pane(
        fixed,
        side * 2.052,
        0.962,
        depth - front * 0.048,
        0.222,
        0.048,
        label,
        0xffffff,
        facing,
      );
      const group = b.finish();
      group.position.set(side * (width / 2 + 0.003), 0, depth);
      pivot.add(group);
      leaves.push([group, side, { width, bank, slide: 1.302, depth }]);
    }
  }
  pivot.add(fixed.finish());
  return leaves;
}
