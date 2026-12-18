import type { DoorWith } from "./types.ts";
import type { Group } from "three";
import { Build, textures as t } from "./build.ts";
import {
  hingedLeaves,
  rail,
  pane,
  hinges,
  exitBar,
  pull,
} from "./door-joinery.ts";

const black = 0x252426,
  zinc = 0xa1a09e,
  enamel = 0x393637;
// The maple doors on the Conrad level sit between silver frames.
// Keep dark push plates at the exit doors to the big lecture rooms.
function studyDoor(pivot: Group, d: DoorWith<"clear" | "swing" | "name">) {
  const frame = new Build(Infinity);
  const w = (d.width - d.clear) * 0.5;
  for (const s of [-1, 1]) {
    const x = (s * (d.width - w)) / 2;
    rail(frame, x, 1.064, 0, w, 2.128, 0.179, zinc);
    frame.box(
      x - s * (w * 0.5 + 0.005),
      1.057,
      -0.019 * d.swing,
      0.012,
      2.114,
      0.024,
      enamel,
    );
  }
  rail(frame, 0, 2.157, 0, d.width, 0.058, 0.179, zinc);
  frame.box(0, 0.006, 0, d.clear, 0.008, 0.175, zinc, 0, 0, 0, t.zinc);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, width: number) => {
    const b = new Build(Infinity),
      mid = -side * width * 0.5;
    b.box(mid, 1.064, 0, width, 2.097, 0.047, 0xcc9965);
    b.box(mid, 1.057, 0.024, width - 0.024, 2.053, 0.006, 0xd9b185);
    for (const face of [-1, 1]) {
      const x = -side * (width - 0.091);
      b.box(
        mid,
        0.1,
        0.028 * face,
        width - 0.017,
        0.154,
        0.005,
        zinc,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(x, 1.018, 0.034 * face, 0.063, 0.181, 0.02, zinc, 0, 0, 0, t.zinc);
      b.box(
        x,
        1.028,
        0.065 * face,
        0.023,
        0.037,
        0.059,
        0x747675,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        x + side * 0.056,
        1.028,
        0.093 * face,
        0.143,
        0.027,
        0.022,
        zinc,
        0,
        0,
        0,
        t.zinc,
      );
    }
    hinges(b, side, d.swing, 0.015, 2.105, 0x969794);
    b.box(mid, 1.607, 0.043, 0.365, 0.128, 0.034, black);
    b.sign(mid, 1.607, 0.062, 0.352, 0.117, 0, d.name);
    b.box(-side * 0.183, 2.034, -0.057, 0.258, 0.088, 0.069, 0x716e68);
    return b.finish();
  });
}

// Anodized pairs under glass transoms in the ground-floor spaces.
// The courtyard doors have a full light and a narrow rail behind the push bar.
function glazedPair(pivot: Group, d: DoorWith<"clear" | "swing" | "name">) {
  const frame = new Build(Infinity),
    jamb = (d.width - d.clear) / 2;
  for (const s of [-1, 1]) {
    rail(frame, (s * (d.width - jamb)) / 2, 1.061, 0, jamb, 2.122, 0.163, zinc);
    frame.box(
      (s * (d.clear - 0.011)) / 2,
      1.053,
      -0.035 * d.swing,
      0.011,
      2.106,
      0.022,
      enamel,
    );
  }
  rail(frame, 0, 2.154, 0, d.width, 0.064, 0.163, zinc);
  frame.box(0, 0.007, 0, d.clear - 0.012, 0.009, 0.161, zinc, 0, 0, 0, t.zinc);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (s: number, w: number) => {
    const b = new Build(Infinity),
      mid = (-s * w) / 2;
    for (const side of [-1, 1]) {
      rail(
        b,
        mid + (side * (w - 0.071)) / 2,
        1.061,
        0,
        0.071,
        2.102,
        0.054,
        zinc,
      );
      b.box(
        mid + (side * (w - 0.149)) / 2,
        1.11,
        0,
        0.008,
        1.804,
        0.027,
        enamel,
      );
    }
    rail(b, mid, 0.109, 0, w - 0.142, 0.196, 0.055, zinc);
    rail(b, mid, 2.062, 0, w - 0.142, 0.1, 0.055, zinc);
    const railHeight = d.transom ? 0.06 : 0.097;
    rail(b, mid, 0.989, 0, w - 0.142, railHeight, 0.055, zinc);
    for (const [bottom, top] of [
      [0.207, 0.989 - railHeight * 0.5],
      [0.989 + railHeight * 0.5, 2.012],
    ]) {
      pane(
        b,
        mid,
        (top + bottom) * 0.5,
        0,
        w - 0.154,
        top - bottom,
        t.insideGlass,
      );
    }
    pull(b, -s * (w - 0.114), 1.097, d.swing, zinc, 0.382);
    exitBar(b, mid, 0.99, w, s, -d.swing);
    hinges(b, s, d.swing, 0.015, 2.107, zinc);
    b.box(-s * 0.157, 2.041, -0.058 * d.swing, 0.262, 0.083, 0.064, 0x737578);
    return b.finish();
  });
}

