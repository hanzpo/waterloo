import type { Build } from "./build.ts";
import { PI } from "./build.ts";
import { furnitureCluster } from "./study-furniture.ts";
import { study1013 } from "./stc-rooms.ts";
import { scienceFloors } from "./science-floor.ts";
import { biologyFloors, mezzanine } from "./science-levels.ts";

const [, g, m, h] = scienceFloors;
const ink = 0x272932,
  rail = 0xbbbbb3,
  beige = 0xbeb9ae;

function lockers(
  b: Build,
  x: number,
  y: number,
  z: number,
  r: number,
  n: number,
) {
  const f = furnitureCluster(b, x, y, z, r);
  f.box(0, y + 0.951, 0, 0.379 * n, 1.885, 0.526, 0x4b4c47);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n * 0.5) * 0.379;
    f.box(u, y + 0.963, 0.274, 0.371, 1.788, 0.054, i === 7 ? 0xa7a298 : beige);
    f.box(u + 0.071, y + 1.304, 0.302, 0.123, 0.181, 0.014, 0x5d5a57);
    f.box(u + 0.071, y + 1.283, 0.311, 0.083, 0.041, 0.022, ink);
    f.box(u, y + 1.609, 0.303, 0.127, 0.054, 0.023, 0xf8f3df);
    for (const h of [0.271, 0.301, 0.331])
      f.box(u, y + h, 0.303, 0.237, 0.009, 0.017, 0x5d5d58);
  }
  f.restrict(0, 0, n * 0.379, 0.586);
  f.finish(25);
}

