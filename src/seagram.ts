import type { World } from "./world.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
} from "three";
import { campusPhase } from "./campus-signals.ts";
import { hAngle, hPoint } from "./h-grade.ts";
import { signals, pedestrians } from "./seagram-heads.ts";

// One draw for all lit lenses. Select an index range when a signal
// changes so the geometry and the bulbs stay in place on the GPU.
const campusPoint = (x: number, z: number): [number, number] => [x, z];
function optics({
  name,
  signals,
  pedestrians,
  point = campusPoint,
  angle = 0,
}: {
  name: string;
  signals: number[][];
  pedestrians: number[][];
  point?: (x: number, z: number) => number[];
  angle?: number;
}) {
  const points: number[] = [],
    rgb: number[] = [],
    indices: number[] = [],
    phases: number[][] = [];
  const color = new Color();
  // Group by approach and lamp. University is the longer green.
  const directions = [0, 1].map(
    (): Record<"red" | "amber" | "green" | "walk" | "hand", number[]> => ({
      red: [],
      amber: [],
      green: [],
      walk: [],
      hand: [],
    }),
  );
  function face([u, v, y, d]: number[], depth: number) {
    const [x, z] = point(u, v);
    const a = angle + d * Math.PI * 0.5;
    const c = Math.cos(a),
      s = Math.sin(a);
    return (target: number[], tint: number, shape: number[][]) => {
      color.setHex(tint);
      const start = points.length / 3;
      for (const [dx, dy] of shape) {
        points.push(x + dx * c + depth * s, y + dy, z - dx * s + depth * c);
        rgb.push(color.r, color.g, color.b);
      }
      for (let i = 2; i < shape.length; i++)
        target.push(start, start + i - 1, start + i);
    };
  }
  const disc = (x: number, y: number, r: number) =>
    Array.from({ length: 14 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / 7),
      y + r * Math.sin((i * Math.PI) / 7),
    ]);
  for (const head of signals) {
    const paint = face(head, 0.149),
      lane = directions[head[3] % 2];
    paint(lane.red, 0xff3623, disc(0, 0.38, 0.142));
    paint(lane.amber, 0xffb91b, disc(0, 0, 0.14));
    paint(lane.green, 0x36ffd3, disc(0, -0.38, 0.136));
  }
  for (const box of pedestrians) {
    const paint = face(box, 0.127),
      { walk, hand } = directions[box[3] % 2];
    function stroke(
      to: number[],
      tint: number,
      x: number,
      y: number,
      x1: number,
      y1: number,
      w: number,
    ) {
      const s = (0.5 * w) / Math.hypot(x1 - x, y1 - y);
      const u = (y1 - y) * s,
        v = (x - x1) * s;
      paint(to, tint, [
        [x + u, y + v],
        [x1 + u, y1 + v],
        [x1 - u, y1 - v],
        [x - u, y - v],
      ]);
    }
    const orange = 0xff6027,
      white = 0xf8fff1;
    paint(hand, orange, [
      [-0.085, -0.137],
      [0.054, -0.137],
      [0.1, -0.029],
      [0.1, 0.031],
      [-0.097, 0.031],
    ]);
    for (let j = 0; j < 4; j++) {
      const x = -0.081 + j * 0.054;
      stroke(
        hand,
        orange,
        x,
        -0.018,
        x - 0.004,
        [0.135, 0.176, 0.149, 0.117][j],
        0.039,
      );
    }
    stroke(hand, orange, -0.06, -0.08, -0.154, 0.021, 0.048);
    paint(walk, white, disc(0.021, 0.148, 0.04));
    for (const [x, y, a, b, w] of [
      [-0.014, -0.031, 0.014, 0.094, 0.069],
      [-0.014, -0.014, 0.088, -0.171, 0.043],
      [-0.021, -0.016, -0.057, -0.107, 0.041],
      [-0.054, -0.099, -0.125, -0.159, 0.043],
      [-0.002, 0.074, 0.079, 0.003, 0.033],
      [0.076, 0.004, 0.139, 0.057, 0.028],
      [0.008, 0.072, -0.088, 0.043, 0.032],
      [-0.084, 0.05, -0.118, -0.035, 0.032],
    ])
      stroke(walk, white, x, y, a, b, w);
  }
  const [drive, avenue] = directions;
  function phase(a: string, b: string, c: string | null, d: string | null) {
    const first = indices.length;
    indices.push(
      ...drive[a as keyof typeof drive],
      ...avenue[b as keyof typeof avenue],
      ...(drive[c! as keyof typeof drive] ?? []),
      ...(avenue[d! as keyof typeof avenue] ?? []),
    );
    phases.push([first, indices.length - first]);
  }
  phase("red", "green", "hand", "walk");
  phase("red", "green", "hand", "hand");
  phase("red", "green", "hand", null);
  phase("red", "amber", "hand", "hand");
  phase("red", "red", "hand", "hand");
  phase("green", "red", "walk", "hand");
  phase("green", "red", "hand", "hand");
  phase("green", "red", null, "hand");
  phase("amber", "red", "hand", "hand");
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(rgb, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  const lens = new Mesh(
    geometry,
    new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  );
  lens.name = name + " • signal faces";
  return { lens, phases };
}

// One set of signals and where its heads stand.
export type Avenue = Parameters<typeof optics>[0] & { key: string };

function installSignalHeads(world: World, layout: Avenue) {
  const { lens, phases } = optics(layout);
  world.group.add(lens);
  let current = -1;
  const { center } = lens.geometry.boundingSphere!;
  return (p: { x: number; z: number }, clock: number) => {
    lens.visible =
      Math.abs(p.x - center.x) < 255 && Math.abs(p.z - center.z) < 255;
    if (!lens.visible) return;
    const next = campusPhase(layout.key, clock);
    if (next === current) return;
    current = next;
    lens.geometry.setDrawRange(...(phases[current] as [number, number]));
  };
}

// Separate batches allow each intersection to set its own draw range and
// remain invisible when the player is several blocks away.
export function installSeagram(world: World) {
  const seagram = {
    name: "University & Seagram",
    key: "universitySeagram",
    signals,
    pedestrians,
    point: hPoint,
    angle: hAngle,
  };
  const updates = [seagram, ...(world.avenueSignals ?? [])].map((layout) =>
    installSignalHeads(world, layout),
  );
  return (p: { x: number; z: number }, clock: number) => {
    for (const update of updates) update(p, clock);
  };
}
