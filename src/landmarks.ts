import type { Build } from "./build.ts";
import { flock, patio, patioSteps } from "./student-floor.ts";
import { studentLink } from "./student-link.ts";
import { courtPoint } from "./pac.ts";
import { PI, textures as t } from "./build.ts";
const graphite = 0x2e383e,
  silver = 0xbac2c3,
  white = 0xe3e1d8;

export function slc(b: Build) {
  b.floor(patio, flock, t.pavers);
  const edge = b.walls.between(-1.404, 1.367);
  const wall = (a: number[], c: number[]) => {
    edge.add(a, c, 0.089);
    b.line(a, c, -0.496, 0.168, 1.208, 0xb7ac99);
    b.line(a, c, 0.083, 0.21, 0.076, 0x736e64);
  };
  wall([-51.346, -73.884], [-26.289, -74.126]);
  wall([-26.289, -74.126], [-26.606, -91.349]);
  wall([-26.614, -96.181], [-26.739, -99.706]);
  wall([-26.739, -99.706], [-29.022, -99.652]);
  for (const z of [-91.349, -96.181]) {
    wall([-28.789, z], [-26.626, z]);
    const inside = z + Math.sign(-93.765 - z) * 0.186;
    b.tube(
      [-28.764, flock + 0.956, inside],
      [-26.586, 0.964, inside],
      0.062,
      graphite,
    );
    b.box(-28.736, flock + 0.476, inside, 0.059, 0.962, 0.059, graphite);
    b.box(-26.586, 0.488, inside, 0.063, 1.017, 0.061, graphite);
  }
  const { run, steps, width } = patioSteps;
  for (let i = 0; i < steps; i++) {
    const h = patioSteps.surface((run * (i + 1)) / steps);
    const [x, z] = patioSteps.at((run * (i + 0.5)) / steps, 0);
    b.box(
      x,
      (h + flock) / 2 - 0.028,
      z,
      run / steps,
      h - flock + 0.056,
      width,
      0x918778,
    );
    b.box(
      x - run / (2 * steps) + 0.031,
      h + 0.006,
      z,
      0.044,
      0.009,
      width,
      0xded6bc,
    );
  }
  b.floor(
    [
      [-26.626, -96.181],
      [-24.969, -96.181],
      [-24.969, -91.349],
      [-26.626, -91.349],
    ],
    0,
    t.pavers,
  );
  for (const [x, z] of [
    [-64.05, -149.12],
    [-60.6, -152.59],
    [-57.26, -156.06],
    [-49.54, -160.17],
    [-45.03, -163.38],
    [-64.04, -158.02],
    [-61.24, -161.74],
    [-57.77, -165.46],
    [-54.51, -168.98],
    [-44.43, -76.44],
    [-41.45, -77.86],
    [-38.13, -78.01],
    [-34.03, -78.53],
    [-29.09, -82.63],
    [-29.09, -85.99],
    [-29.11, -89.11],
    [-40.66, -83.62],
  ]) {
    edge.add([x, z], [x, z], 1.06, false);
    b.contact(x, z, 3.65, 3.71, z > -100 ? flock + 0.011 : 0.041);
  }
  b.floor(
    [
      [-27, -106.6],
      [-27, -99.73],
      [-26.702, -99.73],
      [-26.702, -98.6],
      [-17.9, -98.6],
      [-11.47, -103.77],
      [-11.86, -108],
      [-16.09, -108],
      [-16.56, -143.57],
      [-19.87, -143.46],
      [-19.69, -106.6],
    ],
    0.036,
    t.pavers,
  );
  b.floor(
    [
      [-20.06, -141.6],
      [-13.6, -141.6],
      [-14.34, -176.93],
      [-17.33, -211.45],
      [-22.37, -211.21],
      [-19.08, -175.82],
    ],
    0.034,
    t.pavers,
  );
  // The strength room extends below the lawn. End the level plaza at
  // the grass bank and leave an inset for the sloping walk into 1809.
  b.floor(
    [
      courtPoint(55.3, -19.95),
      [-41.24, -181.13],
      [-39.99, -159.78],
      [-50.53, -153.39],
      [-54.52, -156.13],
      [-63.06, -144.96],
      courtPoint(67.12, 21.36),
      courtPoint(55.3, 21.36),
    ],
    0.032,
    t.pavers,
  );
  b.floor(
    [
      courtPoint(54.104, 24.458),
      courtPoint(67.12, 24.458),
      courtPoint(67.12, 25.109),
      [-66.55, -143],
      [-70.74, -138.48],
      courtPoint(55.262, 31.134),
      courtPoint(54.104, 31.134),
    ],
    0.032,
    t.pavers,
  );
  for (let j = 0; j < 8; j++)
    b.walls.below(4.36).add(
      [-16.99, -106.9 - j * 4.94],
      [-16.99, -106.9 - j * 4.94],
      0.264,
    );
  for (const x of [-12.74, -3.26])
    for (const z of [-133.17, -128.09, -123.01, -117.93, -112.85])
      b.walls.below(4.5).rect(x, z, 0.114, 0.114);
  studentLink(b);
  b.panel(-21.512, 7.56, -212.36, 3.37, 7.79, PI / 2, (g, w, h) => {
    g.fillStyle = "#17181b";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.fillStyle = "#ffcf0a";
    g.fillRect(0.13 * w, h * 0.044, w * 0.74, h * 0.033);
    g.font = "bold 100px Arial";
    g.fillText("WATERLOO", w * 0.5, h * 0.775, w * 0.84);
    g.fillStyle = "#fff";
    g.font = "bold 75px Arial";
    g.fillText("GO BLACK", w * 0.5, h * 0.21, w * 0.84);
    g.fillText("GO GOLD", w * 0.5, h * 0.49, w * 0.84);
    g.fillRect(w * 0.33, h * 0.825, w * 0.34, h * 0.015);
  });
}
