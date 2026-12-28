import type { Object3D } from "three";
import type { Detail, Edge } from "./types.ts";
import { textures } from "./build.ts";
import {
  frontageMesh,
  type FrontageMesh,
  type Skin,
} from "./king-student-mesh.ts";
import { weberMesh } from "./king-weber.ts";
import {
  bankSlope,
  railHalf,
  railProfile,
  railSpan,
} from "./victoria-rail-grade.ts";

const iron = 0x473932,
  flange = 0x58463a,
  zinc = 0x92948e;
const roadPiers = [8710, 8773.6];
const riverPiers = [9147.9, 9170.1, 9199.2];

function abutment(
  main: FrontageMesh,
  x: number,
  z: number,
  y: number,
  sign: number,
) {
  const f = main.face([x, z], [x, z - sign]);
  const toe = railHalf + (y + 0.04) * bankSlope;
  f.panel(-railHalf, railHalf, -0.04, y - 0.31, "concrete", 0, 0xb6ada2);
  f.panel(-toe, -railHalf, -0.04, [y, -0.04], "concrete", 0, 0xb6ada2);
  f.panel(railHalf, toe, -0.04, [-0.04, y], "concrete", 0, 0xb6ada2);
  f.stop(-railHalf, railHalf, 0, 0.055, -0.16, y - 0.08);
  f.box(-2.82, 2.82, -0.05, y - 2.52, 0, 1.16, "limestone", "concrete");
  f.box(-2.97, 2.97, y - 2.52, y - 2.25, 0.013, 1.22, "concrete");
  f.stop(-2.81, 2.81, 0.61, 0.61, -0.15, y - 2.25);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const u = railHalf + (i * (toe - railHalf)) / 4;
      const v = railHalf + ((i + 1) * (toe - railHalf)) / 4;
      const top = y * (1 - i / 4) + 0.052;
      const l = side === 1 ? u : -v,
        r = side === 1 ? v : -u;
      f.box(
        l + 0.008,
        r - 0.008,
        -0.028,
        top,
        -0.29,
        0.095,
        "concrete",
        "concrete",
        true,
      );
      f.stop(l, r, -0.1, 0.195, -0.16, top);
    }
  }
}

function pier(
  main: FrontageMesh,
  x: number,
  z: number,
  y: number,
  river: boolean,
) {
  const f = main.face([x, z], [x + 1, z + 0.169]);
  if (river) {
    f.box(
      -1.36,
      1.36,
      -0.28,
      0.54,
      -3.84,
      3.84,
      "limestone",
      "limestone",
      true,
    );
    f.box(
      -1.02,
      1.02,
      0.54,
      y - 2.87,
      -3.4,
      3.4,
      "concrete",
      "limestone",
      true,
    );
    for (const sign of [-1, 1]) {
      const left = f.point(-sign * 1.02, sign * 3.4),
        right = f.point(sign * 1.02, sign * 3.4);
      const tip = f.point(0, sign * 4.84);
      main.wall(left, tip, 0.49, y - 2.87, "limestone", 0xc0bcb2);
      main.wall(tip, right, 0.49, y - 2.87, "limestone", 0xc0bcb2);
      main.cap([left, tip, right], y - 2.87, "concrete");
      main.collision(left, tip, 0.06, -0.15, y - 2.87);
      main.collision(tip, right, 0.06, -0.15, y - 2.87);
    }
  } else {
    f.box(-1.19, 1.19, -0.1, 0.72, -3.28, 3.28, "concrete", "concrete", true);
    for (const d of [-2.16, 0, 2.16])
      f.box(
        -0.72,
        0.72,
        0.72,
        y - 2.87,
        d - 0.68,
        d + 0.68,
        "concrete",
        "concrete",
        true,
      );
  }
  f.box(
    -1.34,
    1.34,
    y - 2.87,
    y - 2.25,
    -3.6,
    3.6,
    "concrete",
    "concrete",
    true,
  );
  main.collision(f.point(0, -3.11), f.point(0, 3.11), 1.11, -0.2, y - 2.25);
}

type Station = (typeof railProfile)[number];

