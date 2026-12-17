import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import { cafe, passage } from "./health-levels.ts";
import {
  partitions,
  office,
  sign,
  rect,
  plate,
  fountain,
} from "./health-detail.ts";
import { hallmanGroup } from "./hallman-interior.ts";
import {
  southDoors,
  westWing,
  eastWing,
  lowerK,
  lowerL,
  porchK,
  spine,
  bmhJoins,
  stairK,
  stairL,
  auditorium,
} from "./hallman-south-floor.ts";
import { southRooms, gym } from "./hallman-south-rooms.ts";
import { sunLife } from "./sun-life.ts";

const S = 0,
  N = PI,
  E = PI / 2,
  W = -E;

function slab(b: Build) {
  const { x0, x1, back } = auditorium;
  plate(
    b,
    westWing,
    cafe,
    [rect(-31.923, -30.792, 30.114, 33.739)],
    0.259,
    t.terrazzo,
  );
  plate(
    b,
    eastWing,
    cafe,
    [rect(x0, x1, back, 22.341), rect(-9.968, -5.414, 24.174, 25.537)],
    0.259,
    t.terrazzo,
  );
  plate(b, spine, cafe, [], 0.259, t.terrazzo);
  // The two lower rooms are independent. At the west entrance narrow
  // clerestories overlook the porch below the meeting-room windows.
  for (const p of [lowerK, lowerL])
    plate(b, p, passage, [], 0.181, t.slateTile);
  plate(b, porchK, passage, [], 0.185, t.court);
  for (const f of [stairK, stairL]) {
    staircase(b, f);
    stairEdges(b.walls, f, false);
  }
  // Ground-floor boundaries at the corners turn through both former
  // curtain walls. Leave the exact joins with EXP and Matthews clear.
  const upper = partitions(b, southDoors, cafe, 3.467);
  for (const [outline, pier] of [
    [westWing, [-36.851, -0.477]],
    [eastWing, [-21.769, 27.627]],
  ]) {
    for (let j = 0; j < outline.length; j++) {
      const a = outline[j],
        c = outline[(j + 1) % outline.length];
      if (
        (a as [number, number])[0] === pier[0] &&
        (a as [number, number])[1] === pier[1]
      )
        continue;
      if (bmhJoins.some(([p]) => a === p)) continue;
      upper.line(a as number[], c as number[], null);
    }
  }
  upper.x(-21.769, 1.445, 25.545, null);
  for (const v of [25.545, 27.627]) upper.z(v, -25.398, -21.769, null);
  upper.x(-29.446, 25.545, 27.627, "glass");
  const curb = b.walls.between(passage - 0.231, 0.031);
  curb.add([-25.398, -0.416], [-25.398, 26.921], 0.131);
  curb.add([-30.574, 26.921], [-25.398, 26.921], 0.144);
  curb.add([-27.368, 31.388], [-25.398, 31.388], 0.119);
  curb.add([-25.398, 31.388], [-25.398, 38.272], 0.122);
  curb.add([-30.574, 36.807], [-25.398, 36.807], 0.148);
  // Carry the west and south walls down to the exposed basement.
  // The bank is below eye height on the PAC side of Stair K.
  curb.add([-41.113, 11.624], [-41.113, 29.566], 0.129);
  curb.add([-41.113, 29.566], [-32.089, 29.566], 0.128);
  curb.add([-32.089, 29.566], [-32.089, 35.209], 0.126);
  curb.add([-32.089, 35.209], [-30.574, 35.209], 0.128);
  curb.add([-26.907, 36.766], [-25.398, 38.272], 0.139);
  curb.add([-30.574, 35.201], [-30.574, 36.807], 0.136);
  curb.add([-21.769, 1.445], [-21.769, 27.627], 0.126);
  curb.add([-21.769, 1.445], [-19.086, 1.445], 0.123);
  // Blocks the edge of the stage opposite Stair L.
  curb.add([-0.467, 18.031], [-0.467, 22.485], 0.119);
  curb.add([-0.467, 22.485], [-7.229, 22.485], 0.119);
  curb.add([-7.229, 22.485], [-7.229, 24.11], 0.119);
  curb.add([-7.229, 24.11], [-4.411, 24.11], 0.119);
  curb.add([-4.411, 24.11], [-4.411, 27.627], 0.119);
  curb.add([-4.411, 27.627], [-21.769, 27.627], 0.119);
  // The expansion door is above a short cross-wall at the end of
  // the building. Walkers underneath the bridge should see no curb.
  const south = b.walls.between(passage - 0.328, -0.115);
  south.add([-19.086, 1.445], [-19.086, -0.248], 0.077);
}

