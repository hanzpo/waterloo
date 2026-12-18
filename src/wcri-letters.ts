import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { DoubleSide, MeshStandardMaterial, PlaneGeometry } from "three";
import { Build, canvas } from "./build.ts";
import {
  exitBar,
  hinges,
  hingedLeaves,
  pane,
  pull,
  rail,
} from "./door-joinery.ts";

// The lettering is part of the same pane as its clear surround. The last
// 80 pixels hold the four hood numbers and upper Clayfield nameplates.
function room(g: CanvasRenderingContext2D, n: number, name: string) {
  g.fillStyle = "#172821be";
  g.fillRect(0, 0, 128, 108);
  g.fillStyle = "#c33120";
  g.save();
  g.scale(2.58, 1);
  g.font = "bold 9px Georgia";
  g.fillText(name, 24.81, 11, 43);
  g.font = "bold 16px Arial";
  g.fillText(String(n), 37.83, 24, 13);
  g.restore();
  g.fillStyle = "#d9debfef";
  g.fillRect(66, 36, 46, 9);
  g.fillStyle = "#4a655c";
  g.fillRect(69, 40, 39, 1);
  g.fillRect(69, 43, 27, 1);
}
function rules(g: CanvasRenderingContext2D) {
  g.fillStyle = "#f0eee5";
  g.fillRect(71, 16, 36, 33);
  g.strokeStyle = "#98251d";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(89, 29, 10, 0, 2 * Math.PI);
  g.moveTo(82, 22);
  g.lineTo(96, 36);
  g.stroke();
  g.fillStyle = "#272b29";
  g.fillRect(82, 30, 13, 1);
  g.fillRect(79, 43, 20, 1);
}
function marks(g: CanvasRenderingContext2D) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const [row, name] of ["KERSHAW", "CARVER", "CLAYFIELD"].entries()) {
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(128 * i, 108 * row);
      room(g, i + 1, name);
      g.restore();
    }
  }
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(128 * i, 324);
    g.fillStyle = i === 0 || i === 3 ? "#333f4578" : "#4d605a61";
    g.fillRect(0, 0, 128, 108);
    if (i === 0) {
      g.fillStyle = "#772323";
      g.fillRect(5, 25, 118, 31);
      g.fillStyle = "#ecebdc";
      g.fillRect(8, 26, 112, 29);
      g.fillStyle = "#242c30";
      g.translate(64, 0);
      g.scale(2.46, 1);
      g.font = "bold 16px Arial";
      g.fillText("A1", 0, 36);
      g.font = "bold 8px Arial";
      g.fillText("SOUTH", 0, 48);
    } else if (i === 2) {
      g.fillStyle = "#427432";
      g.fillRect(40, 54, 45, 36);
      g.fillStyle = "#fffdf8";
      g.font = "bold 11px Arial";
      g.fillText("WCRI", 62, 70);
      g.fillRect(48, 79, 29, 2);
    } else {
      // Keep the small circular symbol round on both the short upper
      // light of a street door and the full height garden sidelight.
      g.translate(0, i === 3 ? 19 : 7);
      g.scale(1, i === 3 ? 0.419 : 0.774);
      rules(g);
    }
    g.restore();
    g.fillStyle = "#f0eee4";
    g.fillRect(i * 128, 432, 128, 80);
    g.fillStyle = "#1f282c";
    g.font = "bold 32px Arial";
    g.fillText("A" + (i + 1), i * 128 + 64, 453, 118);
    g.font = "bold 22px Arial";
    g.fillText("CLAYFIELD " + (i + 1), i * 128 + 64, 493, 117);
  }
}

let letters: MeshStandardMaterial;
export function wcriLetters() {
  if (!letters) {
    const map = canvas(512, 512, marks);
    map.flipY = false;
    map.userData.sharedCampus = true;
    letters = new MeshStandardMaterial({
      name: "WCRI legends",
      map,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      roughness: 0.14,
      metalness: 0.3,
      envMapIntensity: 0.8,
    });
    letters.forceSinglePass = true;
  }
  return letters;
}

// The two entrances to the office are independent. Both pivot at the
// outside stile, with separate lower lights below a broad push rail.
export function officeLeaf(
  pivot: Group,
  d: DoorWith<"clear">,
  glass: MeshStandardMaterial,
) {
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    const width = w + 0.035,
      x = (-side * w) / 2,
      colour = 0x907e77,
      light = width - 0.172;
    for (const dir of [-1, 1])
      rail(
        b,
        x + (dir * (width - 0.086)) / 2,
        1.065,
        0,
        0.086,
        2.104,
        0.052,
        colour,
      );
    for (const [a, z] of [
      [0.013, 0.248],
      [0.904, 1.132],
      [2.038, 2.117],
    ])
      rail(b, x, (a + z) / 2, 0, light, z - a, 0.052, colour);
    pane(b, x, 0.576, 0, light, 0.656, glass);
    const top = new PlaneGeometry();
    const uv = top.attributes.uv;
    const offset = side === 1 ? 256 : 128;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (offset + 2 + 124 * uv.getX(i)) / 512,
        (430 - 104 * uv.getY(i)) / 512,
      );
    b.shape(
      top,
      x,
      1.585,
      0,
      light,
      0.906,
      1,
      0xffffff,
      0,
      0,
      0,
      wcriLetters(),
    );
    pull(b, x - side * (width / 2 - 0.061), 1.064, 1, 0x484645, 0.235);
    hinges(b, side, 1, 0.013, 2.117, 0x554f49);
    exitBar(b, x, 1.021, width, side);
    return b.finish();
  });
}
