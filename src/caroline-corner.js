import { axes } from "./plan.js";

// William Street turns across the Caroline grid. The three brick treads
// and porch put the cafe entrance above the paving on William.
const caroline = axes(1048, 1580, (4.3 * Math.PI) / 180);
export const williamShops = axes(
  ...caroline.point(-25.89, 201.987),
  caroline.angle + 0.3665,
);
export const cafeLevel = 0.792;
export const crowDoor = {
  ...williamShops.door("PCW", 2.386, 6.63, 0, 1.141, cafeLevel),
  kind: "shop",
  single: true,
  hinge: 1,
  head: 2.164,
  kickHeight: 0.91,
  finish: 0xe94f93,
};

export function cornerHeight(x, z) {
  if (x < 1022 || x > 1052 || z < 1764 || z > 1801) return;
  const [u, v] = williamShops.local(x, z);
  if (u < -3.97 || u > 3.97 || v < -9.16 || v > 13.26) return;
  if (v <= 9.16) return cafeLevel;
  if (u > 1.117 && u < 3.79 && v <= 10.21)
    return cafeLevel - 0.152 * Math.ceil((v - 9.16) / 0.35);
  return 0.184;
}