function westHall(b: Build) {
  const q = partitions(b, southDoors, cafe, 4.316);
  q.x(-60.563, -1.984, 11.626, 0xb4b7b0, 0.112);
  q.x(-61.285, -3.27, -1.984);
  q.x(-59.68, -3.384, -1.984);
  q.z(-1.984, -59.68, -49.063);
  for (const x of [-57.094, -53.729, -50.013])
    office(b, x, cafe, -1.903, S, "1602B", 1.779);
  q.x(-41.494, -1.984, 1.316, "glass");
  q.z(1.303, -41.494, -38.945);
  q.x(-38.946, -1.975, 1.315, "glass");
  q.x(-38.946, 1.435, 5.503);
  q.x(-41.089, 5.51, 11.61, "glass");
  q.z(5.512, -41.089, -33.088);
  office(b, -40.592, cafe, 5.627, S, "1602C", 0.936);
  q.z(5.512, -33.088, -31.391);
  q.z(15.08, -41.099, -31.391);
  q.z(19.918, -41.113, -31.391);
  q.x(-31.391, 5.504, 29.566);
  q.z(3.419, -34.031, -31.338);
  q.x(-34.019, -0.406, 3.428);
  q.x(-31.243, -0.335, 3.426);
  q.z(3.41, -31.228, -29.814);
  q.x(-29.804, 3.404, 5.518);
  q.z(5.526, -29.792, -25.398);
  q.x(-29.462, 5.518, 25.556);
  for (const v of [9.887, 13.036, 15.566, 18.028, 21.494])
    q.z(v, -29.468, -25.433);
  office(b, -31.168, cafe, 1.136, E, "1662", 0.921);
  office(b, -29.719, cafe, 4.392, E, "1663", 0.943);
  for (const [name, v] of [
    [1665, 8.484],
    [1607, 12.492],
    [1608, 13.598],
    [1609, 17.441],
    [1611, 18.741],
    [1612, 22.025],
  ]) {
    office(b, -29.554, cafe, v, W, String(name), 0.978);
  }
  office(b, -31.313, cafe, 18.849, E, "1610", 1.786);
  office(b, -31.313, cafe, 24.297, E, "1613", 1.765);
  q.x(-29.438, 27.619, 36.724);
  q.z(30.144, -29.435, -25.441);
  q.z(32.715, -29.437, -25.432);
  for (const [name, v] of [
    [1614, 29.449],
    [1615, 30.889],
    [1616, 33.246],
  ])
    office(b, -29.533, cafe, v, W, String(name), 0.989);
  q.z(29.579, -32.089, -30.754);
  q.x(-30.739, 29.583, 33.741);
  q.x(-31.91, 29.565, 33.768);
  for (const [u, v, a, name] of [
    [-38.858, 0.798, E, "1661"],
    [-44.987, -1.824, S, "1602"],
    [-40.954, -1.827, S, "1661"],
    [-31.258, 10.808, E, "1606"],
    [-29.583, 26.613, W, "1653"],
  ] satisfies [number, number, number, string][])
    sign(b, u, cafe + 2.758, v, a, name, 0.974);
  // Orientation plaques face the long sightline down 1651.
  sign(b, -30.426, 2.622, 29.428, N, "Stair K     ↓", 1.165);
  sign(b, -29.351, 2.763, 26.606, E, "Manulife   •   EXP", 1.711);
  for (let k = 0; k < 6; k++)
    panel(b, -30.415, 3.183, 5.234 + k * 4.362, 0.386, 1.686);
  for (const v of [1.021, 3.913]) panel(b, -36.641, 3.193, v, 2.108, 0.406);
}

