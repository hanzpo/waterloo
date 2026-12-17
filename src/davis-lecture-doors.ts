import type { Group, MeshStandardMaterial } from "three";
import type { DoorWith } from "./types.ts";
import { rotundaDoor } from "./davis-rotunda-doors.ts";
import { Build, PI, textures as t } from "./build.ts";
import {
  hingedLeaves,
  hinges,
  pull,
  exitBar,
  rail,
  pane,
  vinyl,
} from "./door-joinery.ts";

const dark = 0x131e2c,
  returnRed = 0x8e2732,
  aluminium = 0xadaba6;
let lettering: MeshStandardMaterial;
function notice() {
  return (lettering ??= vinyl(256, 104, (g, w, h) => {
    g.fillStyle = "#fff6e9";
    g.textAlign = "center";
    g.font = "bold 26px Arial";
    g.fillText("PLEASE", w / 2, 28);
    g.font = "bold 24px Arial";
    g.fillText("KEEP DOOR", w / 2, 60);
    g.fillText("CLOSED", w / 2, 90);
  }));
}

// Looking from the board, a short red-lined passage turns away from
// the projector window. The two dark steel pairs open toward the gallery.
export function theatreDoors(
  pivot: Group,
  d: DoorWith<"clear" | "swing" | "name">,
) {
  if (d.rotunda) return rotundaDoor(pivot, d);
  const tint = d.entry ? dark : returnRed;
  const metal = new Build(Infinity);
  const jamb = (d.width - d.clear) / 2;
  const flip = d.swing;
  for (const side of [-1, 1]) {
    rail(
      metal,
      (side * (d.clear + jamb)) / 2,
      1.066,
      0,
      jamb,
      2.132,
      0.163,
      tint,
    );
    metal.box(
      (side * (d.clear - 0.015)) / 2,
      1.061,
      -flip * 0.044,
      0.015,
      2.122,
      0.037,
      0x101719,
    );
  }
  metal.box(0, 2.166, 0, d.width, 0.068, 0.165, tint);
  metal.box(0, 0.006, 0, d.clear, 0.01, 0.172, aluminium, 0, 0, 0, t.zinc);
  metal.box(0, 2.557, 0, d.width, 0.714, 0.153, d.entry ? 0x183a58 : returnRed);
  if (d.entry) {
    const face = flip === 1 ? 0 : PI;
    metal.box(0, 2.385, flip * 0.104, 0.667, 0.19, 0.047, 0x15191f);
    metal.sign(0, 2.385, flip * 0.131, 0.648, 0.174, face, d.name, "#15191f");
  }
  pivot.add(metal.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const x = (-side * w) / 2;
    const latch = -side * (w - 0.089);
    leaf.box(x, 1.07, 0, w, 2.112, 0.047, 0x324c68, 0, 0, 0, t.painted);
    leaf.box(
      x,
      0.12,
      -flip * 0.025,
      w - 0.027,
      0.181,
      0.006,
      0x56595a,
      0,
      0,
      0,
      t.zinc,
    );
    leaf.box(
      latch,
      1.069,
      flip * 0.026,
      0.081,
      0.447,
      0.008,
      0xabb1ae,
      0,
      0,
      0,
      t.zinc,
    );
    if (d.entry)
      pane(
        leaf,
        x,
        1.512,
        flip * 0.028,
        0.261,
        0.11,
        notice(),
        0xeae5db,
        flip === 1 ? 0 : PI,
      );
    pull(leaf, latch, 1.069, flip, aluminium, 0.345);
    exitBar(leaf, x, 1.026, w, side, -flip);
    hinges(leaf, side, flip, 0.014, 2.126, aluminium);
    leaf.box(
      -side * 0.213,
      2.047,
      -flip * 0.055,
      0.262,
      0.069,
      0.077,
      0x26292a,
    );
    pane(
      leaf,
      x,
      1.548,
      -flip * 0.028,
      0.25,
      0.105,
      notice(),
      0xe0ded8,
      flip === 1 ? PI : 0,
    );
    return leaf.finish();
  });
}
