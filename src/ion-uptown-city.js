import land from "./ion-uptown-land.json" with { type: "json" };
import { cornerHeight } from "./caroline-corner.js";
import { trimTile } from "./city-overlap.js";
import { tileSize } from "./city-plan.js";

// The initial outlines are the full street plates. Subsequent loops
// describe the raised walks, islands and gutters. Plan coordinates are
// 50 mm units from [950,1280], simplified at curb scale.
const rings = land.rings.map((row) => {
  const p = row.map((v, i) => v / 20 + (i % 2 ? 1280 : 950));
  let x0 = Infinity,
    x1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    z0 = Math.min(z0, p[i + 1]);
    z1 = Math.max(z1, p[i + 1]);
  }
  return { p, x0, x1, z0, z1 };
});
const streets = rings.slice(0, land.paving);
const walks = rings.slice(land.paving);

function inside(list, x, z) {
  for (const ring of list) {
    if (x < ring.x0 || x > ring.x1 || z < ring.z0 || z > ring.z1) continue;
    const p = ring.p;
    let crossed = false;
    for (let j = p.length - 2, i = 0; i < p.length; j = i, i += 2) {
      const a = p[i + 1];
      const b = p[j + 1];
      if (a > z !== b > z && x < p[i] + ((z - a) * (p[j] - p[i])) / (b - a))
        crossed = !crossed;
    }
    if (crossed) return true;
  }
  return false;
}

const west = streets.filter((ring) => ring.x0 < 900 && ring.z1 > 1690);
const theta = (4.3 * Math.PI) / 180;
const c = Math.cos(theta);
const s = Math.sin(theta);

// The lots slope up from the rail corridor. These are the same grade
// breaks used to split the street mesh before applying the survey lift.
function carolineRise(x, z) {
  const u = (x - 1048) * c - (z - 1580) * s;
  const v = (x - 1048) * s + (z - 1580) * c;
  return Math.max(
    0,
    Math.min(
      -0.0258 * u - 0.27348,
      0.041 * v + 4.018,
      -0.0108 * u + 0.045 * v + 3.3183,
      0.065 * u + 10.725,
      -0.02868 * u - 0.074 * v + 14.57,
      1.148,
      Math.max(0.054 * u + 4.914, -0.061 * v),
    ),
  );
}

export function streetHeight(x, z) {
  if (x < 826 || x > 1307 || z < 1283 || z > 2040) return;
  const corner = cornerHeight(x, z);
  if (corner !== undefined) return corner;
  const base = inside(west, x, z) ? carolineRise(x, z) : 0;
  if (inside(walks, x, z)) return base + 0.16;
  if (base || inside(streets, x, z)) return base + 0.025;
}

// A map way can cross the entire junction between two vertices. Split it
// at each entry and exit, retaining the continuations on the surrounding
// city grid. The map still uses the original, continuous OSM ways.
function crossings(x, z, dx, dz) {
  const cuts = [0, 1];
  for (const { p, x0, z0, x1, z1 } of streets) {
    if (
      Math.min(x, x + dx) > x1 ||
      Math.max(x, x + dx) < x0 ||
      Math.min(z, z + dz) > z1 ||
      Math.max(z, z + dz) < z0
    )
      continue;
    for (let j = p.length - 2, i = 0; i < p.length; j = i, i += 2) {
      const a = p[i] - x,
        b = p[i + 1] - z;
      const u = p[j] - p[i],
        v = p[j + 1] - p[i + 1];
      const det = dx * v - dz * u;
      if (Math.abs(det) < 1e-8) continue;
      const t = (a * v - b * u) / det;
      const r = (a * dz - b * dx) / det;
      if (t > 0 && t < 1 && r >= 0 && r <= 1) cuts.push(t);
    }
  }
  return cuts.sort((a, b) => a - b);
}

export function uptownTile(key, data) {
  if (!/^[23]_[345]$/.test(key)) return data;
  // Former green space, surface lots and the Seagram service yards.
  if (key === "2_3")
    data = trimTile(key, data, {
      buildings: [
        [984.8, 1532.1],
        [931.6, 1508.6],
        [895.4, 1548.4],
        [971.8, 1576.6],
        [936.9, 1561.7],
        [919.5, 1586.1],
        [882.2, 1519.4],
        [884.6, 1552.7],
      ],
      areas: [
        [944.6, 1502.5],
        [995.3, 1539.7],
        [995.3, 1560.1],
        [888, 1513.4],
        [973, 1574.9],
        [901.6, 1549.7],
        [885.1, 1583.2],
      ],
    });
  if (key === "2_4")
    data = trimTile(key, data, {
      buildings: [
        [1037, 1773.4],
        [1048.1, 1743],
        [1045.7, 1759.1],
      ],
      areas: [
        [1025.9, 1718.3],
        [998.7, 1600],
        [986.1, 1721.6],
      ],
    });
  const [X, Z] = key.split("_").map((i) => Number(i) * tileSize);
  const roads = [];
  for (const row of data.r) {
    // The former single map ribbon straddles the park join. Keep the
    // freight spur to the east and the rails beyond the Allen crossings.
    if (row[0] === 9 && key === "2_3") continue;
    let part = [row[0]];
    const end = () => {
      if (part.length >= 5) roads.push(part);
      part = [row[0]];
    };
    for (let i = 3; i < row.length; i += 2) {
      const x = X + row[i - 2] / 10,
        z = Z + row[i - 1] / 10;
      const dx = (row[i] - row[i - 2]) / 10,
        dz = (row[i + 1] - row[i - 1]) / 10;
      const cuts = crossings(x, z, dx, dz);
      for (let k = 1; k < cuts.length; k++) {
        const lo = cuts[k - 1],
          hi = cuts[k],
          mid = (lo + hi) / 2;
        if (hi - lo < 1e-7) continue;
        if (inside(streets, x + mid * dx, z + mid * dz)) {
          end();
          continue;
        }
        if (part.length === 1)
          part.push(row[i - 2] + 10 * lo * dx, row[i - 1] + 10 * lo * dz);
        part.push(
          hi === 1 ? row[i] : row[i - 2] + 10 * hi * dx,
          hi === 1 ? row[i + 1] : row[i - 1] + 10 * hi * dz,
        );
      }
    }
    end();
  }
  return { ...data, r: roads };
}
