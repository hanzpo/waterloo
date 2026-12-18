import type { MeshStandardMaterial, Group } from "three";
import type { DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import { Build, textures as t } from "./build.ts";
import { exitBar, hingedLeaves, hinges, pull, rail } from "./door-joinery.ts";
import {
  panelSection,
  flushPanel,
  maple,
  fullLight,
  insetFrame,
  panicPair,
} from "./door-panels.ts";
import { visionGlass } from "./vision-glass.ts";

const aluminium = 0xc8c7bf;
const charcoal = 0x44494d;
let exterior: MeshStandardMaterial;

// The Flex doors have dark narrow stiles, a clear fanlight and removable
// centre mullion. The lounge and dentist use pale enamel. Separate the
// full-height glazing in these bays from the divided 0502 corridor lights.
function lowerEntrance(pivot: Group, d: DoorWith<"clear" | "name">) {
  const flex = d.name === "0131";
  const health = d.name.startsWith("0132");
  const clinic = d.name === "0108";
  const colour = flex || health ? 0x242425 : 0xe3e2dd;
  const glass = t.insideGlass;
  const high = 2.134;
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    high,
    colour,
    glass,
    crown: 2.593,
    backing: clinic ? colour : undefined,
    sidelights: d.name === "0132 north",
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w) => {
    const b = fullLight(side, w, high, {
      colour,
      glass,
      stile: flex ? 0.082 : health ? 0.059 : 0.101,
      foot: flex ? 0.127 : 0.191,
      top: 0.09,
    });
    panicPair(b, w, side);
    if (flex || health) {
      const z = 0.063;
      rail(b, -side * 0.226, high - 0.069, z, 0.295, 0.064, 0.056, 0x555552);
      b.box(
        -side * 0.365,
        high - 0.018,
        z + 0.026,
        0.146,
        0.018,
        0.018,
        0x383835,
      );
    }
    return b.finish();
  });
}

const stairLight = panelSection(0.635, 0.811, 0.543, 0.884);
const studyLight = panelSection(0.524, 0.812, 0.505, 0.873);

// The doorway body ends at the soffit of the masonry lintel. Keep the
// glazing recessed in the leaf and the backing out of the vision panel.
function upperEntrance(pivot: Group, d: DoorWith<"clear" | "name" | "swing">) {
  const stair = ["1519", "2508", "3505"].includes(d.name);
  const room =
    /^213[2-6]$/.test(d.name) ||
    ["3221", "3223", "3229", "3231", "3233"].includes(d.name);
  const club = d.name === "2139";
  const high = 2.121,
    colour =
      d.name === "3202"
        ? 0xa8a79e
        : room
          ? 0x444543
          : stair
            ? 0x777973
            : 0x636563;
  const frame = new Build(Infinity);
  insetFrame(frame, d, { high, crown: 2.206, colour });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const x = -side * w * 0.5;
    const latch = -side * (w - 0.074);
    const face = d.swing;
    const b = new Build(Infinity);
    if (d.name === "3202") {
      const glass = fullLight(side, w, high, {
        colour,
        glass: t.insideGlass,
        stile: 0.062,
        foot: 0.103,
        top: 0.077,
      });
      hinges(glass, side, face, 0.01, high, aluminium);
      for (const k of [-1, 1]) {
        glass.box(latch, 1.048, 0.03 * k, 0.054, 0.267, 0.026, 0x272725);
        glass.box(latch, 1.138, 0.046 * k, 0.032, 0.009, 0.006, 0xbd3e37);
        glass.box(
          latch + side * 0.048,
          1.006,
          0.082 * k,
          0.127,
          0.024,
          0.029,
          aluminium,
        );
        glass.box(latch, 1.006, 0.054 * k, 0.026, 0.026, 0.053, aluminium);
      }
      return glass.finish();
    }
    if (room || stair || club) {
      flushPanel(
        b,
        side,
        w,
        0.013,
        high - 0.005,
        stair ? stairLight : studyLight,
        room ? 0xd6ae87 : stair ? 0xad8668 : 0xd3ae81,
        maple(),
        0x695849,
      );
    } else {
      // The return opposite the blue lounge chairs is a pale solid
      // double leaf in the university's room photographs.
      b.box(x, high / 2 + 0.004, 0, w, high - 0.018, 0.046, 0xe6e5df);
    }
    hinges(b, side, face, 0.012, high, aluminium);
    for (const k of [-1, 1]) {
      b.box(
        x,
        0.115,
        0.026 * k,
        w - 0.014,
        0.192,
        0.006,
        0xb9b8b3,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        latch,
        1.01,
        0.03 * k,
        0.058,
        0.185,
        0.012,
        aluminium,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(latch, 1.008, 0.055 * k, 0.031, 0.033, 0.054, 0x888980);
      b.box(
        latch + side * 0.057,
        1.008,
        0.086 * k,
        0.143,
        0.024,
        0.029,
        0xbabbb5,
        0,
        0,
        0,
        t.zinc,
      );
    }
    if (!room) {
      b.box(
        -side * 0.192,
        high - 0.051,
        0.051 * face,
        0.289,
        0.073,
        0.059,
        0x797a76,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        -side * 0.355,
        high - 0.013,
        0.087 * face,
        0.213,
        0.017,
        0.026,
        0x474845,
      );
    }
    return b.finish();
  });
}

