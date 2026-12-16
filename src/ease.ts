export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};
