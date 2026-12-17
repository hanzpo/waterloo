import { expFloors } from "./health-levels.ts";

const [low, high] = expFloors;
export const rise1689 = (high - low) / 14;
export const centre1689 = -338.024,
  inner1689 = 3.642,
  wing1689 = 4.752;
export const row1689 = (i: number) => -52.789 + 1.218 * i + (i >= 5 ? 0.61 : 0);
export const edge1689 = (i: number) => (i < 10 ? 8.516 : 10.232);
const splay1689 = 0.208;
export const splayX = (x: number, d: number) =>
  x - splay1689 * Math.max(0, d - wing1689);
const station = (x: number, z: number) =>
  x + splay1689 * Math.max(0, Math.abs(z - centre1689) - wing1689);

// The rear banks fan over the two ground-floor entrances. Feet can be
// standing either on a side aisle above or in the entrance tunnel below.
export function theatreHeight(x: number, z: number, h: number) {
  const d = Math.abs(z - centre1689);
  if (d > 8.42 && h < low + 1.63) return low;
  const u = station(x, z);
  if (u <= row1689(0)) return low;
  if (u >= row1689(14)) return high;
  let i = 0;
  while (i < 14 && u >= row1689(i + 1)) i++;
  return (
    low + rise1689 * (i + (u - row1689(i)) / (row1689(i + 1) - row1689(i)))
  );
}

// Fixed tables and swivel chairs follow the actual bank angles. The fifth
// row has a chair-free end in each wing. The last south table ends with
// a pair of wider stations. Those four desks remain free of floor fittings.
export interface Desks1689 {
  i: number;
  wing: number;
  length: number;
  step: number;
  count: number;
  angle: number;
  chairs: [number, number][];
  y: number;
  spaces: number;
  at: (u: number, v: number) => [number, number];
  sign: number;
}
export const desks1689: Desks1689[] = [],
  aisleSeats1689: {
    id: string;
    x: number;
    y: number;
    z: number;
    angle: number;
    approach: number[];
  }[] = [];
for (let i = 0; i < 15; i++) {
  const x = row1689(i),
    y = low + rise1689 * i;
  for (const wing of [-1, 0, 1]) {
    const spaces =
      wing === 0 ? 0 : i === 4 ? 1 : i === 14 && wing === 1 ? 2 : 0;
    const count =
      wing === 0
        ? 11
        : i === 4
          ? 4
          : i === 14 && wing === 1
            ? 5
            : i < 10
              ? 5
              : 8;
    const angle = wing * -Math.atan(splay1689);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const length =
      wing === 0 ? 2 * inner1689 : (edge1689(i) - wing1689 - 0.119) / c;
    const step = (length - 0.928 * spaces) / count;
    const at = (u: number, v: number): [number, number] => [
      x + c * u + s * v,
      centre1689 + (wing ? wing * wing1689 : -inner1689) + c * v - s * u,
    ];
    const sign = wing || 1;
    const chairs = Array.from({ length: count }, (_, j) =>
      at(0.927, sign * (j + 0.5) * step),
    );
    desks1689.push({
      i,
      wing,
      length,
      step,
      count,
      angle,
      chairs,
      y,
      spaces,
      at,
      sign,
    });
    for (const end of wing ? [wing] : [-1, 1]) {
      const [sx, sz] = chairs[wing || end < 0 ? 0 : count - 1];
      const az =
        centre1689 +
        end * ((inner1689 + wing1689) * 0.5 + (wing ? 0.096 : -0.096));
      const ax = x + 0.886;
      aisleSeats1689.push({
        id: "EXP/1689/" + i + "/" + wing + "/" + end,
        x: sx,
        y: y + 0.465,
        z: sz,
        angle: angle - Math.PI / 2,
        approach: [ax, az, theatreHeight(ax, az, y)],
      });
    }
  }
}
