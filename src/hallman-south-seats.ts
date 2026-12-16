import { hFrame } from "./hallman-floor.ts";
import { cafe } from "./health-levels.ts";
import { auditorium, rowLevel } from "./hallman-south-floor.ts";
export const southSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach: number[];
}[] = [];
function use(
  s: { id: string; u: number; v: number; y: number; angle: number },
  x: number,
  z: number,
  y: number,
) {
  const [a, c] = hFrame.point(s.u, s.v);
  southSeats.push({
    id: s.id,
    x: a,
    z: c,
    y: s.y,
    angle: s.angle + hFrame.angle,
    approach: [...hFrame.point(x, z), y],
  });
}

// The podium view shows six high backs under the booth. Two clear
// positions on this level flank the short row. Count the occupied
// places separately from the two wheelchair spaces.
const { back, pitch, west, east } = auditorium;
export const wheelchairs = [
  [-7.487, 10.556],
  [-2.576, 10.556],
];
export const sunRows = Array.from({ length: 9 }, (_, j) => {
  const n = j === 0 ? 6 : j === 8 ? 10 : 11,
    y = rowLevel(j);
  const v = j ? back + (j - 0.518) * pitch : 10.561;
  const span = j ? 0.543 : 0.556,
    mid = -5.044 - (j === 8 ? 0.269 : 0);
  const seats = Array.from({ length: n }, (_, k) => ({
    id: "LHS/1621/" + j + "/" + k,
    u: mid + span * (k - (n - 1) / 2),
    v,
    y: y + 0.464,
    angle: 0,
  }));
  const p = j ? back + (j - 0.157) * pitch : v;
  const approachY = j ? rowLevel(j - 0.157) : cafe;
  use(seats[0], j ? west : -7.21, p, approachY);
  use(seats.at(-1)!, j ? east : -2.84, p, approachY);
  return { seats, j, y, v, span, mid };
});

export const seminarTables: number[][] = [],
  seminarChairs: {
    id: string;
    u: number;
    v: number;
    y: number;
    angle: number;
  }[] = [];
for (const side of [-1, 1]) {
  const v = -0.657 + side * 1.473;
  for (const x of [-16.884, -15.263, -13.642])
    seminarTables.push([x, v, 1.603, 0.782, 0]);
  seminarTables.push([
    -15.263 + side * 2.051,
    -0.657,
    2.137,
    0.773,
    Math.PI / 2,
  ]);
  for (let i = 0; i < 7; i++) {
    const x = -17.305 + i * 0.686;
    const s = {
      id: "LHS/1633/" + side + "/" + i,
      u: x,
      v: v + side * 0.723,
      y: cafe + 0.454,
      angle: side === 1 ? Math.PI : 0,
    };
    seminarChairs.push(s);
    if (i === 2 || i === 4) use(s, x, v + side * 1.359, cafe);
  }
  for (let i = 0; i < 3; i++) {
    const x = -15.263 + side * 2.778,
      z = -1.341 + i * 0.684;
    const s = {
      id: "LHS/1633/" + side + "/end/" + i,
      u: x,
      v: z,
      y: cafe + 0.454,
      angle: (-side * Math.PI) / 2,
    };
    seminarChairs.push(s);
    if (i === 1) use(s, x + side * 0.539, z, cafe);
  }
}
