import type { AisleSeat } from "./types.ts";
// Restrict sitting to the open end of a row in the same room. The player
// returns to their original spot, even in an aisle shared by two rows.
interface Row {
  sx: number;
  sz: number;
  top: number;
  angle: number;
  right: number;
  id: string;
  cos: number;
  sin: number;
}
export function roomSeats(
  building: string,
  rooms:
    | [string, number, number, number, number, number][]
    | (string | number)[][]
    | [string | number, number, number, number, number, number][],
  chairs: (number | boolean)[][],
) {
  const rows = new Map<(string | number)[], Row[]>();
  for (const [sx, sz, top, angle, right] of chairs as number[][]) {
    const room = rooms.find(
      ([, w, n, base, e, s]) =>
        sx > (w as number) &&
        sx < (e as number) &&
        sz > (n as number) &&
        sz < (s as number) &&
        top > (base as number) &&
        top < (base as number) + 0.91,
    );
    if (!room) continue;
    if (!rows.has(room)) rows.set(room, []);
    const spots = rows.get(room)!;
    const id = [building, room[0], spots.length].join("/");
    spots.push({
      sx,
      sz,
      top,
      angle,
      right,
      id,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
    });
  }
  return (x: number, z: number, y: number) => {
    let best = 1.277,
      target: AisleSeat | undefined;
    for (const [[, w, n, h, e, s], spots] of rows as Map<number[], Row[]>) {
      if (Math.abs(y - h) > 0.12 || x <= w || x >= e || z <= n || z >= s)
        continue;
      for (const { sx, sz, top, angle, right, id, cos, sin } of spots) {
        const dx = x - sx,
          dz = z - sz;
        const along = dx * sin + dz * cos;
        if (Math.abs(along) > 0.463) continue;
        const across = (dx * cos - dz * sin) * (right ? 1 : -1);
        if (across < 0.39) continue;
        const distance = dx * dx + dz * dz;
        if (distance >= best) continue;
        best = distance;
        target = {
          id,
          x: sx,
          z: sz,
          y: top,
          angle,
          approach: [x, z, h],
        };
      }
    }
    return target;
  };
}
