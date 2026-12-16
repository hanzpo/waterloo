import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";
import { scienceFloors } from "./science-levels.ts";
const [lower, g, m] = scienceFloors;
const deg = Math.PI / 180;

// Each theatre has its own axes. U increases from the chalk rail to the
// last row. V is measured laterally from the centre of the screen.
const west = axes(0, 0, -124 * deg);
function theatre(
  name: string,
  frame: Frame,
  front: number,
  back: number,
  pitch: number,
  rows: number,
  base: number,
  rise: number,
) {
  const rear = front + pitch * (rows - 1);
  const level = (u: number) =>
    base + rise * Math.min(rows - 1, Math.max(0, (u - front) / pitch));
  return { name, frame, front, rear, back, pitch, rows, base, rise, level };
}
export const auditorium = theatre(
  "1012",
  axes(0, 60.445, 0),
  8.227,
  29.31,
  1.245,
  16,
  g,
  (m - g) / 15,
);
// Side steps turn outwards along the splay before straightening.
export const outsideStep = (u: number) => Math.min(10.989, 4.701 + 0.642 * u);
const lowerHall = (name: string, frame: Frame) =>
  theatre(name, frame, 5.844, 16.39, 1.318, 8, lower, 0.24);
export const lowerHalls = [
  lowerHall("0010", axes(...west.point(43.775, -25.012), west.angle)),
  lowerHall("0020", axes(...west.point(43.775, -40.896), west.angle)),
  lowerHall("0040", axes(...west.point(43.775, -56.776), west.angle)),
  lowerHall("0050", axes(28.163, 75.758, 0)),
  lowerHall("0060", axes(28.163, 58.275, 0)),
];
export const theatres = [auditorium, ...lowerHalls];

// Split rows at the aisle, the removable front positions and the short
// fanned returns. The first station is the centre of an actual seat.
export function banks(room: ReturnType<typeof theatre>, i: number) {
  const result: {
    u: number;
    v: number;
    count: number;
    sign: number;
    angle: number;
  }[] = [];
  function row(u: number, v: number, count: number, sign: number, angle = 0) {
    result.push({ u, v, count, sign, angle: angle * deg });
  }
  if (room === auditorium) {
    for (const s of [-1, 1]) {
      const count = [
        6, 9, 10, 10, 11, 11, 12, 12, 15, 15, 15, 15, 15, 15, 15, 12,
      ][i];
      row(
        i === 0 ? 7.69 : 9.184 + (i - 1) * room.pitch,
        s * (i === 15 ? 1.522 : 0.902),
        count,
        s,
      );
      if (i < 8) {
        const stations = [
          [8.99, 6.845, 3],
          [10.161, 7.256, 4],
          [11.486, 7.944, 4],
          [12.623, 7.876, 4],
          [13.973, 7.944, 4],
          [15.028, 8.59, 3],
          [16.379, 8.649, 3],
          [17.658, 9.147, 0],
        ];
        const [u, v, n] = stations[i];
        if (n) row(u, v * s, n, s, -25 * s);
      }
    }
  } else {
    const u = i === 0 ? 5.372 : 6.863 + room.pitch * (i - 1);
    if (i === 0) row(u, -0.304, 8, 1);
    else row(u, -3.952, 14, 1);
    for (const s of [-1, 1]) {
      if (room.name === "0060" && i === 4 && s > 0) continue;
      row(
        5.372 + i * room.pitch,
        s * (room.name === "0010" && i === 7 && s > 0 ? 5.789 : 6.156),
        i === 0 ? 2 : 3,
        s,
        -20 * s,
      );
    }
  }
  return result;
}

export function chairStation(
  bank: { u: number; v: number; count: number; sign: number; angle: number },
  j: number,
): [number, number] {
  const offset = bank.sign * j * 0.608;
  return [
    bank.u + Math.sin(bank.angle) * offset,
    bank.v + Math.cos(bank.angle) * offset,
  ];
}

export function theatreSeat(
  room: ReturnType<typeof theatre>,
  i: number,
  side: number,
) {
  const main = room === auditorium;
  const row = banks(room, i)[main ? Number(side === 1) * (i < 7 ? 2 : 1) : 0];
  const [u, v] = chairStation(row, !main && side > 0 ? row.count - 1 : 0);
  const aisle = main ? 0.142 * side : side * 4.931;
  const at = i === room.rows - 1 && main ? u - 0.047 : u;
  const [x, z] = room.frame.point(at, v);
  return {
    id: "STC/" + room.name + "/" + i + "/" + side,
    x,
    z,
    y: room.base + i * room.rise + 0.476,
    angle: room.frame.angle - Math.PI / 2,
    approach: [...room.frame.point(u, aisle), room.level(u)],
  };
}
