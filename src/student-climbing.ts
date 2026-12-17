import type { Build } from "./build.ts";
import * as T from "three";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { white } from "./student-room.ts";

// 1214 is the tall bay beyond both studios. The grey and gold facets
// are opposite the projecting boulder, with glazing on the other two
// sides. All three strips stop at the same deep reveal at the window.
const gold = 0xf4c538,
  chalk = 0xf0eee4,
  grey = 0xbec2c3,
  basalt = 0x45474d;
const colours = [
  0x255585, 0xbbcc53, 0xe55033, 0x75488f, 0x333237, 0xf3d639, 0x74bfc0,
];
const grip = new T.OctahedronGeometry(0.5);
const wall = axes(-37.162, -225.079, 0.791);
const span = 13.955;

function climbingPanels(b: Build) {
  const xyz: number[] = [],
    rgb: number[] = [];
  const paint = (tri: T.Vector3[], shade: number) => {
    const c = new T.Color(shade);
    for (const p of tri) {
      xyz.push(p.x, p.y, p.z);
      rgb.push(c.r, c.g, c.b);
    }
  };
  // Work in each of the two triangles of a skew quad. Interpolating
  // between just the outside edges would bury holds on the inside turn.
  function facet(q: T.Vector3[], shade: number, accent = shade) {
    const first = new T.Triangle(q[0], q[1], q[2]);
    const second = new T.Triangle(q[0], q[2], q[3]);
    paint([first.a, first.b, first.c], shade);
    paint([second.a, second.b, second.c], accent);
    return (u: number, v: number, tone: number, s: number) => {
      const side = u > v ? first : second;
      const p = side.a.clone().multiplyScalar(1 - Math.max(u, v));
      p.addScaledVector(side.b, u > v ? u - v : u);
      p.addScaledVector(side.c, u > v ? v : v - u);
      p.addScaledVector(side.getNormal(new T.Vector3()), 0.017 * s);
      b.shape(
        grip,
        p.x,
        p.y,
        p.z,
        0.179 * s,
        0.128 * s,
        0.193 * s,
        tone,
        v * 3.71,
        u * PI,
        0.9 * v - 1.23 * u,
      );
    };
  }
  const at = ([u, h, d]: number[]) => {
    const [x, z] = wall.point(u, d);
    return new T.Vector3(x, h, z);
  };
  // Overhangs taper toward the white end panel. The diagonal
  // graphite wedges are part of the skin, not overlaid decals.
  const heights = [0.092, 3.184, 6.237, 9.227, 12.126];
  const stations = [
    [0, 0, 0.14, 0.44, 0.54, 0.96],
    [2.681, 0.135, 0.073, 0.41, 0.712, 1.072],
    [4.493, 0.381, 0.301, 0.531, 1.041, 1.574],
    [6.641, 0.237, 0.524, 0.891, 1.532, 1.773],
    [9.06, 0.18, 0.226, 0.547, 0.968, 1.534],
    [11.402, 0.063, 0.165, 0.176, 0.581, 1.173],
    [span, 0.161, 0.119, 0.244, 0.414, 0.71],
  ].map(([u, ...offsets]) => offsets.map((d, k) => at([u, heights[k], d])));
  const palette = [
    [chalk, chalk, grey, grey],
    [gold, gold, gold, gold],
    [grey, basalt, basalt, grey],
    [chalk, chalk, grey, grey],
    [chalk, chalk, chalk, gold],
    [chalk, chalk, gold, gold],
  ];
  const points = [
    [0.113, 0.132, 1.3],
    [0.406, 0.301, 0.81],
    [0.726, 0.134, 0.67],
    [0.887, 0.374, 0.93],
    [0.279, 0.559, 1.41],
    [0.667, 0.584, 1.18],
    [0.132, 0.792, 0.76],
    [0.486, 0.914, 1.02],
    [0.75, 0.808, 1.19],
    [0.38, 0.659, 0.51],
    [0.574, 0.442, 0.59],
    [0.923, 0.917, 0.81],
  ];
  for (let i = 0; i < stations.length - 1; i++) {
    const l = stations[i],
      r = stations[i + 1];
    b.walls.add([l[0].x, l[0].z], [r[0].x, r[0].z], 0.147);
    for (let k = 0; k < 4; k++) {
      const shade = palette[i][k];
      const diagonal =
        i === 1 && k === 1
          ? basalt
          : i === 2 && k === 0
            ? basalt
            : i === 3 && k === 2
              ? basalt
              : i === 4 && k === 3
                ? chalk
                : i === 5 && k === 2
                  ? chalk
                  : shade;
      const hold = facet([l[k], r[k], r[k + 1], l[k + 1]], shade, diagonal);
      points.forEach(([u, v, s], j) => {
        const tone = colours[(j + 2 * i + 3 * k) % colours.length];
        hold(
          k % 2 ? 1 - u : u,
          i % 2 ? 1 - v : v,
          tone,
          s * (1 + 0.22 * Math.cos(k + 2 * i + j)),
        );
      });
      if (k === 1 && i % 2 === 0)
        hold(0.529, 0.806, i === 4 ? 0x5895a5 : 0x858993, 3.47);
      // The slots between panels share each endpoint with the holds.
      const [a, d] = [l[k], r[k]];
      if (k) b.line([a.x, a.z], [d.x, d.z], a.y, 0.012, 0.012, 0x858584);
      if (i === 0 || i === 5) {
        const edge = i ? r : l;
        const back = (p: T.Vector3) => at([i ? span : 0, p.y, -0.746]);
        facet([edge[k], edge[k + 1], back(edge[k + 1]), back(edge[k])], grey);
      }
    }
  }
  // Looking into 1214 from the west, the boulder returns toward the
  // climbing wall, with a darker undercut and a short yellow end cheek.
  const strips = [
    [-23.086, -226.015, -225.84, -226.923, -227.163],
    [-24.303, -225.247, -225.243, -226.838, -226.932],
    [-25.914, -224.941, -225.218, -226.996, -226.807],
    [-27.431, -224.462, -224.793, -226.548, -226.447],
    [-29.339, -224.437, -224.428, -225.643, -225.953],
    [-30.591, -224.446, -224.618, -225.57, -225.582],
    [-31.474, -224.199, -224.386, -225.116, -224.933],
  ].map(([x, ...zs], j) =>
    zs.map(
      (z, k) =>
        new T.Vector3(
          x,
          [0.085, 1.247, 2.928, 4.412][k] +
            (k ? 0.19 * Math.sin(1.5 * j + k) : 0),
          z,
        ),
    ),
  );
  for (let j = 0; j < strips.length - 1; j++) {
    const l = strips[j],
      r = strips[j + 1];
    b.walls.add([l[0].x, l[0].z], [r[0].x, r[0].z], 0.181);
    for (let i = 0; i < 3; i++) {
      const color = [
        [basalt, basalt, grey],
        [basalt, grey, chalk],
        [gold, grey, grey],
        [basalt, chalk, chalk],
        [gold, grey, basalt],
        [gold, basalt, gold],
      ][j][i];
      const hold = facet([l[i], r[i], r[i + 1], l[i + 1]], color);
      points.slice(0, 8).forEach(([u, v, s], k) => {
        hold(
          j % 2 ? 1 - u : u,
          i % 2 ? v : 1 - v,
          colours[(k + j + 2 * i) % 7],
          s * (i === 1 ? 1.52 : 1.11),
        );
      });
      const back = (p: T.Vector3) => new T.Vector3(p.x, p.y, -223.423);
      if (j === 0 || j === strips.length - 2) {
        const e = j ? r : l;
        const accent = facet(
          [e[i], e[i + 1], back(e[i + 1]), back(e[i])],
          j ? gold : basalt,
          j && i === 1 ? grey : basalt,
        );
        if (j)
          for (let n = 0; n < 3; n++)
            accent(
              0.175 + 0.315 * n,
              [0.39, 0.667, 0.315][n],
              colours[(i * 3 + n) % 7],
              1.273,
            );
        if (!i) b.walls.add([e[0].x, e[0].z], [e[0].x, -223.3], 0.065);
      }
      if (i === 2) facet([l[3], r[3], back(r[3]), back(l[3])], basalt);
    }
  }
  // Side faces, feet of the rope protectors and route labels share
  // the wall's single vertex-colour batch.
  for (let i = 0; i < 10; i++) {
    const u = 0.701 + i * 1.387;
    const auto = i >= 4 && i <= 8;
    const [x, z] = wall.point(u, 2.024);
    b.box(x, 12.023, z, 0.126, 0.213, 0.246, basalt, wall.angle);
    b.box(x, 12.008, z, 0.062, 0.088, 1.152, basalt, wall.angle);
    const toe = auto ? 1.19 : 0.49;
    const count = auto ? 1 : 2;
    for (let j = 0; j < count; j++) {
      const [X, Z] = wall.point(
        u + (j - 0.5) * 0.108 + (auto ? 0.054 : 0),
        1.376,
      );
      const length = 11.971 - toe;
      b.box(
        X,
        11.971 - length / 2,
        Z,
        0.018,
        Math.hypot(length, 1.296),
        0.018,
        auto ? 0x383437 : 0x485558,
        wall.angle,
        Math.atan2(1.296, length),
      );
    }
    if (!auto) continue;
    const a = at([u - 0.486, 0.088, 0.461]),
      c = at([u + 0.486, 0.088, 0.461]),
      p = at([u, toe, 0.728]);
    paint([a, c, p], 0xf65b2a);
    paint(
      [
        at([u - 0.298, 0.181, 0.496]),
        at([u + 0.298, 0.181, 0.496]),
        at([u, 0.882, 0.667]),
      ],
      0xed742b,
    );
    const [U, V] = wall.point(u, 0.612);
    b.box(U, 0.607, V, 0.199, 0.135, 0.021, basalt, wall.angle, 0.231);
    b.walls.add([U, V], [U, V], 0.117, false);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  geo.computeVertexNormals();
  b.shape(
    geo,
    0,
    0,
    0,
    1,
    1,
    1,
    white,
    0,
    0,
    0,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.875,
      side: T.DoubleSide,
    }),
  );
}

