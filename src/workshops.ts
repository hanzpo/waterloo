import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { drape } from "./paving.ts";
import { eastGrade } from "./east-grade.ts";
import { e3Doors, e3Walls } from "./e3-floor.ts";
import { offices } from "./e3-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { repeatPanel } from "./repeat-panel.ts";
import { teachingDisplays } from "./workshop-teaching.ts";

export function workshops(b: Build) {
  e3Walls(b.walls);
  shopPassage(b);
  shopApron(b);
  machineShadows(b);
  teachingDisplays(b);
  const plates = [
    ...e3Doors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const x of [235, 296]) {
    for (const z of [34, 85]) {
      const group = plates.filter(
        (p) => p.x < 261 === x < 261 && p.z < 60 === z < 60,
      );
      if (group.length) roomPlates(b, x, 3, z, group);
    }
  }
  // The corner is recessed by four metres. Paving wraps to the side
  // stair. The grass starts beyond the little alcove at the southeast end.
  drape(
    b,
    [
      [292.891, -16.391],
      [297.114, -16.941],
      [301.953, -9.298],
      [307.97, 4.129],
      [310.302, 10.302],
      [305.093, 10.286],
      [303.782, 8.39],
      [299.263, 7.677],
      [299.218, -6.183],
      [294.846, -6.21],
      [294.819, -9.993],
      [292.882, -10.072],
    ],
    0.039,
    t.herring,
  );
  for (const [x, z] of [
    [300.472, 6.193],
    [302.311, 6.642],
  ]) {
    const y = eastGrade(x, z)! + 0.048;
    b.pole(x, y, z, 0.556, 0.019, 0x4e4337);
    b.pole(x, y + 0.011, z, 0.476, 0.016, 0x705f4b);
    for (let k = -2; k < 3; k++)
      b.box(x + k * 0.069, y + 0.023, z, 0.031, 0.012, 0.271, 0x47392c);
  }
  b.sign(
    268.916,
    2.956,
    -10.183,
    1.092,
    0.304,
    PI,
    "G2N Lab",
    "#d3d5ce",
    "#2c5288",
  );
  b.panel(
    265.337,
    1.204,
    -10.706,
    0.473,
    0.31,
    PI,
    (g, w, h) => {
      g.fillStyle = "#edeae7";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#af292b";
      g.textAlign = "center";
      g.font = "bold 123px Arial";
      g.fillText("TAXI", w / 2, 0.464 * h);
      g.fillText("STAND", w / 2, 0.854 * h);
    },
    512,
  );
  b.box(257.963, 1.987, -10.725, 0.776, 1.882, 0.109, 0x231f1c, 0.146);
  b.panel(
    257.944,
    1.989,
    -10.798,
    0.741,
    1.841,
    PI + 0.146,
    (g, w, h) => {
      g.fillStyle = "#151419";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#deb138";
      g.fillRect(0, 0, w, h * 0.146);
      g.fillStyle = "#ad801c";
      for (let k = 0; k < 20; k++) {
        g.beginPath();
        g.moveTo(-100 + k * 38, 0);
        g.lineTo(k * 38, h * 0.146);
        g.lineTo(14 + k * 38, h * 0.146);
        g.lineTo(-86 + k * 38, 0);
        g.fill();
      }
      g.fillStyle = "#fbc644";
      g.font = "bold 180px Arial";
      g.fillText("E3", 42, 0.369 * h);
      g.fillStyle = "#eee";
      g.font = "bold 51px Arial";
      g.fillText("Engineering 3", 44, 0.467 * h, w * 0.91);
    },
    448,
  );
  b.sign(267.75, 8.677, 40.76, 0.398, 0.177, PI, "EXIT", "#f4f1de", "#a12626");
  b.sign(
    293.066,
    8.674,
    39.782,
    0.399,
    0.179,
    -PI / 2,
    "EXIT",
    "#f4f1de",
    "#a12626",
  );
  b.sign(
    257.889,
    8.694,
    14.954,
    0.395,
    0.18,
    PI / 2,
    "EXIT",
    "#f4f1de",
    "#a12626",
  );
}

