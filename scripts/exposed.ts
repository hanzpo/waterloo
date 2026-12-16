// Visibility for fixed light directions, evaluated when exporting the campus.
// Work in world metres. An orthographic light changes neither its orientation
// nor its texel lattice as the target moves in whole texel steps.
import { Vector3 } from "three";
import { shadowGrid, sunDirection } from "../src/daylight.ts";

// Mark triangles that win at least one depth sample. The X and Y axes
// follow Three's lookAt with positive world Y up. +Z is toward the viewer.
export function markDepth(
  xyz: Float64Array,
  ids: number[],
  visible: Uint8Array,
  direction: number[],
  pitch: number,
  backOnly = false,
  dx = 0,
  dy = 0,
) {
  if (!ids.length) return;
  const n = new Vector3(...direction).normalize();
  const u = new Vector3(n.z, 0, -n.x).normalize();
  const v = new Vector3().crossVectors(n, u);
  if (!u.lengthSq()) throw Error("A vertical view needs a horizontal basis");
  const p = new Float64Array(xyz.length);
  let l = Infinity,
    r = -Infinity,
    low = Infinity,
    high = -Infinity;
  for (let i = 0; i < xyz.length; i += 3) {
    const x = xyz[i],
      y = xyz[i + 1],
      z = xyz[i + 2];
    const a = (p[i] = (x * u.x + z * u.z) / pitch - 0.5 + dx);
    const b = (p[i + 1] = (x * v.x + y * v.y + z * v.z) / pitch - 0.5 + dy);
    p[i + 2] = x * n.x + y * n.y + z * n.z;
    l = Math.min(l, a);
    r = Math.max(r, a);
    low = Math.min(low, b);
    high = Math.max(high, b);
  }
  const left = Math.floor(l),
    bottom = Math.floor(low);
  const width = Math.ceil(r) - left + 1,
    size = width * (Math.ceil(high) - bottom + 1);
  const depth = new Float32Array(size).fill(-Infinity);
  const winner = new Uint32Array(size);
  for (let i = 0; i < ids.length; i += 3) {
    let a = ids[i] * 3,
      b = ids[i + 1] * 3,
      c = ids[i + 2] * 3;
    // The directional shadow material renders the backs of opaque surfaces.
    if (
      backOnly &&
      (p[b] - p[a]) * (p[c + 1] - p[a + 1]) >=
        (p[b + 1] - p[a + 1]) * (p[c] - p[a])
    )
      continue;
    if (p[a + 1] > p[b + 1]) [a, b] = [b, a];
    if (p[b + 1] > p[c + 1]) [b, c] = [c, b];
    if (p[a + 1] > p[b + 1]) [a, b] = [b, a];
    const ax = p[a],
      ay = p[a + 1],
      az = p[a + 2],
      bx = p[b],
      by = p[b + 1],
      bz = p[b + 2],
      cx = p[c],
      cy = p[c + 1],
      cz = p[c + 2];
    if (cy <= ay) continue;
    const sx = (cx - ax) / (cy - ay),
      sz = (cz - az) / (cy - ay);
    const run = bx - ax - (by - ay) * sx;
    if (Math.abs(run) < 1e-10) continue;
    const dz = (bz - az - (by - ay) * sz) / run;
    const bottomX = by > ay ? (bx - ax) / (by - ay) : 0;
    const topX = cy > by ? (cx - bx) / (cy - by) : 0;
    const last = Math.floor(cy);
    for (let row = Math.ceil(ay); row <= last; row++) {
      const x0 = ax + (row - ay) * sx;
      const x1 = row < by ? ax + (row - ay) * bottomX : bx + (row - by) * topX;
      const from = Math.ceil(Math.min(x0, x1)),
        to = Math.floor(Math.max(x0, x1));
      let z = az + (row - ay) * sz + (from - x0) * dz;
      let j = (row - bottom) * width + from - left;
      for (let col = from; col <= to; col++, j++, z += dz) {
        if (z > depth[j]) {
          depth[j] = z;
          winner[j] = i / 3 + 1;
        }
      }
    }
  }
  for (let i = 0; i < size; i++) if (winner[i]) visible[winner[i] - 1] = 1;
}

function collect(ids: number[], keep: Uint8Array) {
  let n = 0;
  for (let i = 0; i < ids.length; i += 3)
    if (keep[i / 3]) {
      ids[n++] = ids[i];
      ids[n++] = ids[i + 1];
      ids[n++] = ids[i + 2];
    }
  ids.length = n;
}

export function sunlight(xyz: Float64Array, ids: number[]) {
  const keep = new Uint8Array(ids.length / 3);
  for (const mobile of [false, true]) {
    const { span, resolution } = shadowGrid(mobile);
    const pitch = (span * 2) / resolution;
    // Include samples either side of the texel centre to tolerate differences
    // in subpixel rounding and the quantization of the GPU vertex transform.
    for (const [x, y] of [
      [0, 0],
      [0.042, 0.038],
      [-0.042, -0.038],
      [0.04, -0.04],
      [-0.04, 0.04],
    ])
      markDepth(xyz, ids, keep, sunDirection, pitch, true, x, y);
  }
  collect(ids, keep);
}

export function outside(xyz: Float64Array, ids: number[]) {
  const keep = new Uint8Array(ids.length / 3);
  // Only the distant copy. Preserve sight lines into and through the
  // building at street level, from bridges and from the library tower.
  // Transparent panes are never part of this depth test.
  for (const [views, tilt] of [
    [16, -0.21],
    [16, 0],
    [12, 0.28],
    [8, 0.88],
    [4, -1.2],
  ]) {
    for (let i = 0; i < views; i++) {
      const angle = (2 * Math.PI * i) / views;
      markDepth(
        xyz,
        ids,
        keep,
        [Math.sin(angle), tilt, Math.cos(angle)],
        0.112,
      );
    }
  }
  collect(ids, keep);
}
