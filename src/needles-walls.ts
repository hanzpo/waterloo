import type { Build } from "./build.ts";
import {
  needlesFrame,
  needlesLevels,
  needlesDoors,
  nhPlates,
  entryY,
  gateFrame,
  lowGate,
  northLobby,
  skylight,
} from "./needles-floor.ts";
import { partitions, office } from "./health-detail.ts";
const PI = Math.PI,
  W = -PI / 2,
  E = PI / 2,
  ash = 0xbda178;
const [, one, two, three] = needlesLevels;
const { point: p, angle: A } = needlesFrame;
const suffix = (y: number) =>
  y === one ? 1 : y === two ? 2 : y === three ? 3 : 0;
function northWalls(b: Build, y: number, div: ReturnType<typeof partitions>) {
  const floor = suffix(y);
  const wall = (
    u: number,
    v: number,
    x: number,
    z: number,
    type?: number | string,
    w?: number,
  ) => div.line(p(u, v), p(x, z), type, w);
  const v = (u: number, a: number, c: number, m?: number, d?: number) =>
      wall(u, a, u, c, m, d),
    u = (z: number, a: number, c: number, m?: number | string, d?: number) =>
      wall(a, z, c, z, m, d);
  const room = (
    x: number,
    z: number,
    r: number,
    n: number | string,
    w = 0.963,
  ) => {
    const [a, c] = p(x + 0.083 * Math.sin(r), z + 0.083 * Math.cos(r));
    office(b, a, y, c, r + A, String(n), w, 0xd8b086);
  };
  if (floor) {
    // Turn at either end of the extension. Each half-flight has its own landing.
    v(7.351, -0.947, 2.599);
    u(2.599, 1.347, 7.351);
    v(-18.996, 28.162, 33.688);
    u(29.992, -18.99, -15.292);
    v(-12.813, 30.006, 33.793);
    u(30.012, -13.751, -2.641);
    if (floor !== 1) u(30.012, -2.641, -1.139);
    u(28.133, -17.263, -6.294);
    v(-17.273, 23.345, 28.149);
    v(-6.287, 26.45, 28.133);
    for (const i of [0, 1, 2])
      room(-14.437 + i * 3.453, 28.133, 0, floor * 1000 + 1912 - 1000 + i);
    room(-9.034, 30.012, PI, "LIFT", 1.529);
    if (floor !== 3) {
      v(-19.024, -0.963, 28.034);
      v(-17.297, -0.96, 2.59);
      v(-17.297, 4.369, 18.908);
      v(-17.297, 20.668, 23.345);
      u(2.59, -17.297, -0.784);
      if (floor === 1) u(4.372, -17.297, -1.439);
      else {
        u(4.372, -17.297, -13.297);
        u(4.372, -11.576, -0.78);
      }
      for (const z of [
        3.959, 7.014, 10.246, 13.476, 16.527, 19.84, 23.051, 26.226,
      ])
        room(-19.024, z, E, floor * 1000 + 428 - 2 * Math.floor(z / 3.21));
      for (const x of [-15.301, -11.31, -7.481, -3.07])
        room(x, 2.59, 0, floor * 1000 + 434 + 2 * Math.round((x + 15.31) / 4));
    }
  }
  if (floor === 0) {
    u(28.304, -18.973, 1.817);
    u(30.004, -13.712, -4.127);
    v(-12.903, 30.041, 33.728);
    v(-4.127, 30.029, 33.706);
    v(-18.887, 28.307, 33.671);
    room(-9.611, 28.304, 0, "0401", 1.643);
  }
  if (floor === 1) {
    u(26.48, -5.978, -0.163);
    v(-5.978, 20.648, 26.478);
    u(20.648, -17.331, -6.485);
    u(18.919, -17.269, -3.657);
    v(-13.323, 4.388, 18.897);
    v(-9.95, 4.387, 18.88);
    u(13.423, -9.954, -1.439);
    v(-1.439, 4.369, 18.849);
    u(4.373, -0.166, 2.369);
    v(-0.166, 4.397, 18.873);
    u(18.909, -0.193, 10.929);
    u(22.653, -0.182, 1.927);
    v(-0.163, 22.653, 26.48);
    v(2.34, 4.396, 13.597);
    u(9.174, 3.504, 10.9);
    v(3.512, 9.17, 15.618);
    u(15.618, 3.512, 10.9);
    u(23.234, -17.271, -6.071);
    for (const z of [6.18, 9.556, 12.481, 16.367])
      room(-17.297, z, W, 1427 - 2 * Math.round((z - 6.18) / 3.181));
    for (let i = 0; i < 4; i++) room(2.34, 5.738 + i * 2.14, E, 1317 - 2 * i);
    for (const [u, v, r, n] of [
      [-8.163, 20.648, PI, 1404],
      [-15.271, 20.648, PI, 1405],
      [1.212, 18.909, PI, 1301],
      [7.739, 15.618, 0, 1308],
      [5.34, 9.174, 0, 1316],
    ])
      room(u, v, r, n);
  }
  if (floor === 2) {
    v(-13.297, 4.388, 17.81);
    v(-11.576, 4.388, 6.732);
    u(7.565, -11.576, 1.409);
    v(-11.576, 7.565, 13.893);
    u(13.893, -11.576, 1.409);
    u(18.162, -5.713, 5.297, "glass");
    v(1.409, 4.379, 13.897);
    v(5.312, 4.405, 13.897);
    v(7.14, 4.39, 20.63);
    u(4.401, 1.399, 5.28);
    u(19.853, -1.067, 4.921);
    wall(4.921, 19.853, 5.717, 20.427);
    wall(7.249, 21.589, 1.716, 25.493);
    wall(1.716, 25.493, -0.523, 25.493);
    v(-6.05, 21.171, 26.337);
    u(23.325, -17.309, -6.05);
    for (const x of [-13.495, -9.641])
      room(x, 23.325, PI, x < -10 ? 2403 : 2405);
    for (let i = 0; i < 5; i++) room(7.14, 6.699 + 3.151 * i, W, 2318 - 2 * i);
  }
  if (floor === 3) {
    // Inside the three meeting rooms the timber partitions stop at
    // the door jambs. The gallery runs through to 3834.
    v(-1.338, -0.026, 17.879, ash, 0.186);
    wall(-1.338, 17.879, -3.382, 19.923, ash, 0.186);
    u(19.923, -22.877, -3.382, ash, 0.186);
    v(1.374, 2.59, 20.207);
    u(20.207, 1.374, 2.23);
    const q = 1.623,
      dx = q * Math.sin(0.555),
      dz = q * Math.cos(0.555);
    wall(2.23, 20.207, 3.254 - dx, 21.855 - dz);
    wall(3.254 - dx, 21.855 - dz, 3.254 + dx, 21.855 + dz);
    wall(3.254 + dx, 21.855 + dz, 5.391, 22.24);
    u(22.24, 5.391, 10.829);
    u(15.257, 1.406, 10.847, 0xb2a99b, 0.321);
    u(26.122, -17.31, -3.458);
    v(-3.458, 21.079, 26.123);
    wall(-3.458, 21.079, -4.729, 19.916);
    v(-17.273, 20.016, 23.432);
    v(-6.018, 20.042, 26.122);
    room(-3.458, 23.994, E, 3403);
    room(-4.93, 26.122, 0, 3401);
  }
}
function original(b: Build, y: number, div: ReturnType<typeof partitions>) {
  const { x, z, line } = div;
  const floor = suffix(y);
  const stack = (
    X: number,
    Z: number,
    a: number,
    n: string | number,
    w = 0.983,
  ) =>
    office(
      b,
      X + 0.082 * Math.sin(a),
      y,
      Z + 0.082 * Math.cos(a),
      a,
      String(n),
      w,
    );
  const spine = () => {
    x(-43.677, 148.019, 154.033);
    x(-40.924, 148.019, 154.033);
    z(154.033, -43.677, -40.924);
    x(-40.875, 148.024, 160.237);
    x(-37.429, 148.024, 160.237);
    z(160.245, -40.91, -37.379);
    z(148.017, -40.899, -37.41);
    stack(-39.093, 148.017, PI, "LIFT", 1.62);
    for (const i of [0, 1, 2])
      stack(-37.429, 151.689 + 3.281 * i, E, 1902 + i + 1000 * (floor - 1));
  };
  if (floor === 0) {
    x(-34.979, 111.888, 123.672, null);
    x(-37.553, 110.794, 123.672, null);
    z(123.688, -37.553, -34.979, null);
    z(117.478, -51.1, -37.548, null);
    x(-51.1, 117.451, 147.894, null);
    z(147.873, -51.101, -43.724, null);
    // Line the inside of the service wall, clear of the basement shell.
    z(147.792, -40.924, -13.128, 0xddd9ce, 0.152);
    x(-13.137, 142.021, 147.873, null);
    z(123.688, -51.032, -43.492);
    x(-43.492, 117.585, 123.688);
    x(-43.677, 148.015, 154.038);
    x(-40.92, 148.015, 154.038);
    z(154.038, -43.677, -40.921);
    for (const x of [-37.942, -28.199, -20.157])
      stack(x, 147.792, PI, "STAFF", 1.267);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 4; i++) {
        const x = -49.923 + j * 6.096,
          z = 123.694 + i * 6.096;
        if (x <= z - 155.06) div.layer.add([x, z], [x, z], 0.234, false);
      }
    return;
  }
  spine();
  x(-37.54, 115.112, 120.177);
  x(-34.767, 115.112, 120.177);
  z(115.062, -37.54, -34.769);
  z(120.177, -37.54, -36.49);
  z(120.177, -35.23, -34.76);
  if (floor !== 3) z(floor === 1 ? 114.96 : 114.962, -34.772, -31.618, "glass");
  if (floor === 1) {
    z(107.59, -34.794, -31.64, "glass");
    x(-37.384, 143.933, 146.835, "glass");
    z(143.956, -42.167, -37.384);
    z(146.815, -42.186, -37.384);
    x(-37.384, 126.579, 143.95);
    z(126.582, -34.804, -31.727);
    line([-31.727, 126.582], [-28.536, 123.389]);
    line([-34.804, 133.307], [-20.678, 147.345], "glass");
    x(-34.804, 127.318, 133.306, "glass");
    line([-34.804, 127.33], [-31.2, 123.74], "glass");
    for (const [j, n] of [1023, 1010, 1002].entries())
      stack(-37.384, 129.227 + 6.511 * j, E, n);
    z(160.104, -34.942, -3.582);
    x(-34.942, 160.104, 161.874);
    z(161.874, -49.03, -34.942);
    z(154.383, -25.221, -19.43);
    x(-19.43, 153.983, 157.242);
    z(157.242, -19.43, -14.471);
    x(-14.471, 143.657, 157.242);
    line([-14.471, 143.657], [-16.621, 141.561]);
    line([-16.621, 141.561], [-19.401, 144.356]);
    x(-19.401, 144.356, 153.985);
    z(151.528, -19.49, -14.458);
    x(-13.138, 156.891, 157.482);
    for (let i = 0; i < 7; i++)
      stack(
        -32.908 + 4.228 * i,
        160.104,
        PI,
        [1123, 1121, 1117, 1115, 1101, 1102, 1906][i],
      );
    stack(-19.43, 155.721, W, 1032);
    // South door faces ML at the corner of 1809. A low return marks
    // the closed stair to the Arts Library tunnel on the 01 sheet.
    x(-1.16, 159.952, 163.38);
    z(159.952, -1.14, 1.637);
    stack(0.214, 159.952, PI, 1906);
    line([-0.476, 156.985], [-0.476, 159.897]);
    b.sign(
      -0.561,
      y + 1.72,
      158.436,
      2.641,
      0.268,
      W,
      "Arts Library  ·  Tunnel",
      "#f1eae2",
      "#373b40",
    );
  } else if (floor === 2) {
    x(-45.377, 148.033, 160.057);
    z(148.033, -50.081, -45.377);
    z(160.063, -50.081, -45.377);
    z(160.111, -34.932, -6.958);
    x(-34.946, 160.116, 162.082);
    z(162.082, -45.36, -34.946);
    x(-18.841, 146.298, 160.071, "glass");
    z(153.623, -25.169, -18.836, "glass");
    x(-13.214, 150.831, 157.019);
    z(157.019, -18.873, -14.28);
    z(150.831, -13.214, -6.995, "glass");
    z(156.908, -6.96, 0.644, "glass");
    x(-45.138, 123.29, 135.24, "glass");
    z(141.967, -49.969, -45.369, "glass");
    x(-45.369, 141.967, 145.43);
    z(142.321, -43.636, -37.432, "glass");
    z(142.321, -35.682, -31.193, "glass");
    z(146.187, -43.734, -31.193);
    x(-31.193, 142.321, 146.187);
    x(-43.734, 142.321, 146.187);
    line([-33.519, 125.053], [-9.304, 149.132], "glass");
    stack(-28.469, 160.111, PI, 2049);
    stack(-21.975, 160.111, PI, 2050, 1.429);
    stack(-45.377, 153.201, E, 2210);
  } else {
    // The recessed upper patio has a peaked triangular skylight.
    const patio = [
      [-35.047, 141.933],
      [-28.43, 141.933],
      [-19.358, 150.923],
      [-19.358, 157.584],
      [-35.047, 157.584],
    ];
    for (const q of [patio, skylight])
      for (let j = 0; j < q.length; j++)
        line(q[j], q[(j + 1) % q.length], null);
    x(-37.412, 120.177, 146.788);
    z(147.829, -49.684, -44.762);
    x(-35.629, 128.297, 141.9);
    z(128.297, -35.629, -34.452);
    line([-34.452, 128.297], [-31.092, 124.943]);
    z(160.053, -34.955, -6.969);
    x(-34.955, 160.053, 161.974);
    z(161.974, -45.754, -34.955);
    x(-45.754, 149.776, 161.974);
    for (const [i, n] of [3006, 3003, 3096, 3001, 3001].entries())
      stack(-37.412, 122.626 + 5.333 * i, E, n);
    stack(-35.629, 133.647, W, 3007);
    stack(-21.442, 160.053, PI, 3043);
    x(-10.473, 150.229, 155.485);
    z(155.485, -19.334, -12.283);
    line([-10.473, 150.229], [-17.615, 143.071]);
    z(157.628, -9.434, -6.991);
    x(-6.96, 153.961, 156.908);
  }
}

