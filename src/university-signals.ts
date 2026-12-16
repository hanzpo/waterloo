import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import { MeshBasicMaterial } from "three";
import { railPoint as at, railYaw } from "./university-rail.ts";
import { eastGrade } from "./east-grade.ts";

// The pedestrian/cycle crossing to the west is split at the median.
// Tie both traffic approaches to the simulated rail service so a green
// never faces a lowered gate. Times are for the game's train headway.
export function avenueAspect(t: number, [first, last]: number[]) {
  if (t >= first - 8.3 && t < last + 6.1) return "red";
  if (t >= first - 11.5 && t < first - 8.3) return "amber";
  return "green";
}
const zinc = 0x828782,
  shadow = 0x222422,
  amber = 0xe5a039;
export function universitySignals(b: any) {
  const lights = ["red", "amber", "green", "walk", "hand"].map((name) => {
    const lamp = new MeshBasicMaterial();
    lamp.name = "University Ave " + name;
    return lamp;
  });
  const pole = (u: number, v: number, h: number, d = 0.156) => {
    const [x, z] = at(u, v),
      y = eastGrade(x, z) ?? 0;
    b.pole(x, y + h / 2, z, d, h, zinc);
    b.pole(x, y + 0.194, z, d * 2.29, 0.359, 0x94928b);
    b.pole(x, y + 0.407, z, d * 1.612, 0.117, 0x71736e);
    b.pole(x, y + h, z, d * 1.27, 0.049, 0xa4a6a5);
    b.walls.between(y - 0.45, y + h).add([x, z], [x, z], d * 0.628);
    return (a: number, height: number, c: number) => {
      const [x, z] = at(u + a, v + c);
      return [x, y + height, z];
    };
  };
  const face = ([x, y, z]: number[], a: number) => {
    const dx = Math.sin(a),
      dz = Math.cos(a);
    return (
      u: number,
      v: number,
      f: number,
      w: number,
      h: number,
      d: number,
      c: number,
      m?: MeshBasicMaterial,
    ) =>
      b.box(
        x + dx * f + dz * u,
        y + v,
        z + dz * f - dx * u,
        w,
        h,
        d,
        c,
        a,
        0,
        0,
        m,
      );
  };
  function head([x, y, z]: number[], a: number) {
    const box = face([x, y, z], a);
    box(0, 0, 0, 0.424, 1.248, 0.223, amber);
    box(0, 0, 0.112, 0.359, 1.168, 0.031, shadow);
    for (const [i, h] of [0.382, 0, -0.382].entries()) {
      b.pole(
        x + Math.sin(a) * 0.148,
        y + h,
        z + Math.cos(a) * 0.148,
        0.299,
        0.051,
        0xffffff,
        a,
        Math.PI / 2,
        0,
        lights[i],
      );
      box(0, h + 0.149, 0.215, 0.309, 0.027, 0.226, shadow);
      for (const side of [-1, 1])
        box(side * 0.151, h + 0.084, 0.184, 0.022, 0.142, 0.186, shadow);
    }
  }
  // Each double davit on the median carries a pair of signal heads
  // below the lighting arms. The shoulders have shorter one-sided poles.
  for (const [u, v, k, tall] of [
    [-13.65, 63.286, 1, true],
    [15.128, 54.817, -1, true],
    [-26.178, 52.375, -1, false],
    [-11.406, 74.223, 1, false],
    [11.534, 45.926, -1, false],
  ] as [number, number, number, boolean][]) {
    const p = pole(u, v, tall ? 10.428 : 6.976, tall ? 0.202 : 0.157);
    if (tall)
      for (const side of [-1, 1]) {
        b.tube(
          p(0, 9.71, 0),
          p(side * 0.471, 10.684, side * 1.936),
          0.108,
          zinc,
        );
        b.tube(
          p(side * 0.471, 10.684, side * 1.936),
          p(side * 0.966, 11.236, side * 3.978),
          0.081,
          zinc,
        );
        const [x, y, z] = p(side * 1.04, 11.252, side * 4.205);
        b.box(x, y, z, 0.331, 0.143, 0.875, 0x565953, railYaw + 0.245);
        b.box(x, y - 0.079, z, 0.299, 0.038, 0.745, 0xe4e0cb, railYaw + 0.245);
      }
    for (const side of tall ? [-1, 1] : [k]) {
      const reach = (tall ? 1.952 : 3.629) * -side;
      const q = p(0.243 * reach, 6.087, reach);
      b.tube(
        p(0, 5.438, 0),
        p(0.064 * reach, 5.795, reach * 0.327),
        0.081,
        zinc,
      );
      b.tube(p(0.064 * reach, 5.795, reach * 0.327), q, 0.062, zinc);
      head(q, railYaw + 0.242 + side * Math.PI * 0.5);
    }
  }
  for (const [u, v, k] of [
    [-26.894, 53.716, 1],
    [-24.778, 65.891, 1],
    [-20.616, 77.441, -1],
  ]) {
    const p = pole(u, v, 3.448, 0.107);
    for (const side of v === 65.891 ? [-1, 1] : [k]) {
      const box = face(
        p(0.058 * side, 2.854, 0.219 * side),
        railYaw + 0.287 + (side < 0 ? Math.PI : 0),
      );
      box(0, 0, 0, 0.488, 0.536, 0.324, shadow);
      box(0, 0.246, 0.214, 0.477, 0.041, 0.169, shadow);
      const line = (x: number, y: number, w: number, h: number, i: number) =>
        box(x, y, 0.175, w, h, 0.009, 0xffffff, lights[i]);
      line(0, -0.039, 0.173, 0.143, 4);
      for (let j = 0; j < 4; j++)
        line(-0.068 + j * 0.045, 0.075, 0.036, 0.113 + (j % 3) * 0.023, 4);
      line(-0.106, -0.017, 0.052, 0.104, 4);
      line(0.014, 0.148, 0.076, 0.075, 3);
      line(0, 0.034, 0.076, 0.146, 3);
      for (const i of [-1, 1]) {
        line(i * 0.069, 0.064 - i * 0.025, 0.074, 0.038, 3);
        for (let j = 0; j < 3; j++)
          line(i * (0.031 + j * 0.032), -0.067 - j * 0.041, 0.047, 0.055, 3);
      }
      box(0, -1.783, -0.122, 0.159, 0.315, 0.092, amber);
    }
  }
  let previous = "";
  return (
    elapsed: number,
    times: number[],
    north: number,
    reverse: number[],
  ) => {
    const a = avenueAspect(elapsed, times),
      c = reverse ? avenueAspect(north, reverse) : "green";
    const aspect =
      a === "red" || c === "red"
        ? "red"
        : a === "amber" || c === "amber"
          ? "amber"
          : "green";
    const walk =
      aspect === "red" &&
      ((elapsed >= times[0] - 6 && elapsed < times[1] - 1) ||
        (reverse && north >= reverse[0] - 6 && north < reverse[1] - 1));
    const next = aspect + (walk ? "+walk" : "");
    if (previous === next) return;
    previous = next;
    const on = [
      aspect === "red",
      aspect === "amber",
      aspect === "green",
      walk,
      !walk,
    ];
    const colours = [0xff2c1a, 0xffbb19, 0x38ffd4, 0xf7ffec, 0xff5d16];
    for (let i = 0; i < 5; i++) {
      lights[i].visible = i < 3 || !!on[i];
      lights[i].color
        .setHex(on[i] ? colours[i] : 0x211c19)
        .multiplyScalar(on[i] ? 2 : 1);
    }
  };
}
