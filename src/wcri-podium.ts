import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { landing, wcriGrade } from "./wcri-grade.ts";

export const terrace = 7.391;
// Three closed wings around the raised landscape. The western stair
// towers are separate projections from the main dormitory floors.
// prettier-ignore
export const fenwickWalls = [
 [666.236,-231.826],[719.128,-231.826],[719.128,-230.855],[726.037,-230.855],[726.037,-223.468],[727.11,-223.468],
 [727.11,-197.184],[726.031,-197.184],[726.031,-190.903],[727.11,-190.903],[727.11,-165.023],[726.037,-165.023],
 [726.037,-157.73],[719.117,-157.73],[719.117,-156.739],[685.573,-156.739],[685.573,-157.633],[682.063,-157.633],
 [682.063,-165.705],[685.573,-165.705],[685.573,-171.341],[713.266,-171.341],[713.266,-177.964],[712.205,-177.964],
 [712.205,-190.336],[710.403,-190.336],[710.403,-197.116],[712.205,-197.116],[712.205,-210.775],[713.266,-210.775],
 [713.266,-217.019],[666.236,-217.019],[666.236,-223.027],[662.718,-223.027],[662.718,-230.67],[666.236,-230.67]
];
// prettier-ignore
export const podium=[
 [660.065,-230.731],[662.727,-230.731],[662.727,-223.024],[666.246,-223.024],[666.246,-217.014],
 ...fenwickWalls.slice(20,31).reverse(),[660.065,-171.341],[660.065,-190.845],[658.012,-190.845],[658.012,-192.392],[660.065,-192.392],
];
export const gardenStairs = [
  flight([655.636, 6.021, -191.706], [658.012, terrace, -191.706], 1.316, 8),
  flight(
    [landing.east, landing.y, -193.265],
    [658.122, 4.236, -193.265],
    1.295,
    10,
  ),
  flight(
    [661.365, wcriGrade(661.365, -233.811)!, -233.811],
    [661.365, terrace, -230.731],
    2.331,
    11,
  ),
  flight(
    [679.874, wcriGrade(679.874, -169.992)!, -169.992],
    [679.874, terrace, -171.341],
    2.675,
    3,
  ),
];
export const gazebo = Array.from({ length: 8 }, (_, i) => {
  const a = Math.PI / 8 + (i * Math.PI) / 4;
  return [679.827 + Math.cos(a) * 2.112, -203.687 + Math.sin(a) * 2.112];
});
export function podiumLevel(x: number, z: number) {
  if (x < 654.38 || x > 713.461 || z < -234.016 || z > -169.776) return;
  if (x < 681.392) {
    if (
      x >= landing.west &&
      x < landing.east &&
      z >= landing.north &&
      z <= landing.south
    )
      return landing.y;
    for (const step of gardenStairs) {
      const surface = step.tread(x, z);
      if (surface !== undefined) return surface;
    }
    if (x >= 658.122 && x < 660.031 && z > -193.934 && z < -192.601)
      return 4.236;
  }
  const rx = Math.abs(x - 679.827),
    rz = Math.abs(z + 203.687);
  if (rx < 2.497 && rz < 2.072 && rx + rz < 2.921) {
    return terrace + 0.188 * Math.min(1, (2.497 - rx) / 0.427);
  }
  if (onPlan(x, z, podium)) return terrace;
  return undefined;
}
