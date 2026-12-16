import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import type { MeshStandardMaterial } from "three";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { pane } from "./door-joinery.ts";
import { service } from "./student-stalls.ts";
import { union } from "./student-floor.ts";
import { chalk, frame, partition, taskLight } from "./student-room.ts";

const side = PI / 2 + 0.115;
const { point } = axes(-29.435, -164.311, side);

// 1200 and the adjacent store rooms. Keep the west door bank, passerby
// lane and end of the 1558A ramp independent of the queue for meals.
export function kitchen(b: Build, world: World) {
  const wall = [
    point(-4.904),
    [-34.187, -159.831],
    [-38.128, -161.65],
    [-38.267, -172.465],
    point(9.072),
    point(5.019),
  ];
  for (let i = 1; i < wall.length; i++)
    partition(b, wall[i - 1], wall[i], 5.233, 0xe7dbc8);
  const box = (
    u: number,
    y: number,
    d: number,
    w: number,
    h: number,
    depth: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = point(u, d);
    b.box(x, y, z, w, h, depth, c, side, 0, 0, m);
  };
  const letter = (
    u: number,
    y: number,
    d: number,
    w: number,
    h: number,
    label: string,
  ) => {
    const [x, z] = point(u, d);
    b.sign(x, y, z, w, h, side, label, "#2a302c", "#fff0db");
  };
  // The till is recessed into its own bay, with a lower hand-off counter
  // facing the main east passage. The kitchen behind is staff space.
  b.walls.add(wall[0], wall.at(-1)!, 0.124);
  for (const u of [-4.51, 4.61])
    box(u, 2.646, -1.584, 0.83, 5.217, 3.285, 0xc5a783);
  box(0.049, 4.133, -0.059, 8.291, 2.243, 0.201, chalk);
  box(0.049, 2.941, -1.462, 8.271, 0.293, 3.241, 0x595951);
  box(0.049, 3.054, 0.092, 8.303, 0.856, 0.154, frame);
  letter(-1.627, 3.067, 0.18, 4.646, 0.644, "Chef and the Farmer");
  letter(2.479, 3.075, 0.182, 2.533, 0.272, "SMOKEHOUSE");
  box(0.044, 2.624, 0.015, 8.311, 0.053, 0.12, 0xf6d291, t.lit);
  box(0.038, 1.531, -3.118, 8.367, 3.026, 0.129, 0xe1dcd0);
  box(0.041, 0.519, -2.612, 8.342, 0.944, 0.914, 0x939997);
  box(0.041, 1.002, -2.612, 8.369, 0.069, 0.951, 0xbfc3c0, t.zinc);
  for (const u of [-2.839, 0, 2.841]) {
    const [x, z] = point(u, -1.553);
    taskLight(b, x, 2.769, z, 2.393, side);
    box(u, 0.513, -2.14, 2.688, 0.788, 0.036, 0x5f6565);
    box(u, 0.821, -2.109, 0.321, 0.063, 0.085, 0xd2cecc);
  }
  box(2.198, 2.393, -2.513, 3.173, 0.919, 1.072, 0x828481, t.zinc);
  box(2.198, 2.014, -2.413, 3.556, 0.196, 1.501, 0xcacbca, t.zinc);
  box(2.198, 1.129, -2.559, 3.031, 0.192, 0.853, 0x3f4145);
  for (let i = 0; i < 6; i++) {
    const u = 0.99 + i * 0.481;
    box(u, 1.212, -2.548, 0.073, 0.136, 0.748, frame);
    box(u, 1.14, -2.082, 0.082, 0.082, 0.165, 0xda5d4a);
  }
  letter(
    -2.153,
    2.032,
    -3.036,
    2.877,
    0.796,
    "Brisket   /   Grilled vegetables",
  );
  for (const [u, w, h] of [
    [-1.618, 5.024, 1.002],
    [2.552, 3.311, 0.883],
  ]) {
    box(u, 0.503, -0.437, w, 0.734, 0.765, 0xa67950);
    box(u, 0.097, -0.45, w, 0.136, 0.643, 0x353837);
    box(u, h, -0.433, w, 0.089, 0.99, 0xe0ddd4);
    if (h > 0.99) box(u, 0.884, -0.438, w, 0.173, 0.769, 0x846344);
  }
  for (let i = 0; i < 9; i++)
    box(-3.759 + i * 0.893, 0.513, -0.052, 0.015, 0.711, 0.012, 0x61483b);
  // Glazed hot line, pans and lit hot pass.
  for (const u of [-3.791, -2.123, -0.456])
    box(u, 1.351, -0.224, 0.029, 0.638, 0.047, 0xbec0bc);
  box(-2.123, 1.666, -0.392, 3.397, 0.078, 0.511, 0xb6b6b2);
  box(-2.123, 1.621, -0.399, 3.213, 0.024, 0.28, 0xffd498, t.lit);
  const [X, Z] = point(-2.123, -0.205);
  pane(b, X, 1.339, Z, 3.321, 0.591, t.insideGlass, 0xf1ffff, side);
  for (let i = 0; i < 6; i++) {
    const u = -3.471 + i * 0.534;
    box(u, 1.093, -0.502, 0.513, 0.124, 0.493, 0xb9bcb8, t.zinc);
    box(
      u,
      1.142,
      -0.501,
      0.462,
      0.047,
      0.423,
      [0xa15b2d, 0x914220, 0xa3b950, 0xc18536, 0x718744, 0x80502c][i],
    );
  }
  box(0.135, 1.147, -0.377, 0.101, 0.258, 0.083, 0x303337);
  box(0.135, 1.292, -0.386, 0.51, 0.314, 0.065, 0x191b1d);
  box(0.135, 1.284, -0.346, 0.472, 0.264, 0.017, 0x4e635a);
  box(0.417, 1.104, -0.044, 0.128, 0.117, 0.168, 0x272524);
  letter(2.608, 1.735, -3.038, 1.773, 0.294, "PICK UP");
  const add = service(b, world);
  add(13, ...union.local(...point(0.15, 0)), side - union.angle, 0, 1.042);
}
