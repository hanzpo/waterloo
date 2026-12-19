import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { groundShade } from "./ground-shade.ts";
import { plazaSlab } from "./plaza-paving.ts";
import { drape, roadLine } from "./paving.ts";
import { engineeringFaculty } from "./engineering-faculty.ts";
import { engineeringOutreach } from "./engineering-outreach.ts";
import { engineeringGround } from "./engineering-ground.ts";
import { engineeringIdeas } from "./engineering-ideas.ts";
import { engineeringConrad } from "./engineering-conrad.ts";
import { engineeringUpper } from "./engineering-upper.ts";
import { engineeringTheatres } from "./engineering-theatres.ts";
import { engineeringDatum } from "./east-grade.ts";
import * as T from "three";
import { station, rotation, levels } from "./engineering-floor.ts";
import { outlets } from "./directory.ts";
import { textures } from "./build.ts";

export function pearlSullivan(b: Build, data: Campus) {
  engineeringCourts(b.raised(engineeringDatum), data);
  const [ground, second] = levels;
  const [x, z] = station(519, 924);
  const store = outlets.PSE[0];
  b.actions.push({
    x,
    z,
    y: ground,
    name: "Order at " + store.name,
    store,
    building: "PSE",
    face: Math.PI / 2 + rotation,
  });
  for (const [u, v, y, name] of [
    [572, 311, ground, "Study in the atrium"],
    [552, 707, ground, "Study in the atrium"],
    [488, 887, second, "Study in the Event Space"],
    [820, 655, second, "Study at Conrad"],
  ] satisfies [number, number, number, string][]) {
    const [x, z] = station(u, v);
    b.actions.push({ x, z, y, building: "PSE", name });
  }
  engineeringGround(b);
  engineeringOutreach(b);
  engineeringFaculty(b);
  engineeringIdeas(b);
  engineeringConrad(b);
  engineeringTheatres(b);
  engineeringUpper(b);
  function panel(
    u: number,
    v: number,
    y: number,
    ang: number,
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
    res = 512,
  ) {
    const [x, z] = station(u, v);
    const mesh = b.panel(x, y, z, w, h, rotation + ang, draw, res);
    (mesh.material as T.Material).side = T.FrontSide;
    return mesh;
  }
  panel(
    530,
    965.39,
    engineeringDatum + 2.897,
    0,
    2.548,
    0.334,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#412354";
      g.fillRect(0, 0, w, h);
      g.font = "bold 36px Arial";
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.fillText("Engineering C&D", w * 0.5, h * 0.69, w * 0.94);
    },
  );
  panel(
    797.29,
    556.61,
    second + 1.788,
    0,
    2.631,
    1.502,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#171721";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#2c3144";
      g.fillRect(6, 6, w / 2 - 9, h / 2 - 9);
      g.fillStyle = "#542677";
      g.fillRect(w / 2 + 4, h / 2 + 4, w / 2 - 9, h / 2 - 10);
      g.fillStyle = "#e5e5eb";
      g.fillRect(w / 2 + 4, 6, w / 2 - 10, h / 2 - 9);
      g.fillStyle = "#252637";
      g.font = "bold 32px Arial";
      g.fillText("WATERLOO", w * 0.532, 53);
      g.fillStyle = "#734c88";
      g.fillRect(w * 0.535, 66, 187, 6);
      g.fillStyle = "#373344";
      g.font = "24px Arial";
      g.fillText("Engineering", w * 0.532, 107);
      g.fillText("E7   /   Second floor", w * 0.532, 232);
      g.fillStyle = "#e7e8f8";
      g.textAlign = "center";
      g.font = "bold 32px Arial";
      for (const [i, s] of [
        "Conrad School",
        "of Entrepreneurship",
        "and Business",
      ].entries())
        g.fillText(s, w * 0.25, h * 0.69 + i * 35);
      g.font = "bold 45px Arial";
      g.fillText("Conrad", w * 0.25, h * 0.259);
      g.fillText("MBET", w * 0.75, h * 0.778);
    },
    1024,
  );
}
// Exterior walks follow the expansion joints, inset beds and two parallel
// paver strips in the aerial. Keep the road open between E7 and E6.
function engineeringCourts(b: Build, data: Campus) {
  const world = b.raised(-engineeringDatum);
  const rect = (
    u: number,
    r: number,
    v: number,
    s: number,
    h: number,
    finish: T.MeshStandardMaterial,
  ) => {
    const p = [station(u, v), station(r, v), station(r, s), station(u, s)];
    if (s < 1400) return b.floor(p, h, finish);
    // The broad walk ends at the surveyed bank, where the concrete
    // continues uphill. Carry just the inlay strips and bed up the slope.
    if (finish === textures.path) drape(world, p, h, finish);
    else plazaSlab(world, p, h, finish);
  };
  const filler = new T.MeshStandardMaterial({
    color: 0x928575,
    roughness: 0.93,
  });
  const joint = (u: number, v: number, a: number, c: number, h = 0.038) => {
    const A = station(u, v),
      B = station(a, c);
    if (c < 1400) return b.line(A, B, h, 0.024, 0.004, 0x928575);
    // Follow the paving across the bank even for the 24 mm expansion joints.
    const dx = B[0] - A[0],
      dz = B[1] - A[1];
    const d = 0.012 / Math.hypot(dx, dz);
    const offset = ([x, z]: number[], s: number): [number, number] => [
      x + s * dz * d,
      z - s * dx * d,
    ];
    plazaSlab(
      world,
      [offset(A, 1), offset(B, 1), offset(B, -1), offset(A, -1)],
      h,
      filler,
    );
  };
  rect(435, 1008, -283, 6, 0.032, textures.path);
  rect(436, 601, 6, 102, 0.033, textures.path);
  rect(1008, 1032, -283, 1254, 0.033, textures.court);
  rect(50, 1008, 1254, 1494, 0.034, textures.path);
  rect(50, 436, 1153, 1254, 0.035, textures.path);
  rect(436, 601, 1007, 1254, 0.035, textures.path);
  for (const [u, r] of [
    [435, 473],
    [568, 602],
  ]) {
    rect(u, r, 1007, 1489, 0.046, textures.pavers);
    for (const a of [u, r]) joint(a, 1007, a, 1490, 0.051);
  }
  for (const v of [-260, -207, -149, -89, -26]) joint(438, v, 1008, v);
  for (const u of [462, 522, 582, 642, 702, 762, 822, 882, 942, 1002])
    joint(u, -261, u, -4);
  for (const v of [1083, 1140, 1197, 1254]) joint(436, v, 600, v, 0.049);
  for (const v of [1308, 1366, 1425, 1482]) joint(60, v, 1007, v);
  for (const u of [
    126, 185, 243, 303, 361, 412, 466, 526, 585, 653, 719, 785, 851, 917, 983,
  ])
    joint(u, 1255, u, 1485);
  for (const [u, r, v, s] of [
    [616, 940, -64, -37],
    [283, 383, 1183, 1231],
    [716, 843, 1443, 1499],
  ]) {
    rect(u, r, v, s, 0.063, textures.grass);
    for (const [a, d] of [
      [station(u, v), station(r, v)],
      [station(r, v), station(r, s)],
      [station(r, s), station(u, s)],
      [station(u, s), station(u, v)],
    ] satisfies [number, number][][])
      if (v > 1400) roadLine(world, a, d, 0.102, 0.183, 0.203, 0xc4bbaa);
      else b.line(a, d, 0.102, 0.183, 0.203, 0xc4bbaa);
  }
  for (const [u, v, k, s, a] of [
    [654, -50, 0, 0.289, 0.431],
    [731, -50, 0, 0.391, 1.44],
    [818, -52, 0, 0.527, -0.781],
    [913, -49, 0, 0.343, 0.452],
    [307, 1204, 0, 0.537, -0.451],
    [349, 1207, 2, 0.606, 2.042],
    [154, 1472, 2, 0.555, -0.317],
    [244, 1474, 0, 0.414, 2.197],
    [337, 1471, 0, 0.594, 0.04],
    [433, 1468, 0, 0.522, 0.729],
    [635, 1462, 0, 0.333, 0.551],
    [753, 1464, 2, 0.719, -0.437],
    [812, 1469, 0, 0.663, 0.147],
  ]) {
    const [x, z] = station(u, v);
    data.trees.push([x, z, k, s, a]);
    if (v > 1400)
      groundShade(world, x, z, s * 4.56, s * 3.742, 0.079, plazaSlab);
    else b.contact(x, z, s * 4.56, s * 3.742, 0.079);
  }
  for (const v of [-241, -231])
    b.walls.below(3.2).add(station(607, v), station(900, v), 0.21, false);
}
