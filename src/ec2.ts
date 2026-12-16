import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { textures } from "./build.ts";
import { eastGrade } from "./east-grade.ts";
import { drape } from "./paving.ts";
import { roomPlates } from "./room-plates.ts";
import { ec2Doors, ec2Frame, ec2Levels, ec2Walls } from "./ec2-floor.ts";
import { portals } from "./ec2-plan.ts";

function address(b: Build) {
  const [[u, v, out]] = portals;
  const a = ec2Frame.angle + out;
  const [x, z] = ec2Frame.point(u, v);
  b.panel(
    x + Math.sin(a) * 0.226,
    6.879,
    z + Math.cos(a) * 0.226,
    2.21,
    1.214,
    a,
    (g, w, h) => {
      g.fillStyle = "#151515";
      g.textAlign = "center";
      g.font = "bold " + h * 0.643 + "px Georgia";
      g.fillText("185", w * 0.5, h * 0.56);
      g.font = "bold " + h * 0.176 + "px Arial";
      g.fillText("COLUMBIA ST. W.", w * 0.5, h * 0.922, w * 0.887);
    },
  );
  // The directory faces the first-floor lobby off the stair enclosure.
  const [dx, dz] = ec2Frame.point(4.501, -9.915);
  b.panel(dx, 4.779, dz, 1.044, 1.187, Math.PI + ec2Frame.angle, (g, w, h) => {
    g.fillStyle = "#202324";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f1c331";
    g.fillRect(0, 0, w * 0.051, h);
    g.font = "bold " + h * 0.107 + "px Arial";
    g.fillText("EC2", w * 0.112, h * 0.14);
    g.fillStyle = "#fbf7ee";
    g.font = "bold " + h * 0.062 + "px Arial";
    g.fillText("East Campus 2", w * 0.112, h * 0.236);
    for (const [i, title] of [
      "Lobby and Millennium",
      "Space Planning",
      "Offices",
      "Institutional Analysis",
    ].entries()) {
      const t = h * (0.311 + i * 0.168);
      g.fillStyle = "#676666";
      g.fillRect(w * 0.11, t, w * 0.811, 2);
      g.fillStyle = "#f1c331";
      g.font = "bold " + h * 0.061 + "px Arial";
      g.fillText(String(i + 1), w * 0.113, t + 0.103 * h);
      g.fillStyle = "#fbf7ee";
      g.font = h * 0.047 + "px Arial";
      g.fillText(title, w * 0.22, t + 0.098 * h, w * 0.708);
    }
  });
  const [mx, mz] = ec2Frame.point(-0.163, -8.914);
  b.sign(
    mx,
    4.791,
    mz,
    0.566,
    0.183,
    Math.PI / 2 + ec2Frame.angle,
    "Millennium",
    "#34322e",
    "#fff9ef",
  );
}

// Two four-hoop frames sit across the joints in the concrete east apron.
function bicyclePad(b: Build) {
  drape(
    b,
    [
      [391.448, -266.415],
      [393.763, -266.409],
      [393.71, -257.904],
      [391.4, -257.916],
    ],
    0.039,
    textures.path,
  );
  const steel = 0x93979a;
  for (const start of [-265.88, -261.314]) {
    for (const x of [391.914, 392.842]) {
      b.box(
        x,
        eastGrade(x, start + 1.579)! + 0.075,
        start + 1.579,
        0.083,
        0.067,
        3.261,
        steel,
      );
    }
    for (let i = 0; i < 4; i++) {
      const z = start + 1.052 * i;
      const y = eastGrade(392.378, z)! + 0.069;
      for (const side of [-1, 1]) {
        b.pole(392.378 + side * 0.464, y + 0.371, z, 0.047, 0.748, steel);
        b.pole(
          392.378 + side * 0.414,
          y + 0.784,
          z,
          0.047,
          0.143,
          steel,
          0,
          0,
          side * 0.87,
        );
      }
      b.pole(392.378, y + 0.833, z, 0.048, 0.751, steel, 0, 0, Math.PI / 2);
    }
    b.walls
      .below(eastGrade(392.378, start + 1.579)! + 1.4)
      .add([392.378, start], [392.378, start + 3.155], 0.478, false);
  }
}
function southBays(b: Build) {
  // Keep the cutouts between the bay heads clear for people on the walk.
  for (const x of [370.681, 376.198, 381.642]) {
    const z = -237.712 + (x - 370.681) * 0.01;
    const y = eastGrade(x, z);
    b.box(x, y! + 0.532, z, 0.164, 1.099, 0.134, 0x767971);
    b.box(x, y! + 1.264, z, 0.257, 0.498, 0.238, 0x323635);
    b.box(x, y! + 1.345, z + 0.124, 0.198, 0.147, 0.019, 0x8eb8bd);
    b.box(x, y! + 1.526, z, 0.268, 0.049, 0.261, 0x4f8b57);
    for (const side of [-1, 1])
      b.pole(
        x + side * 0.151,
        y! + 0.845,
        z,
        0.039,
        0.718,
        0x161819,
        0,
        0,
        -side * 0.104,
      );
    b.pole(x, y! + 0.498, z, 0.039, 0.263, 0x161819, 0, 0, Math.PI / 2);
    b.walls.below(y! + 1.55).add([x, z], [x, z], 0.15, false);
  }
  for (const [x, z, a] of [
    [388.33, -237.545, 0],
    [344.97, -268.134, -Math.PI / 2],
    [344.82, -255.127, -Math.PI / 2],
  ]) {
    const y = eastGrade(x, z);
    b.pole(x, y! + 0.53, z, 0.481, 1.13, 0xbeb8a9);
    b.box(x, y! + 3.501, z, 0.117, 5.045, 0.124, 0x4b4c4a, a);
    b.box(
      x + 0.438 * Math.sin(a),
      y! + 5.988,
      z + 0.438 * Math.cos(a),
      0.285,
      0.169,
      1.027,
      0x434647,
      a,
    );
    b.box(
      x + 0.68 * Math.sin(a),
      y! + 5.887,
      z + 0.68 * Math.cos(a),
      0.256,
      0.061,
      0.519,
      0xfffff1,
      a,
      0,
      0,
      textures.lit,
    );
    b.walls.below(y! + 6.08).add([x, z], [x, z], 0.236);
  }
}

export function eastCampusTwo(b: Build, data: Campus) {
  ec2Walls(b.walls);
  bicyclePad(b);
  southBays(b);
  // The maple crowns either side of the curved lobby and the taller trees
  // on the Laurel Trail side are separate from the terminal island planting.
  for (const [x, z, s, size, a] of [
    [391.624, -271.937, 0, 0.441, 2.36],
    [383.047, -282.137, 1, 0.452, 0.93],
    [345.038, -282.359, 2, 0.804, 1.358],
    [344.619, -263.048, 0, 0.529, 1.051],
    [344.231, -256.739, 1, 0.425, 2.214],
  ]) {
    data.trees.push([x, z, s, size, a]);
    b.contact(x, z, size * 6.23, size * 6.75, eastGrade(x, z)! + 0.047, a);
  }
  for (const y of ec2Levels) {
    const doors = ec2Doors.filter((d) => d.y === y && d.room);
    roomPlates(b, 370.485, y, -260.372, doors, 0.523, 0.18);
  }
  address(b);
}
