import * as T from "three";

const inset = new T.Matrix3().set(
  0.856627153315983,
  0.0951212405381588,
  0.0482516061458583,
  0.137318972929847,
  0.761241990602591,
  0.101439036467562,
  0.11189821299995,
  0.0767994186031903,
  0.811302368396859,
);
const outset = new T.Matrix3().set(
  1.1271005818144368,
  -0.11060664309660323,
  -0.016493938717834573,
  -0.1413297634984383,
  1.157823702216272,
  -0.016493938717834257,
  -0.14132976349843826,
  -0.11060664309660294,
  1.2519364065950405,
);
const wide = new T.Matrix3().set(
  0.6274,
  0.3293,
  0.0433,
  0.0691,
  0.9195,
  0.0113,
  0.0164,
  0.088,
  0.8956,
);
const narrow = new T.Matrix3().set(
  1.6605,
  -0.5876,
  -0.0728,
  -0.1246,
  1.1329,
  -0.0083,
  -0.0182,
  -0.1006,
  1.1187,
);
const c = new T.Vector3();
const map = (f: (v: number, i: number) => number) =>
  c.set(f(c.x, 0), f(c.y, 1), f(c.z, 2));
const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const shade = [0.94, 0.99, 1.06],
  sun = [1.05, 1, 0.92];

// AgX and then the game's own grade, with a finished sRGB result.
export function grade(
  r: number,
  g: number,
  b: number,
): [number, number, number] {
  c.set(r, g, b).applyMatrix3(wide).applyMatrix3(inset);
  map((v) => {
    const x = Math.min(
      1,
      Math.max(0, (Math.log2(Math.max(v, 1e-10)) + 12.47393) / 16.5),
    );
    return (
      15.5 * x ** 6 -
      40.14 * x ** 5 +
      31.96 * x ** 4 -
      6.868 * x ** 3 +
      0.4298 * x ** 2 +
      0.1191 * x -
      0.00232
    );
  });
  c.applyMatrix3(outset);
  map((v) => Math.max(0, v) ** 2.2).applyMatrix3(narrow);
  map((v) => Math.min(1, Math.max(0, v)));
  const l = c.x * 0.2126 + c.y * 0.7152 + c.z * 0.0722,
    t = step(0, 0.55, l);
  map((v, i) => {
    const e = Math.sqrt(
      Math.max(0, l + (v - l) * 1.24) * (shade[i] + (sun[i] - shade[i]) * t),
    );
    const k = e + (e * e * (3 - 2 * e) - e) * 0.66;
    const out = Math.min(1, (k * k) ** 1.07);
    return out <= 0.0031308 ? out * 12.92 : 1.055 * out ** (1 / 2.4) - 0.055;
  });
  return [c.x, c.y, c.z];
}
