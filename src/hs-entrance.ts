import type { Group, MeshStandardMaterial } from "three";
import { Build, textures as t } from "./build.ts";
import { pane, rail, vinyl } from "./door-joinery.ts";

let automatic: MeshStandardMaterial;
function decal(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#faf7ea";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#bc372d";
  g.fillRect(4, 4, w - 8, h - 8);
  g.fillStyle = "#fffaf4";
  g.font = "bold 18px Arial";
  g.textAlign = "center";
  g.fillText("◀  AUTOMATIC  ▶", w / 2, 29, w - 20);
}

// Separate tracks flank each mat. Fixed glass sits 105 mm behind the doors
// so each moving leaf can pass the adjacent stile on its own track.
export function clinicSliders(pivot: Group, door: any) {
  automatic ??= vinyl(192, 44, decal);
  const width = door.width / 2 - 0.003;
  const inside = width - 0.106;
  const leaves: (
    | number
    | Group
    | { width: number; bank: number; depth: number; slide: number }
  )[][] = [];
  for (const side of [-1, 1]) {
    const b = new Build(Infinity);
    for (const edge of [-1, 1]) {
      rail(
        b,
        (edge * (width - 0.053)) / 2,
        1.083,
        0,
        0.053,
        2.118,
        0.057,
        0xdddcd5,
      );
    }
    for (const [y, h] of [
      [0.103, 0.158],
      [2.092, 0.1],
    ]) {
      rail(b, 0, y, 0, inside, h, 0.057, 0xe2e0da);
    }
    b.box((-side * width) / 2, 1.082, 0, 0.005, 2.109, 0.042, 0x363639);
    pane(b, 0, 1.112, 0, inside, 1.86, t.insideGlass);
    // The vinyl faces complete the centre of the break-out rail on
    // each side. Only the metal around that rectangle is extruded.
    const margin = (inside - 0.298) / 2;
    for (const edge of [-1, 1]) {
      rail(
        b,
        (edge * (inside - margin)) / 2,
        1.06,
        0,
        margin,
        0.132,
        0.057,
        0xe2e0da,
      );
      rail(b, 0, 1.06 + edge * 0.05025, 0, 0.298, 0.0315, 0.057, 0xe2e0da);
      pane(
        b,
        0,
        1.06,
        edge * 0.0285,
        0.298,
        0.069,
        automatic,
        0xffffff,
        edge < 0 ? Math.PI : 0,
      );
    }
    const leaf = b.finish();
    leaf.position.x = side * (width / 2 + 0.003);
    pivot.add(leaf);
    leaves.push([
      leaf,
      side,
      { width, bank: 0, depth: 0, slide: width - 0.023 },
    ]);
  }
  return leaves;
}
