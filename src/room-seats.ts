// Restrict sitting to the open end of a row in the same room. The player
// returns to their original spot, even in an aisle shared by two rows.
export function roomSeats(
  building: string,
  rooms:
    | [string, number, number, number, number, number][]
    | (string | number)[][]
    | [string | number, number, number, number, number, number][],
  chairs: number[][] | (number | boolean)[][],
) {
  const rows = new Map<(string | number)[], any>();
  for (const [sx, sz, top, angle, right] of chairs) {
    const room = rooms.find(
      ([, w, n, base, e, s]) =>
        (sx as number) > (w as number) &&
        (sx as number) < (e as number) &&
        (sz as number) > (n as number) &&
        (sz as number) < (s as number) &&
        (top as number) > (base as number) &&
        (top as number) < (base as number) + 0.91,
    );
    if (!room) continue;
    if (!rows.has(room)) rows.set(room, []);
    const spots = rows.get(room);
    const id = [building, room[0], spots.length].join("/");
    spots.push({
      sx,
      sz,
      top,
      angle,
      right,
      id,
      cos: Math.cos(angle as any),
      sin: Math.sin(angle as any),
    });
  }
  return (x: number, z: number, y: number) => {
    let best = 1.277,
      target: any;
    for (const [[, w, n, h, e, s], spots] of rows) {
      if (
        Math.abs(y - (h as number)) > 0.12 ||
        x <= (w as number) ||
        x >= (e as number) ||
        z <= (n as number) ||
        z >= (s as number)
      )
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
          approach: [x, z, h] as [number, number, string | number],
        };
      }
    }
    return target;
  };
}
