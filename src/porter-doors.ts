import type { DoorLeaf } from "./door-motion.ts";
import type { Door, DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import type { Group, MeshStandardMaterial } from "three";
import { Build, PI, textures as t } from "./build.ts";
import {
  hingedLeaves,
  rail,
  hinges,
  pane,
  vinyl,
  pull,
} from "./door-joinery.ts";
import {
  insetFrame,
  maple,
  flushPanel,
  panelSection,
  fullLight,
} from "./door-panels.ts";
import { handle } from "./interior-jambs.ts";

const satin = 0xc5c4bf,
  bronze = 0x433c3b;
// Arts' walkthrough at 2:44 shows the west bank before, during and
// after a complete opening cycle. Each screen has its own sensor.
const frost = 0xe1ded3;
let automatic: MeshStandardMaterial,
  alerts: MeshStandardMaterial,
  hours: MeshStandardMaterial;
function marks() {
  automatic ??= vinyl(192, 48, (g, w, h) => {
    g.fillStyle = "#fbf9ec";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ad3028";
    g.fillRect(30, 6, 132, 36);
    g.beginPath();
    g.moveTo(4, 24);
    g.lineTo(26, 4);
    g.lineTo(26, 44);
    g.moveTo(188, 24);
    g.lineTo(166, 4);
    g.lineTo(166, 44);
    g.fill();
    g.fillStyle = "#fff7df";
    g.font = "bold 15px Arial";
    g.textAlign = "center";
    g.fillText("AUTOMATIC SLIDING DOOR", 96, 29, 121);
  });
  alerts ??= vinyl(108, 192, (g) => {
    g.fillStyle = "#f3eee5";
    g.fillRect(55, 2, 51, 85);
    g.strokeStyle = "#a41e1d";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(80, 27, 19, 0, PI * 2);
    g.moveTo(66, 13);
    g.lineTo(94, 41);
    g.stroke();
    g.fillStyle = "#4a4b49";
    g.fillRect(67, 29, 24, 4);
    g.font = "bold 10px Arial";
    g.textAlign = "center";
    g.fillText("SMOKE FREE", 80, 67, 43);
    g.fillStyle = "#e0a535";
    g.fillRect(3, 162, 103, 28);
    g.fillStyle = "#1c1e19";
    g.font = "bold 14px Arial";
    g.fillText("CAUTION", 54, 181);
  });
  hours ??= vinyl(164, 192, (g) => {
    g.fillStyle = "#f6f2e8";
    g.fillRect(5, 3, 117, 85);
    g.fillRect(3, 104, 89, 57);
    g.fillStyle = "#383639";
    g.fillRect(9, 7, 109, 17);
    g.fillRect(7, 108, 81, 14);
    g.fillStyle = "#efefef";
    g.font = "bold 11px Arial";
    g.textAlign = "center";
    g.fillText("Dana Porter Library", 63, 19, 97);
    g.fillText("CAUTION", 47, 119, 74);
    g.fillStyle = "#995751";
    g.fillText("LIBRARY HOURS", 63, 41, 86);
    g.fillStyle = "#696365";
    g.fillRect(24, 50, 78, 3);
    g.fillRect(31, 59, 64, 3);
    g.fillStyle = "#e5b43d";
    g.beginPath();
    g.moveTo(28, 126);
    g.lineTo(42, 154);
    g.lineTo(14, 154);
    g.fill();
    g.fillStyle = "#333a33";
    g.fillText("!", 28, 149);
    g.fillStyle = "#d9ede6";
    g.fillRect(100, 128, 60, 61);
    g.fillStyle = "#384b49";
    g.fillText("NO BIKES", 130, 162, 51);
  });
}

function welcome(b: Build) {
  b.panel(-1.35, 1.035, -0.059, 0.643, 1.793, 0, (g, w, h) => {
    const text = (
      s: string,
      x: number,
      y: number,
      size: number,
      ink = "#f4f0e5",
      weight = 700,
      align: CanvasTextAlign = "left",
    ) => {
      g.fillStyle = ink;
      g.font = weight + " " + size * h + "px Arial";
      g.textAlign = align;
      g.fillText(s, x * w, y * h, 0.856 * w);
    };
    g.fillStyle = "#f5c02d";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#1e2530";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    g.lineTo(w, h * 0.221);
    g.lineTo(0, h * 0.364);
    g.fill();
    g.fillRect(0, h * 0.845, w, h * 0.155);
    g.fillRect(w * 0.066, h * 0.605, w * 0.54, h * 0.044);
    text("Welcome", 0.108, 0.098, 0.055);
    text("to the", 0.108, 0.153, 0.055);
    text("Library!", 0.108, 0.208, 0.055);
    for (const [j, line] of [
      "Your partner in",
      "anywhere, anytime",
      "learning and research.",
    ].entries())
      text(line, 0.923, 0.364 + 0.033 * j, 0.026, "#37392b", 500, "right");
    text("Connect with us", 0.094, 0.636, 0.021);
    text("uwaterloo.ca/library", 0.88, 0.704, 0.02, "#453e27", 500, "right");
    text("@UWLibrary", 0.88, 0.789, 0.021, "#453e27", 500, "right");
    text("UNIVERSITY OF", 0.5, 0.919, 0.015, "#eeeae8", 700, "center");
    text("WATERLOO", 0.5, 0.944, 0.027, "#eeeae8", 700, "center");
  });
}

function terrace(pivot: Group, d: Door) {
  marks();
  const leaves: DoorLeaf[] = [],
    frame = new Build(Infinity),
    w = d.width / 2 - 0.003;
  const west = !d.internal && d.x < 62.16;
  for (const side of [-1, 1]) {
    const x = side * 1.35;
    for (const k of [-1, 1])
      rail(frame, x + k * 0.398, 1.07, -0.093, 0.104, 2.14, 0.061, frost);
    for (const [y, h] of [
      [0.079, 0.158],
      [1.028, 0.104],
      [2.031, 0.218],
    ])
      rail(frame, x, y, -0.093, 0.692, h, 0.063, frost);
    if (west && side === -1) {
      frame.box(x, 1.03, -0.103, 0.697, 1.857, 0.048, 0xe4e1d9);
      welcome(frame);
    } else {
      pane(frame, x, 1.045, -0.093, 0.692, 1.782, t.insideGlass);
      if (!d.internal && (side === 1) === west)
        pane(frame, x, 1.31, -0.084, 0.346, 0.404, hours);
    }
    const leaf = new Build(Infinity),
      meeting = -side * (w / 2 - 0.061);
    rail(leaf, meeting, 1.072, 0, 0.122, 2.108, 0.058, frost);
    rail(leaf, side * (w / 2 - 0.021), 1.072, 0, 0.042, 2.108, 0.058, frost);
    const centre = side * 0.04;
    for (const [y, h] of [
      [0.084, 0.132],
      [1.028, 0.105],
      [2.019, 0.214],
    ])
      rail(leaf, centre, y, 0, w - 0.164, h, 0.057, frost);
    pane(leaf, centre, 1.045, 0, w - 0.164, 1.778, t.insideGlass);
    pane(leaf, centre, 1.548, 0.009, 0.303, 0.076, automatic);
    if (side === -1) {
      leaf.pole(
        meeting + 0.028,
        0.867,
        0,
        0.041,
        0.068,
        0xb2b3b1,
        0,
        PI / 2,
        0,
        t.zinc,
      );
      if (!d.internal)
        pane(leaf, meeting - 0.203, 1.333, 0.012, 0.246, 0.449, alerts);
    }
    leaf.box(-side * (w / 2 - 0.001), 1.074, 0, 0.006, 2.092, 0.041, 0x272421);
    const group = leaf.finish();
    group.position.set(side * (w / 2 + 0.003), 0, 0);
    pivot.add(group);
    leaves.push([group, side, { width: w, bank: 0, depth: 0, slide: 0.795 }]);
  }
  frame.box(0, 0.009, 0, 3.599, 0.017, 0.212, 0x858980, 0, 0, 0, t.zinc);
  frame.box(0, 2.212, -0.022, 3.6, 0.149, 0.247, frost);
  frame.box(0, 2.138, 0.026, 1.801, 0.016, 0.128, 0x514d48);
  for (const s of [-1, 1]) {
    frame.box(0, 2.189, -0.022 + s * 0.146, 0.263, 0.066, 0.06, 0x262a2f);
    frame.box(0, 2.192, -0.022 + s * 0.178, 0.069, 0.024, 0.012, 0x657071);
  }
  pivot.add(frame.finish());
  return leaves;
}

const stairLight = panelSection(0.556, 0.742, 0.527, 0.887);
const roomLight = panelSection(0.183, 0.817, 0.474, 0.879);
function panel(side: number, w: number, d: DoorWith<"swing">) {
  const b = new Build(Infinity);
  const x = (-side * w) / 2;
  if (d.kind === "stairs" || d.kind === "journals") {
    flushPanel(
      b,
      side,
      w,
      0.014,
      2.088,
      d.kind === "stairs" ? stairLight : roomLight,
      0xb68155,
      maple(),
      0x70655d,
    );
    for (const s of [-1, 1])
      b.box(
        x,
        0.11,
        s * 0.026,
        w - 0.018,
        0.171,
        0.009,
        0x97938a,
        0,
        0,
        0,
        t.zinc,
      );
  } else b.box(x, 1.051, 0, w, 2.074, 0.047, 0x85412f, 0, 0, 0, maple());
  const spindle = -side * (w - 0.071);
  for (const f of [-1, 1])
    handle(b, spindle, 0.982, 0.029 * f, f === 1 ? 0 : PI, side * f);
  b.box(spindle, 1.068, 0, 0.036, 0.042, 0.06, 0xbbb4a8, 0, 0, 0, t.zinc);
  hinges(b, side, d.swing, 0.014, 2.088, satin);
  return b.finish();
}

// The Learning Lab has a 5.08 m glass front. Set the hinge barrels
// inside the classroom so the pulls clear the fixed panes when folded.
function learningLab(pivot: Group, d: DoorWith<"clear" | "swing">) {
  const b = new Build(Infinity);
  // At full swing the leaf and sidelight overlap. Keep the two clear
  // panes neutral enough to read through to the window wall.
  const glass = t.insideGlass.clone();
  glass.name = "Learning Lab glass";
  glass.opacity = 0.055;
  glass.roughness = 0.133;
  const w = d.width,
    span = d.clear;
  const height = 2.18,
    railHeight = 0.051,
    sill = 0.122;
  const outer = w / 2 - 0.025;
  const depth = 0.137;
  rail(b, 0, height + railHeight / 2, depth, w, railHeight, 0.123, satin);
  rail(b, 0, 2.829, depth, w, 0.052, 0.112, satin);
  pane(b, 0, 2.517, depth, span, 0.572, glass);
  for (const sign of [-1, 1]) {
    const pivotX = span / 2 + 0.026;
    for (const x of [outer, pivotX]) {
      rail(b, x * sign, height / 2, depth, 0.052, height, 0.11, satin);
      rail(b, x * sign, 2.517, depth, 0.052, 0.572, 0.11, satin);
    }
    const light = outer - pivotX - 0.052,
      x = (sign * (pivotX + outer)) / 2;
    pane(b, x, 2.517, depth, light, 0.572, glass);
    pane(b, x, (height + sill) / 2, depth, light, height - sill, glass);
    rail(b, x, sill / 2, depth, light, sill, 0.109, satin);
    rail(
      b,
      sign * (span / 2 + 0.021),
      1.09,
      0.052,
      0.038,
      height,
      0.078,
      satin,
    );
    b.box(
      sign * (span / 2 - 0.003),
      1.09,
      0.039,
      0.016,
      height,
      0.028,
      0x504d47,
    );
  }
  // Fixed dark oval, read from the circulation side.
  pane(
    b,
    0,
    2.5,
    depth + 0.004,
    1.12,
    0.284,
    vinyl(384, 96, (g, w, h) => {
      g.fillStyle = "#373169";
      g.beginPath();
      g.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0, 0, PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.font = "bold 34px Arial";
      g.textAlign = "center";
      g.fillText("Learning lab", w / 2, h / 2 + 11);
    }),
  );
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (side: number, width: number) => {
    const leaf = fullLight(side, width, height, {
      stile: 0.055,
      foot: 0.127,
      top: 0.061,
      colour: satin,
      glass: glass,
    });
    for (const f of [-1, 1])
      pull(leaf, -side * (width - 0.034), 1.045, f, 0x787673, 0.384);
    hinges(leaf, side, d.swing, 0.017, height - 0.01, satin);
    leaf.box(
      -side * 0.207,
      2.116,
      -0.053,
      0.304,
      0.097,
      0.061,
      0xa3a19e,
      0,
      0,
      0,
      t.zinc,
    );
    leaf.box(-side * 0.188, 2.171, -0.039, 0.269, 0.014, 0.027, 0x4f4e4d);
    return leaf.finish();
  });
}

export function porterDoors(pivot: Group, door: Door) {
  if (door.name === "323")
    return learningLab(pivot, need(door, "clear", "swing"));
  if (door.kind === "slide") return terrace(pivot, door);
  const d = need(door, "clear", "swing");
  const b = new Build(Infinity);
  insetFrame(b, d, { high: 2.095, crown: 2.18, colour: bronze });
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (s: number, w) => panel(s, w, d));
}
