// Turns a closed tour over the road graph into the line that a car drives:
// the middle of its own lane, with a round corner at each turn.
const cruises = [16, 15, 13.5, 12.5, 11, 6, 10];
const pitch = 1.5;

// How far the middle of a lane is from the line of the road, to the right.
function laneSide({ width, lanes, oneway }, inner) {
  const lane = Math.min(3.4, width / Math.max(1, lanes));
  const each = oneway ? lanes : Math.max(1, Math.floor(lanes / 2));
  const edge = Math.min(width / 2, (lanes * lane) / 2);
  return edge - lane / 2 - (inner && each > 1 ? lane : 0);
}

const turnOf = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

function blur(list, spread) {
  const n = list.length,
    reach = Math.min(Math.ceil(2.6 * spread), (n - 1) >> 1);
  const weight = Array.from({ length: reach + 1 }, (_, k) => Math.exp(-0.5 * (k / spread) ** 2));
  const total = weight.reduce((a, w, k) => a + (k ? 2 : 1) * w, 0);
  return list.map((v, i) => {
    let sum = v * weight[0];
    for (let k = 1; k <= reach; k++)
      sum += weight[k] * (list[(i + k) % n] + list[(i + n - k) % n]);
    return sum / total;
  });
}

// Both directions of a road round its corners on the same curve, so two cars
// that meet in a bend keep the same space between them as on a straight.
export function tourLine(edges, tour, inner, push) {
  let xs = [],
    zs = [],
    sides = [];
  const tops = [];
  for (const step of tour) {
    const edge = edges[Math.abs(step) - 1];
    const points = step > 0 ? edge.points : edge.points.slice().reverse();
    const side = laneSide(edge, inner);
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / pitch));
      for (let k = 0; k < n; k++) {
        xs.push(a[0] + ((b[0] - a[0]) * k) / n);
        zs.push(a[1] + ((b[1] - a[1]) * k) / n);
        sides.push(side);
        tops.push(cruises[edge.kind]);
      }
    }
  }
  xs = blur(xs, 4.2 / pitch);
  zs = blur(zs, 4.2 / pitch);
  sides = blur(sides, 6 / pitch);
  const n = xs.length;
  const place = (x, i) => {
    const a = (i + n - 1) % n,
      b = (i + 1) % n;
    const dx = xs[b] - xs[a],
      dz = zs[b] - zs[a],
      l = Math.hypot(dx, dz) || 1;
    return {
      x: x - (dz / l) * sides[i],
      z: zs[i] + (dx / l) * sides[i],
      top: tops[i],
      dx: dx / l,
      dz: dz / l,
    };
  };
  const shifts = blur(xs.map((x, i) => push(place(x, i))), 8 / pitch);
  sides = sides.map((side, i) => side + shifts[i]);
  return thin(relax(xs.map(place)));
}

// A right turn off a wide road can still fold the lane more than a car can
// steer. Pull such a place smooth.
function relax(line) {
  for (let pass = 0; pass < 80; pass++) {
    const m = line.length;
    const hot = new Set();
    for (let i = 0; i < m; i++) {
      const a = line[(i + m - 1) % m],
        b = line[i],
        c = line[(i + 1) % m];
      const u = Math.hypot(b.x - a.x, b.z - a.z),
        v = Math.hypot(c.x - b.x, c.z - b.z);
      if (u < 0.5) {
        hot.add(i);
        b.drop = true;
        continue;
      }
      const bend = Math.abs(
        turnOf(Math.atan2(b.x - a.x, b.z - a.z), Math.atan2(c.x - b.x, c.z - b.z)),
      );
      if (bend / ((u + v) / 2) < 0.2) continue;
      for (let k = -2; k <= 2; k++) hot.add((i + k + m) % m);
    }
    if (!hot.size) break;
    const moved = [...hot].map((i) => {
      const a = line[(i + m - 1) % m],
        c = line[(i + 1) % m];
      return [line[i], (a.x + c.x) / 2, (a.z + c.z) / 2];
    });
    for (const [p, x, z] of moved) {
      p.x += (x - p.x) * 0.6;
      p.z += (z - p.z) * 0.6;
    }
    line = line.filter((p) => !p.drop);
  }
  return line;
}

// Keep a point only where the line bends or the speed changes.
function thin(line) {
  const points = [],
    limits = [];
  let i = 0;
  while (i < line.length) {
    const a = line[i];
    points.push(a.x, a.z);
    limits.push(a.top);
    let j = i + 1;
    for (; j + 1 < line.length && line[j].top === a.top; j++) {
      const b = line[j + 1];
      const dx = b.x - a.x,
        dz = b.z - a.z,
        l = Math.hypot(dx, dz);
      if (l > 23) break;
      let off = 0;
      for (let k = i + 1; k <= j; k++)
        off = Math.max(off, Math.abs((line[k].x - a.x) * dz - (line[k].z - a.z) * dx) / l);
      if (off > 0.11) break;
    }
    i = j;
  }
  return { points, limits };
}
