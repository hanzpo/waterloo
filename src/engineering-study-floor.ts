import type { Point } from "./types.ts";
import type { roomFrame } from "./engineering-axes.ts";
import { roomRotation } from "./engineering-axes.ts";

// The chair, its padded back and its approach are all specified from
// the same local layout as the desktop. Keep chair IDs stable when a
// room uses several separate runs of tables.
interface Target {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

export function place(
  frame: ReturnType<typeof roomFrame>,
  inventory: Target[],
  id: string,
  x: number,
  z: number,
  yaw: number,
  approach?: number[],
  pan = 0.456,
) {
  const [u, v] = frame.at(x, z);
  const target: Target = {
    id,
    x: u,
    z: v,
    y: frame.level + pan,
    angle: roomRotation + yaw,
  };
  if (approach)
    target.approach = [
      ...frame.at(...(approach as [number, number])),
      frame.level,
    ];
  inventory.push(target);
  return { x, z, yaw };
}

// One study table and the chairs around it.
export interface StudyTable {
  x: number;
  z: number;
  w: number;
  d: number;
  turned: boolean;
  chairs: { x: number; z: number; yaw: number }[];
  finish: string;
}

export function studyGroup(
  frame: ReturnType<typeof roomFrame>,
  inventory: Target[],
  name: string,
) {
  const tables: StudyTable[] = [];
  function table(
    x: number,
    z: number,
    w: number,
    d: number,
    turned: boolean,
    places: number,
    sides: number[],
    approach: number | number[] = 0,
    finish = "walnut",
    omit?: number[],
  ) {
    const chairs: { x: number; z: number; yaw: number }[] = [];
    const id = name + "/" + tables.length;
    for (const side of sides) {
      const r = side * (d / 2 + 0.293);
      const at = (offset: number): [number, number] =>
        turned ? [x + r, z + offset] : [x + offset, z + r];
      const yaw = turned ? (-Math.PI / 2) * side : side === 1 ? Math.PI : 0;
      for (let i = 0; i < places; i++) {
        if (omit?.includes((i + 1) * side)) continue;
        const offset = w * ((i + 0.5) / places - 0.5);
        const end = i === 0 ? -1 : i === places - 1 ? 1 : 0;
        const aisle = Array.isArray(approach)
          ? approach.includes(end)
          : approach === end;
        const stand = aisle && end ? at(offset + end * 0.748) : undefined;
        chairs.push(
          place(
            frame,
            inventory,
            id + "/" + side + "/" + i,
            ...at(offset),
            yaw,
            stand,
          ),
        );
      }
    }
    tables.push({ x, z, w, d, turned, chairs, finish });
  }
  return { name, tables, table };
}
export function furnitureWalls(
  wall: (a: Point, b: Point, gap: number, d: boolean) => void,
  groups: { tables: Omit<StudyTable, "finish">[] }[],
) {
  for (const group of groups) {
    for (const { x, z, w, d, turned, chairs } of group.tables) {
      const p = (u: number, v: number): Point =>
        turned ? [x + v, z + u] : [x + u, z + v];
      const gap = Math.min(0.256, d / 2);
      const width = w / 2 - gap;
      wall(p(-width, -d / 2 + gap), p(width, -d / 2 + gap), gap, false);
      if (d / 2 > gap + 0.032)
        wall(p(-width, d / 2 - gap), p(width, d / 2 - gap), gap, false);
      const seat = (s: { x: number; z: number }) => (turned ? s.x : s.z);
      const rows = new Set(chairs.map(seat));
      for (const r of rows) {
        const row = chairs.filter((c) => seat(c) === r);
        let k = 0;
        for (let j = 1; j <= row.length; j++) {
          const a = row[j - 1],
            b = row[j];
          if (b && Math.hypot(a.x - b.x, a.z - b.z) < 1.04) continue;
          wall([row[k].x, row[k].z], [a.x, a.z], 0.242, false);
          k = j;
        }
      }
    }
  }
}
