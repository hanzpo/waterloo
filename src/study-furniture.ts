import * as T from "three";
import { PI, Build, canvas, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { site } from "./site.ts";

const dark = 0x1f2123,
  steel = 0xb1b6b8,
  birch = 0xd0a16a,
  cobalt = 0x254186;
const leg = new T.MeshStandardMaterial({
  color: 0xf6f7fa,
  metalness: 0.39,
  roughness: 0.349,
});
const seatTop = new T.Shape();
seatTop.moveTo(-0.167, -0.211);
seatTop.lineTo(0.167, -0.211);
seatTop.quadraticCurveTo(0.229, -0.212, 0.225, -0.123);
seatTop.lineTo(0.211, 0.16);
seatTop.quadraticCurveTo(0.205, 0.211, 0.154, 0.214);
seatTop.lineTo(-0.154, 0.214);
seatTop.quadraticCurveTo(-0.205, 0.211, -0.211, 0.16);
seatTop.lineTo(-0.225, -0.123);
seatTop.quadraticCurveTo(-0.229, -0.212, -0.167, -0.211);
// Birch edge, splayed sides and a routed opening under the flared top rail.
const back = new T.Shape();
back.moveTo(-0.144, 0.052);
back.lineTo(0.144, 0.052);
back.bezierCurveTo(0.144, 0.233, 0.245, 0.324, 0.241, 0.442);
back.bezierCurveTo(0.24, 0.503, 0.188, 0.523, 0.123, 0.504);
back.quadraticCurveTo(0, 0.472, -0.123, 0.504);
back.bezierCurveTo(-0.188, 0.523, -0.24, 0.503, -0.241, 0.442);
back.bezierCurveTo(-0.245, 0.324, -0.144, 0.233, -0.144, 0.052);
const slot = new T.Path();
slot.moveTo(-0.068, 0.361);
slot.quadraticCurveTo(-0.115, 0.406, -0.069, 0.423);
slot.lineTo(0.073, 0.423);
slot.quadraticCurveTo(0.114, 0.404, 0.071, 0.361);
slot.lineTo(-0.068, 0.361);
back.holes.push(slot);
const ply = (path: T.Shape, depth: number) =>
  new T.ExtrudeGeometry(path, { depth, curveSegments: 4, bevelEnabled: false });
const pan = ply(seatTop, 0.026),
  crest = ply(back, 0.019);
const cafeBack = new T.Shape();
cafeBack.moveTo(-0.176, 0.089);
cafeBack.lineTo(0.176, 0.089);
cafeBack.lineTo(0.176, 0.379);
cafeBack.quadraticCurveTo(0.176, 0.414, 0.145, 0.415);
cafeBack.lineTo(-0.145, 0.415);
cafeBack.quadraticCurveTo(-0.176, 0.414, -0.176, 0.379);
cafeBack.lineTo(-0.176, 0.089);
const orange = ply(cafeBack, 0.028);
const shade = new T.LatheGeometry(
  [
    [0.033, 0.195],
    [0.088, 0.179],
    [0.099, 0.135],
    [0.154, 0.091],
    [0.258, 0.032],
    [0.259, 0.008],
    [0.253, 0.002],
    [0.246, 0.026],
    [0.149, 0.082],
    [0.087, 0.131],
    [0.075, 0.162],
    [0.033, 0.173],
  ].map((q) => new T.Vector2(...q)),
  18,
);
let laminate: T.MeshStandardMaterial;
function whirlpool() {
  if (!laminate) {
    const map = canvas(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = "#334e7b";
      ctx.fillRect(0, 0, w, h);
      const cells = [
        [-7, 107, 139],
        [129, 9, 108],
        [302, 63, 122],
        [541, 19, 156],
        [707, 85, 104],
        [901, 71, 126],
        [156, 189, 103],
        [348, 271, 126],
        [551, 246, 119],
        [749, 212, 82],
        [917, 255, 129],
        [55, 403, 167],
        [252, 445, 115],
        [461, 461, 148],
        [687, 402, 131],
        [873, 494, 152],
        [1049, 409, 92],
        [1078, 101, 112],
      ];
      ctx.strokeStyle = "#d2e0e3";
      ctx.lineWidth = 2.5;
      for (const [x, y, r] of cells) {
        ctx.beginPath();
        for (let d = 0; d < r; d += 0.081) {
          const a = 0.828 * d;
          const s =
            d * (1 + 0.049 * Math.cos(a * 4 + x) + 0.026 * Math.cos(a * 2 + y));
          ctx.lineTo(x + s * 0.97 * Math.cos(a), y + s * Math.sin(a));
        }
        ctx.stroke();
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    laminate = new T.MeshStandardMaterial({ map, roughness: 0.34 });
    laminate.userData.scale = 2;
  }
  return laminate;
}
export function furnitureCluster(
  b: Build,
  x: number,
  y: number,
  z: number,
  r: number,
) {
  const detail = new Build(200);
  const scene = axes(x, z, r);
  const local = site(detail, scene);
  const walls = b.walls.between(y - 0.53, y + 1.042);
  const place = (
    g: T.ExtrudeGeometry | T.LatheGeometry,
    u: number,
    h: number,
    v: number,
    color: number,
    angle = 0,
    tilt = 0,
    material?: T.MeshStandardMaterial,
  ) => {
    const [px, pz] = scene.point(u, v);
    detail.shape(
      g,
      px,
      y + h,
      pz,
      1,
      1,
      1,
      color,
      r + angle,
      tilt,
      0,
      material,
    );
  };
  const restrict = (u: number, v: number, width: number, depth: number) => {
    const points = local.points(
      local.quad(
        u - width * 0.5,
        u + width * 0.5,
        v - depth * 0.5,
        v + depth * 0.5,
      ),
    );
    points.forEach((a, k) => walls.add(a, points[(k + 1) % 4], 0, false));
  };
  const chair = (
    u: number,
    v: number,
    a: number,
    colour = cobalt,
    cafe = false,
  ) => {
    const [px, pz] = scene.point(u, v);
    const theta = r + a,
      frame = axes(px, pz, theta);
    const { box, pole } = site(detail, frame);
    place(pan, u, 0.427, v, colour, a, -PI / 2);
    const dx = 0.192 * Math.sin(a),
      dz = 0.192 * Math.cos(a);
    place(cafe ? orange : crest, u + dx, 0.451, v + dz, colour, a, 0.115);
    if (cafe) {
      for (const d of [-0.193, 0.193]) {
        box(d, y + 0.209, -0.19, 0.027, 0.419, 0.027, dark);
        box(d, y + 0.427, 0.194, 0.031, 0.858, 0.032, dark);
        box(d, y + 0.39, 0.013, 0.036, 0.036, 0.443, dark);
      }
      box(0, y + 0.812, 0.202, 0.414, 0.031, 0.031, dark);
    } else {
      for (const d of [-0.124, 0.124]) {
        box(d, y + 0.455, 0.202, 0.027, 0.227, 0.023, steel);
        box(d, y + 0.372, 0.09, 0.029, 0.031, 0.226, steel);
      }
      pole(0, y + 0.227, 0, 0.088, 0.407, steel);
      pole(0, y + 0.028, 0, 0.347, 0.038, steel);
      pole(0, y + 0.057, 0, 0.173, 0.049, steel);
    }
    detail.contact(px, pz, 1.219, 1.077, y + 0.009, theta);
  };
  const groupTable = (u: number, v: number, seats: number) => {
    const w = 0.793 * seats + 0.131;
    local.box(u, y + 0.754, v, w, 0.064, 1.04, steel, 0, leg);
    local.floor(
      local.quad(u - w / 2 + 0.011, u + w / 2 - 0.011, v - 0.509, v + 0.509),
      y + 0.788,
      whirlpool(),
    );
    for (const end of [-1, 1]) {
      for (const d of [-0.276, 0.276]) {
        const a = u + end * (w * 0.5 - 0.162);
        local.pole(a, y + 0.351, v + d, 0.088, 0.704, steel);
        local.pole(a, y + 0.035, v + d, 0.266, 0.061, steel);
      }
      for (let i = 0; i < seats; i++)
        chair(
          u + (i - (seats - 1) / 2) * 0.793,
          v + end * 0.694,
          end < 0 ? PI : 0,
        );
    }
    local.box(u, y + 0.596, v, w - 0.169, 0.187, 0.126, 0xdad9c9);
    for (const s of [-1, 1])
      for (let i = 0; i < seats; i++) {
        const a = u + (i - (seats - 1) / 2) * 0.793;
        local.box(a, y + 0.603, v + s * 0.065, 0.132, 0.078, 0.023, 0x333637);
      }
    restrict(u, v, w, 1.966);
  };
  const pair = (u: number, v: number) => {
    local.box(u, y + 0.737, v, 1.016, 0.051, 0.667, 0xd2c8b9);
    local.box(u, y + 0.697, v, 0.999, 0.029, 0.654, dark);
    local.pole(u, y + 0.363, v, 0.102, 0.641, steel);
    local.pole(u, y + 0.05, v, 0.46, 0.064, dark);
    chair(u - 0.713, v, -PI / 2);
    chair(u + 0.713, v, PI / 2);
    restrict(u, v, 1.893, 0.641);
  };
  const pendant = (u: number, v: number, h = 2.597) => {
    local.pole(u, y + (3.583 + h) / 2, v, 0.024, 3.617 - h, dark);
    place(shade, u, h, v, 0x474744, 0, 0, leg);
    const [px, pz] = scene.point(u, v);
    detail.pole(px, y + h + 0.008, pz, 0.463, 0.017, 0xffecc7, 0, 0, 0, t.lit);
  };
  const cafeSet = (u: number, v: number, count: number, skew = 0) => {
    local.box(
      u,
      y + 0.734,
      v,
      count === 2 ? 0.813 : 1.051,
      0.061,
      0.851,
      0x724329,
    );
    local.box(
      u,
      y + 0.768,
      v,
      count === 2 ? 0.798 : 1.033,
      0.018,
      0.838,
      0xb28d66,
    );
    local.pole(u, y + 0.363, v, 0.094, 0.701, dark);
    local.box(u, y + 0.037, v, 0.491, 0.052, 0.464, dark);
    chair(u - 0.664, v + 0.064, -PI / 2 + skew, 0xc3723a, true);
    chair(u + 0.651, v - 0.031, PI / 2 - skew * 0.5, 0xb86a32, true);
    if (count > 2) {
      chair(u - 0.083, v + 0.652, -0.045 - skew * 0.5, 0xd17c38, true);
      chair(u + 0.061, v - 0.688, PI - 0.045 + skew, 0xa16136, true);
    }
    restrict(u, v, 1.847, count === 2 ? 0.871 : 1.897);
  };
  const finish = (radius = 38) => {
    const d = detail.finish();
    d.userData.range = radius;
    d.userData.center = new T.Vector3(x, y + 1, z);
    b.group.add(d);
  };
  return {
    ...local,
    restrict,
    cafeSet,
    groupTable,
    pair,
    pendant,
    finish,
    chair,
  };
}
