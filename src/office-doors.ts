import type { Build } from "./build.ts";
import {
  BufferGeometry,
  DoubleSide,
  MeshStandardMaterial,
  Float32BufferAttribute,
} from "three";
import { canvas, textures as t } from "./build.ts";
import { maple, panelSection } from "./door-panels.ts";
import { handle } from "./interior-jambs.ts";
import { pane } from "./door-joinery.ts";

interface Office {
  b: Build;
  x: number;
  y: number;
  z: number;
  angle: number;
  label: string | number | null;
  width: number;
  paint: number;
}
// One straight partition, from its start in the direction u, v.
interface Run {
  x: number;
  z: number;
  length: number;
  thickness: number;
  draw: (a: number, c: number, lintel?: number) => void;
  cuts: { door: Office; d: number }[];
  u: number;
  v: number;
}
interface Floor {
  runs: Run[];
  doors: Office[];
}

// A room schedule may be drawn before or after the corridor. Keep the two
// together only until Build.finish(), including views with a local datum.
const schedules = new WeakMap<(() => void)[], Map<number, Floor>>();

function schedule(b: Build, y: number) {
  const key = b.beforeFinish;
  let levels = schedules.get(key);
  if (!levels) {
    schedules.set(key, (levels = new Map()));
    key.push(() => {
      schedules.delete(key);
      for (const floor of levels!.values()) drawFloor(floor);
    });
  }
  const level = Math.round((y + b.datum) * 1000);
  if (!levels.has(level)) levels.set(level, { runs: [], doors: [] });
  return levels.get(level)!;
}

export function partitionRun(
  b: Build,
  A: number[],
  B: number[],
  y: number,
  thickness: number,
  draw: Run["draw"],
) {
  const dx = B[0] - A[0],
    dz = B[1] - A[1];
  const length = Math.hypot(dx, dz);
  schedule(b, y).runs.push({
    x: A[0],
    z: A[1],
    length,
    thickness,
    draw,
    cuts: [],
    u: dx / length,
    v: dz / length,
  });
}

export function office(
  b: Build,
  x: number,
  y: number,
  z: number,
  angle: number,
  label: string | number | null,
  width = 1.036,
  paint = 0xd3b28c,
) {
  schedule(b, y).doors.push({ b, x, y, z, angle, label, width, paint });
}

const head = 2.234,
  liftHead = 2.382;

// Older survey marks are on the corridor face, some are on the axis.
// Project them onto an unbroken run, never across a passable doorway.
function locate(runs: Run[], door: Office) {
  const { x, z, angle, width } = door;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  let best!: { run: Run; d: number },
    error = Infinity;
  for (const run of runs) {
    if (Math.abs(run.u * s + run.v * c) > 0.003) continue;
    const dx = x - run.x,
      dz = z - run.z;
    const gap = Math.abs(dx * run.v - dz * run.u);
    if (gap > run.thickness / 2 + 0.08 || gap >= error) continue;
    const d = dx * run.u + dz * run.v;
    if (Math.min(d, run.length - d) < width / 2 - 0.001) continue;
    best = { run, d };
    error = gap;
  }
  return best;
}

function drawFloor({ runs, doors }: Floor) {
  for (const door of doors) {
    const match = locate(runs, door);
    if (!match) {
      console.warn("Unfitted office", door.label, door.x, door.y, door.z);
      continue;
    }
    const { run, d } = match;
    run.cuts.push({ door, d });
  }
  for (const run of runs) {
    let start = 0;
    for (const { door, d } of run.cuts.sort((a, b) => a.d - b.d)) {
      const left = d - door.width / 2,
        right = d + door.width / 2;
      if (left < start - 0.001) {
        console.warn("Overlapping office", door.label, door.x, door.y, door.z);
        continue;
      }
      if (left > start + 0.001) run.draw(start, left);
      run.draw(left, right, door.label === "LIFT" ? liftHead : head);
      setDoor(door, run.x + d * run.u, run.z + d * run.v, run.thickness);
      start = right;
    }
    if (run.length > start + 0.001) run.draw(start, run.length);
  }
}

