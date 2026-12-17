import { clamp } from "./scalar.ts";
import { stepY } from "./stair-steps.ts";

// A scooter or bike: where its axles are along its length, the wheel radii
// and the gap under the frame. The ground under the wheels is at y = 0.
export interface Axles {
  front: number;
  rear: number;
  radii: [front: number, rear: number];
  belly: number;
}
// The height of each wheel centre, and how fast it falls.
export interface Wheels {
  x: number;
  z: number;
  pitch: number;
  heights: [front: number, rear: number];
  floors: [front: number, rear: number];
  fall: [front: number, rear: number];
}
// Paving is drawn a little above the height that people walk at.
export const clearance = 0.022;
const gravity = 18;
const arc = [0.2, 0.4, 0.55, 0.68, 0.8, 0.89, 0.96].flatMap((k) => [-k, k]);

// The height of a wheel centre that touches the ground, so a kerb or a step
// meets the tyre in front of the axle and not the spokes.
function centreHeight(
  ground: (along: number) => number,
  along: number,
  r: number,
) {
  const middle = ground(along),
    ahead = ground(along + 0.85 * r),
    behind = ground(along - 0.85 * r);
  if (Math.abs(ahead + behind - 2 * middle) < 0.012)
    return middle + Math.hypot(r, (ahead - behind) / 1.7);
  let top = middle + r;
  for (const k of arc) {
    const height = ground(along + k * r);
    if (height - middle < r)
      top = Math.max(top, height + r * Math.sqrt(1 - k * k));
  }
  return top;
}

export function rollWheels(
  last: Wheels | null,
  x: number,
  z: number,
  angle: number,
  y: number,
  { front, rear, radii, belly }: Axles,
  dt: number,
) {
  const s = Math.sin(angle),
    c = Math.cos(angle);
  // Another storey behind a wall or under a bridge is not the ground here.
  const ground = (along: number) => {
    const height = stepY(x + s * along, z + c * along, y);
    return Math.abs(height - y) < 0.9 ? height : y;
  };
  const near =
    last &&
    Math.hypot(x - last.x, z - last.z) < 1.5 &&
    last.heights.every((h, i) => Math.abs(h - radii[i] - y) < 1.2);
  // A pitched bike carries its wheels ahead of or behind their place.
  const floorsAt = (pitch: number): Wheels["floors"] => {
    const place = (axle: number, r: number) =>
      axle * Math.cos(pitch) + r * Math.sin(pitch);
    return [
      centreHeight(ground, place(front, radii[0]), radii[0]),
      centreHeight(ground, place(rear, radii[1]), radii[1]),
    ];
  };
  const base = front - rear,
    pitchOf = ([a, b]: Wheels["heights"]) =>
      -Math.asin(clamp((a - radii[0] - b + radii[1]) / base, -0.67, 0.67));
  let floors = floorsAt(near ? last.pitch : 0);
  if (!near) floors = floorsAt(pitchOf(floors));
  const wheels: Wheels = near
    ? last
    : { x, z, pitch: 0, heights: [...floors], floors, fall: [0, 0] };
  for (const i of [0, 1]) {
    wheels.fall[i] -= gravity * dt;
    const height = wheels.heights[i] + wheels.fall[i] * dt;
    if (height <= floors[i]) {
      wheels.fall[i] = dt
        ? Math.min(0, (floors[i] - wheels.floors[i]) / dt)
        : 0;
      wheels.heights[i] = floors[i];
    } else wheels.heights[i] = height;
  }
  wheels.floors = floors;
  wheels.x = x;
  wheels.z = z;
  const pitch = pitchOf(wheels.heights);
  wheels.pitch = pitch;
  const root =
    wheels.heights[1] - radii[1] * Math.cos(pitch) + rear * Math.sin(pitch);
  const bottomOut = Math.max(0, ground(0) - root - belly);
  return { wheels, y: root + bottomOut + clearance, pitch };
}
