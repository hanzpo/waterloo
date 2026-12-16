import { needlesFrame, needlesLevels } from "./needles-floor.ts";

const { point: p, angle: rotation } = needlesFrame;
const [, one, two, three] = needlesLevels;
const N = Math.PI,
  S = 0,
  W = -N / 2,
  E = N / 2;
export const nhChairs: {
    room: number;
    x: number;
    z: number;
    id: string;
    y: number;
    floor: number;
    angle: number;
    style: string;
  }[] = [],
  nhTables: {
    room: number;
    x: number;
    z: number;
    floor: number;
    style: string;
    angle: number;
    width: number;
  }[] = [];
interface NhSeat {
  approach: number[];
  room: number;
  x: number;
  z: number;
  id: string;
  y: number;
  floor: number;
  angle: number;
  style: string;
}
const nhSeats: NhSeat[] = [];
function row(
  room: number,
  u: number,
  v: number,
  angle: number,
  count: number,
  pitch: number,
  style = "meeting",
  table = true,
) {
  const floor = room >= 3000 ? three : room >= 2000 ? two : one;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (along: number, forward: number) =>
    p(u + c * along + s * forward, v - s * along + c * forward);
  if (table) {
    const modules = style === "exam" ? count : Math.ceil(count / 4);
    const segment = (count * pitch) / modules;
    for (let i = 0; i < modules; i++) {
      const [x, z] = at(
        (i - (modules - 1) * 0.5) * segment,
        style === "exam" ? 0.627 : 0.606,
      );
      nhTables.push({
        room,
        x,
        z,
        floor,
        style,
        angle: angle + rotation,
        width: segment - 0.022,
      });
    }
  }
  for (let i = 0; i < count; i++) {
    const a = (i - (count - 1) * 0.5) * pitch;
    const [x, z] = at(a, 0),
      id = "NH/" + room + "/" + nhChairs.length;
    const chair = {
      room,
      x,
      z,
      id,
      y: floor + 0.462,
      floor,
      angle: angle + rotation,
      style,
    };
    nhChairs.push(chair);
    if (style === "visitor" || (style === "exam" && i !== 0 && i !== count - 1))
      continue;
    if (room === 3318 && i === 0 && angle === E) continue;
    nhSeats.push({ ...chair, approach: [...at(a, -0.811), floor] });
  }
}
// Elevation 03. The raised microphones sit at the inner edge of the
// four dark banks. Visitors sit in straight runs behind either long row.
row(3407, -12.083, 2.89, S, 16, 0.85, "senate");
row(3407, -12.083, 15.833, N, 16, 0.85, "senate");
row(3407, -19.45, 9.361, E, 12, 0.906, "senate");
row(3407, -4.717, 9.361, W, 12, 0.906, "senate");
for (const z of [0.461, 18.144])
  for (const x of [-16.651, -7.849])
    row(3407, x, z, z < 2 ? S : N, 11, 0.667, "visitor", false);
// Folding tables set in a U. The rooms share a movable partition.
row(3318, 3.094, 9.102, E, 12, 0.644);
row(3318, 9.119, 9.102, W, 12, 0.644);
row(3318, 6.107, 13.896, N, 8, 0.657);
row(3308, 6.62, 16.691, S, 8, 0.679);
row(3308, 6.62, 20.949, N, 8, 0.679);
row(3308, 3.394, 18.816, E, 4, 0.686);
row(2447, -5.429, 9.162, S, 8, 0.847);
row(2447, -5.429, 12.194, N, 8, 0.847);
for (const v of [5.728, 7.849, 9.97, 12.091])
  row(1441, -6.41, v, N, 4, 1.117, "exam");
for (const v of [15.207, 17.598]) row(1403, -6.411, v, N, 4, 1.15, "exam");
export function needlesSeatNear(x: number, z: number, y: number) {
  if (x < -47.1 || x > -5.77 || z < 68.622 || z > 109.4) return;
  let target: NhSeat | undefined,
    nearest = 0.593 ** 2;
  for (const chair of nhSeats) {
    const [u, v, h] = chair.approach;
    if (Math.abs(h - y) > 0.292) continue;
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d < nearest) {
      nearest = d;
      target = chair;
    }
  }
  return target;
}