// One folded lining with two stops. The outer faces sit inside the cut,
// the returns run through to the room and there is no hidden wall panel.
function lining() {
  const vertices: number[] = [],
    index: number[] = [];
  const quad = (...p: number[][]) => {
    const k = vertices.length / 3;
    for (const a of p) vertices.push(...a);
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (const side of [-1, 1]) {
    const z = side * 0.493;
    const rail = (a: number, c: number, h: number, top: number) =>
      quad(
        [a * side, h, z],
        [c * side, h, z],
        [c * side, top, z],
        [a * side, top, z],
      );
    rail(-0.5, -0.449, 0, 0.973);
    rail(0.449, 0.5, 0, 0.973);
    rail(-0.5, 0.5, 0.973, 1);
    const x = 0.449 * side;
    quad([x, 0, -z], [x, 0, z], [x, 0.973, z], [x, 0.973, -z]);
  }
  quad(
    [-0.449, 0.973, -0.493],
    [0.449, 0.973, -0.493],
    [0.449, 0.973, 0.493],
    [-0.449, 0.973, 0.493],
  );
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.name = "Office frame";
  return g;
}

const frame = lining();
const lite = panelSection(0.106, 0.322, 0.519, 0.866);
lite.g.name = "Office leaf";

let privacy: MeshStandardMaterial;
function privacyGlass() {
  if (privacy) return privacy;
  // The rolled bead and gasket share the glass UV rectangle. A narrow
  // recess keeps them behind the continuous edge of the maple veneer.
  const map = canvas(128, 512, (g, w, h) => {
    g.fillStyle = "#89877e";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#252b2e";
    g.fillRect(5, 5, w - 10, h - 10);
    const tint = g.createLinearGradient(0, 0, 52, h);
    tint.addColorStop(0, "#425459");
    tint.addColorStop(0.32, "#697d80");
    tint.addColorStop(0.61, "#586d70");
    tint.addColorStop(1, "#3d4c50");
    g.fillStyle = tint;
    g.fillRect(8, 8, w - 16, h - 16);
  });
  privacy = new MeshStandardMaterial({
    map,
    side: DoubleSide,
    roughness: 0.29,
    metalness: 0.11,
  });
  return privacy;
}

function setDoor(
  { b, y, angle, width, label, paint }: Office,
  x: number,
  z: number,
  depth: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (u: number, h: number, d: number): [number, number, number] => [
    x + c * u + s * d,
    y + h,
    z - s * u + c * d,
  ];
  const lift = label === "LIFT";
  const height = lift ? liftHead : head;
  b.shape(
    frame,
    x,
    y,
    z,
    width,
    height,
    depth,
    lift ? 0x77797a : 0x3d4447,
    angle,
  );
  const clear = width * 0.898,
    top = height * 0.973;
  if (lift) {
    for (const side of [-1, 1])
      b.box(
        ...at((side * (clear + 0.011)) / 4, top / 2, 0),
        (clear - 0.011) / 2,
        top,
        0.044,
        side === 1 ? 0xafaead : 0xbebfbd,
        angle,
        0,
        0,
        t.zinc,
      );
    b.box(...at(0, top / 2, 0), 0.011, top, 0.031, 0x272c2c, angle);
    b.sign(
      ...at(0, height + 0.132, depth / 2 + 0.003),
      0.319,
      0.121,
      angle,
      "▲  ▼",
    );
    b.box(
      ...at(clear * 0.528, 1.1, 0),
      0.05,
      0.21,
      depth + 0.008,
      0x363739,
      angle,
    );
    return;
  }

  const pair = width >= 1.4;
  const leaf = clear / (pair ? 2 : 1);
  const offset = -0.012;
  for (const side of pair ? [-1, 1] : [1]) {
    const u = pair ? (-side * leaf) / 2 : 0;
    const facing = side === 1 ? angle : angle + Math.PI;
    b.shape(
      lite.g,
      ...at(u, 0, offset),
      leaf,
      top,
      0.043,
      paint,
      facing,
      0,
      0,
      maple(),
    );
    // A smoked privacy pane closes the real cut in the core. In rooms
    // without a playable interior this prevents views into another unit.
    const paneAt = at(u + side * leaf * (lite.u - 0.5), top * lite.v, offset);
    pane(
      b,
      ...paneAt,
      leaf * lite.width,
      top * lite.height,
      privacyGlass(),
      0xffffff,
      angle,
    );
    handle(
      b,
      ...at(u - side * leaf * 0.397, 1.002, offset + 0.0215),
      angle,
      side,
    );
    pane(
      b,
      ...at(u, 0.124, offset + 0.023),
      leaf - 0.017,
      0.195,
      t.zinc,
      0x9d9d97,
      angle,
    );
  }
  if (label) {
    // Keep the plate on the solid rail, even at a corner or a shared jamb.
    const pos = pair ? leaf * 0.362 : leaf * 0.12;
    b.sign(
      ...at(pos, 1.493, offset + 0.0245),
      Math.min(leaf * 0.51, 0.372),
      0.154,
      angle,
      String(label),
      "#26343b",
      "#f5f4ea",
    );
  }
}
