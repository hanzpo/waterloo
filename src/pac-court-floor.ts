import type { Walls } from "./motion.ts";
import { axes, floorWalls, onPlan } from "./plan.ts";

// The four diagonal portals, the bleacher ends and the open divider all
// refer to the same floor drawing. +v points away from the pool.
const frame = axes(-97, -206, -0.754);
export const courtLevel = -2.427,
  galleryLevel = 3.871;
const cx = 2.43,
  cz = 0.525,
  maple = courtLevel,
  gallery = galleryLevel;
const plan = [
  [-19.05, -16.88],
  [-15.2, -20.68],
  [20, -20.68],
  [23.96, -16.88],
  [23.96, 17.48],
  [20, 21.73],
  [20, 39.49],
  [-15.2, 39.49],
  [-15.2, 21.73],
  [-19.05, 17.48],
];

const entries = ["North", "East", "South", "West"];
const corners = [0, 2, 4, 8];
export const arenaGates = corners.map((index, i) => {
  const [u, v] = plan[index],
    [x, z] = plan[index + 1];
  const a = Math.atan2(z - v, u - x);
  return {
    ...frame.door("PAC", (u + x) / 2, (v + z) / 2, a, 5.334, maple, true),
    kind: "arena",
    portal: entries[i],
    banks: 3,
    clear: 5.18,
    post: 0.106,
    swing: 1,
  };
});

// The individual seats have three aisles. The team side has four aisles
// and a narrower central block, leaving room for the scoring table.
const stands = [
  { side: -1, start: 9.05, run: 0.786, aisles: [-9.032, 0, 9.032] },
  {
    side: 1,
    start: 10.194,
    run: 0.698,
    aisles: [-9.032, -1.928, 1.928, 9.032],
  },
];
const rows = 13,
  rise = 0.337,
  halfAisle = 0.66,
  last = 19.268,
  rear = maple + rise * rows;
const stairStart = 13.72,
  stairEnd = 16.74,
  stairInside = 19.54;

function seatSteps(bank: (typeof stands)[number], r: number) {
  return (
    maple +
    Math.min(rows, Math.max(0, (r - bank.start) / bank.run + 0.25)) * rise
  );
}

// Pick the correct sheet of the floor above the door banks. The exposed
// bridge runs along the pool end only, with open air at the scoreboard.
export function arenaHeight(x: number, z: number, height = 0) {
  if (x < -141 || x > -63 || z < -237 || z > -162) return;
  const [u, v] = frame.local(x, z);
  if (!onPlan(u, v, plan)) return;
  const r = Math.abs(u - cx),
    length = Math.abs(v - cz);
  if (height > courtLevel + 2.638) {
    if (r >= last) {
      const walk = (length - stairStart) / (stairEnd - stairStart);
      return rear + Math.max(0, Math.min(1, walk)) * (gallery - rear);
    }
    if (v < -18.42 || (r >= 16.08 && length >= stairEnd)) return gallery;
  }
  if (r < last && length <= 14.512) {
    const bank = stands[Number(u > cx)];
    if (r >= bank.start) return seatSteps(bank, r);
  }
  return maple;
}

export function arenaWalls(walls: Walls) {
  const layer = (lo: number, hi: number) =>
    floorWalls(walls.between(lo, hi), frame);
  const outer = layer(-3.479, 6.861),
    lower = layer(-3.479, -0.509),
    upper = layer(-0.419, galleryLevel - 0.327),
    balcony = layer(0.721, 6.861);
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length];
    if (!corners.includes(i)) {
      outer.add(a, b, 0.092);
      continue;
    }
    upper.add(a, b, 0.099);
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [l, r] of [
      [a, b],
      [b, a],
    ]) {
      const inset = (1 - 5.334 / w) / 2;
      lower.add(
        l,
        [l[0] + (r[0] - l[0]) * inset, l[1] + (r[1] - l[1]) * inset],
        0.071,
      );
    }
  }
  for (const s of [-1, 1]) {
    // Only the two portable end hoops have stanchions on the floor.
    lower.rect(cx, cz + 16.422 * s, 1.224, 2.448);
    // Concrete piers on either side of the retractable partition.
    lower.rect(cx + 17.253 * s, 20.804, 0.581, 0.716);
  }
  for (const { side, start, aisles } of stands) {
    const at = (r: number, a: number): [number, number] => [
      cx + side * r,
      cz + a,
    ];
    let left = -14.512;
    for (const path of [...aisles, 14.512 + halfAisle]) {
      const right = path - halfAisle;
      for (const x of [start, last])
        outer.add(at(x, left), at(x, right), 0.013, false);
      for (const v of [left, right])
        outer.add(at(start, v), at(last, v), 0.013, false);
      left = path + halfAisle;
    }
    lower.add(at(last, -14.512), at(last, 14.512));
    for (const s of [-1, 1]) {
      balcony.add(
        at(stairInside, stairStart * s),
        at(stairInside, stairEnd * s),
        0.035,
        false,
      );
      balcony.add(
        at(stairInside, stairEnd * s),
        at(16.08, stairEnd * s),
        0.035,
        false,
      );
      balcony.add(
        at(16.08, stairEnd * s),
        at(16.08, s < 0 ? -18.945 : 21.205),
        0.035,
        false,
      );
    }
  }
  balcony.add([cx - 16.08, -18.42], [cx + 16.08, -18.42], 0.042, false);
}

// Every aisle-end position has a clear standing return. The world height
// of the pan is separate from the level of the adjoining half-step.
export function arenaSeatNear(x: number, z: number, y: number) {
  if (x < -123 || x > -70 || z < -232 || z > -180) return;
  const [u, v] = frame.local(x, z);
  const r = Math.abs(u - cx),
    bank = stands[Number(u > cx)],
    { side, aisles, start, run } = bank;
  const row = Math.max(
    0,
    Math.min(rows - 1, Math.round((r - start) / run - 0.672)),
  );
  const centre = start + (row + 0.672) * run,
    feet = seatSteps(bank, centre);
  if (Math.abs(r - centre) > 0.559 || Math.abs(y - feet) > 0.405) return;
  for (const aisle of aisles) {
    const delta = v - cz - aisle;
    if (Math.abs(delta) > halfAisle + 0.033) continue;
    const sign = delta > 0 ? 1 : -1;
    // The press box displaces the last three places on the inside of
    // both central aisles. A player can still sit across the same step.
    if (side > 0 && Math.abs(aisle) < 2 && row >= 10 && sign * aisle < 0)
      continue;
    const su = cx + side * centre;
    const [sx, sz] = frame.point(su, cz + aisle + sign * (halfAisle + 0.241));
    return {
      id: `PAC/${side}/${aisle}/${sign}/${row}`,
      x: sx,
      z: sz,
      y: maple + rise * (row + 1) + (side < 0 ? 0.415 : 0.407),
      angle: frame.angle - (side * Math.PI) / 2,
      approach: [...frame.point(su, cz + aisle), feet],
    };
  }
  return undefined;
}
