import type { CanvasTexture, Material } from "three";
import type { Build } from "./build.ts";
import type { Painter } from "./types.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
} from "three";

// A stack of inverted paper cups, in metres. Each new cup covers the
// previous one except for a rolled lip and a few millimetres of paper.
// The print follows one *continuous* shell, even on distant counters.
// At its small end the side rolls into the recessed, sealed base.
const paperHeight = 0.135;
const lipPitch = 0.0086;
function paperStack(count = 15) {
  const last = (count - 1) * lipPitch;
  const profile = [
    [0.0441, 0],
    [0.046, 0.0018],
    [0.046, 0.0042],
    [0.0448, 0.0059],
    [0.0448, last],
    [0.0461, last + 0.0019],
    [0.0461, last + 0.0042],
    [0.0438, last + 0.0064],
    [0.0302, last + 0.1337],
    [0.0294, last + paperHeight],
    [0.0278, last + paperHeight],
    [0.027, last + 0.1312],
  ];
  const columns = 14;
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const end = last + paperHeight;
  for (let k = 0; k <= columns; k++) {
    const u = k / columns;
    const a = (k === columns ? 0 : u) * Math.PI * 2;
    for (const [r, h] of profile) {
      positions.push(Math.sin(a) * r, h, Math.cos(a) * r);
      uv.push(u, h / end);
    }
    if (k === columns) continue;
    for (let j = 0; j < profile.length - 1; j++) {
      const a = k * profile.length + j,
        b = a + profile.length;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const centre = positions.length / 3;
  positions.push(0, last + 0.1312, 0);
  uv.push(0.5, 1);
  for (let i = 0; i < columns; i++) {
    const a = (i + 1) * profile.length - 1;
    indices.push(centre, a, a + profile.length);
  }
  const mesh = new BufferGeometry();
  mesh.setIndex(indices);
  mesh.setAttribute("position", new Float32BufferAttribute(positions, 3));
  mesh.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  mesh.computeVertexNormals();
  const normal = mesh.getAttribute("normal");
  // Match the duplicated UV seam. Do not smooth the bottom through
  // the sidewall by closing the hollow end of the stack.
  for (let i = 0; i < profile.length; i++) {
    const j = columns * profile.length + i;
    const x = normal.getX(i) + normal.getX(j),
      y = normal.getY(i) + normal.getY(j),
      z = normal.getZ(i) + normal.getZ(j);
    const d = Math.hypot(x, y, z);
    normal.setXYZ(i, x / d, y / d, z / d);
    normal.setXYZ(j, x / d, y / d, z / d);
  }
  return mesh;
}
const stacks = new Map<number, [BufferGeometry, MeshStandardMaterial]>();
export function cupMaterials(
  canvas: (w: number, h: number, draw: Painter) => CanvasTexture,
  tim: boolean,
  count = 15,
) {
  const key = count * 2 + Number(tim);
  const known = stacks.get(key);
  if (known) return known;
  const h = paperHeight + lipPitch * (count - 1);
  const map = canvas(256, 256, (g, w, H) => {
    const y = H / h,
      top = paperHeight * y;
    g.fillStyle = tim ? "#ad2329" : "#ede1c9";
    g.fillRect(0, 0, w, H);
    g.fillStyle = tim ? "#80151a" : "#c4ac8b";
    g.fillRect(0, top * 0.12, w, 4);
    g.fillStyle = "#fff2de";
    g.fillRect(0, 0, w, y * 0.006);
    for (let i = 0; i < count; i++) {
      const v = top + i * lipPitch * y;
      g.fillStyle = tim ? "#671b1e" : "#a08b6b";
      g.fillRect(0, v - y * 0.0065, w, y * 0.002);
      g.fillStyle = "#fff8ed";
      g.fillRect(0, v - y * 0.0047, w, y * 0.0037);
    }
    g.translate(0, top * 0.567);
    g.scale(-1, -1);
    g.font = "bold italic 23px Georgia";
    g.fillStyle = tim ? "#fff8ed" : "#735332";
    g.textAlign = "center";
    for (const u of [-64, -192]) {
      g.fillText(tim ? "Tims" : "CAFÉ", u, 0, 83);
      g.fillRect(u - 23, 7, 46, 1.8);
    }
  });
  const stack: [BufferGeometry, MeshStandardMaterial] = [
    paperStack(count),
    new MeshStandardMaterial({ map, roughness: 0.67 }),
  ];
  stacks.set(key, stack);
  return stack;
}
export function nestedCups(
  b: Build,
  canvas: (w: number, h: number, draw: Painter) => CanvasTexture,
  x: number,
  base: number,
  z: number,
  angle: number,
  tim: boolean,
  count = 15,
) {
  const [geometry, material] = cupMaterials(canvas, tim, count);
  b.shape(
    geometry as BufferGeometry,
    x,
    base,
    z,
    1,
    1,
    1,
    0xffffff,
    angle,
    0,
    0,
    material as Material,
  );
}
