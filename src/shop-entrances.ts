import type { Group, MeshStandardMaterial } from "three";
import type { DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import { Build, textures as t } from "./build.ts";
import { officeLeaf } from "./wcri-letters.ts";
import { clinicLeaf } from "./icon-vinyl.ts";
import { phillipLeaf } from "./phillip-glass.ts";
import { hingedLeaves, pane, rail, vinyl } from "./door-joinery.ts";

const bearing = 0.025;
let notice: MeshStandardMaterial,
  lazeez: MeshStandardMaterial,
  teashop: MeshStandardMaterial;

// Small paper cards stay legible without a stack of thin backing plates.
// Opening hours and other details that vary are suggested with short rules.
function placard(b: Build, x: number, shop: string, w: number) {
  if (shop === "SD") {
    teashop ??= vinyl(160, 144, (g) => {
      g.strokeStyle = "#eae6ce";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(80, 5);
      g.lineTo(151, 119);
      g.lineTo(9, 119);
      g.closePath();
      g.stroke();
      g.fillStyle = "#eae6ce";
      g.font = "italic 21px Georgia";
      g.textAlign = "center";
      g.fillText("sweet", 80, 79);
      g.fillText("dreams", 80, 102);
    });
    pane(b, x, 1.49, 0.007, 0.28, 0.252, teashop);
    return;
  }
  notice ??= vinyl(80, 96, (g) => {
    g.fillStyle = "#ede8d1";
    g.fillRect(0, 0, 80, 96);
    g.fillStyle = "#b32c23";
    g.fillRect(6, 12, 68, 10);
    g.fillStyle = "#383733";
    for (const y of [34, 45, 56, 67, 78]) {
      g.fillRect(10, y, 29, 4);
      g.fillRect(51, y, 19, 4);
    }
  });
  pane(b, x, 1.616, 0.007, 0.217, 0.26, notice);
  if (shop !== "LZ") return;
  lazeez ??= vinyl(320, 288, (g) => {
    g.fillStyle = "#e7e4cc";
    g.fillRect(0, 0, 320, 288);
    g.textAlign = "center";
    g.fillStyle = "#bc2920";
    g.font = "bold italic 84px Arial";
    g.fillText("Lazeez", 160, 108, 289);
    g.fillStyle = "#d7dec7";
    g.fillRect(4, 132, 312, 57);
    g.fillStyle = "#302f27";
    g.font = "bold 39px Arial";
    g.fillText("SHAWARMA", 160, 174, 285);
    g.fillStyle = "#a6211c";
    g.fillRect(19, 199, 282, 21);
    g.fillStyle = "#668540";
    g.fillRect(19, 229, 282, 21);
  });
  pane(b, x, 0.794, 0.007, w - 0.186, 0.772, lazeez);
}

// Keep the far end of the push bar short of the hinge. A low backing
// plate bridges from the stile to the first bracket, clear of the jamb.
function fittings(b: Build, x: number, side: number, w: number) {
  const latch = x - side * (w / 2 - 0.047);
  const hinge = x + side * (w / 2 - 0.213);
  const bar = (hinge + latch) / 2;
  function part(
    u: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    colour: number,
  ) {
    b.box(u, y, z, width, height, depth, colour, 0, 0, 0, t.zinc);
  }
  for (const y of [0.896, 1.307])
    part(latch, y, 0.063, 0.031, 0.031, 0.079, 0x938e84);
  part(latch, 1.1015, 0.117, 0.032, 0.441, 0.032, 0xc3bcb0);
  part(x + side * (w / 2 - 0.16), 1.072, -0.015, 0.168, 0.126, 0.019, 0x524e49);
  for (const u of [hinge, latch])
    part(u, 1.072, -0.041, 0.054, 0.116, 0.045, 0x665e58);
  part(bar, 1.072, -0.076, w - 0.212, 0.069, 0.03, 0x524e49);
  part(bar, 1.072, -0.099, w - 0.318, 0.05, 0.019, 0xbdb9b1);
}

export function shopEntrance(
  pivot: Group,
  d: DoorWith<"building">,
  glass: MeshStandardMaterial,
) {
  if (d.building === "wcri-office")
    return officeLeaf(pivot, need(d, "clear"), glass);
  const frame = new Build(Infinity);
  const colour = d.finish ?? (d.building === "WF" ? 0x504943 : 0x292825);
  const head = d.head ?? 2.461;
  // The pavilion's left mullion projects 111 mm into the cutout.
  const left = d.building === "PH" ? 0.119 : 0.035;
  const right = 0.035;
  const shift = (left - right) / 2;
  const half = d.width / 2;
  for (const side of [-1, 1]) {
    const reveal = side < 0 ? left : right;
    const width = reveal + 0.051;
    rail(
      frame,
      side * (half - reveal + width / 2),
      head / 2,
      0,
      width,
      head,
      0.232,
      colour,
    );
  }
  rail(frame, 0, head + 0.061, 0, d.width + 0.102, 0.122, 0.232, colour);
  pivot.add(frame.finish());

  // Set the hinge inside the stile. Its corner sweeps a 35 mm radius in
  // either direction. Keep the meeting line at the centre of the opening.
  const profile = { clear: d.width - left - right - 0.071, meeting: -shift };
  const leaves = hingedLeaves(
    pivot,
    d,
    profile,
    (side: number, width: number) => {
      const w = width + (d.single ? 2 : 1) * bearing;
      const leaf = new Build(Infinity);
      const x = side * (bearing - w / 2);
      const clear = w - 2 * 0.076;
      const foot = d.head ? 0.126 : 0.278,
        top = head - 0.117,
        base = 0.016,
        high = head - 0.006;
      for (const s of [-1, 1])
        rail(
          leaf,
          x + (s * (w - 0.076)) / 2,
          (base + high) / 2,
          0,
          0.076,
          high - base,
          0.049,
          colour,
        );
      rail(leaf, x, (base + foot) / 2, 0, clear, foot - base, 0.049, colour);
      rail(leaf, x, (high + top) / 2, 0, clear, high - top, 0.049, colour);
      const lightY = (top + foot) / 2;
      const printed =
        d.building === "icon-dental"
          ? clinicLeaf(leaf, side, x, lightY, clear, top - foot)
          : side === 1 &&
            phillipLeaf(leaf, d.building, x, lightY, clear, top - foot);
      if (!printed) pane(leaf, x, lightY, 0, clear, top - foot, glass);
      fittings(leaf, x, side, w);
      if (!printed && (!d.head || side === 1)) placard(leaf, x, d.building, w);
      return leaf.finish();
    },
  );
  for (const [leaf] of leaves) leaf.position.x += shift;
  return leaves;
}
