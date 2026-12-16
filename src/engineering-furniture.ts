import type { World } from "./world.ts";
import type { Build } from "./build.ts";
import type { roomFrame } from "./engineering-axes.ts";
import * as T from "three";
import { canvas, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { roomRotation } from "./engineering-axes.ts";

export function addRoom(
  world: Pick<World, "group">,
  b: Build,
  frame: ReturnType<typeof roomFrame>,
  name: string,
  x: number,
  z: number,
  range = 37,
) {
  const g = b.finish(),
    [u, v] = frame.at(0, 0),
    [cx, cz] = frame.at(x, z);
  g.name = name;
  g.position.set(u, frame.level, v);
  g.rotation.y = roomRotation;
  g.userData.center = new T.Vector3(cx, frame.level + 1.4, cz);
  g.userData.range = range;
  // A solid floor slab separates every teaching block. Keep fittings in
  // view through every approach, including while seated or climbing.
  g.userData.eyeMin = frame.level - 0.45;
  g.userData.eyeMax = frame.level + 4.27;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if ((o as any) !== g && o.userData.center)
      o.userData.center = o.getWorldPosition(new T.Vector3());
  });
  world.group.add(g);
  return g;
}

const charcoal = 0x28292b,
  sole = 0x323437,
  steel = 0x777572;
const seatMaterial = new T.MeshStandardMaterial({
  color: 0x41454b,
  roughness: 0.614,
  side: T.DoubleSide,
});
const top = new T.MeshStandardMaterial({
  color: 0xd7cbbb,
  roughness: 0.44,
  side: T.DoubleSide,
});
const oak = new T.MeshStandardMaterial({
  color: 0xb58354,
  roughness: 0.576,
  side: T.DoubleSide,
});
const trim = new T.MeshStandardMaterial({
  color: 0x916643,
  roughness: 0.405,
  side: T.DoubleSide,
});
let tile: T.MeshStandardMaterial, clock: T.MeshStandardMaterial;