export function studentEntrance(pivot: Group, d: DoorWith<"clear">) {
  if (d.internal && (d.name === "1519" || (d.y > 3 && d.name !== "Red South")))
    return upperEntrance(pivot, need(d, "name", "swing"));
  if (d.y < -1 && d.internal && d.name?.startsWith("01"))
    return lowerEntrance(pivot, need(d, "name"));
  const mpr = d.internal && !d.name;
  const bike = d.y < -1.73;
  const old =
    bike ||
    d.y < 0 ||
    d.name?.startsWith("1510") ||
    d.name === "Red South" ||
    d.name === "Bomber patio" ||
    d.name === "1124";
  const colour = bike ? 0xe0e1db : old ? aluminium : charcoal;
  const glass = d.internal
    ? t.insideGlass
    : (exterior ??= visionGlass(t.atrium, "Science vision"));
  const high = mpr ? 2.191 : bike ? 2.139 : 2.188;
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    high,
    colour,
    glass,
    crown: bike ? 2.224 : d.y < 0 ? 2.641 : 2.596,
    backing: mpr || bike ? colour : undefined,
    sidelights: d.name === "1510",
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number, bank: number) => {
    const x = -side * w * 0.5;
    const stile = mpr ? 0.184 : bike ? 0.121 : old ? 0.081 : 0.064;
    const b = fullLight(side, w, high, {
      colour,
      glass,
      stile,
      top: mpr || bike ? 0.135 : 0.083,
      foot: mpr || bike ? 0.274 : 0.161,
      label: d.assist && side === -1 && bank === 0,
    });
    if (mpr || bike || old)
      rail(
        b,
        x,
        1.013,
        0,
        w - 2 * stile,
        mpr || bike ? 0.192 : 0.074,
        0.054,
        colour,
      );
    hinges(b, side, 1, 0.02, high, aluminium);
    exitBar(b, x, 1.014, w, side);
    if (mpr) {
      const latch = -side * (w - 0.067);
      rail(b, latch, 1.005, 0.033, 0.07, 0.261, 0.02, aluminium);
      b.pole(latch, 1.035, 0.045, 0.033, 0.013, 0x383a3c, 0, Math.PI / 2);
      b.box(latch, 0.946, 0.071, 0.043, 0.043, 0.072, aluminium);
      rail(
        b,
        latch + side * 0.061,
        0.946,
        0.107,
        0.151,
        0.025,
        0.032,
        aluminium,
      );
      rail(
        b,
        -side * 0.186,
        high - 0.054,
        0.061,
        0.315,
        0.091,
        0.067,
        aluminium,
      );
      rail(
        b,
        -side * 0.403,
        high - 0.019,
        0.068,
        0.193,
        0.018,
        0.025,
        aluminium,
      );
    } else
      pull(
        b,
        -side * (w - stile * 0.6),
        1.048,
        1,
        aluminium,
        old ? 0.307 : 0.52,
      );
    return b.finish();
  });
}
