import type { surveySurface } from "./survey-surface.ts";
import { hageyStations } from "./hagey-stations.ts";

// Cut the five landings and their shoulders out of the coarser hillside.
// Interpolate under each flight so the feet can climb the individual
// concrete treads without a camera jump at every riser.
export function hageyBank(
  bank: ReturnType<typeof surveySurface>,
  west: boolean,
) {
  const paths: ((x: number, z: number) => number | undefined)[] = [];
  const cuts: number[][][] = [];
  for (const [x0, z0, s, c, w, margin, levels] of hageyStations) {
    if (x0 < 77.64 !== west) continue;
    const r = w / 2,
      outer = r + margin;
    const length = levels.at(-1)![0];
    const position = (u: number, v: number): [number, number] => [
      x0 + c * u + s * v,
      z0 - s * u + c * v,
    ];
    cuts.push([
      position(-outer, 0),
      position(outer, 0),
      position(outer, length),
      position(-outer, length),
    ]);
    const edge = (u: number, v: number) =>
      bank.height(x0 + c * u + s * v, z0 - s * u + c * v);
    paths.push((x: number, z: number) => {
      const u = c * (x - x0) - s * (z - z0);
      if (Math.abs(u) > outer) return;
      const v = s * (x - x0) + c * (z - z0);
      if (v < 0 || v > length) return;
      const across = Math.min(r, Math.max(-r, u));
      let i = 1;
      while (levels[i][0] < v) i++;
      const [a, b] = levels[i - 1],
        [p, q] = levels[i];
      const top = b ?? edge(across, a);
      const y = top! + (((q ?? edge(across, p))! - top!) * (v - a)) / (p - a);
      if (Math.abs(u) <= r) return y;
      return (
        y + ((edge(Math.sign(u) * outer, v)! - y) * (Math.abs(u) - r)) / margin
      );
    });
  }
  return {
    cuts,
    height(x: number, z: number) {
      for (const path of paths) {
        const h = path(x, z);
        if (h !== undefined) return h;
      }
      return undefined;
    },
  };
}
