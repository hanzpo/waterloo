// Simplifying a thin closed shell can weld its two sides onto the exact
// same vertices. The parked models are double sided. Only one copy of a
// triangle may shade a pixel, even when its two sides use different normal
// or UV indices. Keep all the artist's attributes on the surviving face.
export function uniqueTriangles<Index extends Uint16Array | Uint32Array>(
  indices: Index,
  positions: ArrayLike<number>,
) {
  const n = positions.length;
  const exact = n <= 208063; // n cubed must fit the integer range of Number
  const seen = new Set<number | string>();
  let write = 0;
  for (let i = 0; i < indices.length; i += 3) {
    let a = positions[indices[i]],
      b = positions[indices[i + 1]],
      c = positions[indices[i + 2]];
    if (a === b || b === c || c === a) continue;
    if (a > b) [a, b] = [b, a];
    if (b > c) [b, c] = [c, b];
    if (a > b) [a, b] = [b, a];
    const key = exact ? (a * n + b) * n + c : a + "," + b + "," + c;
    if (seen.has(key)) continue;
    seen.add(key);
    indices[write++] = indices[i];
    indices[write++] = indices[i + 1];
    indices[write++] = indices[i + 2];
  }
  return indices.subarray(0, write);
}
