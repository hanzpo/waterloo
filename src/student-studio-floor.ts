import { axes } from "./plan.ts";

// 1208 and 1212 share a folding partition. Both entrances turn with
// the corridor, while the climbing centre faces straight down its end.
const front = [-33.311, -203.036],
  back = [-35.705, -223.255];
export const studioSide = axes(
  ...(front as [number, number]),
  Math.atan2(back[1] - front[1], front[0] - back[0]),
);
export const studioLength = Math.hypot(back[0] - front[0], back[1] - front[1]);
export const studioEntries = [
  { name: "1208", offset: 1.754, width: 1.998 },
  { name: "1212", offset: 18.472, width: 1.064 },
];
export const climbingEntry = axes(-36.198, -223.717, -0.754);
export const climbingWidth = 1.372;
export function studioDoors(y: number) {
  return [
    ...studioEntries.map(({ name, offset, width }) => ({
      ...studioSide.door("SLC", -offset, 0, 0, width, y, true),
      name,
      single: width < 1.2,
      hinge: 1,
      swing: -1,
    })),
    {
      ...climbingEntry.door("SLC", 0, 0, 0, climbingWidth, y, true),
      name: "1214",
      single: true,
      hinge: -1,
      swing: -1,
    },
  ];
}
export function studioName(x: number, z: number) {
  if (z < -223.255 && x > -37.84) return "SLC 1214 · Climbing wall";
  if (z > -203.036 || x < -35.728) return "";
  const [along, across] = studioSide.local(x, z);
  if (across > 0 || along < -studioLength) return "";
  if (z < -214.481) return "SLC 1212 · Studio";
  if (x < -24.021) return "SLC 1208 · Studio";
  return "";
}
