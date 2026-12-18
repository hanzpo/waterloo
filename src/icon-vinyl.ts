import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial, PlaneGeometry } from "three";
import { canvas } from "./build.ts";

let finish: MeshStandardMaterial;
const leaves = new Map<number, PlaneGeometry>();

function label(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  height: number,
  width: number,
  colour = "#f9f8ef",
) {
  g.font = "bold " + height + "px Arial";
  g.fillStyle = colour;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y, width);
}

// The original clinic panels have a row of round photographs and a pale
// arch on the right. Use drawings on the actual glass in those positions.
function clinic(g: CanvasRenderingContext2D, right: boolean) {
  label(g, "330 PHILLIP ST    •    06", 128, 18, 9, 116);
  g.fillStyle = "#d4dcdbdc";
  g.beginPath();
  g.moveTo(0, 87);
  if (right) g.bezierCurveTo(49, 31, 166, 15, 256, 58);
  else g.bezierCurveTo(66, 131, 174, 32, 256, 77);
  g.lineTo(256, 143);
  g.lineTo(0, 143);
  g.fill();
  const badges = right
    ? ([
        [48, 95, 28, "#865377"],
        [124, 79, 37, "#416777"],
        [197, 91, 29, "#967241"],
      ] satisfies [number, number, number, string][])
    : ([
        [45, 59, 28, "#a64b4d"],
        [120, 69, 33, "#516d83"],
        [190, 62, 26, "#737841"],
      ] satisfies [number, number, number, string][]);
  for (const [i, [x, y, radius, colour]] of badges.entries()) {
    g.save();
    g.translate(x, y);
    g.scale(radius / 28, radius / 28);
    g.fillStyle = colour;
    g.strokeStyle = "#fcf7ec";
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 28, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
    g.lineWidth = 2;
    if ((i === 1) === right) {
      g.stroke(
        new Path2D(
          "M-17 -2 Q0 9 17 -2 Q0 24 -17 -2 M-9 -10 L-9 -3 M9 -10 L9 -3",
        ),
      );
    } else {
      g.stroke(
        new Path2D(
          "M0 -12 C-20 -20 -15 -4 -11 3 Q-5 24 -3 8 Q0 -3 3 8 Q5 24 11 3 C15 -4 20 -20 0 -12Z",
        ),
      );
      g.fillStyle = "#faf8ee";
      g.fill(
        new Path2D(
          "M12 -21 L13 -16 L19 -15 L13 -14 L12 -9 L11 -14 L5 -15 L11 -16Z",
        ),
      );
    }
    g.restore();
  }
  label(
    g,
    right ? "F A M I L Y     D E N T I S T R Y" : "I C O N     D E N T A L",
    128,
    129,
    11,
    209,
    "#39434c",
  );
}

function print(g: CanvasRenderingContext2D) {
  for (const i of [0, 1]) {
    g.save();
    g.translate(i * 256, 0);
    g.fillStyle = "#2e404e77";
    g.fillRect(0, 0, 256, 160);
    clinic(g, i === 1);
    // Unit 2 still has its old tea-house fascia and a mostly bare window.
    g.translate(0, 160);
    g.fillStyle = "#47545c91";
    g.fillRect(0, 0, 256, 160);
    g.fillStyle = "#c3cdcbd8";
    g.fillRect(0, 102, 256, 58);
    for (let x = 0; x < 256; x += 5) g.fillRect(x, 98, 2, 2);
    if (i) {
      g.fillStyle = "#e6dfc6";
      g.fillRect(15, 43, 51, 35);
      label(g, "UNIT  2", 40, 54, 8, 43, "#932c28");
      label(g, "330 PHILLIP", 40, 66, 6, 44, "#313439");
    }
    g.restore();
    g.fillStyle = "#81919a5c";
    g.fillRect(i * 128, 320, 128, 192);
    const services = i
      ? [
          "INVISALIGN & BRACES",
          "EMERGENCY",
          "LASER DENTISTRY",
          "DIGITAL DENTISTRY",
        ]
      : [
          "IMPLANTS & CROWNS",
          "CLEANING & HYGIENE",
          "WISDOM TEETH",
          "COSMETIC DENTISTRY",
        ];
    services.forEach((service, j) =>
      label(g, service, i * 128 + 64, 366 + 11 * j, 7, 104),
    );
  }
  g.fillStyle = "#51627188";
  g.fillRect(256, 320, 256, 192);
  g.fillStyle = "#aec0c258";
  g.fillRect(256, 402, 256, 110);
  g.fillStyle = "#ece5d6";
  g.fillRect(422, 370, 51, 37);
  label(g, "AVAILABLE", 447, 382, 8, 44, "#762727");
  label(g, "330 PHILLIP", 447, 395, 6, 42, "#2c3438");
}

// One sheet for the premises around the arch. The upper two rows are
// fixed lights. The lower row includes the two moving leaves of Unit 6.
export function iconVinyl() {
  if (!finish) {
    const map = canvas(512, 512, print);
    map.flipY = false;
    map.userData.sharedCampus = true;
    finish = new MeshStandardMaterial({
      name: "ICON vinyl",
      map,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      roughness: 0.21,
      metalness: 0.19,
      envMapIntensity: 0.72,
    });
    finish.forceSinglePass = true;
  }
  return finish;
}
export function clinicLeaf(
  b: Build,
  side: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!leaves.has(side)) {
    const plane = new PlaneGeometry();
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((side === 1 ? 128 : 0) + 2 + 124 * uv.getX(i)) / 512,
        (510 - 188 * uv.getY(i)) / 512,
      );
    leaves.set(side, plane);
  }
  b.shape(leaves.get(side)!, x, y, 0, w, h, 1, 0xffffff, 0, 0, 0, iconVinyl());
  return true;
}
