import { roomRotation } from "./engineering-axes.ts";

// The chair, its padded back and its approach are all specified from
// the same local layout as the desktop. Keep chair IDs stable when a
// room uses several separate runs of tables.
export function place(frame, inventory, id, x, z, yaw, approach, pan = 0.456) {
  const [u, v] = frame.at(x, z);
  const target = {
    id,
    x: u,
    z: v,
    y: frame.level + pan,
    angle: roomRotation + yaw,
  };
  if (approach) target.approach = [...frame.at(...approach), frame.level];
  inventory.push(target);
  return { x, z, yaw };
}

export function studyGroup(frame, inventory, name) {
  const tables = [];
  function table(
    x,
    z,
    w,
    d,
    turned,
    places,
    sides,
    approach = 0,
    finish = "walnut",
    omit,
  ) {
    const chairs = [];
    const id = name + "/" + tables.length;
    for (const side of sides) {
      const r = side * (d / 2 + 0.293);
      const at = (offset) =>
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
export function furnitureWalls(wall, groups) {
  for (const group of groups) {
    for (const { x, z, w, d, turned, chairs } of group.tables) {
      const p = (u, v) => (turned ? [x + v, z + u] : [x + u, z + v]);
      const gap = Math.min(0.256, d / 2);
      const width = w / 2 - gap;
      wall(p(-width, -d / 2 + gap), p(width, -d / 2 + gap), gap, false);
      if (d / 2 > gap + 0.032)
        wall(p(-width, d / 2 - gap), p(width, d / 2 - gap), gap, false);
      const seat = (s) => (turned ? s.x : s.z);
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
