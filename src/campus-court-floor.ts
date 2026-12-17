import type { Walls } from "./motion.ts";
import {
  arcadeAt,
  arcadeFront,
  arcadeSlab,
  arcadeWalls,
} from "./university-arcade-floor.ts";
import { axes, floorWalls, onPlan } from "./plan.ts";

// Campus Court, 150 and 140 University W. Straight stations are in the
// campus frame. Only the two clocks turn on the 45 degree corners.
export const courtGrid = axes(0, 0, 0);
export const pizzaLevel = 6.814,
  marketLevel = 6.205;
const E = Math.PI / 2,
  W = -E,
  N = Math.PI,
  S = 0;
const pizzaApron = [
  [628.05, 130.01],
  [640.85, 130.01],
  [640.85, 99.49],
  [666.03, 99.49],
  [666.03, 135.59],
  [688.97, 135.59],
  [688.97, 158.14],
  [630.44, 158.14],
  [628.05, 155.75],
];
const marketApron = [
  [699.52, 98.04],
  [755.81, 98.04],
  [755.81, 123.07],
  [762.6, 123.07],
  [762.6, 139.75],
  [742.78, 139.75],
  [742.78, 144.5],
  [732.21, 144.5],
  [729.55, 141.84],
  [729.55, 122.07],
  [699.52, 122.07],
];
// Shop, face, glazing station, endpoints, sill and head, door centres.
// Most of the return glazing is set behind individual brick piers, not a
// second layer of glass over the side of the shop.
const shopWindows: [
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number?,
  number?,
][] = [
  ["nova", S, 155.71, 630.67, 635.26, 0.46, 2.52, 631.97],
  ["nova", S, 155.71, 635.98, 642.72, 0.48, 2.51],
  ["ac8", S, 155.71, 643.45, 648.22, 0.64, 2.49, 647.47],
  ["brown", S, 155.71, 649.14, 653.58, 0.65, 2.51],
  ["brown", S, 155.71, 654.44, 658.64, 0.5, 2.52, 655.17, 657.96],
  ["bingsu", S, 155.71, 659.65, 664.11, 0.42, 2.49, 660.38],
  ["campusmart", S, 155.71, 665.11, 669.53, 0.55, 2.47, 668.85],
  ["bk150", S, 155.71, 670.42, 675.43, 0.41, 2.49, 674.73],
  ["bk150", S, 155.71, 676.09, 680.82, 0.41, 2.49, 676.81],
  ["bk150", S, 155.71, 681.33, 686.15, 0.41, 2.49],
  ["bk150", E, 686.67, 149.21, 155.19, 0.39, 2.51, 153.68],
  ["bk150", E, 686.67, 145.07, 148.55, 0.39, 2.51],
  ["bk150", E, 686.67, 139.0, 144.28, 0.1, 2.51],
  ["bk150", N, 137.64, 680.97, 685.24, 0.19, 2.48],
  ["bk150", N, 137.64, 674.44, 680.17, 0.19, 2.48],
  ["campusmart", N, 137.64, 665.32, 669.69, 0.49, 2.52, 666.04],
  ["live150", E, 664.08, 126.65, 130.64, 0.55, 2.49, 129.74],
  ["live150", E, 664.08, 131.52, 134.64, 0.8, 2.49],
  ["ipho", E, 664.08, 119.66, 125.36, 0.52, 2.47, 122.27],
  ["gols", E, 664.08, 112.11, 118.36, 0.43, 2.46, 114.01],
  ["asakusa", E, 664.08, 107.91, 111.22, 0.41, 2.49, 109.13],
  ["asakusa", E, 664.08, 102.37, 107.11, 0.6, 2.49],
  ["mizu", W, 642.79, 102.33, 106.43, 0.43, 2.51, 105.08],
  ["mizu", W, 642.79, 107.52, 111.57, 0.48, 2.51],
  ["gols", W, 642.79, 112.52, 117.82, 0.46, 2.52, 116.89],
  ["gols", W, 642.79, 118.75, 124.92, 0.48, 2.52, 119.57],
  ["kabob", W, 642.79, 126.22, 131.27, 0.51, 2.49, 128.03],
  ["yehouse", N, 131.85, 630.72, 634.6, 0.64, 2.54],
  ["yehouse", W, 630.13, 132.46, 138.01, 0.64, 2.48, 133.19],
  ["yehouse", W, 630.13, 138.77, 142.28, 0.54, 2.5, 139.52],
  ["nova", W, 630.13, 143.14, 148.08, 0.6, 2.5, 143.93],
  ["nova", W, 630.13, 148.83, 155.05, 0.46, 2.48],
  ["mels", W, 702.04, 109.67, 115.27, 0.51, 2.51],
  ["mels", W, 702.04, 116.03, 119.34, 0.47, 2.51],
  ["mels", S, 119.79, 702.51, 709.87, 0.44, 2.46, 707.94],
  ["onnuri", S, 119.79, 710.71, 715.56, 0.48, 2.48],
  ["onnuri", S, 119.79, 716.25, 720.98, 0.48, 2.48, 719.54],
  ["momoya", S, 119.79, 721.95, 726.71, 0.14, 2.51, 724.14],
  ["central", S, 119.79, 727.46, 730.96, 0.14, 2.51, 729.35],
  ["central", W, 731.61, 120.89, 125.44, 0.47, 2.54, 122.36],
  ["central", W, 731.61, 125.88, 130.37, 0.44, 2.54],
  ["central", W, 731.61, 132.87, 136.32, 0.69, 2.52],
  ["central", W, 731.61, 139.11, 141.91, 0.14, 2.49, 140.47],
  ["central", S, 142.44, 734.83, 741.94, 0.62, 2.51],
];
// In the west aisle the noodle house actually extends behind iPhở.
const courtRooms: Record<string, number[]> = {
  nova: [630.13, 142.71, 643.1, 155.71],
  ac8: [643.1, 142.71, 648.64, 155.71],
  brown: [648.64, 136.03, 659.13, 155.71],
  bingsu: [659.13, 136.03, 664.71, 155.71],
  campusmart: [664.71, 137.64, 669.96, 155.71],
  bk150: [669.96, 137.64, 686.67, 155.71],
  live150: [654.21, 125.86, 664.08, 136.03],
  ipho: [654.21, 119.05, 664.08, 125.86],
  gols: [642.79, 111.92, 664.08, 119.05],
  asakusa: [654.21, 101.48, 664.08, 111.92],
  mizu: [642.79, 101.48, 654.21, 111.92],
  kabob: [642.79, 125.86, 654.21, 136.03],
  yehouse: [630.13, 131.85, 642.79, 142.71],
  mels: [702.04, 100.02, 710.27, 119.79],
  onnuri: [710.27, 100.02, 721.47, 119.79],
  momoya: [721.47, 100.02, 727.09, 119.79],
  central: [727.09, 100.02, 754.06, 119.79],
};
const annex: [string, number, number, number, number][] = [
  ["gols", 642.79, 119.05, 654.21, 125.86],
  ["kabob", 642.79, 136.03, 648.64, 142.71],
  ["central", 731.61, 119.79, 742.78, 142.44],
  ["central", 742.78, 119.79, 754.06, 139.75],
  ["central", 754.06, 124.77, 761.48, 139.75],
];
const shopWalls = [
  [630.13, 131.85, 630.13, 155.71],
  [630.13, 155.71, 686.67, 155.71],
  [686.67, 137.64, 686.67, 155.71],
  [664.08, 137.64, 686.67, 137.64],
  [664.08, 101.48, 664.08, 137.64],
  [642.79, 101.48, 664.08, 101.48],
  [642.79, 101.48, 642.79, 131.85],
  [630.13, 131.85, 642.79, 131.85],
  [630.13, 142.71, 648.64, 142.71],
  [643.1, 142.71, 643.1, 155.71],
  [648.64, 136.03, 648.64, 155.71],
  [659.13, 136.03, 659.13, 155.71],
  [664.71, 137.64, 664.71, 155.71],
  [669.96, 137.64, 669.96, 155.71],
  [642.79, 131.85, 642.79, 142.71],
  [648.64, 136.03, 664.08, 136.03],
  [642.79, 111.92, 664.08, 111.92],
  [654.21, 101.48, 654.21, 111.92],
  [654.21, 119.05, 664.08, 119.05],
  [654.21, 119.05, 654.21, 136.03],
  [642.79, 125.86, 664.08, 125.86],
  [702.04, 100.02, 702.04, 119.79],
  [702.04, 100.02, 754.06, 100.02],
  [702.04, 119.79, 731.61, 119.79],
  [710.27, 100.02, 710.27, 119.79],
  [721.47, 100.02, 721.47, 119.79],
  [727.09, 100.02, 727.09, 119.79],
  [731.61, 119.79, 731.61, 142.44],
  [731.61, 142.44, 742.78, 142.44],
  [742.78, 139.75, 742.78, 142.44],
  [742.78, 139.75, 761.48, 139.75],
  [761.48, 124.77, 761.48, 139.75],
  [754.06, 124.77, 761.48, 124.77],
  [754.06, 100.02, 754.06, 124.77],
];
const porchPosts = [
  [628.59, 130.47],
  [628.59, 138.45],
  [628.59, 148.41],
  [643.1, 157.47],
  [648.64, 157.47],
  [654.03, 157.47],
  [665.02, 157.47],
  [670.03, 157.47],
  [675.76, 157.47],
  [688.36, 157.47],
  [688.36, 148.83],
  [688.36, 136.1],
  [674.01, 136.1],
  [665.43, 125.86],
  [665.43, 111.92],
  [665.43, 107.45],
  [665.43, 100.05],
  [641.43, 100.05],
  [641.43, 107.03],
  [641.43, 111.92],
  [641.43, 125.86],
  [641.43, 130.47],
  [636.21, 130.47],
  [700.17, 98.73],
  [700.17, 109.27],
  [700.17, 121.45],
  [710.27, 121.45],
  [721.47, 121.45],
  [727.09, 121.45],
  [730.24, 121.45],
  [730.24, 130.81],
];
// Waiting stations correspond to the open side of the actual till.
export const till = {
  nova: [637.38, 150.12, S],
  ac8: [645.47, 149.31, S],
  brown: [654.11, 147.04, S],
  bingsu: [661.55, 149.07, S],
  campusmart: [666.14, 146.21, E],
  bk150: [678.13, 146.28, S],
  live150: [658.91, 129.56, E],
  ipho: [657.58, 122.33, E],
  gols: [656.9, 116.54, E],
  asakusa: [657.48, 108.14, E],
  mizu: [648.81, 107.53, W],
  kabob: [649.81, 129.33, W],
  yehouse: [636.36, 137.61, W],
  mels: [705.86, 108.58, S],
  onnuri: [716.33, 109.43, S],
  momoya: [724.02, 112.68, S],
  central: [738.29, 136.48, W],
};
const level = (x: number) => (x > 696 ? marketLevel : pizzaLevel);
export interface CampusCourtDoor {
  kind: string;
  single: boolean;
  head: number;
  finish: number;
  u: undefined | number;
  building: string;
  x: number;
  z: number;
  width: number;
  angle: number;
  y: number;
  internal: boolean;
}
export const campusCourtDoors: CampusCourtDoor[] = [];
for (const [id, a, c, , , , , ...doors] of shopWindows) {
  for (const u of doors) {
    const w = id === "central" && u === 140.47 ? 1.96 : 1.11;
    const [x, z] = Math.abs(a) === E ? [c, u] : [u, c];
    campusCourtDoors.push({
      ...courtGrid.door(id, x!, z!, a, w, level(x!)),
      kind: "shop",
      single: w < 1.5,
      head: 2.118,
      finish: x! > 696 ? 0x8b8981 : 0xa62c27,
      u,
    });
  }
}
export function campusCourtAt(x: number, z: number) {
  if (x > 742.78 && z > 139.75) return arcadeAt(x, z);
  if (x < 630 || x > 762 || z < 100 || z > 156) return;
  for (const [id, [l, n, r, s]] of Object.entries(courtRooms))
    if (x >= l && x <= r && z >= n && z <= s) return id;
  for (const [id, l, n, r, s] of annex)
    if (x >= l && x <= r && z >= n && z <= s) return id;
  return undefined;
}
export function campusCourtFront(id: string) {
  const d = campusCourtDoors.find((p) => p.building === id);
  if (!d) return arcadeFront(id);
  const { x, z, y, angle } = d;
  const [l, n, r, s] = courtRooms[id];
  return {
    x,
    z,
    angle,
    width: Math.abs(angle) === E ? s - n : r - l,
    walkIn: axes(x, z, angle).point(0, -1.52),
    walkHeight: y,
  };
}
// Flush transitions across the measured height changes. Station point,
// approach direction, half-width, run, top and toe in world metres.
export const curbReturns = [
  [631.97, 158.14, S, 0.94, 1.99, pizzaLevel, 6.527],
  [674.68, 158.14, S, 1.07, 1.93, pizzaLevel, 6.786],
  [688.97, 153.68, E, 0.88, 1.71, pizzaLevel, 6.744],
  // The west parking aisle falls 106 mm across the accessible return.
  // Leave the same small lip at both ends of its kerb.
  [640.85, 128.5, W, 0.88, 1.88, pizzaLevel, 6.519, 6.625],
  [666.03, 114.2, E, 0.88, 2.07, pizzaLevel, 6.573],
  [729.55, 140.47, W, 1.09, 2.01, marketLevel, 6.056],
].map(([x, z, a, half, run, top, toe, farToe = toe]) => ({
  frame: axes(x, z, a),
  half,
  run,
  top,
  toe,
  farToe,
}));
export function courtSlab(x: number, z: number) {
  if (x >= 742.78 && z >= 139.75) return arcadeSlab(x, z);
  if (x < 628 || x > 763 || z < 98 || z > 160.14) return;
  if (onPlan(x, z, pizzaApron)) return pizzaLevel;
  if (onPlan(x, z, marketApron)) return marketLevel;
  for (const { frame, half, run, top, toe, farToe } of curbReturns) {
    const [u, v] = frame.local(x, z);
    if (Math.abs(u) <= half && v >= 0 && v <= run) {
      // Same diagonal as the two concrete faces, from the left upper
      // corner to the right toe. The storefront edge stays level.
      const along = v / run,
        across = (u + half) / (2 * half);
      return (
        top + (toe - top) * along + (farToe - toe) * Math.min(along, across)
      );
    }
  }
  return undefined;
}
const tableRuns: [string, number, number, number, number][] = [
  // Individual window, bench and twin-top positions. Centres, width, depth.
  ["nova", 632.09, 146.18, 1.82, 0.8],
  ["nova", 641.64, 151.57, 0.77, 1.89],
  ["brown", 650.06, 154.73, 1.8, 0.79],
  ["brown", 650.06, 152.53, 1.8, 0.79],
  ["brown", 650.06, 150.35, 1.8, 0.79],
  ["brown", 650.06, 148.15, 1.8, 0.79],
  ["brown", 653.32, 154.72, 1.72, 0.73],
  ["brown", 657.69, 150.24, 1.72, 0.73],
  ["brown", 657.69, 148.11, 1.72, 0.73],
  ["brown", 657.69, 145.98, 1.72, 0.73],
  ["bingsu", 663.27, 153.71, 0.71, 1.85],
  ["bingsu", 663.27, 151.21, 0.71, 1.85],
  ["bingsu", 660.31, 151.85, 0.71, 1.85],
  ["bk150", 671.18, 154.65, 1.85, 0.78],
  ["bk150", 671.18, 152.41, 1.85, 0.78],
  ["bk150", 671.18, 150.17, 1.85, 0.78],
  ["bk150", 671.18, 147.94, 1.85, 0.78],
  ["bk150", 679.34, 154.39, 1.81, 0.78],
  ["bk150", 683.51, 154.39, 1.81, 0.78],
  ["bk150", 685.51, 150.96, 0.81, 1.9],
  ["bk150", 685.51, 148.44, 0.81, 1.9],
  ["bk150", 685.51, 145.61, 0.81, 1.9],
  ["bk150", 685.51, 142.93, 0.81, 1.9],
  ["bk150", 679.34, 151.89, 1.81, 0.78],
  ["bk150", 682.22, 151.89, 1.81, 0.78],
  ["bk150", 679.34, 149.19, 1.81, 0.78],
  ["bk150", 682.22, 149.19, 1.81, 0.78],
  ["ipho", 662.71, 120.18, 1.81, 0.76],
  ["ipho", 662.71, 124.67, 1.81, 0.76],
  ["ipho", 660.35, 120.18, 1.81, 0.76],
  ["ipho", 660.35, 124.67, 1.81, 0.76],
  ["gols", 644.16, 113.14, 1.89, 0.81],
  ["gols", 646.71, 113.14, 1.89, 0.81],
  ["gols", 644.16, 123.98, 1.89, 0.81],
  ["gols", 646.71, 123.98, 1.89, 0.81],
  ["gols", 649.15, 123.98, 1.89, 0.81],
  ["gols", 651.75, 123.98, 1.89, 0.81],
  ["gols", 648.91, 116.86, 0.83, 1.9],
  ["gols", 651.56, 116.86, 0.83, 1.9],
  ["gols", 656.15, 113.02, 1.89, 0.81],
  ["gols", 658.79, 113.02, 1.89, 0.81],
  ["gols", 661.41, 113.02, 1.89, 0.81],
  ["gols", 661.41, 117.86, 1.89, 0.81],
  ["asakusa", 662.76, 102.69, 1.79, 0.82],
  ["asakusa", 662.76, 104.89, 1.79, 0.82],
  ["asakusa", 659.77, 102.69, 1.79, 0.82],
  ["asakusa", 659.77, 104.89, 1.79, 0.82],
  ["mizu", 644.19, 102.68, 1.85, 0.82],
  ["mizu", 647.13, 102.68, 1.85, 0.82],
  ["mizu", 644.19, 110.86, 1.85, 0.82],
  ["mizu", 647.13, 110.86, 1.85, 0.82],
  ["kabob", 644.93, 126.78, 1.78, 0.73],
  ["kabob", 644.93, 130.97, 1.78, 0.73],
  ["yehouse", 631.49, 135.19, 1.89, 0.75],
  ["yehouse", 633.89, 135.19, 1.89, 0.75],
  ["yehouse", 631.49, 141.6, 1.89, 0.75],
  ["yehouse", 633.89, 141.6, 1.89, 0.75],
  ["mels", 703.33, 118.72, 1.85, 0.76],
  ["mels", 703.33, 116.51, 1.85, 0.76],
  ["mels", 703.33, 114.28, 1.85, 0.76],
  ["mels", 703.33, 112.03, 1.85, 0.76],
  ["mels", 704.99, 115.42, 0.75, 1.9],
  ["mels", 706.41, 115.42, 0.75, 1.9],
  ["mels", 704.99, 112.41, 0.75, 1.9],
  ["mels", 706.41, 112.41, 0.75, 1.9],
  ["mels", 708.92, 109.03, 0.75, 1.9],
  ["mels", 708.92, 111.72, 0.75, 1.9],
  ["onnuri", 711.77, 118.57, 1.84, 0.78],
  ["onnuri", 711.77, 116.29, 1.84, 0.78],
  ["onnuri", 714.58, 118.57, 1.84, 0.78],
  ["onnuri", 714.58, 116.29, 1.84, 0.78],
  ["onnuri", 711.77, 113.87, 1.84, 0.78],
  ["onnuri", 714.58, 113.87, 1.84, 0.78],
  ["onnuri", 719.87, 113.33, 1.84, 0.78],
  ["momoya", 722.67, 118.69, 1.67, 0.74],
  ["momoya", 725.91, 118.69, 1.67, 0.74],
  ["momoya", 722.67, 116.57, 1.67, 0.74],
  ["momoya", 725.91, 116.57, 1.67, 0.74],
];
const serviceReturns = [
  [634.545, 145.54, 8.67, 0.124],
  [645.875, 145.62, 5.33, 0.124],
  [652.095, 141.79, 6.67, 0.124],
  [661.91, 142.68, 5.38, 0.124],
  [674.725, 141.38, 9.37, 0.124],
  [683.96, 141.38, 5.18, 0.124],
  [717.21, 105.09, 8.4, 0.16],
  [706.16, 104.535, 7.96, 0.11],
  [745.095, 105.43, 17.69, 0.12],
  [749.74, 119.115, 8.42, 0.15],
  [706.128, 107.36, 3.87, 0.346],
];
const shelving = [
  [668.98, 148.01, 0.73, 5.1],
  [667.52, 148.71, 0.75, 4.42],
  [668.17, 141.31, 0.93, 2.69],
  [658.98, 133.63, 4.32, 0.66],
  [737.71, 131.11, 6.97, 1.31],
  [737.71, 127.54, 6.97, 1.31],
  [737.71, 123.95, 6.97, 1.31],
  [737.71, 120.33, 6.97, 1.31],
  [747.19, 135.32, 1.25, 9.8],
  [751.98, 135.32, 0.89, 9.8],
  [747.19, 121.37, 1.25, 9.8],
  [751.98, 121.37, 0.89, 9.8],
  [744.16, 109.46, 13.03, 1.1],
  [744.16, 114.11, 13.03, 1.1],
];
export const counterWidths: Record<string, number> = {
  nova: 5.42,
  ac8: 2.52,
  brown: 4.16,
  bingsu: 3.91,
  campusmart: 2.88,
  bk150: 7.48,
  live150: 4.15,
  ipho: 3.97,
  gols: 3.56,
  asakusa: 4.21,
  mizu: 4.87,
  kabob: 4.31,
  yehouse: 5.07,
  mels: 4.16,
  onnuri: 5.06,
  momoya: 3.92,
  central: 4.48,
};
export function campusCourtWalls(walls: Walls) {
  arcadeWalls(walls);
  const { add, rect } = floorWalls(walls.between(5.64, 10.1), courtGrid);
  for (const [x, z, x1, z1] of shopWalls) {
    const v = x === x1;
    let l = v ? z : x;
    const a = (t: number): [number, number] => (v ? [x, t] : [t, z]);
    for (const d of campusCourtDoors
      .filter((d) =>
        v ? d.x === x && d.z > z && d.z < z1 : d.z === z && d.x > x && d.x < x1,
      )
      .sort((p, q) => p.u! - q.u!)) {
      add(a(l), a(d.u! - d.width / 2), 0.067);
      l = d.u! + d.width / 2;
    }
    add(a(l), [x1, z1], 0.085);
  }
  for (const [x, z] of porchPosts) rect(x, z, 0.38, 0.38);
  for (const [x, z] of [
    [630.99, 155.14],
    [732.67, 141.48],
  ]) {
    const f = axes(x, z, -Math.PI / 4);
    for (const sign of [-1, 1])
      add(f.point(sign * 1.19, 1.69), f.point(sign * 1.78, 1.69), 0.231);
  }
  for (const [id, [x, z, a]] of Object.entries(till)) {
    const f = axes(x, z, a),
      w = counterWidths[id];
    if (id !== "campusmart")
      add(f.point(-w / 2, -2.89), f.point(w / 2, -2.89), 0.106);
    add(
      f.point(0.37 - w / 2, -1.21),
      f.point(w / 2 - 0.37, -1.21),
      0.405,
      false,
    );
  }
  for (const [x, z, w, d] of serviceReturns) rect(x, z, w, d);
  for (const [, x, z, w, d] of tableRuns) rect(x, z, w, d, false);
  for (const [x, z, w, d] of shelving) rect(x, z, w, d);
}
