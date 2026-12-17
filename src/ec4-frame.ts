import { axes } from "./plan.ts";
import { entries } from "./ec4-plan.ts";

// Both Facilities sheets and the surveyed parapet share the same origin.
export const ec4Frame = axes(457.855, -247.3, -0.00458);
export const ec4Levels = [3.557, 7.573];
export const ec4Doors = entries.map(([id, u, v, y, angle, width, type]) => {
  const outside = type === "street" && !/^\d/.test(id);
  const glass = type === "street" || type === "glass";
  // Put the hinge on the return wall when the other jamb opens
  // directly into an aisle or the stair landing.
  if (
    id === "2808" ||
    id === "2101" ||
    id === "2834" ||
    (id === "1104" && v > 20)
  )
    angle += Math.PI;
  return {
    ...ec4Frame.door("EC4", u, v, angle, width, y, !outside),
    name: outside ? id : "EC4 " + id,
    room: outside ? undefined : id,
    storey: ec4Levels.indexOf(y) + 1,
    single: width < 1.56,
    hardware: glass ? 0x352f2c : 0x908e89,
    kind: glass ? undefined : type === "link" ? "link" : "lecture",
    finish: 0x96643d,
  };
});