function section(
  main: FrontageMesh,
  detail: FrontageMesh,
  ballast: FrontageMesh,
  a: Station,
  b: Station,
) {
  const bridge = railSpan(a.x);
  const river = a.x >= 9106.4;
  const length = b.x - a.x;
  const slope = (b.z - a.z) / length;
  const at = (u: number, d: number) => [a.x + u, a.z + u * slope + d];
  const grade = (u: number) => a.y + ((b.y - a.y) * u) / length;

  function band(
    mesh: FrontageMesh,
    l: number,
    r: number,
    near: number,
    far: number,
    up: number,
    skin: Skin,
    tint?: number,
  ) {
    mesh.quad(
      at(l, near),
      at(l, far),
      at(r, far),
      at(r, near),
      grade(l) + up,
      grade(r) + up,
      skin,
      tint,
    );
  }

  function web(
    mesh: FrontageMesh,
    d: number,
    sign: number,
    low: number,
    high: number,
    skin: Skin,
  ) {
    const l = sign === 1 ? 0 : length,
      r = length - l;
    mesh.wall(
      at(l, d),
      at(r, d),
      [grade(l) + low, grade(r) + low],
      [grade(r) + high, grade(l) + high],
      skin,
    );
  }

  const count = Math.ceil(length / 4.1);
  for (let i = 0; i < count; i++) {
    const l = (length * i) / count,
      r = (length * (i + 1)) / count;
    if (bridge) {
      band(main, l, r, -railHalf, railHalf, 0, "wood", 0x876c58);
      continue;
    }
    band(ballast, l, r, -railHalf, railHalf, 0, "gravel");
    for (const sign of [-1, 1]) {
      const p = sign === 1 ? l : r,
        q = l + r - p;
      const h = grade(p),
        k = grade(q),
        rim = railHalf * sign;
      main.quad(
        at(p, rim),
        at(p, rim + sign * (h + 0.04) * bankSlope),
        at(q, rim + sign * (k + 0.04) * bankSlope),
        at(q, rim),
        [h, -0.04],
        [-0.04, k],
        "grass",
        i % 3 === 0 ? 0xa7a68a : 0xb2b294,
      );
    }
  }

  const ties = Math.round(Math.hypot(length, b.z - a.z) / 0.62);
  for (let i = 0; i < ties; i++) {
    const c = ((i + 0.5) * length) / ties;
    band(
      detail,
      c - 0.123,
      c + 0.123,
      -1.31,
      1.31,
      0.014,
      "wood",
      i % 4 === 0 ? 0x846355 : 0x735744,
    );
  }
  for (const sign of [-1, 1]) {
    const d = 0.763 * sign;
    band(main, 0, length, d - 0.04, d + 0.04, 0.152, 0xbdbfc2);
    web(main, d - 0.04, -1, 0, 0.152, iron);
    web(main, d + 0.04, 1, 0, 0.152, flange);
  }
  if (!bridge) return;

  band(main, 0, length, railHalf, -railHalf, -0.31, "metal", 0x675b51);
  for (const sign of [-1, 1]) {
    const rim = sign * railHalf;
    web(main, rim, sign, -0.31, 0.014, "metal");
    const d = sign * 1.21;
    web(main, d, sign, -2.15, -0.31, iron);
    web(main, d - 0.12 * sign, -sign, -2.15, -0.31, iron);
    for (const height of [-2.25, -0.45]) {
      band(main, 0, length, d - 0.32, d + 0.32, height + 0.105, flange);
      band(main, 0, length, d + 0.32, d - 0.32, height, flange);
      web(main, d - 0.32, -1, height, height + 0.105, flange);
      web(main, d + 0.32, 1, height, height + 0.105, flange);
    }
    const edge = sign * (railHalf - 0.09);
    for (const h of [0.56, 1.11]) {
      band(main, 0, length, edge - 0.034, edge + 0.034, h + 0.066, zinc);
      band(main, 0, length, edge + 0.034, edge - 0.034, h, zinc);
      web(main, edge - 0.034, -1, h, h + 0.066, zinc);
      web(main, edge + 0.034, 1, h, h + 0.066, zinc);
    }
    main.collision(
      at(0, edge),
      at(length, edge),
      0.065,
      a.y - 0.31,
      a.y + 1.18,
    );
    const bays = Math.ceil(length / 2.92);
    for (let j = 0; j < bays; j++) {
      const u = ((j + 0.5) * length) / bays;
      const f = detail.face(at(u, 0), at(u + 1, 0));
      f.box(
        -0.038,
        0.038,
        a.y,
        a.y + 1.11,
        edge - 0.037,
        edge + 0.037,
        zinc,
        zinc,
        true,
      );
      const offset = d + sign * 0.113;
      f.box(
        -0.034,
        0.034,
        a.y - 2.145,
        a.y - 0.45,
        offset - 0.119,
        offset + 0.119,
        flange,
        flange,
        true,
      );
      if (sign === 1 && j % 2 === 0)
        f.box(
          -0.085,
          0.085,
          a.y - 1.86,
          a.y - 0.46,
          -1.19,
          1.19,
          iron,
          iron,
          true,
        );
    }
  }
  if (a.x === 8699.4 || a.x === 9106.4) abutment(main, a.x, a.z, a.y, 1);
  if (b.x === 8789.9 || b.x === 9246) abutment(main, b.x, b.z, b.y, -1);
  for (const x of river ? riverPiers : roadPiers) {
    if (x < a.x || x >= b.x) continue;
    pier(main, x, at(x - a.x, 0)[1], a.y, river);
  }
}

export function victoriaRail(
  key: string,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
) {
  if (key !== "21_8" && key !== "21_9" && key !== "22_9" && key !== "23_9")
    return;
  const main = weberMesh(group, edges),
    detail = weberMesh(group, edges);
  const ballast = frontageMesh(group, edges, {
    images: { gravel: [0, 0, 64, 64] },
    material: textures.ballast,
  });
  for (let i = 1; i < railProfile.length; i++) {
    const a = railProfile[i - 1],
      b = railProfile[i];
    const tile =
      a.x < 8738.3
        ? "21_8"
        : a.x < 8800
          ? "21_9"
          : a.x < 9200
            ? "22_9"
            : "23_9";
    if (tile === key) section(main, detail, ballast, a, b);
  }
  main.finish("Victoria railway bridges");
  ballast.finish("Victoria railway ballast");
  const trim = detail.finish("Guelph Subdivision ties and steelwork");
  if (!trim) return;
  trim.geometry.computeBoundingSphere();
  const { center, radius } = trim.geometry.boundingSphere!;
  details.push((p, phone) => {
    trim.visible =
      center.distanceToSquared(p) < (radius + (phone ? 65 : 140)) ** 2;
  });
}
