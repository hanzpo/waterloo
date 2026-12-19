// Index the rendered triangles in eight-metre squares. Use an inclusive
// barycentric test on both sides of a shared edge to avoid a dip between
// treads and preserve the cross-slope on the outside of the curved walk.
export function floorSurvey(vertices: number[][], triangles: number[][]) {
  const cells = new Map<number, number[][]>();
  const cell = (v: number) => Math.floor(v / 8);
  for (const [i, j, k] of triangles) {
    const [a, b, h] = vertices[i],
      [c, d, y] = vertices[j],
      [e, f, z] = vertices[k];
    const det = (c - a) * (f - b) - (d - b) * (e - a);
    const slope = [
      a,
      b,
      h,
      (f - b) / det,
      (a - e) / det,
      (b - d) / det,
      (c - a) / det,
      y - h,
      z - h,
    ];
    for (let u = cell(Math.min(a, c, e)); u <= cell(Math.max(a, c, e)); u++)
      for (let v = cell(Math.min(b, d, f)); v <= cell(Math.max(b, d, f)); v++) {
        const key = u * 32 + v;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push(slope);
      }
  }

  return function heightAt(s: number, d: number) {
    const bucket = cells.get(cell(s) * 32 + cell(d));
    if (!bucket) return;
    for (const [a, b, h, xx, xz, zx, zz, dh, dy] of bucket) {
      const u = (s - a) * xx + (d - b) * xz;
      const v = (s - a) * zx + (d - b) * zz;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
        return h + u * dh + v * dy;
    }
    return undefined;
  };
}
