import type { Build } from "./build.ts";
import { catalogue } from "./bookcase.ts";
import { PI, textures as t } from "./build.ts";
import { maple } from "./door-panels.ts";
import { axes } from "./plan.ts";
import {
  partition,
  frame,
  chalk,
  desk,
  taskLight,
  studyChair,
  card,
} from "./student-room.ts";
import { plaque, spot } from "./student-lower-room.ts";
import { fixedRoom, glassBay, header } from "./student-upper-room.ts";

const side = PI / 2;
const cap = 3.537;
function wall(
  b: Build,
  u: number,
  v: number,
  x: number,
  z: number,
  colour = chalk,
) {
  partition(b, [u, v], [x, z], cap, colour);
}

export function whiteboard(
  b: Build,
  u: number,
  v: number,
  angle: number,
  width: number,
) {
  const { point } = axes(u, v, angle);
  const face = (
    y: number,
    depth: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) => {
    const [x, z] = point(0, depth);
    b.box(x, y, z, w, h, d, c, angle);
  };
  face(1.482, 0.017, width, 1.167, 0.035, 0x7d7c79);
  face(1.484, 0.043, width - 0.068, 1.094, 0.018, 0xe3e6e2);
  face(0.895, 0.071, width + 0.044, 0.029, 0.093, 0xa5a39a);
  for (const [offset, colour] of [
    [-0.396, 0x536b75],
    [-0.21, 0x993f37],
  ]) {
    const [x, z] = point(offset, 0.072);
    b.box(x, 0.918, z, 0.139, 0.019, 0.025, colour, angle);
  }
}