// The MME halls in E5 have solid charcoal leaves, silver exit bars,
// surface closers and a small paper notice inside the room.
function mmeDoor(pivot: Group, d: DoorWith<"clear" | "swing" | "name">) {
  const frame = new Build(Infinity),
    jamb = (d.width - d.clear) / 2;
  const s = d.swing;
  for (const side of [-1, 1]) {
    rail(
      frame,
      (side * (d.width - jamb)) / 2,
      1.061,
      0,
      jamb,
      2.122,
      0.164,
      enamel,
    );
    frame.box(
      (side * (d.clear - 0.011)) / 2,
      1.054,
      -s * 0.031,
      0.011,
      2.108,
      0.023,
      black,
    );
  }
  rail(frame, 0, 2.154, 0, d.width, 0.064, 0.164, enamel);
  frame.box(0, 0.005, 0, d.clear - 0.018, 0.009, 0.161, zinc, 0, 0, 0, t.zinc);
  frame.box(0, 2.357, s * 0.086, 0.499, 0.184, 0.044, black);
  frame.sign(0, 2.357, s * 0.109, 0.473, 0.151, s === 1 ? 0 : Math.PI, d.name);
  frame.box(0, 2.343, -s * 0.133, 0.347, 0.168, 0.122, 0x4b4141);
  frame.sign(
    0,
    2.343,
    -s * 0.196,
    0.326,
    0.151,
    s === 1 ? Math.PI : 0,
    "EXIT",
    "#ae3030",
  );
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, width: number) => {
    const b = new Build(Infinity),
      mid = -side * width * 0.5;
    b.box(mid, 1.062, 0, width, 2.099, 0.046, 0x444345, 0, 0, 0, t.painted);
    b.box(mid, 1.443, -s * 0.026, 0.217, 0.281, 0.004, 0xe7e2d7);
    b.box(mid, 1.531, -s * 0.029, 0.153, 0.016, 0.004, 0x665d55);
    for (const face of [-1, 1])
      b.box(
        mid,
        0.121,
        face * 0.026,
        width - 0.019,
        0.191,
        0.005,
        zinc,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(-side * 0.177, 2.031, -s * 0.052, 0.267, 0.079, 0.061, 0x747371);
    b.box(
      -side * 0.251,
      2.094,
      -s * 0.082,
      0.244,
      0.025,
      0.028,
      zinc,
      side * 0.084,
      0,
      0,
      t.zinc,
    );
    exitBar(b, mid, 1.013, width, side, -s);
    pull(b, -side * (width - 0.083), 1.057, s, zinc, 0.384);
    hinges(b, side, s, 0.017, 2.106, zinc);
    return b.finish();
  });
}