function eastHall(b: Build) {
  const q = partitions(b, southDoors, cafe, 4.14);
  // An open-air court articulates the two flat-roofed pavilions.
  q.x(-16.455, 2.623, 6.094, "glass");
  q.x(-16.455, 7.91, 12.68, "glass");
  q.z(2.625, -19.063, -16.417, null);
  q.z(2.625, -16.417, -11.412);
  q.x(-11.407, -4.044, 2.628);
  q.x(-11.407, 4.121, 6.741);
  q.z(4.126, -12.184, -11.405);
  q.z(12.686, -21.678, -11.405);
  q.x(-11.404, 12.689, 25.545);
  q.z(16.073, -21.678, -11.412);
  q.z(17.941, -14.592, -11.402);
  q.x(-14.589, 17.944, 23.771);
  for (const v of [20.916, 23.735]) q.z(v, -14.579, -11.421);
  for (const u of [-18.882, -16.164, -13.408]) q.x(u, 12.695, 16.107);
  q.z(25.545, -21.744, -11.406);
  q.z(22.238, -21.723, -16.058);
  q.x(-17.448, 22.247, 25.541);
  office(b, -13.992, cafe, 16.177, S, "1632", 0.959);
  office(b, -14.105, cafe, 25.644, S, "1618", 0.994);
  office(b, -20.147, cafe, 25.644, S, "1617", 0.991);
  office(b, -12.268, cafe, 25.643, S, "1619", 0.875);
  q.x(-9.479, -0.788, 5.896);
  q.z(5.903, -9.477, 24.623);
  q.x(24.601, -1.285, 5.912);
  q.z(5.957, 24.602, 27.016, "glass");
  q.z(8.01, 0.747, 29.236);
  q.x(0.762, 8.019, 11.914);
  for (const u of [
    4.091, 7.524, 10.538, 13.565, 16.603, 19.716, 22.702, 25.981,
  ])
    q.x(u, 8.022, 11.387);
  q.z(11.896, 0.745, 7.54);
  q.x(7.537, 11.901, 18.031, null);
  q.x(-0.474, 9.426, 12.012);
  for (const [name, u] of [
    [1624, 1.324],
    [1625, 6.981],
    [1626, 8.544],
    [1627, 12.986],
    [1628, 14.12],
    [1629, 19.163],
    [1630, 20.268],
    [1631, 25.406],
    [1632, 26.544],
  ])
    office(b, u, cafe, 7.916, N, String(name), 0.971);
  for (const u of [
    -8.472, -4.883, 0.161, 5.522, 10.824, 16.259, 21.512, 24.574,
  ]) {
    b.box(u, 1.723, 5.891, 0.611, 3.355, 0.343, 0x969792);
    b.walls.between(cafe - 0.143, 3.311).rect(u, 5.891, 0.614, 0.344);
  }
  for (const u of [-5.636, 2.392, 9.191, 16.733, 24.108])
    panel(b, u, 3.148, 6.974, 2.192, 0.423);
  for (let j = 0; j < 7; j++)
    panel(b, -10.471, 3.154, -1.607 + 4.374 * j, 0.371, 1.811);
  for (let j = 0; j < 5; j++)
    panel(b, -24.423 + 4.523 * j, 3.044, 26.517, 1.826, 0.373);
  sign(b, -13.498, 2.785, 2.729, S, "1633", 1.026);
  sign(b, 25.693, 2.833, 6.111, S, "Matthews Hall", 1.412);
  sign(b, 25.693, 2.833, 5.793, N, "Hallman South", 1.493);
  sign(b, -16.237, 2.713, 4.242, E, "1646", 0.812);
  fountain(b, -11.303, cafe, 17.598, E);
}
function panel(
  b: Build,
  u: number,
  y: number,
  v: number,
  w: number,
  d: number,
) {
  b.box(u, y + 0.03, v, w + 0.075, 0.068, d + 0.08, 0xa5a5a3);
  b.box(u, y - 0.017, v, w, 0.043, d, 0xf4ebd8, 0, 0, 0, t.daylight);
}

