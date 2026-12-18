import { axes, type Frame } from "./plan.ts";

// A court in its own frame. Both baskets are on the z axis.
export interface Court extends Frame {
  id: string;
  name: string;
  x: number;
  z: number;
  y: number;
  rim: number;
  length: number;
  near: number;
  width: number;
  arc: number;
  height?: number;
  single?: boolean;
}

const east = Math.PI / 2;
function court(
  id: string,
  name: string,
  x: number,
  z: number,
  angle: number,
  y: number,
  rim: number,
  length = 14,
  width = 7.5,
  arc = 6.75,
): Court {
  return {
    id,
    name,
    x,
    z,
    ...axes(x, z, angle),
    y,
    rim,
    length,
    near: -length,
    width,
    arc,
  };
}

const pac = axes(-97, -206, -0.754);
const icon = axes(640, -322, 0.03235 - east);

export const courts: Court[] = [
  court("pac", "PAC", ...pac.point(2.43, 0.525), pac.angle, -2.427, 12.425),
  court(
    "rez",
    "Rez-One",
    673.827,
    15.761,
    0.028,
    8.454,
    12.812,
    14.137,
    7.487,
    6.682,
  ),
  court(
    "rev",
    "Ron Eydt Village",
    -663.19,
    -171.831,
    1.173,
    -2.81,
    12.812,
    14.137,
    7.487,
    6.682,
  ),
  {
    ...court(
      "v1",
      "Village 1",
      -426.36,
      -293.799,
      0,
      1.013,
      10.606,
      11.84,
      6.85,
      6.25,
    ),
    height: 3.106,
  },
  court("cif1", "CIF Gym 1", -107.46, -583.923, east, 4.06, 12.602),
  court("cif2", "CIF Gym 2", -107.46, -565.243, east, 4.06, 12.602),
  court("cif3", "CIF Gym 3", -66.367, -577.923, 0, 4.8, 12.625),
  court(
    "wac",
    "Laurier Athletic Complex",
    1551.488,
    261.799,
    east - 0.012,
    -1.827,
    12.426,
  ),
  {
    ...court(
      "park",
      "Waterloo Park",
      546.4,
      895.11,
      east + 0.063,
      -8.392,
      12.411,
    ),
    height: 3.023,
  },
  {
    ...court(
      "icon",
      "ICON",
      ...icon.point(-10.9828, 19.28),
      icon.angle,
      23.396,
      3.727,
      4.938,
      5.454,
      5.336,
    ),
    single: true,
  },
];

export const halfCourt = (court: Court): Court =>
  court.single ? court : { ...court, single: true, near: 0 };
export const courtById = new Map(courts.map((c) => [c.id, c]));
export const attackEnd = (court: Court, team: number) =>
  court.single || team === 0 ? 1 : -1;

export function courtAt(x: number, z: number, y: number) {
  for (const c of courts) {
    if (Math.abs(x - c.x) > 18 || Math.abs(z - c.z) > 18) continue;
    const [u, v] = c.local(x, z);
    if (
      Math.abs(u) <= c.width &&
      Math.abs(v) <= c.length &&
      Math.abs(y - c.y) < 0.46
    )
      return c;
  }
  return undefined;
}
