import type { Build } from "./build.ts";
import type { theatres } from "./mc-raked-floor.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  ExtrudeGeometry,
  Shape,
} from "three";
import { theatreSeats } from "./mc-raked-floor.ts";

// The seat pan faces local +Z. A folded return curls around the upper
// edge of the back. The side reveals follow the cushion all the way to
// the small pedestal rather than bridging the inside angle of the seat.
function cushion() {
  const profile = [
    [0.217, 0.406, 0.192, 0],
    [0.206, 0.448, 0.207, 0.004],
    [0.131, 0.465, 0.213, 0.009],
    [-0.131, 0.454, 0.214, 0.013],
    [-0.153, 0.498, 0.217, 0.009],
    [-0.193, 0.758, 0.224, 0.007],
    [-0.213, 0.892, 0.208, -0.014],
    [-0.239, 0.914, 0.194, -0.022],
    [-0.275, 0.886, 0.204, -0.013],
    [-0.247, 0.741, 0.222, 0.003],
    [-0.184, 0.367, 0.208, 0.003],
    [0.167, 0.369, 0.196, 0],
  ];
  const p: number[] = [],
    uv: number[] = [],
    f: number[] = [];
  for (const [i, [z, y, width, taper]] of profile.entries()) {
    for (const s of [-1, 0, 1]) {
      p.push(
        s * width,
        y + taper * s * s,
        z + (i > 3 && i < 10 ? 0.029 : 0) * s * s,
      );
      uv.push((s + 1) / 2, i / (profile.length - 1));
    }
    const a = i * 3,
      b = ((i + 1) % profile.length) * 3;
    for (const k of [0, 1])
      f.push(a + k, a + k + 1, b + k + 1, a + k, b + k + 1, b + k);
  }
  for (const side of [0, 2]) {
    // Split the stitched seam to keep the side normals off the back.
    const offset = p.length / 3;
    for (let i = 0; i < profile.length; i++) {
      const k = (i * 3 + side) * 3;
      p.push(...p.slice(k, k + 3));
      uv.push(p[k + 2], p[k + 1]);
    }
    for (const tri of [
      [0, 1, 11],
      [1, 2, 11],
      [2, 3, 11],
      [11, 3, 10],
      [3, 4, 10],
      [4, 5, 10],
      [5, 9, 10],
      [5, 6, 9],
      [6, 8, 9],
      [6, 7, 8],
    ]) {
      const [a, b, c] = tri.map((i) => offset + i);
      if (side) f.push(a, c, b);
      else f.push(a, b, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(f);
  g.computeVertexNormals();
  return g;
}
const pad = cushion();
const vinyl = new MeshStandardMaterial({ roughness: 0.517, metalness: 0.037 });
// The downturned end of each maple cap is visible from the platform.
const capProfile = new Shape();
capProfile.moveTo(-0.224, -0.018);
capProfile.lineTo(0.199, -0.018);
capProfile.lineTo(0.223, -0.011);
capProfile.lineTo(0.213, 0.011);
capProfile.lineTo(0.184, 0.022);
capProfile.lineTo(-0.223, 0.022);
capProfile.closePath();
const cap = new ExtrudeGeometry(capProfile, {
  depth: 0.067,
  bevelEnabled: false,
})
  .translate(0, 0, -0.0335)
  .rotateY(-Math.PI / 2);

export function theatreChairs(b: Build, theatre: (typeof theatres)[number]) {
  const list = theatreSeats(theatre);
  for (const s of list) {
    const y = s.y - 0.463,
      u = Math.sin(s.angle),
      v = Math.cos(s.angle);
    b.shape(pad, s.x, y, s.z, 1, 1, 1, 0x26262a, s.angle, 0, 0, vinyl);
    b.box(
      s.x - 0.081 * u,
      y + 0.367,
      s.z - 0.081 * v,
      0.536,
      0.064,
      0.113,
      0x373738,
      s.angle,
    );
    const arm = (side: number) => {
      const x = s.x + v * side * 0.2725,
        z = s.z - u * side * 0.2725;
      b.box(
        x - 0.079 * u,
        y + 0.304,
        z - 0.079 * v,
        0.047,
        0.608,
        0.116,
        0x343438,
        s.angle,
      );
      b.box(
        x + 0.027 * u,
        y + 0.596,
        z + 0.027 * v,
        0.052,
        0.055,
        0.413,
        0x343234,
        s.angle,
      );
      b.shape(
        cap,
        x + 0.045 * u,
        y + 0.641,
        z + 0.045 * v,
        1,
        1,
        1,
        0xb98457,
        s.angle,
      );
    };
    arm(1);
    // The neighbouring seat uses the other side of this same arm.
    if (s.start) arm(-1);
  }
}
