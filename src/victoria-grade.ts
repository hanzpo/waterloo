// Match the mapped bridge ends and ease the approaches into the flat town tiles.
export const victoriaDeck = [
  [9060, 3552.494, 0.022],
  [9070, 3552.118, 0.29],
  [9117, 3550.351, 4.18],
  [9129, 3549.9, 4.6],
  [9281.8, 3543, 4.6],
  [9293, 3542.51, 4.18],
  [9329.8, 3540.9, 1.02],
  [9340, 3540.715, 0.29],
  [9350, 3540.534, 0.022],
];

export function victoriaBridgeLevel(x: number, z: number, height: number) {
  if (z < 3529 || z > 3565) return;
  for (let i = 1; i < victoriaDeck.length; i++) {
    const [r, b, v] = victoriaDeck[i];
    if (x > r) continue;
    const [l, a, u] = victoriaDeck[i - 1],
      t = (x - l) / (r - l);
    const offset = Math.abs(z - a - (b - a) * t);
    if (offset > 9.62 || (i === 4 && height < 2.9)) return;
    return u + (v - u) * t + (offset > 7.8 ? 0.15 : 0);
  }
  return undefined;
}