function posting(
  b: Build,
  x: number,
  y: number,
  z: number,
  r: number,
  heading: string,
) {
  b.panel(
    x,
    y,
    z,
    2.979,
    1.324,
    r,
    (ctx, w, h) => {
      ctx.fillStyle = "#223649";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffd85f";
      ctx.fillRect(28, 24, 97, 9);
      ctx.fillStyle = "#f2f2ec";
      ctx.font = "bold 30px Arial";
      ctx.fillText(heading, 26, 71);
      for (const [u, v, angle, paper, banner, lines] of [
        [22, 109, -0.04, "#f0e9dc", "#335d76", ["BIOLOGY", "Seminar series"]],
        [222, 98, 0.062, "#ffc838", "#302e31", ["WATERLOO", "Science"]],
        [418, 134, -0.113, "#f9f5ef", "#a6422d", ["POSTER", "Session"]],
        [650, 100, 0.02, "#d7e8ef", "#134985", ["SCISOC", "Get involved"]],
        [843, 104, -0.05, "#eeeeec", "#252832", ["SCIENCE", "Workshops"]],
      ] satisfies [number, number, number, string, string, string[]][]) {
        ctx.save();
        ctx.translate(u, v);
        ctx.rotate(angle);
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, 158, 231);
        ctx.fillStyle = banner;
        ctx.fillRect(0, 0, 158, 37);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 20px Arial";
        ctx.fillText(lines[0], 9, 26, 137);
        ctx.fillStyle = "#23232a";
        ctx.font = "bold 18px Arial";
        ctx.fillText(lines[1], 9, 65, 143);
        for (let j = 0; j < 3; j++) {
          ctx.fillRect(11, 82 + j * 39, 121 - j * 17, 4);
          ctx.fillRect(11, 93 + j * 39, 116 + j * 9, 3);
          ctx.fillRect(11, 103 + j * 39, 94 + j * 11, 3);
        }
        ctx.fillStyle = "#e7b738";
        ctx.beginPath();
        ctx.arc(79, 5.5, 4, 0, 2 * PI);
        ctx.fill();
        ctx.restore();
      }
    },
    1024,
  );
}
export function commons(b: Build) {
  const [, second, third] = biologyFloors;
  const angle = -Math.atan2(18.842, 28.317);
  const west = furnitureCluster(b, -18.015, g, 60.615, angle);
  for (const [u, v, n] of [
    [2.978, -1.674, 4],
    [5.844, -1.651, 2],
    [8.948, -1.732, 4],
    [4.871, -4.961, 2],
    [8.267, -4.859, 4],
    [28.547, -1.016, 2],
    [31.038, -1.175, 2],
  ]) {
    west.cafeSet(u, v, n, 0.083 * Math.cos(u));
    west.pendant(u, v);
    const [px, pz] = west.point(u, v);
    b.pole(px, g + 4.301, pz, 0.022, 1.424, ink);
  }
  // Continuous writing counter with twelve stools facing the diagonal.
  west.box(17.941, g + 0.99, -0.483, 10.183, 0.074, 0.597, 0xbd8e64);
  west.box(17.941, g + 0.886, -0.291, 10.164, 0.144, 0.137, rail);
  for (let j = 0; j < 12; j++) {
    const u = 13.402 + j * 0.823;
    west.chair(u, -1.107, PI + 0.025 * Math.sin(j), 0x5e6764, true);
  }
  west.restrict(17.941, -0.841, 10.159, 1.217);
  west.finish(48);
  // Study space in the glazed corner under 1012. Furniture is
  // movable, leaving the centre open from the north entrance.
  const study = furnitureCluster(b, 27.522, g, study1013.z, 0);
  for (const x of study1013.x) study.groupTable(x - 27.522, 0, 2);
  study.pair(2.43, 4.261);
  study.finish(15);
  b.box(23.608, g + 1.563, 53.998, 0.056, 1.36, 1.877, rail);
  b.box(23.649, g + 1.562, 53.998, 0.029, 1.262, 1.792, 0xf1f2ee);
  b.box(23.688, g + 0.908, 53.998, 0.119, 0.049, 1.808, rail);
  b.box(31.188, g + 0.519, 53.893, 0.586, 0.987, 2.089, beige);
  b.box(31.163, g + 1.034, 53.893, 0.644, 0.068, 2.122, 0xa58362);
  for (let i = 0; i < 12; i++) {
    const w = 0.216 + 0.062 * Math.sin(i * 4.195);
    b.box(
      31.133,
      g + 1.069 + w / 2,
      53.157 + i * 0.064,
      0.219,
      w,
      0.056,
      [0x46717b, 0x5e5851, 0xd5ba86, 0x577597][i % 4],
    );
  }
  b.walls.between(g - 0.234, g + 1.35).rect(31.174, 53.893, 0.66, 2.131, false);
  const north = furnitureCluster(b, 16, mezzanine, 41.351, 0);
  for (const u of [-6.463, -2.518, 1.279, 5.287, 9.11, 13.12, 16.775])
    north.pair(u, -0.274);
  north.finish(38);
  const east = furnitureCluster(b, 45.769, g, 60, -PI / 2);
  for (const z of [48.416, 52.571, 58.861, 62.161, 78.943, 82.089])
    east.groupTable(z - 60, 0.036, 2);
  for (const u of [-4.337, 5.263, 8.373, 11.431, 14.537]) east.pair(u, -0.491);
  east.finish(39);
  const lounge = furnitureCluster(b, 35.21, m, 69.357, -PI / 2);
  for (const [u, v] of [
    [-3.143, -2.48],
    [2.431, -2.48],
    [-3.146, 1.294],
    [2.406, 1.292],
  ])
    lounge.groupTable(u, v, 4);
  lounge.finish();
  lockers(b, 29.958, m, 69.169, PI / 2, 27);
  for (const x of [32.856, 36.417]) {
    const z = 82.087;
    b.box(x, m + 0.382, z, 2.913, 0.425, 0.814, 0x444858);
    b.box(x, m + 0.699, z + 0.382, 2.911, 0.76, 0.204, 0x2b2f3b);
    for (const s of [-1.405, 1.405]) {
      b.box(x + s, m + 0.445, z, 0.171, 0.725, 0.909, 0x2b2f3b);
      for (const v of [-0.31, 0.317])
        b.pole(x + s, m + 0.096, z + v, 0.059, 0.194, rail);
    }
    b.pole(x, m + 0.581, z - 0.911, 0.791, 0.058, 0xd0a76c);
    b.pole(x, m + 0.293, z - 0.911, 0.068, 0.578, rail);
    b.pole(x, m + 0.035, z - 0.911, 0.364, 0.069, rail);
    b.contact(x, z - 0.217, 3.995, 2.69, m + 0.013);
    b.walls
      .between(m - 0.51, m + 1.397)
      .rect(x, z - 0.473, 2.989, 1.842, false);
  }
  b.actions.push(
    {
      x: 38.005,
      z: 32.53,
      y: second,
      building: "B2",
      name: "Study in the Biology corridor",
    },
    {
      x: 35.815,
      y: m,
      z: 70.471,
      building: "STC",
      name: "Study in the student commons",
    },
  );
  posting(b, -1.492, g + 1.549, 26.158, 0, "Biology");
  posting(b, 16.268, second + 1.549, 26.158, 0, "Science");
  posting(b, 1.012, third + 1.549, 26.158, 0, "Department of Biology");
  posting(b, 39.699, second + 1.688, 31.674, -PI / 2, "Department of Biology");
  posting(b, 30.811, g + 1.549, 71.694, 0, "Science Society");
  posting(b, -5.862, m + 1.549, 48.624, PI, "Science advising");
  posting(b, -2.048, h + 1.54, 60.711, PI, "Science");
  const wall = b.walls.between(g - 0.4, g + 1.88);
  for (const [x, c] of [
    [16.437, 0x305487],
    [17.122, 0x336343],
    [17.808, 0x43464b],
  ]) {
    b.box(x, g + 0.482, 48.826, 0.656, 0.964, 0.589, 0xa5acaa);
    b.box(x, g + 0.941, 48.826, 0.638, 0.06, 0.566, c);
    b.box(x, g + 0.979, 48.828, 0.476, 0.044, 0.219, ink);
    b.box(x, g + 0.676, 48.516, 0.494, 0.239, 0.044, c);
  }
  wall.rect(17.127, 48.823, 2.041, 0.628, false);
  b.box(-13.29, g + 0.713, 51.52, 1.647, 1.406, 0.893, 0xcdcbc5);
  b.box(-13.299, g + 1.473, 51.58, 1.397, 0.171, 0.789, rail);
  b.box(-13.748, g + 1.612, 51.784, 0.466, 0.23, 0.292, ink);
  b.box(-13.292, g + 1.121, 51.97, 1.526, 0.192, 0.174, ink);
  b.box(-13.36, g + 1.061, 52.089, 1.061, 0.042, 0.469, 0xf0ece4);
  b.sign(
    -13.554,
    g + 0.699,
    51.993,
    0.811,
    0.239,
    0,
    "W PRINT",
    "#272b31",
    "#ffe080",
  );
  wall.rect(-13.286, 51.544, 1.673, 1.019, false);
  for (const x of [-16.75, -15.785]) {
    b.box(x, g + 0.711, 51.518, 0.773, 1.402, 0.806, ink);
    b.box(x, g + 0.648, 51.923, 0.718, 1.185, 0.069, rail);
    b.box(x, g + 0.786, 51.982, 0.629, 0.212, 0.107, ink);
    b.box(x, g + 0.987, 52.124, 0.661, 0.083, 0.457, rail);
    b.pole(x + 0.231, g + 1.073, 52.145, 0.058, 0.171, rail);
  }
  wall.rect(-16.314, 51.551, 1.756, 0.917, false);
}
