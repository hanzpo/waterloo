import type { World } from "./world.ts";
import type { Campus } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { site, environmentGrade as grade } from "./environment-grade.ts";
import { raisedWalk } from "./environment-ramp.ts";
import { environmentWalks } from "./environment-walks.ts";
import { seating, contact } from "./environment-greens.ts";
import { environmentTrees, campusRacks } from "./environment-planting.ts";
import { yardDetails } from "./environment-yard.ts";

const steel = 0x343736,
  bronze = 0x3e342c;
function racks(b: Build, west: boolean) {
  for (const [x, z, a] of campusRacks) {
    if (x < -91 !== west) continue;
    const { point: p } = axes(x, z, a);
    const at = (u: number, v: number, h: number): [number, number, number] => {
      const [x, z] = p(u, v);
      return [x, grade(x, z)! + h, z];
    };
    const zinc = 0x777c7c;
    for (const d of [-0.211, 0.211])
      b.tube(at(-2.01, d, 0.055), at(2.01, d, 0.055), 0.044, zinc);
    for (let j = 0; j < 6; j++) {
      const u = (j - 2.5) * 0.753;
      for (const d of [-1, 1]) {
        b.tube(at(u, d * 0.201, 0.019), at(u, d * 0.201, 0.683), 0.036, zinc);
        b.tube(at(u, d * 0.201, 0.683), at(u, d * 0.148, 0.748), 0.036, zinc);
      }
      b.tube(at(u, -0.15, 0.746), at(u, 0.15, 0.746), 0.036, zinc);
    }
    b.walls
      .between(grade(x, z)! - 0.433, grade(x, z)! + 1.043)
      .add(p(-1.923, 0.12), p(1.923, 0.12), 0.536, false).top = 1.013;
    contact(b, x, z, 5.327, 2.05, a);
  }
}
function lamp(b: Build, x: number, z: any, form: number) {
  const h = grade(x, z as number)!;
  const high = (form as any) === "ring",
    low = (form as any) === "walk";
  const l = high ? 8.231 : low ? 4.612 : 6.072;
  const k = high ? 0x969b94 : steel;
  b.pole(x, h + 0.128, z as number, 0.339, 0.316, 0x8a8a83);
  b.pole(x, h + l * 0.5, z as number, high ? 0.137 : 0.113, l, k);
  if (low) {
    b.pole(x, h + l - 0.034, z as number, 0.24, 0.162, k);
    b.pole(x, h + l + 0.053, z as number, 0.472, 0.103, 0xeee9ce);
    b.pole(x, h + l + 0.138, z as number, 0.648, 0.072, k);
  } else {
    const a = high ? 0.286 : -0.257;
    const { point: p } = axes(x, z as number, -a);
    const at = (u: number, h1: number): [number, number, number] => {
      const [x, z] = p(u, 0);
      return [x, h + h1, z];
    };
    b.tube(at(0, l - 0.1), at(0.156, l + 0.206), 0.099, k);
    b.tube(at(0.156, l + 0.206), at(high ? 1.716 : 0.477, l + 0.243), 0.081, k);
    b.box(...at(high ? 2.03 : 0.781, l + 0.237), 0.782, 0.144, 0.349, k, -a);
    b.box(
      ...at(high ? 2.03 : 0.781, l + 0.156),
      0.65,
      0.027,
      0.279,
      0xe9e8df,
      -a,
    );
  }
  b.walls.between(h - 0.244, h + l).add([x, z], [x, z], 0.11);
}

