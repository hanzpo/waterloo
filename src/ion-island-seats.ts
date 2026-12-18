export function islandReaders(
  { deck, dx, dz }: { deck: number; dx: number; dz: number },
  at: (a: number, r: number) => [number, number],
  validators: number[][],
  machines: number[][],
) {
  return [
    ...validators.map(([s, r, dir, rise = 0]) => {
      const [x, z] = at(s + dir * 0.007, r);
      return {
        x,
        z,
        y: deck + rise + 1.078,
        nx: dir * dx,
        nz: dir * dz,
        machine: false,
      };
    }),
    ...machines.map(([s, dir]) => {
      const [x, z] = at(s, dir * 0.345);
      return {
        x,
        z,
        y: deck + 1.236,
        nx: dir * dz,
        nz: -dir * dx,
        machine: true,
      };
    }),
  ];
}

export function islandSeat(
  {
    name,
    deck,
    angle,
    location,
  }: {
    name: string;
    deck: number;
    angle: number;
    location: (u: number, v: number) => [number, number];
  },
  at: (a: number, offset: number) => [number, number],
  benches: number[][],
  x: number,
  z: number,
  y: number,
  origin = 0,
) {
  const [v, r] = location(x, z);
  for (const [i, [s, offset, side]] of benches.entries()) {
    const along = v + origin - s,
      depth = side * (r - offset);
    if (Math.abs(along) > 0.93 || depth < 0.24 || depth > 1.06) continue;
    const seat = along < 0 ? -1 : 1;
    const [sx, sz] = at(s + seat * 0.461, offset);
    return {
      id: name + "/" + i + "/" + seat,
      x: sx,
      y: deck + 0.462,
      z: sz,
      angle: angle + (side * Math.PI) / 2,
      approach: [x, z, y],
    };
  }
  return undefined;
}