export function needlesWalls(b: Build) {
  for (const { q, y, i } of nhPlates) {
    const div = partitions(
      b,
      needlesDoors,
      y,
      i === 3 ? 13.246 : needlesLevels[i + 1] - 0.267,
    );
    if (i !== 0) {
      for (let j = 0; j < q.length; j++) {
        let a = q[j],
          c = q[(j + 1) % q.length];
        if (i === 1 && j === 31) continue;
        if (i === 1 && j === 32) a = lowGate[1];
        if (i === 1 && j === 30) {
          // Leave the ramp and its landing clear of the stair wall.
          a = [-37.54, 115.113];
        }
        if (i === 1 && j === 13) {
          b.walls.between(y - 0.24, 4.011).add(a, c, 0.083, true);
          continue;
        }
        div.line(a, c, null, 0.166);
      }
      if (i === 1) div.z(156.908, -6.96, 0.638);
    }
    northWalls(b, y, div);
    original(b, y, div);
  }
  const vestibule = partitions(b, needlesDoors, entryY, 5.629);
  vestibule.line(...(lowGate as [number[], number[]]), null, 0.154);
  vestibule.line(
    gateFrame.point(-2.016, -2.034),
    gateFrame.point(2.121, -2.034),
    "glass",
  );
  vestibule.line(lowGate[0], [-37.54, 112.54], null, 0.155);
  vestibule.line(lowGate[1], northLobby[1], null, 0.178);
  // Guide the upper stair toward the open landing on the east side.
  vestibule.x(-39.118, 108.352, 108.583, null);
  vestibule.x(-39.118, 110.823, 111.887, null);
}
