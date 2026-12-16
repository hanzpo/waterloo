import type { Build } from "./build.ts";
import { serviceFront } from "./student-terrace.ts";
import { taskLight, partition, chalk } from "./student-room.ts";
const soffit = 2.503;
export function northStudy(b: Build) {
  serviceHall(b);
  serviceFront(
    b,
    [-25.819, -160.401],
    [-25.817, -169.007],
    7.326,
    "3207",
    "RAISE",
    soffit,
  );
  serviceFront(
    b,
    [-25.817, -169.007],
    [-26.159, -172.041],
    0.741,
    "3209",
    "",
    soffit,
  );
  serviceFront(
    b,
    [-26.159, -172.041],
    [-26.531, -175.128],
    0.743,
    "3211",
    "CAPS",
    soffit,
  );
  serviceFront(
    b,
    [-26.531, -175.128],
    [-26.887, -178.195],
    0.739,
    "3213",
    "",
    soffit,
  );
  serviceFront(
    b,
    [-26.887, -178.195],
    [-27.242, -181.27],
    0.754,
    "3217",
    "",
    soffit,
  );
  partition(b, [-27.242, -181.27], [-32.073, -180.532], soffit);

  for (const z of [
    -162.011, -165.284, -168.551, -171.778, -175.014, -178.278, -181.433,
  ])
    taskLight(b, -23.015, 2.337, z, 4.798);
}

// The hall widens beyond the service offices, turns past Stair A and
// narrows again beside the board room. Preserve both sizes of passage.
function serviceHall(b: Build) {
  const wall = (a: number[], d: number[], colour = chalk) =>
    partition(b, a, d, soffit, colour);
  const face = (
    a: number[],
    d: number[],
    offset: number,
    number: string,
    label = "",
    reverse = false,
  ) => serviceFront(b, a, d, offset, number, label, soffit, 0xc39b71, reverse);
  // The two sides of 3906 turn back from opposite sides of Stair A.
  wall([-32.073, -180.532], [-34.081, -182.411]);
  face([-34.081, -182.411], [-36.483, -184.668], 1.536, "3908");
  wall([-36.483, -184.668], [-37.598, -185.716], 0xa7a6a1);
  face([-37.598, -185.716], [-40.583, -188.522], 1.108, "3832", "Stair A");
  face([-40.583, -188.522], [-42.714, -190.536], 0.737, "", "", true);

  // 3227 separates the circulation from 3216. There is no opening
  // along the sloping edge of this block facing the group study rooms.
  face([-31.338, -186.297], [-22.269, -186.33], 7.897, "3216");
  wall([-22.269, -186.33], [-19.429, -186.352]);
  wall([-32.467, -195.244], [-31.338, -186.297], 0xd4bc9b);
  face([-32.48, -195.248], [-33.053, -199.839], 3.227, "3227");
  face([-33.965, -207.994], [-33.053, -199.839], 5.333, "3222");
  // The glazed side keeps the clear view toward the original study bar.
  b.sign(-32.576, 2.151, -194.22, 1.482, 0.168, -1.697, "STUDY ROOMS   ←");
  b.sign(-35.809, 2.151, -183.933, 1.521, 0.157, 2.389, "STUDENT SERVICES");
  // Clerestory over the diagonal corridor and the turn to 3814.
  face([-33.102, -199.867], [-21.078, -199.94], 2.882, "3218", "Board room");
  wall([-33.783, -208.098], [-21.71, -208.224]);
  face(
    [-31.478, -219.699],
    [-31.456, -211.51],
    6.793,
    "3252",
    "Multi-faith",
    true,
  );
  wall([-31.456, -211.51], [-30.914, -211.511]);
  wall([-30.914, -211.511], [-30.888, -208.126]);
  wall([-31.478, -219.699], [-36.148, -219.692], 0xe0c9a4);
  face([-36.148, -219.692], [-39.871, -215.723], 1.833, "3254", "Multi-faith");
  wall([-39.871, -215.723], [-38.024, -210.951]);

  // Round columns where the routes to 3906 and 3812 meet.
  for (const [x, z] of [
    [-21.435, -171.294],
    [-21.53, -179.912],
    [-34.994, -188.431],
  ]) {
    b.pole(x, 1.242, z, 0.582, 2.521, 0xbfb8aa);
    b.walls.add([x, z], [x, z], 0.289);
  }
  for (const [x, z, w] of [
    [-23.642, -184.364, 4.09],
    [-29.281, -184.419, 4.236],
    [-33.791, -183.982, 2.529],
    [-34.203, -187.852, 2.616],
    [-35.075, -191.213, 2.692],
    [-35.574, -205.815, 2.31],
    [-34.711, -211.94, 3.694],
    [-34.694, -215.386, 3.683],
    [-34.673, -218.22, 3.677],
  ])
    taskLight(b, x, 2.337, z, w);
}
