import { innoTech, visitorBay } from "./hagey-300-city.js";

const { point } = innoTech;
const white = 0xe4e0d4;

function paving(road, path) {
  const east = [127.01955, -844.95483];
  const lip = point(-31.87, -25.18);
  path.polygon([
    [40, -845.06], [46, -845.11], lip, point(39.6, -25.18), east, [126.98045, -842.75517],
    point(37.35, -22.82), point(37.35, -18.25), point(-37.35, -18.25), [44.72, -843.44], [40, -843.44],
  ], 0.019);
  path.polygon([
    [38, -840.94], [38, -842], [39.32, -842], [40.56, -841.12], [42.21, -843.44], [44.72, -843.44],
    [41.87, -839.54], [44.13, -835.18], [44.53, -832.31], [44.63, -827.47],
    point(-37.35, -7.15), point(-37.35, -3.28), [43.19, -823.73], [42.8, -831.88],
    [42.09, -834.67], [40.19, -838.98],
  ], 0.019);
  path.polygon([
    point(37.35, 3.54), [125.811, -816.42], [125.751, -814.366],
    [125.75, -814.3], [126.01, -813.67], point(37.35, 6.34),
  ], 0.019);
  road.polygon([
    [53, -851.74], [57.8738, -851.76504], [127.02, -852.1885],
    east, point(39.6, -25.18), lip,
  ], 0.022);
}

function markings(f) {
  for (const side of [-1, 1]) {
    const row = side < 0 ? 6 : 9;
    for (let i = 0; i <= row; i++) {
      const x = visitorBay(i) * side;
      f.deck(x - 0.043, x + 0.043, -31.05, -25.28, 0.032, white);
    }
    for (const u of [9.87, 11.33]) f.deck(side * u - 0.045, side * u + 0.045, -31.05, -25.28, 0.032, white);
    const mid = 13.22 * side;
    f.deck(mid - 0.92, mid + 0.92, -30.41, -28.57, 0.032, "accessible");
    for (let j = 0; j < 6; j++)
      f.deck(side * 10.6 - 0.66, side * 10.6 + 0.66, -30.57 + 0.93 * j, -30.47 + 0.93 * j, 0.032, white);
  }
  for (let i = 0; i < 12; i++)
    f.deck(-0.89, 1.31, -36.18 + i * 0.925, -35.76 + i * 0.925, 0.033, white);
}

export function visitorCourt(m, road, path) {
  const f = m.face(point(0, 0), point(1, 0));
  paving(road, path);
  markings(f);
}
