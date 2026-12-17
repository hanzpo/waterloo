import { axes } from "./plan.ts";
import { entries } from "./ec5-plan.ts";

// The four Facilities sheets share the northwest corner of the parapet.
// The service yard is open above the loading bays on level one.
export const ec5Frame = axes(442.06, -355.47, 0);
export const ec5Levels = [3.962, 8.522, 13.082, 17.642];
export const ec5Doors = entries.map(([id, u, v, y, angle, width, type]) => {
  const [x, z] = ec5Frame.point(u, v);
  const street = type === "street";
  const publicName = street && !/^\d/.test(id);
  return {
    building: "EC5",
    name: publicName ? id : "EC5 " + id,
    room: publicName ? undefined : id,
    storey: Math.max(1, ec5Levels.indexOf(y) + 1),
    x,
    z,
    y,
    angle,
    width,
    internal: !publicName,
    single: width < 1.56,
    hardware: street ? 0x352f2c : 0x908e89,
    kind: type === "link" ? "link" : street ? undefined : "lecture",
    finish: id === "1111" ? 0x65342b : 0x96643d,
  };
});
