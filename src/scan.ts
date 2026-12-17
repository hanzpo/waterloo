import type { Car } from "./types.ts";
import type { WallEdge, Walls } from "./motion.ts";

// A laser scan of a piece of the real car parks, seen from above.
export const scanWidth = 44,
  scanHeight = 26;
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Scan {
  // Point positions in metres, as x, y pairs.
  points: number[];
  cars: Box[];
}
interface Segment {
  x: number;
  y: number;
  dx: number;
  dy: number;
  solid: boolean;
}

const beams = 1400,
  halfCar = 0.92,
  blur = 0.05;
const noise = () => (Math.random() + Math.random() - 1) * blur;

// How far the beam goes before it meets the segment.
function hit(ox: number, oy: number, ux: number, uy: number, s: Segment) {
  const den = ux * s.dy - uy * s.dx;
  if (Math.abs(den) < 1e-9) return Infinity;
  const t = ((s.x - ox) * s.dy - (s.y - oy) * s.dx) / den,
    w = ((s.x - ox) * uy - (s.y - oy) * ux) / den;
  return t > 0 && w >= 0 && w <= 1 ? t : Infinity;
}

function scanAround(anchor: Car, cars: Car[], walls: Walls): Scan {
  // Turn the picture with the parked cars, so that most boxes fit tightly.
  const c = Math.cos(anchor.angle),
    s = Math.sin(anchor.angle),
    ox = scanWidth * (0.3 + 0.4 * Math.random()),
    oy = scanHeight * (0.35 + 0.3 * Math.random());
  const local = (x: number, z: number) => {
    const u = x - anchor.x,
      v = z - anchor.z;
    return [u * c - v * s + ox, u * s + v * c + oy];
  };
  const segments: Segment[] = [],
    boxes: Box[] = [],
    points: number[] = [];
  const line = (a: number[], b: number[], solid: boolean) =>
    segments.push({
      x: a[0],
      y: a[1],
      dx: b[0] - a[0],
      dy: b[1] - a[1],
      solid,
    });

  for (const car of cars) {
    const fx = Math.sin(car.angle) * (car.length / 2),
      fz = Math.cos(car.angle) * (car.length / 2),
      sx = Math.cos(car.angle) * halfCar,
      sz = -Math.sin(car.angle) * halfCar;
    const corners = [
      local(car.x + fx + sx, car.z + fz + sz),
      local(car.x + fx - sx, car.z + fz - sz),
      local(car.x - fx - sx, car.z - fz - sz),
      local(car.x - fx + sx, car.z - fz + sz),
    ];
    corners.forEach((a, i) => line(a, corners[(i + 1) % 4], false));
    const xs = corners.map(([x]) => x),
      ys = corners.map(([, y]) => y);
    boxes.push({
      x0: Math.min(...xs),
      y0: Math.min(...ys),
      x1: Math.max(...xs),
      y1: Math.max(...ys),
    });
    // The roof and the bonnet return a few points as well.
    const [a, b, , d] = corners;
    for (let i = 0; i < 45; i++) {
      const u = 0.08 + 0.84 * Math.random(),
        v = 0.08 + 0.84 * Math.random();
      points.push(
        a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v,
        a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v,
      );
    }
  }

  const seen = new Set<WallEdge>();
  for (let x = 0; x <= scanWidth; x += 4)
    for (let y = 0; y <= scanHeight; y += 4) {
      const u = x - ox,
        v = y - oy;
      for (const edge of walls.near(
        anchor.x + u * c + v * s,
        anchor.z - u * s + v * c,
      )) {
        const { lowY, highY } = edge;
        if (seen.has(edge) || edge.vehicle || edge.water) continue;
        if (anchor.y + 0.5 < lowY || anchor.y + 0.5 > highY) continue;
        seen.add(edge);
        line(
          local(edge.x, edge.z),
          local(edge.x + edge.dx, edge.z + edge.dz),
          edge.high,
        );
      }
    }

  // The scanner stands in an open place and not inside a car.
  let eye = [scanWidth / 2, scanHeight / 2];
  for (let i = 0; i < 40; i++) {
    const [x, y] = eye;
    if (
      !boxes.some(
        (b) => x > b.x0 - 1 && x < b.x1 + 1 && y > b.y0 - 1 && y < b.y1 + 1,
      )
    )
      break;
    eye = [
      scanWidth * (0.15 + 0.7 * Math.random()),
      scanHeight * (0.15 + 0.7 * Math.random()),
    ];
  }
  const put = (x: number, y: number) => {
    if (x >= 0 && x <= scanWidth && y >= 0 && y <= scanHeight)
      points.push(x, y);
  };
  for (let i = 0; i < beams; i++) {
    const angle = (i / beams) * Math.PI * 2,
      ux = Math.cos(angle),
      uy = Math.sin(angle);
    const hits = segments
      .map((segment) => ({ segment, t: hit(eye[0], eye[1], ux, uy, segment) }))
      .filter(({ t }) => t < 60)
      .sort((a, b) => a.t - b.t);
    // The upper beams go over cars and low walls, with fewer points behind.
    let left = 1;
    for (const { segment, t } of hits) {
      if (Math.random() < left)
        put(eye[0] + ux * t + noise(), eye[1] + uy * t + noise());
      if (segment.solid) break;
      left *= 0.75;
    }
    const open = hits[0]?.t ?? Infinity;
    for (let ring = 2.4; ring < 40; ring *= 1.28)
      if (ring < open && i % 4 === 0)
        put(eye[0] + ux * ring + noise(), eye[1] + uy * ring + noise());
  }
  return { points, cars: boxes };
}