function meetingRooms(b: Build) {
  for (const name of ["2132", "2133", "2134", "2135", "2136"])
    header(b, name, cap);
  // The doors to 2133 and 2136 are in the returns, not in the long
  // frontage of the gallery. The two paired rooms sit further back.
  wall(b, -8.487, -24.138, -4.748, -24.138);
  glassBay(b, [-9.702, -24.138], [-8.487, -24.138], 1);
  wall(b, -9.702, -24.138, -9.702, -21.171);
  wall(b, -9.702, -21.171, -4.822, -21.171);
  wall(b, -4.822, -23.075, -4.822, -15.632);
  wall(b, -3.759, -22.358, -2.59, -22.358, 0xd3cbb8);
  glassBay(b, [-2.59, -22.358], [1.35, -22.358], 4);
  wall(b, 1.35, -22.358, 2.517, -22.358, 0xd3cbb8);
  wall(b, 3.58, -23.075, 3.58, -17.058);
  wall(b, 3.505, -24.138, 7.229, -24.138);
  glassBay(b, [7.229, -24.138], [8.441, -24.138], 1);
  wall(b, 8.441, -24.138, 8.441, -19.385);
  wall(b, 8.441, -20.233, 3.58, -20.233);
  wall(b, 9.526, -19.448, 9.526, -17.056);
  wall(b, 9.526, -17.056, 3.58, -17.056);
  wall(b, 3.587, -15.582, -4.822, -15.582);
  wall(b, 3.58, -15.582, 3.58, -17.056);
  // Storage and the two washroom entries face the passage beside
  // 2136. Staff and service rooms stay closed.
  wall(b, -10.665, -19.397, -9.702, -19.397);
  wall(b, -9.702, -19.397, -9.702, -20.184);
  fixedRoom(b, -9.702, -20.677, -side, "2801", "", 0xb09772, 0.989, cap);
  wall(b, -9.702, -19.04, -4.822, -19.04);
  wall(b, -10.698, -19.471, -10.698, -15.528);
  wall(b, 9.526, -19.404, 10.235, -19.404);

  for (const [x, v, n] of [
    [-5.201, -24.23, "2136"],
    [-3.476, -22.452, "2135"],
    [2.195, -22.452, "2134"],
    [3.929, -24.23, "2133"],
  ] satisfies [number, number, string][])
    plaque(b, x, 1.472, v, PI, n, "Study room");
  plaque(b, 8.537, 1.478, -20.303, side, "2132", "Study room");
  // Folding wall parked inside the rear pocket. The opening between
  // 2134 and 2135 and the two individual doors remain independent.
  b.box(-0.627, 2.982, -18.955, 0.089, 0.117, 6.65, frame);
  for (const dx of [-0.053, 0.053])
    b.box(-0.627 + dx, 2.939, -18.955, 0.022, 0.052, 6.663, 0xb1b3ae);
  b.box(-0.627, 1.384, -15.934, 0.438, 2.768, 0.517, 0x9c9b90);
  for (let i = 0; i < 5; i++)
    b.box(-0.627, 1.388, -15.706 - i * 0.113, 0.826, 2.762, 0.089, 0xb7b0a3);
  b.walls.rect(-0.627, -15.932, 0.826, 0.567);
  for (const [x, z, span, a, count] of [
    [-7.579, -22.567, 2.397, 0, 3],
    [6.321, -22.118, 2.325, 0, 3],
    [6.269, -18.587, 2.248, 0, 3],
    [-2.769, -18.648, 2.842, side, 4],
    [1.516, -18.648, 2.842, side, 4],
  ]) {
    desk(b, x, z, span, a, count, 0xded3ba);
    b.box(x, 0.783, z, 0.267, 0.016, 0.068, 0x999895, a);
  }
  whiteboard(b, -7.3, -21.255, PI, 2.116);
  whiteboard(b, 5.942, -20.317, PI, 2.083);
  whiteboard(b, 6.61, -17.151, PI, 2.021);
  whiteboard(b, -4.741, -18.533, side, 2.373);
  whiteboard(b, 3.492, -18.489, -side, 2.378);
  b.box(-0.642, 3.096, -20.004, 20.391, 0.117, 8.473, chalk);
  b.box(-0.642, 3.321, -24.203, 20.392, 0.419, 0.086, chalk);
  for (const x of [-10.802, 9.518])
    b.box(x, 3.323, -20.004, 0.078, 0.42, 8.431, chalk);
  for (const [x, v] of [
    [-7.527, -22.529],
    [-2.754, -20.394],
    [-2.754, -17.815],
    [1.516, -20.394],
    [1.516, -17.815],
    [6.362, -22.152],
    [6.302, -18.627],
  ]) {
    taskLight(b, x, 2.971, v, 1.776);
  }
  spot(b, 9.195, 3.007, -22.178);
  spot(b, -10.455, 3.007, -22.334);
}

