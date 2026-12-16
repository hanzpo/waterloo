import type { World } from "./world.ts";
import * as T from "three";
import { Build, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { rotundaFurnishings } from "./davis-rotunda-seats.ts";
import {
  outerWalls,
  returns,
  stageWalls,
  counterWall,
  fishbowl,
  spine,
  boothDoor,
  fans,
  fanPoint,
  frontPoint,
  bottom,
  tierEdge,
  degree,
  lounge,
  lobbyLights,
  lobbyAngle,
} from "./davis-rotunda-floor.ts";

const silver = 0xb8b6b0,
  dark = 0x292b2d,
  teal = 0x0c5948,
  blue = 0x244869;
const lid = new T.MeshStandardMaterial({ color: 0x696865, roughness: 0.96 });
const whiteLid = new T.MeshStandardMaterial({
  color: 0xbdbbb2,
  roughness: 0.94,
});
const head = 3.543;
function spans(
  points: number[][],
  draw: (a: number[] | undefined, b: number[] | undefined, i: number) => void,
) {
  for (let i = 1; i < points.length; i++) draw(points[i - 1], points[i], i);
}
function strip(b: Build, [x, z]: number[], a: number, w: number) {
  b.box(x, 3.433, z, w + 0.09, 0.089, 0.197, 0x333434, a);
  b.box(x, 3.35, z, w, 0.083, 0.146, 0xeae9e7, a, 0, 0, t.sidelight);
  b.box(x, 3.304, z, w - 0.048, 0.014, 0.117, 0xe7f0f7, a, 0, 0, t.daylight);
}
function corridor(b: Build) {
  for (const points of outerWalls)
    spans(points, (p, q, i) => {
      const [dx, dz] = [q![0] - p![0], q![1] - p![1]];
      const a = -Math.atan2(dz, dx),
        length = Math.hypot(dx, dz);
      const x = (p![0] + q![0]) / 2,
        z = (p![1] + q![1]) / 2;
      const panel = (
        depth: number,
        y: number,
        w: number,
        h: number,
        d: number,
        c: number,
      ) =>
        b.box(
          x + Math.sin(a) * depth,
          y,
          z + Math.cos(a) * depth,
          w,
          h,
          d,
          c,
          a,
        );
      // The desk side of each bay has fabric-faced acoustic panels. The
      // gallery side keeps the deep-blue cladding, seams and dark base.
      panel(0, 1.924, length + 0.026, 3.829, 0.194, 0x62615f);
      panel(-0.106, 1.926, length - 0.012, 3.726, 0.029, blue);
      panel(-0.124, 0.169, length + 0.008, 0.24, 0.024, dark);
      panel(-0.122, 3.206, length + 0.006, 0.048, 0.022, 0x142c41);
      panel(
        0.134,
        1.833,
        length - 0.12,
        2.97,
        0.07,
        i % 2 === 0 ? 0x979691 : 0x918f8e,
      );
      panel(0.108, 0.129, length - 0.011, 0.169, 0.035, dark);
    });
  for (const [i, points] of returns.entries()) {
    spans(points!, (p, q) => {
      const baffle = i >= 7;
      const high = baffle ? 2.08 : 3.842;
      b.line(
        p!,
        q!,
        high * 0.5,
        baffle ? 0.152 : 0.204,
        high,
        baffle ? 0x4d4846 : 0x6a6865,
      );
      const dx = q![0] - p![0],
        dz = q![1] - p![1],
        inset = 0.015 / Math.hypot(dx, dz);
      const along = (t: number): [number, number] => [
        p![0] + dx * t,
        p![1] + dz * t,
      ];
      b.line(
        along(inset),
        along(1 - inset),
        0.122,
        baffle ? 0.158 : 0.212,
        0.158,
        dark,
      );
      if (baffle) b.line(p!, q!, high + 0.025, 0.187, 0.049, 0x282724);
    });
  }
  // Projection booth, visible beyond the top step. Its service leaf and
  // the cupboard leaves in the lounge are not additional public entrances.
  const { x, z, angle, width } = boothDoor;
  b.box(x, 1.915, z, width + 0.031, 3.83, 0.191, blue, angle);
  b.box(
    x + Math.sin(angle) * 0.101,
    1.141,
    z + Math.cos(angle) * 0.101,
    width - 0.011,
    2.188,
    0.027,
    dark,
    angle,
  );
  b.box(
    x + Math.sin(angle) * 0.118,
    1.116,
    z + Math.cos(angle) * 0.118,
    width - 0.103,
    2.131,
    0.026,
    0x34526a,
    angle,
  );
  b.sign(
    x + Math.sin(angle) * 0.139,
    1.617,
    z + Math.cos(angle) * 0.139,
    0.228,
    0.148,
    angle,
    "1303",
  );
  const [px, pz] = fanPoint(11.067, -57.22),
    a = 57.22 * degree;
  b.box(px, 1.894, pz, 1.193, 0.639, 0.094, dark, a);
  b.box(
    px + Math.sin(a) * 0.051,
    1.894,
    pz + Math.cos(a) * 0.051,
    1.113,
    0.534,
    0.021,
    0x191f22,
    a,
    0,
    0,
    t.painted,
  );
  b.box(
    px + Math.sin(a) * 0.066,
    1.894,
    pz + Math.cos(a) * 0.066,
    0.052,
    0.546,
    0.034,
    0x474443,
    a,
  );
  b.line(...(spine as [number[], number[]]), 1.514, 0.495, 4.644, 0x62625f);
  for (const [x, z] of [
    [216.359, -136.213],
    [216.359, -141.206],
  ]) {
    b.box(x, 1.54, z, 0.539, 4.539, 0.501, 0x484744);
  }
  for (const side of [-1, 1]) {
    for (const [z, length] of [
      [-137.525, 1.706],
      [-139.734, 1.784],
      [-142.528, 1.621],
    ]) {
      b.box(216.359 + side * 0.273, 1.876, z, 0.053, 2.899, length, 0x999893);
    }
  }
  for (const side of stageWalls)
    spans(side, (p, q) => b.line(p!, q!, 1.508, 0.214, 4.678, 0x62615f));
  b.line(
    ...(counterWall as [number[], number[]]),
    1.94,
    0.187,
    3.825,
    0x71927f,
    t.marble,
  );
}
function steppedFloor(
  b: Build,
  f: (typeof fans)[number],
  m: T.MeshStandardMaterial,
) {
  // The rear seats and door thresholds stay level with 01. Only the
  // inner rings drop. Match every perimeter point of the two slab cuts.
  let prev = f.corners.slice().reverse();
  for (const [i, r] of [...f.steps, 13.392].entries()) {
    const y = bottom(f) + i * f.rise;
    const edge = tierEdge(f, r);
    b.floor([...prev, ...edge.slice().reverse()], y, m);
    if (i < f.steps.length) {
      spans(edge, (p, q) => b.wall(p!, q!, y, f.rise, m));
      const angles =
        f.room === "1302"
          ? [-113.46 + 37 / r, -56.52, -37 / r]
          : [37 / r, 66.54 - 37 / r];
      for (const a of angles) {
        const [x, z] = fanPoint(r - 0.015, a);
        b.box(x, y + 0.082, z, 0.192, 0.083, 0.047, dark, -a * degree);
        const [u, v] = fanPoint(r - 0.041, a);
        b.box(
          u,
          y + 0.069,
          v,
          0.129,
          0.033,
          0.011,
          0xf5deb5,
          -a * degree,
          0,
          0,
          t.sidelight,
        );
      }
    }
    prev = edge;
  }
  b.floor([...tierEdge(f, 13.707), ...f.corners], head, lid, [], true);
  for (const [r, a] of f.strips) strip(b, fanPoint(r, a), -a * degree, 1.965);
}
function presentation(b: Build, f: (typeof fans)[number]) {
  const colloquium = f.room === "1302",
    y = bottom(f),
    a = f.front[2] * degree;
  const box = (
    u: number,
    h: number,
    v: number,
    w: number,
    tall: number,
    d: number,
    c: number,
    m?: T.MeshStandardMaterial,
    tilt = 0,
  ) => {
    const [x, z] = frontPoint(f, u, v);
    b.box(x, h + y, z, w, tall, d, c, a, tilt, 0, m);
  };
  // Porcelain boards, tray and separate writing wings. The screen in
  // 1302 lowers almost to the floor in the Cheriton recordings.
  const w = colloquium ? 4.71 : 3.435,
    h = colloquium ? 3.123 : 2.106,
    top = colloquium ? 3.363 : 3.251;
  box(0, 1.596, 0.131, 5.596, 1.392, 0.035, 0x92938e);
  box(0, 1.596, 0.154, 5.563, 1.358, 0.019, 0xd7d8d2, t.painted);
  box(0, 0.914, 0.183, 5.57, 0.046, 0.121, silver, t.zinc);
  for (const side of [-1, 1]) {
    box(side * 2.746, 1.51, 0.191, 0.073, 1.378, 0.074, 0xb3b3b2, t.zinc);
    box(side * 2.579, 0.953, 0.204, 0.22, 0.039, 0.061, dark);
    box(side * 2.532, 0.431, 0.115, 0.149, 0.109, 0.041, 0xaeaca3);
    for (const i of [-1, 1])
      box(
        side * 2.532 + i * 0.031,
        0.431,
        0.137,
        0.038,
        0.067,
        0.008,
        0x494740,
      );
  }
  box(0, top + 0.082, 0.237, w + 0.223, 0.152, 0.165, dark);
  box(0, top - h / 2, 0.277, w + 0.084, h + 0.043, 0.028, dark);
  box(0, top - h / 2, 0.295, w, h, 0.013, 0xedece5);
  box(0, top - h - 0.027, 0.28, w + 0.104, 0.054, 0.071, 0x353430, t.zinc);
  for (const [u, c] of [
    [-1.566, 0x194a85],
    [-1.351, dark],
    [1.851, 0x9b3935],
  ])
    box(u, 0.96, 0.199, 0.136, 0.029, 0.026, c);
  // Suspension tube, carriage, louvred case and forward-facing optics.
  const drop = head - y;
  box(0, drop - 0.237, 3.027, 0.064, 0.476, 0.066, 0x4d4d49);
  box(0, drop - 0.483, 3.027, 0.336, 0.048, 0.278, dark);
  box(0, drop - 0.569, 3.027, 0.457, 0.132, 0.359, 0xd7d7d4);
  box(-0.126, drop - 0.569, 2.845, 0.135, 0.107, 0.025, dark);
  for (const h0 of [0.533, 0.57, 0.607])
    box(0.078, drop - h0, 2.843, 0.21, 0.016, 0.014, 0x565552);
  if (!colloquium) return;
  for (const side of [-1, 1]) {
    // Boards return onto the two side walls beyond the projection screen.
    const [x, z] = side === 1 ? [211.21, -128.701] : [215.995, -135.404];
    const angle = side === 1 ? Math.PI + lobbyAngle : -Math.PI / 2;
    b.box(
      x,
      y + 1.592,
      z,
      side === 1 ? 2.37 : 1.776,
      1.391,
      0.071,
      silver,
      angle,
    );
    b.box(
      x + Math.sin(angle) * 0.041,
      y + 1.592,
      z + Math.cos(angle) * 0.041,
      side === 1 ? 2.32 : 1.723,
      1.34,
      0.017,
      0xd7d8d2,
      angle,
      0,
      0,
      t.painted,
    );
  }
  // Audience-right AV console. Separate black rack and silver front.
  box(1.792, 0.5, 1.537, 1.704, 0.941, 0.667, 0x353737);
  box(1.792, 0.062, 1.537, 1.62, 0.121, 0.578, dark);
  box(1.792, 0.98, 1.537, 1.817, 0.069, 0.735, 0x514e48);
  box(1.99, 0.529, 1.883, 1.055, 0.856, 0.03, 0xb6b5b0);
  const [x, z] = frontPoint(f, 1.99, 1.902);
  b.panel(
    x,
    y + 0.623,
    z,
    0.887,
    0.625,
    a,
    (g, W, H) => {
      g.fillStyle = "#262a2b";
      g.textAlign = "center";
      g.font = "bold 31px Arial";
      g.fillText("U N I V E R S I T Y   O F", W / 2, 39);
      g.font = "bold 72px Arial";
      g.fillText("WATERLOO", W / 2, 109);
      g.save();
      g.translate(W / 2, H * 0.365);
      g.beginPath();
      g.moveTo(-88, 0);
      g.lineTo(88, 0);
      g.lineTo(86, 93);
      g.quadraticCurveTo(77, 149, 0, 185);
      g.quadraticCurveTo(-77, 149, -86, 93);
      g.closePath();
      g.fillStyle = "#deb343";
      g.fill();
      g.strokeStyle = "#383b3b";
      g.lineWidth = 5;
      g.stroke();
      g.clip();
      g.beginPath();
      g.moveTo(-94, 54);
      g.lineTo(0, 12);
      g.lineTo(94, 54);
      g.strokeStyle = "#982b24";
      g.lineWidth = 26;
      g.stroke();
      g.restore();
    },
    512,
  );
  box(1.219, 1.169, 1.708, 0.059, 0.345, 0.053, 0x424448);
  box(1.219, 1.327, 1.737, 0.518, 0.315, 0.063, 0x232427, undefined, 0.132);
  box(1.219, 1.335, 1.701, 0.495, 0.286, 0.008, 0x304661, t.painted, 0.132);
  box(1.217, 1.033, 1.344, 0.417, 0.034, 0.147, dark);
  box(1.859, 1.046, 1.539, 0.291, 0.052, 0.324, 0xd9d8d4);
  box(1.745, 1.192, 1.409, 0.04, 0.287, 0.042, silver, t.zinc);
  box(1.816, 1.34, 1.472, 0.192, 0.049, 0.123, 0xe1e0dc);
  box(2.403, 1.076, 1.512, 0.227, 0.089, 0.161, 0x242326, t.painted, -0.193);
}
function glazing(b: Build) {
  for (const arc of fishbowl)
    spans(arc, (p, q, i) => {
      const x = (p![0] + q![0]) / 2,
        z = (p![1] + q![1]) / 2;
      const w = Math.hypot(q![0] - p![0], q![1] - p![1]);
      const a = -Math.atan2(q![1] - p![1], q![0] - p![0]);
      pane(b, x, 1.777, z, w, 3.233, t.insideGlass, 0xffffff, a);
      b.box(x, 0.116, z, w + 0.008, 0.14, 0.112, teal, a);
      b.box(x, 3.562, z, w - 0.004, 0.364, 0.119, teal, a);
      b.box(x, 2.204, z, w, 0.04, 0.058, teal, a);
      b.box(x, 1.066, z, w, 0.027, 0.026, 0xb9cbc3, a);
      b.box(p![0], 1.781, p![1], 0.087, 3.43, 0.192, teal, a);
      // Short yellow guards on the inner face of each glazed bay.
      const inside = ([x, z]: number[]): [number, number] => [
        x - (x - 216.359) * 0.01,
        z - (z + 130.198) * 0.01,
      ];
      b.line(inside(p!), inside(q!), 0.729, 0.043, 0.043, 0xd9a91e, t.painted);
      const post = (point: number[] | undefined) => {
        const [rx, rz] = inside(point!);
        b.box(rx, 0.389, rz, 0.048, 0.637, 0.048, 0xd9a91e, a, 0, 0, t.painted);
      };
      if (i % 2 === 1) post(p);
      if (i === arc.length - 1) post(q);
    });
  b.floor(
    [
      ...fishbowl.flat(),
      ...returns[3],
      ...returns[2].slice().reverse(),
    ] as number[][],
    head - 0.009,
    whiteLid,
    [],
    true,
  );
  for (const [u, v] of lobbyLights) {
    const [x, z] = lounge(u, v);
    b.pole(x, 3.441, z, 0.05, 0.204, dark);
    b.pole(x, 3.373, z, 0.323, 0.07, dark);
    b.pole(x, 3.299, z, 0.294, 0.086, 0xffefc4, 0, 0, 0, t.lit);
  }
  for (const z of [-126.22, -121.23]) {
    b.box(216.359, 1.886, z, 0.498, 3.695, 0.498, 0xc8c3b6);
    b.box(216.359, 0.141, z, 0.526, 0.191, 0.526, dark);
  }
  for (const [u, name, count] of [
    [-1.361, "1301A", 1],
    [3.301, "1301B", 4],
  ] as [number, string, number][]) {
    const part = (
      off: number,
      y: number,
      v: number,
      w: number,
      h: number,
      d: number,
      c: number,
    ) => {
      const [x, z] = lounge(u + off, v);
      b.box(x, y, z, w, h, d, c, lobbyAngle);
    };
    part(0, 1.135, 0.169, count * 0.956 + 0.083, 2.176, 0.045, dark);
    for (let i = 0; i < count; i++) {
      const off = (i + 0.5 - count / 2) * 0.956;
      part(off, 1.112, 0.196, 0.94, 2.113, 0.049, 0x446265);
      part(
        off + (i % 2 === 0 ? 0.37 : -0.37),
        1.063,
        0.249,
        0.04,
        0.248,
        0.071,
        silver,
      );
    }
    const [x, z] = lounge(u, 0.224);
    b.sign(x, 1.626, z, 0.269, 0.144, lobbyAngle, name);
  }
}
export function rotunda(world: Pick<World, "group">) {
  function add(
    build: Build,
    name: string,
    range: number,
    x: number,
    z: number,
  ) {
    const group = build.finish();
    group.name = "DC " + name;
    group.userData.range = range;
    group.userData.center = new T.Vector3(x, 0.981, z);
    world.group.add(group);
  }
  const b = new Build(Infinity);
  corridor(b);
  glazing(b);
  const broadloom = t.broadloom.clone();
  broadloom.color.set(0x625f5e);
  for (const f of fans) {
    steppedFloor(b, f, broadloom);
    presentation(b, f);
  }
  add(b, "1301–1304", 61, 216.359, -130.193);
  rotundaFurnishings(add);
}
