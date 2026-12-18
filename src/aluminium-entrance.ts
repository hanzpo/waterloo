import type { Group, MeshStandardMaterial } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures } from "./build.ts";
import {
  exitBar,
  hingedLeaves,
  hinges,
  pane,
  pull,
  rail,
  vinyl,
} from "./door-joinery.ts";

let strip: MeshStandardMaterial, glass: MeshStandardMaterial;

// Continuous frit with two interruption marks in the sight line. Keep one
// texture across all the leaves so the vinyl can join the door batches.
function safetyStrip() {
  return (strip ??= vinyl(512, 64, (g) => {
    g.fillStyle = "#f5f2e9";
    for (let x = 6; x < 510; x += 15) {
      g.fillRect(x, 19, 9, 4);
      g.fillRect(x, 42, 9, 4);
    }
    g.fillRect(0, 27, 512, 11);
    g.fillStyle = "#343231";
    g.fillRect(213, 10, 86, 44);
    g.fillStyle = "#f9c846";
    for (const x of [222, 246, 270]) {
      g.beginPath();
      g.moveTo(x, 45);
      g.lineTo(x + 7, 19);
      g.lineTo(x + 20, 19);
      g.lineTo(x + 13, 45);
      g.fill();
    }
  }));
}

// The aperture is empty in the architectural mesh. The fixed frame ends
// at the outside face and both the pulls and seals sit within its reveal.
export function aluminiumEntrance(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  const finish = d.hardware ?? 0xa9a89f;
  const high = 2.146,
    crown = d.head ?? 2.581;
  const depth = -0.116;
  if (!glass) {
    glass = textures.atrium.clone();
    glass.color.set(0xa4b5b2);
    glass.opacity = 0.315;
    glass.envMapIntensity = 0.836;
    glass.roughness = 0.17;
  }
  const jamb = (d.width - d.clear) * 0.5;
  for (const sign of [-1, 1]) {
    frame.box(
      (sign * (d.width - jamb)) / 2,
      crown / 2,
      -0.096,
      jamb,
      crown,
      0.192,
      finish,
      0,
      0,
      0,
      textures.zinc,
    );
    frame.box(
      (sign * (d.clear - 0.014)) / 2,
      high / 2,
      -0.156,
      0.014,
      high,
      0.021,
      0x393936,
    );
  }
  const lintel = 0.083;
  frame.box(
    0,
    high + lintel / 2,
    -0.096,
    d.clear,
    lintel,
    0.192,
    finish,
    0,
    0,
    0,
    textures.zinc,
  );
  frame.box(
    0,
    0.006,
    -0.096,
    d.clear,
    0.012,
    0.192,
    finish,
    0,
    0,
    0,
    textures.zinc,
  );
  frame.box(
    0,
    crown - 0.022,
    -0.096,
    d.clear,
    0.044,
    0.192,
    finish,
    0,
    0,
    0,
    textures.zinc,
  );
  const rise = crown - 0.044 - high - lintel;
  pane(frame, 0, crown - 0.044 - rise / 2, depth, d.clear, rise, glass);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, { ...d, depth }, (side: number, w: number) => {
    const b = new Build(Infinity);
    const x = -side * w * 0.5,
      clear = w - 0.172;
    for (const sign of [-1, 1])
      rail(
        b,
        x + (sign * (w - 0.086)) / 2,
        1.079,
        0,
        0.086,
        2.116,
        0.049,
        finish,
      );
    for (const [lo, hi] of [
      [0.021, 0.231],
      [0.929, 1.046],
      [2.047, 2.137],
    ])
      rail(b, x, (lo + hi) / 2, 0, clear, hi - lo, 0.049, finish);
    for (const [lo, hi] of [
      [0.231, 0.929],
      [1.046, 2.047],
    ]) {
      for (const s of [-1, 1]) {
        b.box(
          x + (s * (clear - 0.014)) / 2,
          (lo + hi) / 2,
          0,
          0.014,
          hi - lo,
          0.039,
          0x3b3b37,
        );
        b.box(
          x,
          s < 0 ? lo + 0.007 : hi - 0.007,
          0,
          clear - 0.028,
          0.014,
          0.039,
          0x3b3b37,
        );
      }
      pane(b, x, (lo + hi) / 2, 0, clear - 0.028, hi - lo - 0.028, glass);
    }
    pane(b, x, 1.49, 0.002, clear - 0.03, 0.103, safetyStrip());
    pull(b, -side * (w - 0.052), 1.057, 1, 0x666864, 0.394);
    exitBar(b, x, 0.988, w, side);
    hinges(b, side, 1, 0.021, high, 0x72726e);
    return b.finish();
  });
}