function below(b: Build) {
  const q = partitions(b, southDoors, passage, cafe - 0.259);
  q.z(28.855, -30.574, -27.371, "glass");
  q.x(-27.368, 28.855, 31.388, "glass");
  q.x(-30.574, 26.921, 29.977, null);
  q.z(31.388, -30.547, -27.322);
  q.x(-30.576, 31.392, 35.167);
  q.z(29.791, -32.102, -30.557);
  q.x(-32.108, 29.791, 35.173);
  q.z(35.201, -32.096, -30.534);

  office(b, -29.435, passage, 31.284, N, "0603");
  sign(b, -29.266, passage + 2.514, 28.721, N, "0602   •   LHI", 1.152);
  panel(b, -28.382, -0.276, 30.179, 0.931, 0.246);
  q.z(12.819, -21.699, -9.606);
  q.x(-9.649, 22.342, 24.085);
  q.z(24.086, -9.598, -7.302);
  q.z(25.617, -9.496, -4.407);
  q.x(-4.404, 24.094, 25.62);
  q.x(-18.524, 16.093, 22.624);
  q.x(-18.524, 24.012, 27.595);
  q.z(22.624, -21.71, -18.53);
  q.z(19.426, -21.705, -18.535);
  q.z(16.094, -21.675, -18.51);
  q.z(24.015, -18.506, -11.624);
  q.x(-11.62, 24.024, 27.612);
  q.x(-12.653, 16.226, 19.917);
  q.z(20.012, -12.654, -9.561);
  q.z(17.514, -16.853, -12.639);
  q.z(21.168, -16.954, -13.634);
  q.x(-16.975, 17.606, 21.306);
  q.x(-13.668, 17.594, 21.182);
  q.x(-9.427, 25.645, 27.612);
  q.z(27.614, -21.69, -9.431, null);
  for (const u of [-15.995, -13.914]) q.x(u, 24.023, 27.612);
  for (const [label, u, v, a] of [
    ["0611", -18.457, 25.12, E],
    ["0612", -18.443, 20.797, E],
    ["0613", -18.442, 18.293, E],
    ["0610", -17.572, 23.941, N],
    ["0609", -14.656, 23.946, N],
    ["0618", -11.743, 20.106, S],
    ["0607", -11.535, 25.85, E],
    ["0620", -9.692, 23.278, W],
  ] satisfies [string, number, number, number][])
    office(b, u, passage, v, a, label, 0.927);
  sign(b, -16.349, passage + 2.041, 21.294, S, "0608", 1.008);
  sign(b, -8.734, cafe + 2.537, 22.579, S, "1620  •  Lift", 1.059);
  for (const [x, z, a, w] of [
    [-14.7, 21.306, S, 1.414],
    [-10.396, 20.129, S, 1.11],
    [-18.411, 21.789, E, 0.771],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a);
    b.box(x, passage + 1.423, z, w, 0.763, 0.051, 0x916b46, a);
    for (let i = -1; i < 2; i++)
      b.box(
        x + 0.243 * c * i + 0.034 * s,
        passage + 1.421,
        z - 0.243 * s * i + 0.034 * c,
        0.182,
        0.326,
        0.019,
        i ? 0xb7c9c9 : 0xe7dcaa,
        a,
      );
  }
  for (const u of [-17.529, -14.526, -10.238])
    panel(b, u, -0.271, 22.751, 1.684, 0.327);
  panel(b, -17.726, -0.266, 17.48, 0.343, 1.298);
}

export function hallmanSouth(b: Build) {
  hallmanGroup(b, "Hallman South", [-21.535, 1.34, 10.557], 76, (q) => {
    slab(q);
    westHall(q);
    eastHall(q);
    below(q);
  });
  hallmanGroup(b, "Manulife Wellness Centre", [-52.862, 1.629, 5.144], 47, gym);
  hallmanGroup(
    b,
    "Sun Life Auditorium",
    [-5.05, 0.174, 15.387],
    36,
    sunLife,
    -3.8,
    6.259,
  );
  hallmanGroup(
    b,
    "Fireplace Lounge and 1633",
    [-11.931, 1.589, 4.265],
    41,
    southRooms,
  );
}