// Dark metal frames, a long narrow glazed light at the latch and a
// separate rectangular light below the exit hardware.
// Magna Commons has patch fittings on clear glass instead of stiles.
// The silver manifestation aligns with the fixed side lights in E5.
function commonsPair(pivot: Group, d: DoorWith<"clear" | "swing" | "name">) {
  return hingedLeaves(pivot, d, d, (s: number, w: number) => {
    const b = new Build(Infinity),
      mid = -s * w * 0.5;
    pane(b, mid, 1.079, 0, w - 0.004, 2.067, t.insideGlass);
    rail(b, mid, 0.066, 0, w, 0.104, 0.048, zinc);
    for (const x of [-s * 0.071, -s * (w - 0.061)])
      rail(b, x, 2.067, 0, 0.119, 0.086, 0.044, zinc);
    b.box(mid, 1.295, 0, w - 0.006, 0.052, 0.016, 0xc7c6c2);
    const x = -s * (w - 0.089);
    for (const side of [-1, 1]) pull(b, x, 1.039, side, zinc, 0.414);
    for (const h of [0.84, 1.238]) b.box(x, h, 0, 0.044, 0.042, 0.056, zinc);
    rail(b, -s * (w - 0.045), 1.012, 0, 0.067, 0.107, 0.037, zinc);
    return b.finish();
  });
}
// Upper entrance and the internal connection to the event hall.
// The fixed head and tall glass above it belong to the building. Keep
// the stiles on their own leaves, leaving a real gap at the meeting.
function concoursePair(pivot: Group, d: DoorWith<"clear" | "swing" | "name">) {
  const body = new Build(Infinity);
  const frame = (d.width - d.clear) / 2;
  const silver = 0xbdbeba;
  for (const side of [-1, 1]) {
    rail(
      body,
      side * (d.width - frame) * 0.5,
      1.195,
      0,
      frame,
      2.39,
      0.162,
      silver,
    );
    body.box(
      side * (d.clear - 0.011) * 0.5,
      1.171,
      -0.037,
      0.011,
      2.303,
      0.021,
      enamel,
    );
  }
  body.box(0, 0.019, 0, d.clear - 0.008, 0.009, 0.165, zinc, 0, 0, 0, t.zinc);
  pivot.add(body.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    const mid = -side * w * 0.5;
    const silver = 0xbfc0bb;
    for (const s of [-1, 1])
      rail(
        b,
        mid + s * (w - 0.074) * 0.5,
        1.19,
        0,
        0.074,
        2.316,
        0.061,
        silver,
      );
    for (const [height, h] of [
      [0.143, 0.221],
      [1.039, 0.073],
      [2.285, 0.124],
    ]) {
      rail(b, mid, height, 0, w - 0.148, h, 0.061, silver);
    }
    for (const [y, h] of [
      [0.629, 0.747],
      [1.65, 1.147],
    ]) {
      pane(b, mid, y, 0, w - 0.151, h, d.internal ? t.insideGlass : t.atrium);
    }
    pull(b, -side * (w - 0.118), 1.111, 1, zinc, 0.45);
    exitBar(b, mid, 1.033, w, side, -1);
    hinges(b, side, 1, 0.031, 2.342, silver);
    b.box(-side * 0.191, 2.288, -0.069, 0.297, 0.077, 0.081, 0x787979);
    return b.finish();
  });
}
export function engineeringRoomDoor(
  pivot: Group,
  d: DoorWith<"clear" | "swing" | "name">,
) {
  if (d.concourse) return concoursePair(pivot, d);
  if (d.commons) return commonsPair(pivot, d);
  if (d.mme) return mmeDoor(pivot, d);
  if (d.shopfront) return glazedPair(pivot, d);
  if (d.veneer) return studyDoor(pivot, d);
  const frame = new Build(Infinity),
    jamb = (d.width - d.clear) / 2;
  for (const sign of [-1, 1]) {
    rail(
      frame,
      sign * (d.width - jamb) * 0.5,
      1.061,
      0,
      jamb,
      2.122,
      0.219,
      black,
    );
    frame.box(
      sign * (d.clear - 0.013) * 0.5,
      1.057,
      -0.038,
      0.013,
      2.111,
      0.032,
      enamel,
    );
  }
  rail(frame, 0, 2.154, 0, d.width, 0.064, 0.219, black);
  frame.box(0, 0.005, 0, d.clear - 0.008, 0.01, 0.211, zinc, 0, 0, 0, t.zinc);
  frame.box(0, 2.367, 0.119, 0.563, 0.196, 0.043, black);
  frame.sign(0, 2.367, 0.142, 0.541, 0.177, 0, d.name, "#222024");
  frame.box(0, 2.36, -0.147, 0.352, 0.18, 0.094, black);
  frame.panel(
    0,
    2.36,
    -0.196,
    0.34,
    0.167,
    Math.PI,
    (g, w, h) => {
      g.fillStyle = "#0c6d52";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#e3f9ee";
      g.fillRect(12, 5, 34, 54);
      g.fillStyle = "#0c6d52";
      g.fillRect(13, 9, 29, 48);
      g.fillStyle = "#f2fffb";
      g.font = "bold 46px Arial";
      g.fillText("↑", 61, 47);
      g.fillRect(19, 23, 15, 12);
      g.fillRect(31, 28, 9, 5);
      g.fillRect(16, 32, 8, 8);
      g.fillRect(9, 37, 12, 5);
      g.fillRect(28, 34, 7, 9);
      g.fillRect(31, 42, 6, 10);
      g.beginPath();
      g.arc(32, 17, 5, 0, Math.PI * 2);
      g.fill();
    },
    128,
  );
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    const latch = -side * (w - 0.079),
      half = -side * w * 0.5;
    const lite = 0.29,
      centre = -side * (w - 0.265);
    const leaf = (x: number, y: number, width: number, height: number) =>
      b.box(x, y, 0, width, height, 0.046, enamel, 0, 0, 0, t.painted);
    leaf(-side * (w - 0.41) * 0.5, 1.061, w - 0.41, 2.098);
    leaf(-side * (w - 0.06), 1.061, 0.12, 2.098);
    for (const [y, h] of [
      [0.111, 0.198],
      [0.994, 0.131],
      [2.019, 0.182],
    ])
      leaf(centre, y, lite, h);
    for (const [y, h] of [
      [0.57, 0.72],
      [1.493, 0.87],
    ]) {
      pane(b, centre, y, 0, lite, h, t.insideGlass);
      for (const k of [-1, 1]) {
        b.box(
          centre + k * (lite - 0.014) * 0.5,
          y,
          0,
          0.016,
          h + 0.004,
          0.053,
          black,
        );
        b.box(
          centre,
          y + k * (h - 0.016) * 0.5,
          0,
          lite - 0.032,
          0.013,
          0.053,
          black,
        );
      }
    }
    hinges(b, side, 1, 0.016, 2.103, zinc);
    exitBar(b, half, 0.992, w, side, -1);
    pull(b, latch, 1.062, 1, zinc, 0.32);
    for (const s of [-1, 1])
      b.box(
        half,
        0.104,
        0.0255 * s,
        w - 0.016,
        0.178,
        0.005,
        zinc,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(-side * 0.166, 2.039, -0.061, 0.244, 0.071, 0.07, 0x494745);
    b.box(
      -side * 0.273,
      2.093,
      -0.092,
      0.293,
      0.024,
      0.031,
      zinc,
      0.072 * side,
    );
    return b.finish();
  });
}
