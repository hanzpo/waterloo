import type { DoorWith } from "./types.ts";
import * as T from "three";
import { Build, textures as t } from "./build.ts";
import {
  cautionLabel,
  exitBar,
  hingedLeaves,
  hinges,
  pane,
  pull,
} from "./door-joinery.ts";
import {
  flushPanel,
  fullLight,
  insetFrame,
  maple,
  panicPair,
  panelSection,
} from "./door-panels.ts";

const aluminium = 0xc4c1b9;
const graphite = 0x595d5d;
const lectureLight = panelSection(0.684, 0.852, 0.432, 0.848);
const studioLight = panelSection(0.658, 0.849, 0.161, 0.946);
const passageLight = panelSection(0.248, 0.705, 0.441, 0.912);
const stairLight = panelSection(0.627, 0.81, 0.45, 0.873);

function lecture(pivot: T.Group, d: DoorWith<"clear">) {
  const quantum = d.building === "QNC";
  const frame = new Build(Infinity);
  const high = quantum ? 2.136 : 2.162;
  insetFrame(frame, d, {
    high,
    crown: quantum ? 2.511 : 2.521,
    colour: graphite,
    backing: quantum ? 0xcccac3 : 0xc9c4b9,
    returnDepth: quantum ? 0.192 : 0.223,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    flushPanel(
      b,
      side,
      w,
      0.014,
      high - 0.006,
      lectureLight,
      quantum ? 0xe8d8b9 : 0xf0c389,
      maple(),
      0x535047,
    );
    b.box(
      (-side * w) / 2,
      0.126,
      -0.025,
      w - 0.023,
      0.199,
      0.006,
      0x817d72,
      0,
      0,
      0,
      t.zinc,
    );
    panicPair(b, w, side);
    b.box(
      -side * 0.222,
      high - 0.087,
      -0.053,
      0.264,
      0.074,
      0.066,
      graphite,
      0,
      0,
      0,
      t.zinc,
    );
    return b.finish();
  });
}

// The STC atrium doors at the two landings have painted leaves.
// The door into Biology has broader lights and a narrower sidelight
// on each jamb. The caution label is on the left viewed from STC.
function passage(pivot: T.Group, d: DoorWith<"clear">) {
  const biology = d.building === "B2" || d.building === "B1";
  const frame = new Build(Infinity);
  const high = 2.14,
    paint = d.passagePaint ?? (biology ? 0xa4a59f : 0xc3c6c3);
  insetFrame(frame, d, {
    high,
    crown: biology ? 2.49 : 2.59,
    colour: 0xb5b6af,
    backing: 0xcdcdc6,
    sidelights: biology && d.width - d.clear > 0.227,
    glass: t.insideGlass,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    const slot = flushPanel(
      b,
      side,
      w,
      0.015,
      high - 0.006,
      d.studioLight ? studioLight : biology ? passageLight : stairLight,
      paint,
      t.painted,
      0x787d78,
    );
    if (side === -1 && d.assist)
      pane(b, slot.x, 1.466, 0.01, 0.182, 0.227, cautionLabel());
    b.box(
      -side * 0.185,
      high - 0.061,
      0.059,
      0.246,
      0.068,
      0.075,
      0x88877f,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      -side * w * 0.5,
      0.094,
      -0.024,
      w - 0.029,
      0.133,
      0.007,
      0x757570,
      0,
      0,
      0,
      t.zinc,
    );
    for (const face of [-1, 1])
      pull(b, -side * (w - 0.097), 1.064, face, aluminium, 0.246);
    hinges(b, side, 1, 0.015, high, aluminium);
    return b.finish();
  });
}

