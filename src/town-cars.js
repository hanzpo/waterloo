import { carLine } from "./bus-line.js";

export function unpack(list, scale = 10) {
  const out = new Float32Array(list.length);
  let x = 0,
    z = 0;
  for (let i = 0; i < list.length; i += 2) {
    out[i] = (x += list[i]) / scale;
    out[i + 1] = (z += list[i + 1]) / scale;
  }
  return out;
}

// Seconds between two cars of one tour. Many tours share the main roads.
const apart = 120;
const size = 400;

// The tours of the cars. A tour becomes a line only when a player first
// comes near it.
export function townCars(drives, add) {
  const waiting = new Map();
  drives.forEach(([runs, packed], index) => {
    const points = unpack(packed);
    const tour = { index, runs, points, keys: new Set() };
    for (let i = 0; i < points.length; i += 2)
      for (const a of [-260, 260])
        for (const b of [-260, 260])
          tour.keys.add(
            Math.floor((points[i] + a) / size) +
              "_" +
              Math.floor((points[i + 1] + b) / size),
          );
    for (const key of tour.keys) {
      if (!waiting.has(key)) waiting.set(key, new Set());
      waiting.get(key).add(tour);
    }
  });
  return function near({ x, z }) {
    const list = waiting.get(Math.floor(x / size) + "_" + Math.floor(z / size));
    if (!list?.size) return;
    const [tour] = list;
    for (const key of tour.keys) waiting.get(key).delete(tour);
    const limits = [];
    for (let i = 0; i < tour.runs.length; i += 2)
      for (let k = 0; k < tour.runs[i + 1]; k++) limits.push(tour.runs[i] / 2);
    const { index, points } = tour;
    add(carLine({ points, limits }, apart, (index * 37) % apart), index);
  };
}
