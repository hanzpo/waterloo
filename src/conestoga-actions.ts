import type { Action, AisleSeat } from "./types.ts";
import { outlets } from "./directory.ts";
import { conestoga, conestogaSlab, nearConestoga } from "./conestoga-floor.ts";
import { chairs, counters } from "./conestoga-furniture.ts";

export function conestogaCounters(actions: Action[]) {
  for (const [label, u, v, a] of counters) {
    const building = label === "Galaxy concessions" ? "CMG" : "CM";
    const store = outlets[building].find((s) => s.name === label)!;
    const [x, z] = conestoga.point(u, v);
    const verb =
      store.kind === "desk"
        ? "Visit "
        : store.kind === "retail"
          ? "Shop at "
          : "Order at ";
    actions.push({
      building,
      store,
      name: verb + store.name,
      x,
      z,
      y: conestogaSlab,
      face: conestoga.angle + a,
      reach: 1.79,
    });
  }
}

const reach = 0.43;
const cell = (a: number) => Math.floor(a / 4);
let seating: Map<number, AisleSeat[]>;

function indexSeats() {
  const cells = new Map<number, AisleSeat[]>();
  for (let k = 0; k < chairs.length; k++) {
    const [u, v, a, y, back] = chairs[k];
    const angle = conestoga.angle + a;
    const [x, z] = conestoga.point(u, v);
    const cx = x - Math.sin(angle) * back;
    const cz = z - Math.cos(angle) * back;
    const chair = {
      id: "CM/" + k,
      x,
      y,
      z,
      angle,
      approach: [cx, cz, conestogaSlab],
    };
    for (let i = cell(cx - reach); i <= cell(cx + reach); i++)
      for (let j = cell(cz - reach); j <= cell(cz + reach); j++) {
        const key = i * 1024 + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push!(chair)!;
      }
  }
  return cells;
}

export function conestogaSeat(x: number, z: number, y: number) {
  if (!nearConestoga(x, z) || Math.abs(y - conestogaSlab) > 0.18) return;
  seating ??= indexSeats();
  const candidates = seating.get(cell(x) * 1024 + cell(z));
  if (!candidates) return;
  let nearest = reach ** 2,
    seat: AisleSeat | undefined;
  for (const chair of candidates) {
    const [u, v] = chair.approach;
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d < nearest) {
      seat = chair;
      nearest = d;
    }
  }
  return seat;
}
