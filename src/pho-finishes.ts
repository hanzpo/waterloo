import type { LocalFinish } from "./rho-own.ts";
import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide } from "three";
import { canvas } from "./build.ts";
import { pen, circle } from "./shop-panel.ts";

// The tree and pendant shades have their own UVs. Four clusters share a
// sheet, so a bloom has distinct scallops even when the player is beside it.
function blossom(g: CanvasRenderingContext2D) {
  const open =
    "M0 1 Q-19 -9 -16 -25 Q-15 -40 -2 -34 L1 -31 Q10 -40 15 -31 C23 -19 11 -7 0 1Z";
  const vein = "M1 0 Q-2 -11 -1 -22 M0 -1 Q-7 -14 -10 -19 M0 -1 Q7 -12 10 -18";
  const petals = [
    ["#be5365", "#ffb4ac", "#fff2da"],
    ["#cc6269", "#ffd3ca", "#fffaf3"],
    ["#a84461", "#fc96b3", "#ffe4ec"],
    ["#c87379", "#fff0d7", "#fffdf6"],
  ];
  function flower(x: number, y: number, r: number, a: number, i: number) {
    const [centre, fold, rim] = petals[i % 4];
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(r / 35, r / 35);
    const colour = g.createRadialGradient(0, -3, 2, 0, -1, 36);
    colour.addColorStop(0, centre);
    colour.addColorStop(0.63, fold);
    colour.addColorStop(1, rim);
    for (const angle of [1.17, 1.31, 1.22, 1.313, 1.265]) {
      g.rotate(angle);
      pen(g, colour, open);
      pen(g, centre + "46", vein, 0.83);
    }
    for (let n = 0; n < 7; n++) {
      g.rotate(0.913);
      pen(g, "#fff1be", "M0 -1 L3 -9", 1.4);
      circle(g, 3, -9, 2, "#c98e36");
    }
    g.restore();
  }
  for (let k = 0; k < 4; k++) {
    g.save();
    g.translate((k % 2) * 256 + 128, Math.floor(k / 2) * 256 + 128);
    g.rotate(k * 1.597);
    pen(
      g,
      "#71342f",
      "M-64 77 Q15 -3 48 -83 M-31 23 Q-45 -9 -58 -68 M-10 28 Q36 16 89 43",
      4,
    );
    for (const [i, [x, y, r]] of [
      [-37, 56, 45],
      [43, -63, 41],
      [-48, -44, 49],
      [54, 29, 54],
      [4, 80, 26],
      [5, -4, 48],
      [44, -15, 23],
      [-73, 10, 28],
      [-9, -78, 28],
      [-12, 34, 27],
    ].entries())
      flower(x, y, r, 1.314 * i + 0.348 * k, k + i);
    g.restore();
  }
}
export function finishPho(
  o: SceneMesh,
  name: string,
  finish: LocalFinish,
  textures: Record<string, MeshStandardMaterial>,
) {
  if (name === "Cherry sprays") {
    const m = o.material;
    m.map = canvas(512, 512, blossom);
    m.alphaTest = 0.286;
    m.alphaToCoverage = true;
    m.color.set(0xfff7f5);
    m.emissive.set(0x3c2420);
    m.side = DoubleSide;
  }
  if (name === "Braided seagrass") {
    o.material.map = canvas(4, 4, (g) => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 4, 4);
    });
    o.material.side = DoubleSide;
    finish(o.material, "phoSilk");
  }
  if (name === "Coral split block") {
    o.material = textures.quartz.clone();
    o.material.color.setRGB(1.486, 0.796, 0.535);
    o.material.normalScale.setScalar(0.482);
  }
  const details = {
    "Pierced anthracite sheet": "phoSheet",
    "Diamond cork": "phoCork",
    "Washed oak plank": "phoLaminate",
    "Limestone warm grey": "phoSlabs",
    "Cut limestone film": "phoFilm",
  } as const;
  if (name in details)
    finish(o.material, details[name as keyof typeof details]);
}
