// The two open staircases beside Brubakers are stacked. The first three
// B1 risers return round the corner. The upper landing is level.
// Once on the dais each run has its own number of treads and its own
// landing. The 01 drawing shows both flights superimposed.
import type { Walls } from "./motion.ts";
import type { Frame } from "./plan.ts";
import { floorWalls } from "./plan.ts";

export interface Options {
  base: number;
  top: number;
  edge: number;
  near: number;
  back: number;
  turn: number;
  inner: number;
  start: number;
  finish: number;
  long: number;
  end: number;
  shortSteps: number;
  longSteps: number;
}

export function atriumStair({
  base,
  top,
  edge,
  near,
  back,
  turn,
  inner,
  start,
  finish,
  long,
  end,
  shortSteps,
  longSteps,
}: Options) {
  const wrap = edge > turn;
  const rise = (top - base) / ((wrap ? 3 : 0) + shortSteps + longSteps);
  const dais = base + (wrap ? 3 * rise : 0);
  const intermediate = dais + shortSteps * rise;
  const stations = [
    [turn, dais, 0],
    [start, dais, shortSteps],
    [finish, intermediate, 0],
    [long, intermediate, longSteps],
    [end, top, 0],
  ];
  function surface(u: number, v: number) {
    if (u < end || u > edge || v > back || v < near) return;
    if (u >= start) {
      if (!wrap) return base;
      return (
        base +
        (dais - base) *
          Math.min(1, (edge - u) / (edge - turn), (v - near) / (inner - near))
      );
    }
    if (v < inner) return;
    if (u >= finish)
      return dais + (intermediate - dais) * ((u - start) / (finish - start));
    if (u >= long) return intermediate;
    return intermediate + (top - intermediate) * ((u - long) / (end - long));
  }
  function sample(u: number, v: number, y: number) {
    const at = surface(u, v);
    if (at !== undefined && Math.abs(y - at) < 0.15) return at;
    return undefined;
  }
  function sides(walls: Walls, frame: Frame) {
    const barrier = (a: number[], c: number[], y: number, h: number) =>
      floorWalls(
        walls.between(Math.min(y, h) - 0.36, Math.max(y, h) + 0.8),
        frame,
      ).add(a, c, 0.049, false);
    if (wrap) {
      barrier([start, near], [start, inner], base, dais);
      barrier([edge, back], [turn, back], base, dais);
    } else {
      barrier([turn, inner], [turn, back], base, base);
    }
    for (let i = 0; i < stations.length - 1; ++i) {
      const [u, y, n] = stations[i],
        [to, h] = stations[i + 1];
      const count = n || 1;
      const point = (j: number) => u + ((to - u) * j) / count;
      const height = (j: number) => y + ((h - y) * j) / count;
      for (let j = 0; j < count; ++j)
        for (const v of i === 0 ? (wrap ? [back] : [inner]) : [back, inner])
          barrier([point(j), v], [point(j + 1), v], height(j), height(j + 1));
    }
  }
  return {
    wrap,
    base,
    top,
    edge,
    near,
    back,
    turn,
    inner,
    start,
    end,
    stations,
    rise,
    surface,
    sample,
    sides,
  };
}

// 0504, 0131/2, 0133 reception, 0134 lounge, 0502 corridor and the
// public shopfronts. The loading court and the two Bike Centre thresholds
// meet the existing exterior at the final turn of the corridor.
export const lowerExcavation = [
  [-19.949, 19.31],
  [-16.187, 19.31],
  [-16.187, 5.953],
  [-16.55, 5.953],
  [-16.55, -10.663],
  [-15.888, -10.663],
  [-15.888, -23.466],
  [-14.855, -23.466],
  [-14.855, -26.342],
  [-13.019, -26.342],
  [-13.019, -35.715],
  [-18.134, -35.715],
  [-18.134, -37.871],
  [-20.811, -37.871],
  [-21.903, -48.752],
  [-17.205, -49.361],
  [-14.596, -58.683],
  [-11.152, -58.274],
  [-11.009, -62.445],
  [-5.667, -67.895],
  [6.353, -58.394],
  [5.209, -56.892],
  [14.044, -48.747],
  [13.352, -47.854],
  [22.931, -38.646],
  [19.842, -35.366],
  [19.313, -33.967],
  [17.886, -33.768],
  [14.937, -33.86],
  [14.937, -28.092],
];
export const lowerEnvelope = [
  ...lowerExcavation,
  [8.783, -28.092],
  [8.783, -27.306],
  [4.718, -27.306],
  [4.718, -26.02],
  [-8.246, -26.02],
  [-8.246, -27.305],
  [-10.886, -27.305],
  [-10.886, -15.786],
  [-0.934, -15.786],
  [-0.934, -18.841],
  [6.943, -18.841],
  [6.943, -11.695],
  [-7.846, -11.695],
  [-7.846, -4.212],
  [-5.03, -4.212],
  [-5.03, 1.946],
  [-4.551, 1.946],
  [-4.551, 8.133],
  [-8.061, 8.133],
  [-8.061, 10.192],
  [-10.823, 10.192],
  [-10.823, 17.612],
  [-11.323, 17.612],
  [-11.323, 23.321],
  [-14.947, 23.321],
  [-14.947, 24.716],
  [-19.949, 24.716],
];

// The underside of 01 continues over the strip between the stair wall
// and the newspaper office. Keeping that strip in the ceiling outline
// lets it meet the east-facing atrium guard without crossing a hole.
export const atriumVoid = [
  [-10.278, -32.482],
  [-10.278, -34.86],
  [-8.359, -36.52],
  [-6.831, -38.518],
  [-5.931, -40.284],
  [-5.114, -42.824],
  [-4.233, -44.568],
  [-3.047, -46.08],
  [-1.654, -47.172],
  [0.242, -48.008],
  [0.308, -46.431],
  [0.474, -44.584],
  [0.896, -42.813],
  [1.579, -40.781],
  [2.686, -38.847],
  [4.046, -36.822],
  [5.743, -34.941],
  [7.602, -33.278],
  [7.239, -32.482],
];

// At mezzanine height the opening runs all the way beneath the
// bridge approach. The clipped corner beside 2517 is a floor below.
export const mezzanineVoid = [
  [-10.278, -32.482],
  [-10.278, -34.856],
  [-10.307, -39.475],
  [-6.041, -40.496],
  [-6.531, -42.985],
  [-6.764, -45.577],
  [-6.725, -48.132],
  [-6.412, -50.685],
  [-5.766, -53.283],
  [-4.939, -55.637],
  [-3.853, -57.957],
  [-2.548, -60.186],
  [-1.001, -62.334],
  [0.562, -63.912],
  [5.461, -58.843],
  [3.545, -56.979],
  [1.981, -54.604],
  [0.813, -51.877],
  [0.197, -49.506],
  [0.051, -47.679],
  [0.123, -45.307],
  [0.471, -42.893],
  [1.187, -40.656],
  [2.317, -38.245],
  [3.837, -35.944],
  [5.639, -34.067],
  [7.239, -32.482],
];

export const meetingWells = [
  [
    [-15.471, -24.084],
    [-11.305, -24.084],
    [-11.305, -18.477],
    [-15.471, -18.477],
  ],
  [
    [10.782, -24.084],
    [14.288, -24.084],
    [14.288, -18.978],
    [10.782, -18.978],
  ],
];