// A pair of polished pulls traces a hexagon at the Ring Road entrance.
// Four mitred sections share their vertices. A half turn of the same part
// in the plane of the door makes the opposite hand.
function sixSidedPull() {
  const pos: number[] = [],
    norm: number[] = [],
    idx: number[] = [];
  const stations = [
    [0, -0.339, 0, 0.47],
    [0.136, -0.071, 0.025, 0.236],
    [0.136, 0.071, 0.025, -0.236],
    [0, 0.339, 0, -0.47],
  ];
  for (const [i, [x, y, z, angle]] of stations.entries()) {
    for (let j = 0; j < 6; j++) {
      const phase = (j * Math.PI) / 3;
      const nx = Math.cos(phase) * Math.cos(angle),
        ny = -Math.cos(phase) * Math.sin(angle),
        nz = Math.sin(phase);
      pos.push(x + 0.018 * nx, y + 0.018 * ny, z + 0.018 * nz);
      norm.push(nx, ny, nz);
      if (i) {
        const a = (i - 1) * 6 + j,
          b = (i - 1) * 6 + ((j + 1) % 6);
        idx.push(a, a + 6, b, b, a + 6, b + 6);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  return g;
}
const ringHardware = sixSidedPull();
function ringPull(b: Build, side: number, w: number) {
  const x = -side * (w - 0.09);
  for (const y of [0.624, 1.302]) {
    b.box(x, y, 0.068, 0.046, 0.054, 0.089, 0x6e706f, 0, 0, 0, t.zinc);
    b.box(x, y, 0.112, 0.074, 0.041, 0.037, aluminium, 0, 0, 0, t.zinc);
  }
  b.shape(
    ringHardware,
    x,
    0.963,
    0.111,
    1,
    1,
    1,
    aluminium,
    0,
    0,
    side === 1 ? 0 : Math.PI,
    t.zinc,
  );
}

function glazed(pivot: T.Group, d: DoorWith<"clear">) {
  const quantum = d.building === "QNC",
    biology = d.building === "B2";
  const ring = quantum && d.name === "1801";
  const high = ring ? 2.411 : quantum ? 2.307 : 2.159;
  const frame = new Build(Infinity);
  const glass = t.insideGlass;
  const colour = quantum ? 0xbbbebd : biology ? 0xb1aca1 : 0xb4b7b5;
  const forward = d.swing ?? 1;
  const crown = quantum ? 2.507 : biology ? 2.536 : 2.483;
  insetFrame(frame, d, {
    high,
    crown,
    colour,
    glass,
    sidelights: !ring && d.width - d.clear > 0.288,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = fullLight(side, w, high, {
      colour,
      glass,
      stile: ring ? 0.114 : quantum ? 0.101 : 0.081,
      foot: ring ? 0.139 : quantum ? 0.171 : 0.216,
      top: quantum ? 0.111 : 0.083,
      label: d.assist && !ring && side === -1,
    });
    const x = (-side * w) / 2;
    if (ring) ringPull(b, side, w);
    else
      pull(
        b,
        -side * (w - (quantum ? 0.068 : 0.053)),
        1.067,
        forward,
        aluminium,
        quantum ? 0.273 : 0.357,
      );
    exitBar(b, x, 1.015, w, side, -forward);
    hinges(b, side, forward, 0.016, high - 0.006, aluminium);
    return b.finish();
  });
}

// B2 350 has narrow, solid yellow leaves inside dark steel reveals.
function seminar(pivot: T.Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    high: 2.156,
    crown: 2.491,
    colour: 0x333030,
    backing: 0xd2cdbd,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity);
    b.box(
      (-side * w) / 2,
      1.082,
      0,
      w - 0.009,
      2.132,
      0.045,
      0xe3b268,
      0,
      0,
      0,
      t.painted,
    );
    for (const s of [-1, 1]) {
      const x = -side * (w - 0.094);
      b.box(x, 1.017, s * 0.039, 0.072, 0.123, 0.047, 0xbec1c1);
      b.box(x + side * 0.042, 1.037, s * 0.076, 0.146, 0.031, 0.032, 0x545660);
    }
    hinges(b, side, 1, 0.017, 2.141, 0x7f8584);
    return b.finish();
  });
}

export function scienceEntrance(pivot: T.Group, d: DoorWith<"clear">) {
  if (d.kind === "seminar") return seminar(pivot, d);
  if (d.kind === "lecture") return lecture(pivot, d);
  if (d.kind === "passage") return passage(pivot, d);
  return glazed(pivot, d);
}
