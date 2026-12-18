export const clamp = (x: number, min: number, max: number) =>
  Math.min(max, Math.max(min, x));
export const ease = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