// The south end of the canopy faces two steps in the brick frontage.
// Follow the fall of the pavement toward Pollock.
function shopApron(b: Build) {
  drape(
    b,
    [
      [321.381, 63.759],
      [325.753, 70.116],
      [330.541, 77.664],
      [332.368, 80.582],
      [331.817, 80.887],
      [327.527, 80.983],
      [325.472, 80.932],
      [325.47, 68.015],
      [321.372, 68.012],
    ],
    0.033,
    t.path,
  );
  drape(
    b,
    [
      [331.838, 89.95],
      [331.84, 85.853],
      [333.493, 84.765],
      [335.462, 84.05],
      [336.576, 87.578],
      [335.684, 90.271],
      [334.44, 90.293],
    ],
    0.033,
    t.path,
  );
  drape(
    b,
    [
      [327.824, 80.176],
      [331.615, 79.982],
      [331.734, 81.253],
      [327.791, 81.216],
    ],
    0.043,
    t.grass,
  );
  const kerb = [
    [327.813, 80.133],
    [331.584, 79.975],
    [331.728, 81.178],
  ];
  for (let i = 1; i < kerb.length; i++) {
    const [x, z] = kerb[i - 1],
      [u, v] = kerb[i];
    b.tube(
      [x, eastGrade(x, z)! + 0.055, z],
      [u, eastGrade(u, v)! + 0.055, v],
      0.095,
      0x96918a,
    );
  }
  const low = b.walls.between(-0.69, 1.916);
  low.add([328.03, 80.608], [331.322, 80.623], 0.424, false);
  low.add([317.746, 57.161], [319.261, 57.215], 0.146, false);
  b.contact(318.433, 57.213, 2.35, 0.839, 1.146);
  // Black steel posts with bright yellow sleeves on the blind corner.
  for (const [x, z, cap] of [
    [332.088, 80.655, 0.222],
    [332.457, 81.282, 0.89],
    [332.374, 82.041, 0.336],
  ]) {
    const y = eastGrade(x, z)! + 0.021;
    b.pole(x, y + 0.472, z, 0.144, 0.956, 0x2d3130);
    b.pole(x, y + 0.948 - cap / 2, z, 0.152, cap, 0xe5b22b);
    b.pole(x, y + 0.953, z, 0.161, 0.033, 0xc89e32);
    b.contact(x, z, 0.588, 0.58, y + 0.031);
    low.add([x, z], [x, z], 0.087, false);
  }
  // Galvanized gate and the pair of short guard posts in front of the three bike hoops.
  for (const [x, z] of [
    [318.057, 61.171],
    [320.209, 61.211],
    [321.792, 64.126],
    [325.728, 67.737],
  ]) {
    const y = eastGrade(x, z)! + 0.031;
    b.pole(x, y + 0.469, z, 0.119, 0.941, 0x929492);
    low.add([x, z], [x, z], 0.068, false);
  }
  for (const y of [0.16, 1.08]) {
    b.tube(
      [321.792, 1.093 + y, 64.126],
      [321.881, 1.065 + y, 67.506],
      0.046,
      0x939692,
    );
  }
  for (let i = 0; i < 4; i++) {
    b.tube(
      [321.792 + i * 0.022, 1.244 - i * 0.01, 64.126 + i * 0.845],
      [321.814 + i * 0.022, 2.16 - i * 0.01, 64.971 + i * 0.845],
      0.039,
      0x929595,
    );
  }
  low.add([321.792, 64.126], [321.881, 67.506], 0.043, false);
}

// Small contact shadows under the raised beds and the isolated machines.
// These share a single texture and instance batch with the street furniture.
function machineShadows(b: Build) {
  for (const [x, z, w, d] of [
    [219.422, 26.421, 5.599, 4.327],
    [228.083, 26.52, 5.218, 4.392],
    [233.394, 26.682, 4.783, 4.863],
    [240.831, 26.361, 4.174, 3.765],
    [232.163, 36.876, 4.728, 5.811],
    [240.501, 42.102, 4.516, 4.631],
    [246.791, 41.936, 4.657, 3.255],
    [221.021, 46.752, 3.855, 4.816],
    [238.237, 46.067, 4.665, 3.72],
    [249.722, 45.969, 4.96, 4.011],
    [236.731, 33.876, 2.671, 2.413],
    [240.657, 33.876, 2.612, 2.414],
    [244.339, 33.876, 2.611, 2.434],
    [314.953, 69.06, 2.465, 2.849],
    [320.184, 72.518, 2.833, 2.664],
    [306.933, 48.723, 5.65, 2.961],
    [265.494, 62.414, 3.714, 25.886],
    [270.462, 61.726, 4.822, 20.496],
  ])
    b.contact(x, z, w, d, 1.159);
}

function shopPassage(b: Build) {
  const faces: number[][] = [];
  for (const [x, z] of [
    [260.581, 23.606],
    [260.918, 64.584],
  ]) {
    faces.push([x, 3.799, z + 0.056, 0, 0.425, 0.425]);
    faces.push([x, 3.799, z - 0.056, PI, 0.425, 0.425]);
  }
  repeatPanel(b, faces, paintClock, 160).userData.range = 61;
  b.sign(
    259.788,
    3.632,
    38.252,
    0.373,
    0.144,
    0,
    "MACHINE SHOP",
    "#d1cec1",
    "#282828",
  );
  b.sign(
    259.788,
    3.632,
    38.184,
    0.373,
    0.144,
    PI,
    "MACHINE SHOP",
    "#d1cec1",
    "#282828",
  );
  b.sign(
    259.632,
    2.778,
    87.493,
    0.47,
    0.133,
    PI / 2,
    "IRON WARRIOR",
    "#292621",
    "#ddd7c3",
  );
}

function paintClock(g: CanvasRenderingContext2D, w: number, h: number) {
  g.translate(w / 2, h / 2);
  g.beginPath();
  g.arc(0, 0, w / 2, 0, 2 * PI);
  g.fillStyle = "#27282a";
  g.fill();
  g.beginPath();
  g.arc(0, 0, w * 0.451, 0, 2 * PI);
  g.fillStyle = "#dfdccf";
  g.fill();
  g.fillStyle = "#27282a";
  g.font = "bold 19px Arial";
  g.textBaseline = "middle";
  g.textAlign = "center";
  for (let i = 1; i <= 12; i++) {
    const angle = (i * PI) / 6;
    g.fillText(
      String(i),
      w * 0.35 * Math.sin(angle),
      -h * 0.35 * Math.cos(angle),
    );
  }
  g.rotate(-1.086);
  g.fillRect(-3, -w * 0.241, 6, w * 0.273);
  g.rotate(2.133);
  g.fillRect(-2, -w * 0.325, 4, w * 0.358);
  g.fillStyle = "#99483b";
  g.fillRect(-1, -w * 0.413, 2, w * 0.455);
}