// The map labels the west point of 2139B as a library. Shelves radiate
// from the clipped corner, with the staff counter on the opposite wall.
function shelves(b: Build, u: number, v: number, width: number, angle: number) {
  const { point } = axes(u, v, angle);
  function part(x: number, h: number, w: number, d: number, tint: number) {
    const [X, Z] = point(x, 0);
    b.box(X, h, Z, w, d, 0.307, tint, angle, 0, 0, maple());
  }
  for (const k of [-1, 1])
    part((k * (width - 0.032)) / 2, 0.824, 0.032, 1.644, 0xd0b08d);
  for (const y of [0.074, 0.457, 0.842, 1.227, 1.612])
    part(0, y, width, 0.047, 0xd1b187);
  for (const [i, y] of [0.103, 0.486, 0.871, 1.256].entries()) {
    const [x, z] = point(0.05 - width / 2, 0.106),
      [X, Z] = point(width / 2 - 0.05, 0.106);
    const row = 0.001 + i * 0.25,
      span = (width - 0.1) / 1.815;
    b.face(
      [
        [x, y, z],
        [X, y, Z],
        [X, y + 0.348, Z],
        [x, y + 0.348, z],
      ],
      catalogue(),
      [
        [0, row],
        [span, row],
        [span, row + 0.248],
        [0, row + 0.248],
      ],
    );
  }
  b.walls.add(point(0.153 - width / 2, 0), point(width / 2 - 0.153, 0), 0.168);
}
function clubs(b: Build) {
  const door = header(b, "2139", cap);
  partition(b, door.right, [-13.588, -48.192], cap);
  partition(b, [-13.588, -48.192], [-13.526, -50.497], cap);
  partition(b, [-13.526, -50.497], [-21.859, -49.735], cap);
  partition(b, door.left, [-12.382, -44.824], cap);
  wall(b, -12.382, -44.855, -15.635, -44.855);
  wall(b, -15.638, -44.854, -15.638, -37.366);
  wall(b, -15.638, -37.366, -19.204, -37.366);
  wall(b, -19.204, -37.366, -19.204, -35.633);
  wall(b, -19.207, -35.633, -15.602, -35.633);
  // The older library within 2139 lies behind solid partitions. Its two leaves
  // and the opposite elevator both remain in their closed positions.
  wall(b, -15.607, -44.852, -17.431, -44.852);
  wall(b, -17.431, -44.852, -18.402, -44.852);
  fixedRoom(b, -18.895, -44.852, PI, "2139B", "", 0x9c7957, 0.989, cap);
  fixedRoom(b, -19.884, -44.852, PI, "", "", 0x9c7957, 0.989, cap);
  wall(b, -20.379, -44.852, -21.668, -44.852);
  fixedRoom(b, -12.382, -44.291, side, "2817", "", 0x878780, 0.987, cap);
  fixedRoom(b, -12.382, -43.304, side, "", "", 0x878780, 0.987, cap);
  wall(b, -12.382, -42.811, -13.769, -42.811);
  wall(b, -13.769, -42.811, -13.769, -36.592);
  wall(b, -13.769, -36.592, -15.654, -36.592);
  wall(b, -15.636, -36.592, -15.636, -35.632);
  // Shift the sign coming from the PAC side clear of both opening leaves.
  plaque(b, -12.282, 1.473, -45.669, side, "2139", "Clubs\nCommunity Centre");
  b.sign(-12.277, 2.543, -47.171, 2.187, 0.21, side, "CLUBS COMMUNITY CENTRE");
  for (const [u, v] of [
    [-17.276, -49.143],
    [-18.728, -48.982],
    [-20.024, -48.83],
  ])
    shelves(b, u, v, 1.579, side + 0.091);
  for (const v of [-47.757, -46.122]) shelves(b, -20.377, v, 2.071, 0.091);
  b.box(-15.791, 0.971, -48.603, 0.722, 0.064, 2.658, 0xd0a472);
  b.box(
    -15.794,
    0.478,
    -48.613,
    0.631,
    0.918,
    2.601,
    0x957251,
    0,
    0,
    0,
    maple(),
  );
  b.walls.rect(-15.792, -48.611, 0.709, 2.61);
  b.box(-16.763, 0.971, -47.603, 1.237, 0.064, 0.657, 0xc59863);
  b.walls.rect(-16.763, -47.603, 1.237, 0.657);
  card(
    b,
    -14.857,
    1.699,
    -44.958,
    0.726,
    1.019,
    PI,
    "WUSA",
    "Clubs",
    "COMMUNITY CENTRE",
    "#713c39",
    "#ecbf69",
  );
  b.box(-17.073, 0.975, -47.587, 0.231, 0.124, 0.158, frame);
  b.box(-17.074, 1.233, -47.587, 0.465, 0.266, 0.039, frame, 0, -0.105);
  studyChair(b, -16.802, -48.557, 0);
  for (const [x, z] of [
    [-18.426, -46.715],
    [-15.728, -46.687],
    [-15.391, -48.93],
  ]) {
    taskLight(b, x, 2.848, z, 1.797);
  }
  b.box(-17.789, 2.954, -47.211, 8.284, 0.124, 4.689, chalk);
}