function directory(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  label: string,
  base = false,
) {
  const h = grade(x, z)!,
    { point: p } = axes(x, z, a),
    height = base ? 0.497 : 0.345;
  const post = w / 2 - 0.138;
  if (base) {
    b.box(x, h + 0.29, z, w - 0.107, 0.81, 0.273, 0x999384, a);
  } else
    for (const d of [-post, post]) {
      const [u, v] = p(d, 0);
      b.box(u, h + 0.398, v, 0.062, 1.142, 0.069, bronze, a);
    }
  b.box(x, h + 0.876, z, w, height, 0.165, bronze, a);
  for (const k of [-1, 1]) {
    const [u, v] = p(0, 0.086 * k);
    b.sign(
      u,
      h + 0.873,
      v,
      w - 0.095,
      height - 0.079,
      k === 1 ? a : a + Math.PI,
      label,
      "#e8e6dc",
      "#302b2a",
    );
  }
  b.walls
    .between(h - 0.21, h + 1.112)
    .add(p(-post, 0), p(post, 0), 0.123, false);
}
function marker(b: Build, x: number, z: number, a: number) {
  const h = grade(x, z)!,
    { point } = axes(x, z, a),
    [u, v] = point(0, 0.111);
  b.box(x, h + 1.224, z, 0.717, 2.58, 0.214, 0x202327, a);
  b.panel(
    u,
    h + 1.244,
    v,
    0.684,
    2.442,
    a,
    (g, w, h) => {
      g.scale(w / 684, h / 2442);
      g.fillStyle = "#272727";
      g.fillRect(0, 0, 684, 2442);
      g.fillStyle = "#f2ce37";
      g.fillRect(0, 50, 684, 38);
      g.fillStyle = "#fff";
      g.font = "bold 76px Arial";
      g.fillText("WATERLOO", 51, 225, 585);
      g.font = "bold 58px Arial";
      g.fillText("Environment", 51, 443);
      g.font = "bold 83px Arial";
      g.fillText("EV3", 54, 574);
      g.fillStyle = "#e8c137";
      g.fillRect(49, 631, 573, 9);
      g.fillStyle = "#f6efe5";
      g.font = "50px Arial";
      for (const [j, text] of [
        "↑   EV3",
        "↑   Ev3rgreen Café",
        "↑   EV1 via EV3",
        "→   EV2",
        "→   PAS",
      ].entries())
        g.fillText(text, 47, 754 + j * 112, 594);
      g.fillStyle = "#53a393";
      g.fillRect(0, 2374, 684, 31);
    },
    190,
  );
  b.walls
    .between(h - 0.155, h + 2.465)
    .add(point(-0.307, 0), point(0.307, 0), 0.113);
}
function busFlag(b: Build) {
  const x = -128.892,
    z = 332.302,
    y = grade(x, z)!,
    a = -1.046;
  const at = (u: number, v: number, h: number): [number, number, number] => {
    const [p, q] = axes(x, z, a).point(u, v);
    return [p, y + h, q];
  };
  b.pole(x, y + 1.621, z, 0.068, 3.308, 0x707b7d);
  b.box(...at(0, 0.041, 2.726), 0.46, 0.943, 0.044, 0xabb0ae, a);
  b.panel(
    ...at(0, 0.066, 2.726),
    0.436,
    0.918,
    a,
    (g, w, h) => {
      g.scale(w / 436, h / 918);
      g.fillStyle = "#f2f0e9";
      g.fillRect(0, 0, 436, 918);
      g.fillStyle = "#235782";
      g.fillRect(0, 0, 436, 261);
      g.fillStyle = "#f9f8f1";
      g.font = "bold 135px Arial";
      g.textAlign = "center";
      g.fillText("GRT", 218, 175);
      g.fillStyle = "#237c7a";
      g.fillRect(0, 260, 436, 24);
      g.fillStyle = "#253446";
      g.font = "bold 130px Arial";
      g.fillText("2516", 218, 426);
      g.font = "bold 61px Arial";
      g.fillText("30  Ring Road", 218, 561, 386);
      g.font = "45px Arial";
      g.fillText("Environment 3", 218, 683, 388);
      g.fillStyle = "#416d87";
      g.fillRect(0, 792, 436, 126);
      g.fillStyle = "#fff";
      g.fillText("grt.ca", 218, 871);
    },
    212,
  );
  b.walls.between(y - 0.104, y + 3.267).add([x, z], [x, z], 0.081);
}
function firePlug(b: Build, x: number, z: number) {
  const y = grade(x, z)!,
    red = 0x992a20;
  b.pole(x, y + 0.478, z, 0.212, 0.989, red);
  for (const h of [0.117, 0.426, 0.771]) b.pole(x, y + h, z, 0.272, 0.048, red);
  b.pole(x, y + 0.914, z, 0.242, 0.101, red);
  b.pole(x, y + 0.994, z, 0.091, 0.089, 0x9e4a31);
  b.pole(x, y + 0.624, z, 0.125, 0.436, red, 0, 0, Math.PI / 2);
  b.pole(x, y + 0.592, z - 0.109, 0.13, 0.178, 0xc79565, 0, Math.PI / 2);
  b.walls.between(y - 0.121, y + 1.01).add([x, z], [x, z], 0.138, false);
}
function bin(b: Build, x: number, z: number) {
  const y = grade(x, z)!;
  b.pole(x, y + 0.393, z, 0.467, 0.859, 0x572836);
  b.pole(x, y + 0.826, z, 0.492, 0.056, 0x411c28);
  b.pole(x, y + 0.86, z, 0.373, 0.039, 0x242426);
  for (const p of [-1, 1])
    b.box(x + p * 0.196, y + 0.958, z, 0.079, 0.214, 0.251, 0x572836);
  b.pole(x, y + 1.082, z, 0.503, 0.074, 0x572836);
  b.walls.between(y - 0.1, y + 1.14).add([x, z], [x, z], 0.231, false);
}
function roadDetail(b: Build) {
  for (const p of [
    [-119.286, 256.185],
    [-128.315, 291.597],
    [-140.129, 320.292],
    [-145.302, 347.605],
    [-148.384, 367.099],
  ])
    lamp(b, ...(p as [number, number]), "ring" as any);
  for (const p of [
    [-113.735, 286.712],
    [-123.685, 317.91],
    [-133.15, 349.407],
  ])
    lamp(b, ...(p as [number, number]), "flag" as any);
  for (const p of [
    [-120.057, 357.445],
    [-97.295, 363.791],
    [-129.961, 368.18],
  ])
    lamp(b, ...(p as [number, number]), "walk" as any);
  directory(b, -116.35, 306.434, -1.37, 2.106, "ENVIRONMENT 3", true);
  directory(b, -125.508, 340.222, 2.754, 1.952, "ENVIRONMENT 2");
  marker(b, -110.865, 285.268, -2.049);
  busFlag(b);
  firePlug(b, -143.333, 272.5);
  firePlug(b, -129.145, 365.841);
}
function gardenDetail(b: Build) {
  for (const p of [
    [-31.514, 291.634],
    [-9.489, 292.921],
    [-57.114, 292.253],
    [-33.832, 349.698],
    [11.055, 342.916],
    [-40.128, 340.057],
  ])
    lamp(b, ...(p as [number, number]), "walk" as any);
  firePlug(b, -43.08, 292.959);
  bin(b, -14.13, 296.88);
  directory(b, -36.501, 293.196, Math.PI, 1.32, "DORNEY GARDEN");
}
function cluster(
  world: Pick<World, "walls" | "group">,
  x: number,
  z: number,
  label: string,
  range: number,
  fill: (q: any) => void,
) {
  const b = new Build(62);
  b.walls = world.walls;
  fill(b);
  const group = b.finish();
  group.name = label;
  group.userData = { center: group.position.clone().set(x, -1.734, z), range };
  world.group.add(group);
}

export function environmentGround(b: Build, data: Campus) {
  data.benches = data.benches.filter(([x, z]) => grade(x, z) === undefined);
  data.trees = data.trees.filter(([x, z]) => grade(x, z) === undefined);
  environmentWalks(b);
  raisedWalk(b);
  data.trees.push(...environmentTrees);
  for (const [x, z, , size] of environmentTrees)
    contact(b, x, z, size * 4.375, size * 4.194);
  cluster(b, -128, 315, "Environment Greens", 133, (q: Build) => {
    roadDetail(q);
    racks(q, true);
    yardDetails(q);
  });
  cluster(b, -28, 318, "Dorney Garden", 112, (q: Build) => {
    gardenDetail(q);
    racks(q, false);
  });
  seating(b);
}