// A shallow moulded pan and a separate barrel-shaped backrest. The
// outer wings curve inwards towards the desk, leaving a gap at the waist.
function mould() {
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  function skin(profile: number[][]) {
    const start = pos.length / 3;
    for (const [j, [z, y, half, lip, bow]] of profile.entries()) {
      for (const side of [-1, 0, 1]) {
        pos.push(half * side, y + (side ? lip : 0), z + (side ? bow : 0));
        uv.push(0.5 + side * 0.5, j / (profile.length - 1));
      }
      if (j)
        for (const k of [start + 3 * j - 3, start + 3 * j - 2])
          idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
    }
    const sideView = profile.map(
      ([z, y, _, lip, bow]) => new T.Vector2(z + bow, y + lip),
    );
    for (const tri of T.ShapeUtils.triangulateShape(sideView, [])) {
      for (const side of [-1, 1]) {
        const corners = tri.map((i) => {
          const [z, y, half, lip, bow] = profile[i];
          pos.push(side * half, y + lip, z + bow);
          uv.push(z + 0.5, y);
          return pos.length / 3 - 1;
        });
        idx.push(...(side === 1 ? corners.reverse() : corners));
      }
    }
  }
  skin([
    [0.193, 0.399, 0.18, 0, -0.019],
    [0.217, 0.438, 0.193, 0.002, -0.016],
    [0.185, 0.456, 0.208, 0.006, -0.009],
    [-0.092, 0.449, 0.221, 0.02, 0.009],
    [-0.167, 0.467, 0.184, 0.012, 0.022],
    [-0.157, 0.394, 0.166, 0, 0.008],
    [0.193, 0.399, 0.18, 0, -0.019],
  ]);
  skin([
    [-0.166, 0.559, 0.169, -0.005, 0.045],
    [-0.157, 0.582, 0.201, -0.013, 0.053],
    [-0.184, 0.733, 0.22, -0.01, 0.051],
    [-0.223, 0.854, 0.228, -0.024, 0.055],
    [-0.225, 0.883, 0.202, -0.031, 0.049],
    [-0.258, 0.871, 0.192, -0.031, 0.048],
    [-0.196, 0.589, 0.183, -0.012, 0.05],
    [-0.166, 0.559, 0.169, -0.005, 0.045],
  ]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const seat = mould();
export function chair(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  loose = false,
) {
  b.shape(seat, x, y, z, 1, 1, 1, 0xffffff, a, 0, 0, seatMaterial);
  b.box(
    x - 0.163 * Math.sin(a),
    y + 0.484,
    z - 0.163 * Math.cos(a),
    0.103,
    0.298,
    0.036,
    charcoal,
    a,
    -0.177,
  );
  if (loose) {
    for (const side of [-0.181, 0.181]) {
      const u = x + side * Math.cos(a),
        v = z - side * Math.sin(a);
      for (const d of [-0.156, 0.156]) {
        b.box(
          u + d * Math.sin(a),
          y + 0.215,
          v + d * Math.cos(a),
          0.029,
          0.422,
          0.029,
          sole,
          a,
          d * 0.387,
        );
      }
      b.box(u, y + 0.391, v, 0.032, 0.028, 0.368, sole, a);
    }
  } else
    b.box(
      x + 0.168 * Math.sin(a),
      y + 0.334,
      z + 0.168 * Math.cos(a),
      0.083,
      0.081,
      0.586,
      sole,
      a,
      0.13,
    );
  b.contact(x, z, 0.664, 0.925, y + 0.006, a);
}
function edge(
  b: Build,
  pts: number[][],
  y: number,
  h: number,
  m: T.MeshStandardMaterial,
) {
  for (let i = 1; i < pts.length; i++) b.wall(pts[i - 1], pts[i], y, h, m);
}
export function worktop(
  b: Build,
  front: number[][],
  back: number[][],
  y: number,
  open = false,
) {
  const outline = [...front, ...back.toReversed()];
  b.floor(outline, y + 0.756, top);
  edge(b, [...outline, outline[0]], y + 0.719, 0.037, trim);
  const seatBeam = front.map(([x, z], i) => [
    x + (back[i][0] - x) * 0.635,
    z + (back[i][1] - z) * 0.635,
  ]);
  edge(b, seatBeam, y + 0.239, 0.096, trim);
  if (!open) {
    const apron = front.map(([x, z], i) => [
      x + (back[i][0] - x) * 0.177,
      z + (back[i][1] - z) * 0.177,
    ]);
    edge(b, apron, y + 0.402, 0.35, oak);
  }
}
export function leg(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  cap = 0.39,
) {
  b.box(x, y + 0.383, z, 0.093, 0.661, 0.101, sole, a);
  b.box(x, y + 0.044, z, 0.082, 0.081, 0.382, charcoal, a);
  b.box(x, y + 0.682, z, 0.097, 0.077, cap, charcoal, a);
}

export function ceilingTile() {
  if (!tile) {
    const map = canvas(192, 192, (ctx, w, h) => {
      ctx.fillStyle = "#d8d5cd";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#a5a19b";
      ctx.fillRect(0, 0, 1, h);
      ctx.fillRect(0, 0, w, 1);
      ctx.fillRect(0, 96, w, 1);
      ctx.fillStyle = "#f2f0e9";
      ctx.fillRect(1, 0, 2, h);
      ctx.fillRect(0, 1, w, 2);
      ctx.fillRect(0, 97, w, 2);
      ctx.fillStyle = "#b8b6b0";
      for (let y = 6; y < h; y += 6)
        for (let x = 6; x < w; x += 6)
          ctx.fillRect(x + ((y / 6) % 2) * 3, y, 1, 1);
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    tile = new T.MeshStandardMaterial({
      map,
      color: 0xe5e5e1,
      roughness: 0.97,
    });
    tile.userData.scale = 1.218;
  }
  return tile;
}
export function ceiling(
  b: Build,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  y: number,
) {
  b.floor(
    [
      [x1, z1],
      [x2, z1],
      [x2, z2],
      [x1, z2],
    ],
    y,
    ceilingTile(),
    [],
    true,
  );
}
export function diffuser(b: Build, x: number, y: number, z: number) {
  b.box(x, y - 0.014, z, 0.543, 0.027, 0.546, 0x898683);
  b.box(x, y - 0.035, z, 0.471, 0.027, 0.47, 0xb6b1a9);
  b.box(x, y - 0.051, z, 0.307, 0.027, 0.31, 0xd1cec7);
}
export function strip(
  b: Build,
  x: number,
  y: number,
  z: number,
  len: number,
  a = 0,
) {
  b.box(x, y + 0.04, z, len + 0.057, 0.074, 0.156, 0xa4a3a1, a);
  b.box(x, y - 0.012, z, len, 0.035, 0.114, 0xfefbf7, a, 0, 0, t.sidelight);
  b.box(
    x,
    y - 0.034,
    z,
    len - 0.027,
    0.011,
    0.09,
    0xffffff,
    a,
    0,
    0,
    t.daylight,
  );
}
export function wallClock(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
) {
  if (!clock) {
    const map = canvas(192, 192, (ctx) => {
      ctx.translate(96, 96);
      function disk(r: number, color: string) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      disk(95, "#252625");
      disk(86, "#e3e3e0");
      ctx.fillStyle = "#35363c";
      for (let i = 0; i < 60; i++) {
        ctx.fillRect(-1, -82, i % 5 === 0 ? 3 : 1, i % 5 === 0 ? 12 : 6);
        ctx.rotate(Math.PI / 30);
      }
      ctx.rotate(-0.721);
      ctx.fillRect(-3, -49, 6, 55);
      ctx.rotate(1.864);
      ctx.fillRect(-2, -67, 4, 74);
      disk(5, "#ad4130");
    });
    clock = new T.MeshStandardMaterial({
      map,
      alphaTest: 0.5,
      roughness: 0.42,
    });
  }
  pane(b, x, y, z, 0.359, 0.359, clock, 0xffffff, a);
}
// All three MME teaching blocks specify a Barco F80 laser projector
// and a 27-inch touch station with a second Crestron console.
export function projector(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
) {
  b.box(x, y - 0.042, z, 0.283, 0.083, 0.301, steel, a);
  b.box(x, y - 0.175, z, 0.068, 0.259, 0.085, steel, a);
  b.box(x, y - 0.314, z, 0.394, 0.064, 0.343, 0x8c8b86, a);
  (b.box as any)(
    x,
    y - 0.439,
    z,
    0.478,
    0.197,
    0.523,
    0x202124,
    a,
    0,
    0,
    0,
    t.painted,
  );
  const dx = Math.sin(a),
    dz = Math.cos(a);
  b.box(
    x + dx * 0.275,
    y - 0.439,
    z + dz * 0.275,
    0.44,
    0.161,
    0.048,
    charcoal,
    a,
  );
  b.pole(
    x + dx * 0.308,
    y - 0.439,
    z + dz * 0.308,
    0.115,
    0.083,
    0x101114,
    a,
    Math.PI / 2,
  );
  b.pole(
    x + dx * 0.352,
    y - 0.439,
    z + dz * 0.352,
    0.083,
    0.014,
    0x70949a,
    a,
    Math.PI / 2,
    0,
    t.painted,
  );
}
export function display(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w = 1.552,
) {
  const h = (w * 9) / 16;
  b.box(x, y, z, w + 0.048, h + 0.046, 0.078, 0x1c1c1d, a);
  b.box(
    x + Math.sin(a) * 0.041,
    y,
    z + Math.cos(a) * 0.041,
    w,
    h,
    0.009,
    0x25292d,
    a,
    0,
    0,
    t.painted,
  );
}
export function lectern(b: Build, x: number, y: number, z: number, a: number) {
  const dx = Math.sin(a),
    dz = Math.cos(a);
  function part(
    u: number,
    v: number,
    h: number,
    w: number,
    d: number,
    H: number,
    c: number,
    tilt = 0,
    m?: T.MeshStandardMaterial,
  ) {
    b.box(
      x + dz * u + dx * v,
      y + h,
      z - dx * u + dz * v,
      w,
      H,
      d,
      c,
      a,
      tilt,
      0,
      m,
    );
  }
  part(0, 0, 0.483, 1.019, 0.612, 0.881, 0x555250);
  part(0, 0, 0.049, 1.043, 0.643, 0.089, charcoal);
  part(0, 0, 0.922, 1.255, 0.764, 0.061, 0xb78251);
  part(0, 0.311, 0.51, 1.018, 0.015, 0.793, 0x966744);
  part(-0.088, 0.122, 1.071, 0.079, 0.062, 0.266, steel);
  part(-0.088, 0.092, 1.252, 0.627, 0.066, 0.394, 0x1c1e1f, -0.225);
  part(-0.088, 0.059, 1.26, 0.593, 0.01, 0.352, 0x262b32, -0.225, t.painted);
  part(0.413, -0.182, 1.033, 0.236, 0.155, 0.094, 0x242427, -0.558);
  part(0.413, -0.219, 1.067, 0.216, 0.131, 0.013, 0x393f4a, -0.558, t.painted);
  part(-0.146, -0.217, 0.969, 0.421, 0.157, 0.028, 0x303035);
  part(0.138, -0.208, 0.973, 0.06, 0.106, 0.038, 0x242426);
  part(-0.48, 0.224, 1.147, 0.034, 0.042, 0.389, 0x29292a, -0.087);
  part(-0.48, 0.204, 1.351, 0.086, 0.093, 0.052, 0x17191a);
}