function westGallery(b: Build) {
  // The nominal functions given for 2141 and 2142 differ between the
  // older schedule and today's map. Keep the room numbers on their doors.
  fixedRoom(b, -11.264, -56.99, side, "2142", "", 0xaa845a, 0.988, cap);
  fixedRoom(b, -11.826, -51.088, 0, "2141", "", 0xc49068, 0.989, cap);
  wall(b, -12.32, -51.088, -15.404, -51.088);
  wall(b, -13.526, -51.085, -13.526, -50.348);
  wall(b, -11.264, -57.487, -11.264, -57.906);
  wall(b, -11.264, -57.906, -14.339, -58.542);
  glassBay(b, [-11.264, -56.496], [-11.264, -54.302], 2, 0.874, 2.34, cap);
  glassBay(b, [-11.264, -54.302], [-11.264, -51.088], 3, 0.874, 2.34, cap);
  wall(b, -11.263, -54.304, -16.706, -54.304);
  for (const [x, z] of [
    [-13.97, -55.958],
    [-14.081, -52.636],
  ]) {
    desk(b, x, z, 2.058, 0, 2);
    taskLight(b, x, 2.987, z, 1.884);
  }
  // Short return of the 2904 / 2903 block. The oblique 2902 enclosure
  // then turns to meet the maple lining alongside the short flight to PAC.
  wall(b, -14.327, -58.537, -13.895, -60.998);
  wall(b, -13.895, -60.998, -10.308, -60.328);
  wall(b, -10.308, -60.328, -9.12, -60.025);
  wall(b, -9.12, -60.025, -7.566, -61.836);
  wall(b, -7.566, -61.836, -8.647, -62.761);
  wall(b, -8.647, -62.761, -7.762, -63.814);
  wall(b, -7.762, -63.814, -6.066, -63.511);
  wall(b, -6.066, -63.511, -5.112, -64.604);
  wall(b, -5.112, -64.604, -4.229, -63.898);
  wall(b, -4.229, -63.898, -3.627, -64.636);
  fixedRoom(b, -3.971, -65.011, 2.405, "2902", "", 0xb99873, 1.035, cap);
  wall(b, -4.347, -65.363, -4.365, -65.557);
  wall(b, -4.365, -65.557, -2.415, -67.832, 0xdcc39d);
  wall(b, -2.415, -67.832, -4.145, -69.668, 0xdcc39d);
  wall(b, -4.145, -69.668, -3.011, -70.288, 0xdcc39d);
  // The two alcoves remain closed at the return, behind the outer jamb.
  plaque(b, -9.755, 1.476, -60.071, -0.25, "2904", "Washroom");
  plaque(b, -5.143, 1.476, -64.491, -0.687, "2903", "Washroom");
  for (const [u, v] of [
    [-11.901, -37.049],
    [-11.452, -40.119],
    [-10.238, -43.535],
    [-9.872, -47.004],
    [-9.374, -50.551],
    [-8.668, -54.318],
    [-7.538, -57.981],
    [-5.864, -61.139],
  ]) {
    taskLight(b, u, 3.184, v, 1.436, side);
  }
  // The 2806 lift faces the wide landing beside 2509.
  b.box(-17.038, 1.108, -35.535, 1.652, 2.216, 0.102, 0x383838);
  for (const k of [-1, 1])
    b.box(
      -17.038 + k * 0.378,
      1.086,
      -35.466,
      0.746,
      2.143,
      0.052,
      0x9d9d94,
      0,
      0,
      0,
      t.zinc,
    );
  b.box(-16.024, 1.123, -35.527, 0.116, 0.247, 0.064, 0x555550);
  b.sign(-17.038, 2.394, -35.477, 1.137, 0.17, 0, "LIFT   2806");
}
export function secondGallery(b: Build) {
  meetingRooms(b);
  clubs(b);
  westGallery(b);
}