const inside = ({ x0, y0, x1, y1 }: Box) =>
  x0 > 0.3 && y0 > 0.3 && x1 < scanWidth - 0.3 && y1 < scanHeight - 0.3;
const outside = ({ x0, y0, x1, y1 }: Box) =>
  x1 < 0 || y1 < 0 || x0 > scanWidth || y0 > scanHeight;

// Looks for pieces of car park with two to five cars, all of them whole.
export function makeScans(cars: Car[], walls: Walls, count: number) {
  const scans: Scan[] = [],
    still = cars.filter((car) => !car.driver && !car.held && !car.gone),
    used = new Set<Car>();
  for (let tries = 0; tries < 1500 && scans.length < count; tries++) {
    const anchor = still[Math.floor(Math.random() * still.length)];
    if (!anchor || used.has(anchor)) continue;
    const near = still.filter(
      (car) =>
        Math.hypot(car.x - anchor.x, car.z - anchor.z) < 40 &&
        Math.abs(car.y - anchor.y) < 1.5,
    );
    if (near.length < 2 || near.length > 24) continue;
    const scan = scanAround(anchor, near, walls),
      shown = scan.cars.filter((box) => !outside(box));
    if (shown.length < 2 || shown.length > 5 || !shown.every(inside)) continue;
    near.forEach((car) => used.add(car));
    scans.push({ points: scan.points, cars: shown });
  }
  return scans;
}

const area = ({ x0, y0, x1, y1 }: Box) =>
  Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
export function overlap(a: Box, b: Box) {
  const both = area({
    x0: Math.max(a.x0, b.x0),
    y0: Math.max(a.y0, b.y0),
    x1: Math.min(a.x1, b.x1),
    y1: Math.min(a.y1, b.y1),
  });
  return both / (area(a) + area(b) - both || 1);
}

const goodFit = 0.5;
// The cars with a good box. Each box counts for one car.
export function grade(drawn: Box[], cars: Box[]) {
  const right = new Set<Box>(),
    found = new Set<Box>();
  for (const car of cars)
    for (const box of drawn)
      if (!right.has(box) && overlap(box, car) >= goodFit) {
        right.add(box);
        found.add(car);
        break;
      }
  return { right, found, score: Math.max(0, 2 * right.size - drawn.length) };
}
