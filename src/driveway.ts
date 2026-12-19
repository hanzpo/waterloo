import type { Point, TownTile } from "./types.ts";

export interface Bay {
  x: number;
  z: number;
  angle: number;
}

const pitch = 5.3,
  body = { length: 4.5, width: 1.86 };

export function driveRings(town: TownTile | undefined, [ox, oz]: number[]) {
  return (town?.drives ?? []).map(([, , flat]) => {
    const ring: Point[] = [];
    let x = 0,
      z = 0;
    for (let i = 0; i + 1 < flat.length; i += 2) {
      x += flat[i];
      z += flat[i + 1];
      ring.push([ox + x / 50, oz + z / 50]);
    }
    return ring;
  });
}

function within(ring: Point[], x: number, z: number) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  }
  return hit;
}

function toRing(ring: Point[], x: number, z: number) {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j],
      dx = ring[i][0] - ax,
      dz = ring[i][1] - az,
      t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1),
      k = Math.min(1, Math.max(0, t));
    best = Math.min(best, Math.hypot(x - ax - dx * k, z - az - dz * k));
  }
  return best;
}

export const gapOf = (a: Point[], b: Point[]) =>
  Math.min(
    ...a.map(([x, z]) => toRing(b, x, z)),
    ...b.map(([x, z]) => toRing(a, x, z)),
  );

// The cars that fit on a driveway, nose to the street, from the house out.
export function baysOn(ring: Point[], house: Point[]) {
  let fx = 0,
    fz = 0,
    longest = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length],
      d = Math.hypot(u - x, v - z);
    if (d <= longest) return;
    longest = d;
    fx = (u - x) / d;
    fz = (v - z) / d;
  });
  const spread = (list: Point[], x: number, z: number) => {
    const k = list.map((p) => p[0] * x + p[1] * z);
    return [Math.min(...k), Math.max(...k)];
  };
  const [l0, l1] = spread(ring, fx, fz),
    [w0, w1] = spread(ring, -fz, fx);
  // A driveway about as wide as it is long leads away from the house.
  if (l1 - l0 < 1.7 * (w1 - w0)) {
    const [h0, h1] = spread(house, fx, fz),
      [g0, g1] = spread(house, -fz, fx);
    const shared = Math.min(l1, h1) - Math.max(l0, h0),
      beside = Math.min(w1, g1) - Math.max(w0, g0);
    if (beside < shared) [fx, fz] = [-fz, fx];
  }
  const mean = (list: Point[], k: 0 | 1) =>
    list.reduce((sum, p) => sum + p[k], 0) / list.length;
  const along = ([x, z]: Point) => x * fx + z * fz,
    across = ([x, z]: Point) => x * fz - z * fx;
  const home = along([mean(house, 0), mean(house, 1)]);
  let s = ring.map(along),
    from = Math.min(...s),
    to = Math.max(...s);
  if (home - from > to - home) {
    fx = -fx;
    fz = -fz;
    s = ring.map(along);
    from = Math.min(...s);
    to = Math.max(...s);
  }
  const t = ring.map(across),
    left = Math.min(...t),
    width = Math.max(...t) - left,
    columns = Math.max(1, Math.floor(width / 2.45));
  const bays: Bay[] = [];
  for (let a = from + 0.4 + body.length / 2; a + body.length / 2 < to; ) {
    let any = false;
    for (let k = 0; k < columns; k++) {
      const c = left + (width * (k + 0.5)) / columns;
      const inside = [-1, 0, 1].every((i) =>
        [-1, 1].every((j) => {
          const u = a + (i * body.length) / 2,
            w = c + (j * body.width) / 2;
          return within(ring, u * fx + w * fz, u * fz - w * fx);
        }),
      );
      if (!inside) continue;
      any = true;
      bays.push({
        x: a * fx + c * fz,
        z: a * fz - c * fx,
        angle: Math.atan2(fx, fz),
      });
    }
    a += any ? pitch : 0.5;
  }
  return bays;
}
