import * as T from "three";
import { Build, textures as t } from "./build.ts";
import {
  fans,
  degree,
  arc,
  fanPoint,
  carpet,
  bottom,
  coffee,
  lounge,
  lobbyAngle,
  clubs,
  buffet,
} from "./davis-rotunda-floor.ts";

const dark = 0x29282a;
const deskTop = new T.MeshStandardMaterial({
  color: 0xaaa9a6,
  roughness: 0.44,
});
const nose = new T.MeshStandardMaterial({
  color: 0x252427,
  roughness: 0.58,
  side: T.DoubleSide,
});
const padded = new T.MeshStandardMaterial({
  color: 0x494849,
  roughness: 0.82,
  side: T.DoubleSide,
});
const leather = new T.MeshStandardMaterial({
  color: 0x242324,
  roughness: 0.434,
  side: T.DoubleSide,
});
const strut = new T.CylinderGeometry(0.035, 0.035, 0.71, 6, 1, true);

// A longitudinal section through the upholstery, with narrower ends and
// a shallow dish. One indexed shell is instanced for each fixed chair.
function shell(profile: number[][]) {
  const pos: number[] = [],
    uv: number[] = [],
    face: number[] = [];
  for (const [i, [z, y, half, wing, lip]] of profile.entries()) {
    for (const side of [-1, 0, 1]) {
      pos.push(side * half, y + (side ? lip : 0), z + (side ? wing : 0));
      uv.push(0.5 + 0.5 * side, i / (profile.length - 1));
    }
    if (i)
      for (const j of [3 * i - 3, 3 * i - 2])
        face.push(j, j + 1, j + 3, j + 1, j + 4, j + 3);
  }
  // Close the two cheeks separately to keep the piping line crisp.
  const section = profile.map(
    ([z, y, half, wing, lip]) => new T.Vector2(z + wing, y + lip),
  );
  for (const tri of T.ShapeUtils.triangulateShape(section, [])) {
    for (const side of [-1, 1]) {
      const indices = tri.map((k) => {
        const [z, y, half, wing, lip] = profile[k];
        pos.push(half * side, y + lip, z + wing);
        uv.push(z + 0.5, y);
        return pos.length / 3 - 1;
      });
      face.push(...(side === 1 ? indices.reverse() : indices));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(face);
  g.computeVertexNormals();
  return g;
}
const fixed = shell([
  [0.166, 0.369, 0.18, -0.018, 0],
  [0.218, 0.397, 0.198, -0.024, 0.005],
  [0.22, 0.432, 0.212, -0.038, 0.007],
  [0.182, 0.453, 0.216, -0.023, 0.01],
  [-0.085, 0.445, 0.22, 0.019, 0.012],
  [-0.172, 0.462, 0.214, 0.041, 0.003],
  [-0.159, 0.545, 0.193, 0.032, 0.005],
  [-0.154, 0.628, 0.207, 0.03, 0],
  [-0.212, 0.792, 0.21, 0.045, -0.009],
  [-0.228, 0.85, 0.19, 0.04, -0.026],
  [-0.25, 0.874, 0.163, 0.032, -0.037],
  [-0.284, 0.857, 0.174, 0.033, -0.034],
  [-0.263, 0.67, 0.202, 0.043, -0.002],
  [-0.209, 0.469, 0.185, 0.032, 0.011],
  [-0.141, 0.37, 0.186, 0.011, 0],
  [0.165, 0.367, 0.181, -0.018, 0],
]);
const club = shell([
  [0.24, 0.21, 0.27, -0.019, 0.004],
  [0.286, 0.258, 0.278, -0.015, 0],
  [0.291, 0.387, 0.27, -0.024, 0.012],
  [0.255, 0.419, 0.266, -0.02, 0.009],
  [-0.169, 0.39, 0.268, 0.014, 0.017],
  [-0.219, 0.424, 0.257, 0.029, 0.004],
  [-0.175, 0.579, 0.264, 0.044, 0],
  [-0.223, 0.826, 0.294, 0.025, -0.008],
  [-0.294, 1.039, 0.31, 0.038, -0.022],
  [-0.318, 1.068, 0.303, 0.032, -0.034],
  [-0.365, 1.022, 0.302, 0.041, -0.021],
  [-0.319, 0.211, 0.294, 0.019, 0.003],
  [0.24, 0.21, 0.27, -0.019, 0.004],
]);
const arm = shell([
  [0.223, 0.166, 0.047, 0, 0],
  [0.279, 0.194, 0.057, -0.006, 0],
  [0.284, 0.491, 0.064, -0.005, 0],
  [0.264, 0.531, 0.064, 0, -0.007],
  [0.219, 0.559, 0.067, 0, -0.014],
  [-0.143, 0.617, 0.067, 0, -0.012],
  [-0.175, 0.761, 0.068, 0, -0.009],
  [-0.048, 0.969, 0.063, -0.019, -0.006],
  [-0.078, 1.025, 0.062, -0.013, -0.012],
  [-0.296, 1.031, 0.07, 0, -0.012],
  [-0.367, 0.992, 0.052, 0, -0.007],
  [-0.301, 0.196, 0.057, 0, 0],
  [0.223, 0.166, 0.047, 0, 0],
]);
function top(
  b: Build,
  r: number,
  a: number,
  z: number,
  count: number,
  y: number,
  depth = 0.401,
) {
  // Softened end caps and a continuous charcoal bumper around the worktop.
  const end = 0.051 / (r * degree);
  const outline = [
    ...arc(r, a + end, z - end, count),
    fanPoint(r + 0.014, z - end * 0.281),
    fanPoint(r + 0.056, z),
    fanPoint(r + depth - 0.052, z),
    fanPoint(r + depth - 0.014, z - end * 0.273),
    ...arc(r + depth, z - end, a + end, count),
    fanPoint(r + depth - 0.014, a + end * 0.273),
    fanPoint(r + depth - 0.052, a),
    fanPoint(r + 0.056, a),
    fanPoint(r + 0.014, a + end * 0.281),
  ];
  b.floor(outline, y + 0.751, deskTop);
  b.floor(outline, y + 0.709, nose, [], true);
  for (const [i, p] of outline.entries())
    b.wall(p, outline[(i + 1) % outline.length], y + 0.709, 0.042, nose);
}
function seating(b: Build, f: (typeof fans)[number]) {
  for (const [r, a, z, count] of f.banks) {
    const i = f.steps.filter((h) => h < r + 0.16).length,
      y = bottom(f) + i * f.rise;
    top(b, r, a, z, count, y);
    for (let j = 0; j < count; j++) {
      const bearing = a + (z - a) * ((j + 0.5) / count),
        angle = -bearing * degree;
      const [x, v] = fanPoint(r + 0.692, bearing);
      const [px, pz] = fanPoint(r + 0.194, bearing);
      b.shape(fixed, x, y, v, 1, 1, 1, 0xffffff, angle, 0, 0, padded);
      b.shape(strut, px, y + 0.355, pz, 1, 1, 1, dark, 0, 0, 0, t.zinc);
      const [u, w] = fanPoint(r + 0.469, bearing);
      b.box(u, y + 0.251, w, 0.068, 0.065, 0.613, dark, angle, 0.368);
      b.contact(x, v, 0.731, 0.963, y + 0.012, angle);
    }
  }
  if (f.room !== "1304") return;
  // Three unobstructed places at the back, level with the entry. The
  // supporting legs stay on the ends, outside the knee space.
  top(b, 11.538, 12.1, 25.58, 6, carpet, 0.453);
  for (const bearing of [12.548, 25.132]) {
    const [x, z] = fanPoint(11.76, bearing);
    b.box(x, carpet + 0.354, z, 0.059, 0.708, 0.327, dark, -bearing * degree);
  }
  for (const bearing of [14.24, 18.84, 23.38]) {
    const [x, z] = fanPoint(11.781, bearing);
    b.box(
      x,
      carpet + 0.756,
      z,
      0.103,
      0.009,
      0.103,
      0x285c8c,
      -bearing * degree,
    );
  }
}
const coffeeSlab = new T.CylinderGeometry(0.755, 0.747, 0.042, 24);
function tables(b: Build) {
  function chair(x: number, z: number, a: number) {
    b.shape(club, x, carpet, z, 1, 1, 1, 0xffffff, a, 0, 0, leather);
    b.box(x, carpet + 0.138, z, 0.599, 0.149, 0.532, 0x211f1c, a);
    for (const side of [-1, 1]) {
      const off = 0.319 * side;
      b.shape(
        arm,
        x + off * Math.cos(a),
        carpet,
        z - off * Math.sin(a),
        1,
        1,
        1,
        0xffffff,
        a,
        0,
        0,
        leather,
      );
    }
    b.contact(x, z, 1.06, 0.97, carpet + 0.009, a);
  }
  for (const [u, v] of coffee) {
    const [x, z] = lounge(u, v);
    b.shape(
      coffeeSlab,
      x,
      carpet + 0.481,
      z,
      1,
      1,
      1,
      0x71927f,
      0,
      0,
      0,
      t.marble,
    );
    b.pole(x, carpet + 0.428, z, 1.363, 0.071, 0x38312c);
    b.pole(x, carpet + 0.216, z, 0.327, 0.414, 0x27292a, 0, 0, 0, t.zinc);
    b.pole(x, carpet + 0.035, z, 0.861, 0.059, 0x23272a);
    b.contact(x, z, 1.785, 1.785, carpet + 0.005);
  }
  for (const seat of clubs) chair(...seat.at(1.28), seat.angle);
  for (const u of buffet) {
    const [x, z] = lounge(u, 0.589);
    b.box(
      x,
      carpet + 0.735,
      z,
      1.829,
      0.044,
      0.739,
      0xb69977,
      lobbyAngle,
      0,
      0,
      t.wood,
    );
    b.box(x, carpet + 0.704, z, 1.79, 0.033, 0.705, 0x505256, lobbyAngle);
    for (const side of [-1, 1]) {
      for (const v of [0.279, 0.899]) {
        const [px, pz] = lounge(u + 0.731 * side, v);
        b.box(
          px,
          carpet + 0.354,
          pz,
          0.031,
          0.723,
          0.036,
          dark,
          lobbyAngle,
          0,
          side * 0.13,
          t.zinc,
        );
      }
      const [wx, wz] = lounge(u + 0.748 * side, 0.589);
      b.box(
        wx,
        carpet + 0.23,
        wz,
        0.036,
        0.042,
        0.592,
        dark,
        lobbyAngle,
        0,
        0,
        t.zinc,
      );
    }
  }
}
export function rotundaFurnishings(
  add: (
    build: Build,
    name: string,
    range: number,
    x: number,
    z: number,
  ) => void,
) {
  for (const f of fans) {
    const b = new Build(Infinity);
    seating(b, f);
    add(
      b,
      f.room + " · seating",
      23,
      ...fanPoint(8.85, f.room === "1302" ? -56.52 : 33.05),
    );
  }
  const loungeBuild = new Build(Infinity);
  tables(loungeBuild);
  add(loungeBuild, "1301 · lounge", 31, ...lounge(0, 4.886));
}
