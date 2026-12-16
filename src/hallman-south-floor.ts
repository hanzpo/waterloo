import { onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { cafe, passage, healthDoor } from "./health-levels.ts";
import { hFrame, hallmanDoor, hallmanWorld } from "./hallman-floor.ts";

// Both Hallman wings use the same drawing grid. There are two separate
// occupied basements. Only 1653 crosses the walk between them.
const { PI } = Math,
  S = 0,
  N = PI,
  E = PI / 2,
  W = -E;
export const westDoor = healthDoor(
  "LHI",
  "1601",
  -35.501,
  -299.48,
  N,
  1.826,
  cafe,
  "glass",
);
const d = (
  name: string,
  u: number,
  v: number,
  a: number,
  width: number,
  kind = "passage",
  options: { hinge?: number; swing?: number; internal?: boolean } = {},
) => hallmanDoor(name, u, v, a, width, cafe, kind, options);
export const southDoors = [
  d("1661 East", -38.946, 0.801, E, 1.004, "glass", { hinge: 1, swing: -1 }),
  d("1661 West", -41.494, 0.801, W, 1.004, "glass", { swing: -1 }),
  d("1661 Lot M", -40.882, -1.984, N, 1.059, "glass", { internal: false }),
  d("1602", -44.986, -1.984, N, 1.922, "glass", { internal: false }),
  d("1602A", -60.563, -1.148, W, 1.001, "passage", { hinge: 1 }),
  d("1606", -31.391, 10.808, E, 1.834, "passage", { swing: -1 }),
  d("1653", -29.446, 26.613, E, 1.832, "glass"),
  hallmanDoor("0602", -29.263, 28.855, N, 1.066, passage, "glass", {
    internal: false,
  }),
  d("1646", -16.455, 4.202, E, 1.871, "glass"),
  d("1633", -13.494, 2.625, S, 1.823, "lecture"),
  d("1621 West", -8.691, 8.984, N, 1.068, "lecture"),
  d("1621 East", -1.368, 8.984, N, 1.068, "lecture", { hinge: 1 }),
  d("1623", 7.537, 15.081, E, 1.846, "glass", { internal: false }),
  d("1401", 25.701, 5.957, S, 1.868, "glass"),
];
export const southOpenings = [westDoor, ...southDoors.map(hallmanWorld)];

// The stair cores and the two lift lobbies register the lower sheet.
// The K entrance is below a continuous office façade, a few metres
// south of 1653. Stair L descends beside the lift at the stage.
export const stairK = flight(
  [-31.346, passage, 30.743],
  [-31.346, cafe, 33.739],
  1.024,
  17,
);
export const stairL = flight(
  [-9.486, passage, 24.856],
  [-5.414, cafe, 24.856],
  1.168,
  17,
);
export const lowerK = [
  [-32.139, 29.791],
  [-30.574, 29.791],
  [-30.574, 28.855],
  [-27.368, 28.855],
  [-27.368, 31.388],
  [-32.139, 31.388],
];
export const porchK = [
  [-30.574, 26.921],
  [-25.398, 26.921],
  [-25.398, 31.388],
  [-27.368, 31.388],
  [-27.368, 28.855],
  [-30.574, 28.855],
];
export const lowerL = [
  [-21.769, 12.771],
  [-9.557, 12.771],
  [-9.557, 22.486],
  [-7.358, 22.486],
  [-7.358, 24.109],
  [-4.411, 24.109],
  [-4.411, 25.667],
  [-9.464, 25.667],
  [-9.464, 27.649],
  [-21.769, 27.649],
];
export const westWing = [
  [-74.626, -3.416],
  [-67.794, -3.416],
  [-67.794, -1.984],
  [-61.416, -1.984],
  [-61.416, -3.416],
  [-48.957, -3.416],
  [-48.957, -1.984],
  [-38.962, -1.984],
  [-38.962, -1.219],
  [-36.851, -1.219],
  [-36.851, -0.477],
  [-34.202, -0.405],
  [-25.398, -0.416],
  [-25.398, 25.545],
  [-29.446, 25.545],
  [-29.446, 27.627],
  [-25.398, 27.627],
  [-25.398, 38.272],
  [-26.907, 36.766],
  [-29.438, 36.766],
  [-29.438, 35.209],
  [-32.089, 35.209],
  [-32.089, 29.566],
  [-41.113, 29.566],
  [-41.113, 11.624],
  [-72.704, 11.624],
  [-72.704, 1.646],
  [-74.626, 1.646],
];
export const spine = [
  [-29.446, 25.545],
  [-21.769, 25.545],
  [-21.769, 27.627],
  [-29.446, 27.627],
];
export const bmhJoins = [
  [
    [-9.479, -4.038],
    [-9.479, -0.801],
  ],
  [
    [24.61, -1.285],
    [27.016, -1.275],
  ],
];
export const eastWing = [
  [-21.769, 1.445],
  [-19.086, 1.445],
  [-19.086, -5.019],
  [-16.674, -5.019],
  [-16.674, -4.038],
  [-11.405, -4.038],
  ...bmhJoins[0],
  [-7.927, -0.801],
  [-7.927, -1.404],
  [-3.243, -1.404],
  ...bmhJoins[1],
  [27.016, 5.962],
  [27.76, 5.962],
  [27.76, 8.009],
  [29.249, 8.009],
  [29.249, 11.384],
  [10.551, 11.384],
  [10.551, 11.91],
  [7.537, 11.91],
  [7.537, 18.031],
  [-0.467, 18.031],
  [-0.467, 22.485],
  [-7.229, 22.485],
  [-7.229, 24.11],
  [-4.411, 24.11],
  [-4.411, 27.627],
  [-21.769, 27.627],
];
export const auditorium = {
  x0: -9.493,
  x1: -0.608,
  west: -8.791,
  east: -1.289,
  back: 11.166,
  pitch: 0.891,
  drop: (cafe - passage) / 8,
};
const { west, east, back, pitch, drop } = auditorium;
export const theatreAisles = [west, east].map((u) =>
  flight([u, cafe, back], [u, passage, back + 8 * pitch], 1.077, 16),
);
export const rowLevel = (j: number) => cafe - j * drop;
function theatreY(u: number, v: number) {
  if (v <= back) return cafe;
  if (v >= back + 8 * pitch) return passage;
  const j = (v - back) / pitch;
  if (u < west + 0.584 || u > east - 0.584) return rowLevel(j);
  return rowLevel(Math.ceil(j));
}

function basement(u: number, v: number, h: number) {
  if (u < -25.391 && onPlan(u, v, porchK)) return passage;
  if (u < -25.391 && onPlan(u, v, lowerK)) return passage;
  if (u > -21.795 && onPlan(u, v, lowerL)) return passage;
}
export function southLevel(u: number, v: any, h = 0) {
  if (u < -74.86 || u > 29.439 || v < -5.58 || v > 38.433) return;
  if (v > 8.985 && v < 22.485 && u > auditorium.x0 && u < auditorium.x1)
    return theatreY(u, v);
  if (v > 23.945) {
    const a = stairK.sample(u, v, h) ?? stairL.sample(u, v, h);
    if (a !== undefined) return a;
  }
  if (h < -1.317) {
    if (u >= -25.398 && u < -21.769) return;
    const y = basement(u, v, h);
    if (y !== undefined) return y;
  }
  if (onPlan(u, v, westWing) || onPlan(u, v, spine) || onPlan(u, v, eastWing))
    return cafe;
}
export function southName(u: number, v: number, h: number) {
  const y = southLevel(u, v, h);
  if (y === undefined || (h < -1.31 && onPlan(u, v, porchK))) return "";
  const p = "Hallman South · ";
  if (u < -40.908 && v < 11.62) return p + "Manulife Wellness Centre";
  if (u > -9.499 && u < -0.581 && v > 8.962 && v < 22.459)
    return p + "1621 · Sun Life Auditorium";
  if (u < -25.419 && v > 28.129) return p + (y < -2.71 ? "0602" : "Stair K");
  if (u > -10.015 && u < -4.352 && v > 24.077 && v < 25.644)
    return p + "Stair L";
  if (y < -1.453) return p + "0608";
  if (u < -31.365 && v > 5.506 && v < 15.142) return p + "1606";
  if (u < -29.446) return p + (v < 5.57 ? "1601" : "1651");
  if (v > 25.439) return p + (u < -9.463 ? "1653" : "1655");
  if (u < -16.489 && v > 2.632 && v < 12.48) return p + "1646 · Court";
  if (u < -11.439 && v < 2.641) return p + "1633";
  if (u < -11.439 && v < 12.472) return p + "1656 · Fireplace Lounge";
  if (u < -9.489) return p + "1654";
  if (u > -0.48 && u < 7.591 && v > 11.929) return p + "1623";
  return p + (v < 5.91 ? "1401" : "1657");
}
