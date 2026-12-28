const axis = [
  [8359.2, 3549.3],
  [8499.3, 3563],
  [8699.4, 3593.3],
  [8781.3, 3607.4],
  [8789.9, 3608.9],
  [9106.4, 3661.1],
  [9147.9, 3667.6],
  [9246, 3684.4],
  [9745.9, 3769.3],
];

function centre(x: number) {
  const i = axis.findIndex(([right]) => right >= x);
  const [a, u] = axis[i - 1],
    [b, v] = axis[i];
  return u + ((x - a) * (v - u)) / (b - a);
}

// Keep both spans level and ease the cutoffs into the flat city tiles.
export const railProfile = [
  [8400, 0.016],
  [8425, 0.37],
  [8499.3, 2.52],
  [8654, 7.44],
  [8699.4, 7.96],
  [8738.3, 7.96],
  [8781.3, 7.96],
  [8789.9, 7.96],
  [8800, 7.98],
  [9056, 9.24],
  [9106.4, 9.38],
  [9147.9, 9.38],
  [9200, 9.38],
  [9246, 9.38],
  [9288, 8.48],
  [9464, 0.54],
  [9490, 0],
].map(([x, y]) => ({ x, y, z: centre(x) }));

export const railHalf = 2.32,
  bankSlope = 1.025;
export function railSpan(x: number) {
  return (x >= 8699.4 && x < 8789.9) || (x >= 9106.4 && x < 9246);
}

export function victoriaRailLevel(x: number, z: number, height: number) {
  if (x < 8400 || x > 9490) return;
  for (let i = 1; i < railProfile.length; i++) {
    const b = railProfile[i];
    if (x > b.x) continue;
    const a = railProfile[i - 1];
    const t = (x - a.x) / (b.x - a.x);
    const offset = Math.abs(z - a.z - (b.z - a.z) * t) - railHalf;
    const y = a.y + (b.y - a.y) * t;
    if (railSpan(a.x)) return height >= y - 2.5 && offset <= 0 ? y : undefined;
    const floor = y - Math.max(0, offset) / bankSlope;
    return floor >= 0 ? floor : undefined;
  }
  return undefined;
}