export function climbing(b: Build, ceiling: T.MeshStandardMaterial) {
  const pads = [
    [-37.714, -225.596],
    [-27.082, -236.133],
    [-22.589, -236.133],
    [-22.508, -223.352],
    [-35.58, -223.352],
  ];
  const mat = t.broadloom.clone();
  mat.color.setRGB(0.299, 0.304, 0.341);
  b.floor(pads, 0.081, mat);
  for (const [x, end] of [
    [-34.98, -227.791],
    [-32.55, -230.521],
    [-30.115, -232.963],
    [-27.678, -235.316],
    [-25.25, -236.12],
  ]) {
    b.box(
      x,
      0.083,
      (-223.383 + end) / 2,
      0.018,
      0.005,
      -223.383 - end,
      0x272726,
    );
  }
  for (const [z, x] of [
    [-226.51, -35.641],
    [-230.031, -32.089],
    [-233.93, -28.128],
  ]) {
    b.box((x - 22.58) / 2, 0.084, z, -22.58 - x, 0.004, 0.021, 0x1c1c22);
  }
  climbingPanels(b);
  b.floor(pads, 13.219, ceiling, [], true);
  // The white discs run in pairs, well above the old studio slab.
  for (const [x, z] of [
    [-31.99, -225.737],
    [-29.014, -229.037],
    [-25.68, -232.111],
  ]) {
    for (const s of [-0.626, 0.626]) {
      const X = x + s * 0.68,
        Z = z + s * 0.734;
      b.box(X, 11.951, Z, 0.018, 2.566, 0.018, basalt);
      b.pole(X, 10.67, Z, 0.765, 0.152, 0xe6e4db);
      b.pole(X, 10.581, Z, 0.733, 0.035, white, 0, 0, 0, t.lit);
    }
  }
}
