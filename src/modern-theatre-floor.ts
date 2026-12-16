import { onPlan } from "./plan.ts";

// The eleven radial rows share a centre 0.7 m behind the edge of
// the thrust. Angles increase clockwise from the centre of the room.
const cx = -53.511,
  cz = 244.781;
export const radial = (r: number, a: number): [number, number] => [
  cx + r * Math.cos(a),
  cz + r * Math.sin(a),
];
export const radius = (x: number, z: number) => Math.hypot(x - cx, z - cz);
export const arcAngle = (x: number, z: number) => Math.atan2(z - cz, x - cx);
export const thrust = [
  [-56.11, 239.782],
  [-54.95, 239.782],
  [-54.95, 241.091],
  [-51.213, 242.559],
  [-50.292, 244.781],
  [-51.213, 247.003],
  [-54.95, 248.471],
  [-54.95, 249.78],
  [-56.11, 249.78],
];
// Radius, seat count and angles at the ends of each block on ML 02.
// The same drawing locates the control booth and four radial aisles.
// prettier-ignore
const banks: [number, number[], number[], number[]][]=[
 [4.718,[1,.2882,.2882],[2,.6867,.7955],[5,1.1913,1.6459]],
 [5.948,[2,.2367,.3345],[3,.6588,.8426],[5,1.1619,1.5404]],
 [6.865,[3,.1916,.363],[4,.6415,.8695],[6,1.1469,1.559]],
 [7.781,[4,.1645,.3824],[5,.6257,.8939],[8,1.1376,1.6513]],
 [8.697,[5,.1458,.3969],[6,.614,.9094],[8,1.1282,1.591]],
 [9.612,[6,.1306,.4101],[6,.6094,.9186],[8,1.1206,1.5422]],
 [10.528,[7,.092,.4185],[7,.602,.9296],[8,1.1143,1.503]],
 [11.445,[8,.0848,.4258],[8,.5945,.9397],[8,1.1091,1.4693]],
 [12.325,[9,.0787,.4341],[9,.5893,.9478],[8,1.1046,1.4408]],
 [13.274,[2,.3937,.439],[10,.5836,.9557],[8,1.0999,1.4167]],
 [14.187,[3,.3607,.4444],[10,.5823,.9592],[8,1.096,1.3934]],
];
export const theatreEntry = 15.213;
export const houseAxes = [0.513, 1.026, -0.513, -1.026];
export const second = 1.016,
  first = -2.769,
  third = 4.667;
export const houseBottom = first + 0.824;
const rise = (second - houseBottom) / 10;
export const houseY = (r: number) =>
  houseBottom + rise * Math.min(10, Math.max(0, (r - 5.008) / 0.92));
export const deckRows = banks.map(([r], i) => ({
  r,
  y: houseBottom + rise * i,
  l: i === 0 ? 4.092 : (r + banks[i - 1][0]) * 0.5,
  h: i === 10 ? theatreEntry : (r + banks[i + 1][0]) * 0.5,
  limit: [
    1.796, 1.746, 1.728, 1.717, 1.653, 1.598, 1.556, 1.52, 1.481, 1.451, 1.421,
  ][i],
}));
export const theatreChairs: any[] = [];
export interface Seat {
  id: string;
  room: number;
  x: number;
  z: number;
  y: number;
  angle: number;
  floor: number;
  section: number;
  usable: boolean;
  approach?: number[];
}

function place(
  r: number,
  a: number,
  i: number,
  section: number,
  standing?: number,
  usable = true,
) {
  const [x, z] = radial(r, a),
    floor = deckRows[i].y;
  const angle = -Math.PI / 2 - a;
  const id =
    "ML/259/" + String.fromCharCode(65 + i) + "/" + theatreChairs.length;
  const seat: Seat = {
    id,
    room: 259,
    x,
    z,
    y: floor + 0.461,
    angle,
    floor,
    section,
    usable,
  };
  if (standing) seat.approach = [...radial(r, standing), houseY(r)];
  theatreChairs.push(seat);
}
for (const side of [-1, 1]) {
  for (const [i, [r, ...blocks]] of banks.entries()) {
    for (const [j, [count, u, v]] of blocks.entries()) {
      for (let k = 0; k < count; k++) {
        const angle = side * (u + (k * (v - u)) / Math.max(1, count - 1));
        const aisle =
          k === 0 && j === 2
            ? side * 1.026
            : k === count - 1 && j === 0
              ? side * 0.513
              : undefined;
        place(
          r,
          angle,
          i,
          j,
          aisle,
          !(
            (i === 10 && j === 2 && k >= count - 2) ||
            (side === 1 && i === 9 && j === 2 && k === count - 1)
          ),
        );
      }
    }
  }
  // The published chart adds a companion position beside each rear bay.
  place(14.298, side * 0.288, 10, 3);
}
export function theatreLevel(x: number, z: number) {
  if (x < -56.11 || x > -38.237 || z < 229.29 || z > 260.291) return;
  const r = radius(x, z),
    a = Math.abs(arcAngle(x, z));
  if (r > theatreEntry) return;
  if (r < 4.092 || a > 1.8 || onPlan(x, z, thrust)) return houseBottom;
  return houseY(r);
}
