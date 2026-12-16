// The lecture halls flank 2085. The three middle coordinates are the
// outside face, the return through the reveal and the auditorium face.
// Register the two sets of stairs independently. Their centrelines are
// offset relative to the two booths and the rear portal centres.
const pair = (
  room: string,
  side: string,
  x: number,
  z: number,
  width: number,
  angle = Math.PI,
  y = 2.56,
) => ({
  name: room + " " + side,
  classroom: room,
  storey: "2",
  building: "MC",
  x,
  z,
  y,
  width,
  angle,
  clear: width - 0.108,
  internal: true,
  swing: 1,
});

export interface Theatre {
  number: string;
  tiered: boolean;
  west: number;
  east: number;
  centre: number;
  link: number;
  portals: ReturnType<typeof pair>[];
  left: number;
  right: number;
  booth: number[];
  ends?: any;
}

export const theatres = [
  {
    number: "2065",
    tiered: true,
    west: 65.45,
    east: 80.4,
    centre: 72.632,
    link: -1,
    portals: [
      pair("2065", "west", 69.4555, -73.998, 1.933),
      pair("2065", "east", 76.4185, -73.998, 1.917),
      pair("2065", "2085", 66.246, -61.0585, 1.601, -Math.PI / 2, 0.035),
    ],
    left: 67.595,
    right: 77.67,
    booth: [70.422, 75.297],
  } as Theatre,
  {
    number: "2066",
    tiered: true,
    west: 46.5,
    east: 61.45,
    centre: 53.683,
    link: 1,
    portals: [
      pair("2066", "west", 50.4895, -73.998, 1.933),
      pair("2066", "east", 57.444, -73.998, 1.934),
      pair("2066", "2085", 60.654, -61.0585, 1.601, Math.PI / 2, 0.035),
    ],
    left: 48.645,
    right: 58.72,
    booth: [51.602, 56.477],
  },
];

export const rakedDoors = theatres.flatMap((t) => t.portals);
export const aisleWidth = 1.219;
export const rowBreaks = [
  [-69.717, -69.429],
  [-68.821, -68.517],
  [-67.924, -67.62],
  [-67.028, -66.724],
  [-66.116, -65.828],
  [-65.22, -64.916],
  [-64.323, -64.019],
  [-63.427, -63.123],
];
const noses = rowBreaks.flat();
export const treadHeight = (i: number) => (2.52 * (16 - i)) / 16;
export const finishHeight = (i: number) => 0.035 + (2.525 * (16 - i)) / 16;
export function steppedGrade(z: number) {
  // Ramp across each nosing. Short intermediate treads alternate with
  // deeper places to stand at the ends of the seats. The pad on either
  // end is level, including the threshold into the low vestibule.
  if (z < noses[0] - 0.144) return 2.52;
  if (z >= noses[15] + 0.144) return 0;
  for (let i = 0; i < 16; i++) {
    const d = z - noses[i];
    if (d < -0.144) return treadHeight(i);
    if (d <= 0.144) return treadHeight(i) - (0.1575 * (d + 0.144)) / 0.288;
  }
  return 0;
}
export function theatreAt(x: number, z: number, y: any) {
  if (
    x < 46.5 ||
    x > 80.4 ||
    z <= -74.15 ||
    z >= -58.896 ||
    y < -0.46 ||
    y > 4.18
  )
    return;
  return x < 61.45 ? theatres[1] : x > 65.45 ? theatres[0] : undefined;
}

// The centre seats are square to the board. At both edges the aisle
// leads into a bank which turns by the angle of its diagonal risers.
const wingSlope = 0.488,
  yaw = Math.atan(wingSlope);
const chairWidth = 0.545;
export interface Entry {
  id: string;
  start: boolean;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach?: number[];
}

export function theatreSeats(t: (typeof theatres)[number]) {
  const list: {
    id: string;
    start: boolean;
    x: any;
    z: number;
    y: number;
    angle: number;
  }[] = [];
  const a = t.left + aisleWidth,
    c = t.right - aisleWidth;
  function seat(
    row: number,
    bank: number,
    col: number,
    x: number,
    z: number,
    angle: number,
    approach: number,
  ) {
    const s: Entry = {
      id: "MC/" + t.number + "/" + row + "/" + bank + "/" + col,
      start: bank === 0 ? col === 2 : col === 0,
      x,
      z,
      y: finishHeight(2 * row + 2) + 0.463,
      angle,
    };
    if (approach !== undefined) {
      const v = rowBreaks[row][1] + 0.174;
      s.approach = [approach, v, steppedGrade(v)];
    }
    list.push(s);
  }
  for (const [i, [edge]] of rowBreaks.entries()) {
    const z = edge + 0.411;
    for (let k = 0; k < 14; k++) {
      seat(
        i,
        1,
        k,
        (a + c) / 2 + (k - 6.5) * chairWidth,
        z,
        0,
        (k === 0 ? a - 0.471 : k === 13 ? c + 0.471 : undefined)!,
      );
    }
    for (const side of [-1, 1]) {
      const lip = side === -1 ? t.left : t.right;
      for (let k = 0; k < 3; k++) {
        const offset = (k + 0.59) * chairWidth * Math.cos(yaw);
        seat(
          i,
          1 + side,
          k,
          lip + side * offset,
          z + wingSlope * offset,
          -side * yaw,
          (k === 0 ? lip - side * 0.471 : undefined)!,
        );
      }
    }
  }
  return list;
}
