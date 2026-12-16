import type { Build } from "./build.ts";
import type { Frame } from "./plan.ts";
import type { MeshStandardMaterial } from "three";
// Place built-in geometry and the matching collision edges in drawing metres.
export function site(b: Build, frame: Frame, roof = Infinity) {
  const { point, angle } = frame;
  const points = (list: number[][]) =>
    list.map((q) => point(...(q as [number])));
  const barrier = (a: number[], c: number[], r = 0, high = true, top = roof) =>
    b.walls
      .below(top)
      .add(point(...(a as [number])), point(...(c as [number])), r, high);
  const path = (...ps: number[][]) => b.walls.below(roof).poly(points(ps));
  const floor = (
    outline: number[][],
    y: number,
    material: MeshStandardMaterial,
  ) => b.floor(points(outline), y, material);
  const quad = (
    l: number,
    r: number,
    n: number,
    s: number,
  ): [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
  ] => [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
  function slope(
    q: [[number, number], [number, number], [number, number], [number, number]],
    h: number[],
    m: MeshStandardMaterial,
  ) {
    b.face(
      points(q).map(([x, z], i) => [x, h[i], z]),
      m,
      q,
      [0, 2, 1, 0, 3, 2],
    );
  }
  const box = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    color: any,
    rotation = 0,
    m?: any,
  ) => {
    const [x, z] = point(u, v);
    b.box(x, y, z, w, h, d, color, angle + rotation, 0, 0, m);
  };
  const pole = (
    u: number,
    y: number,
    v: number,
    d: number,
    h: number,
    color: number,
  ) => {
    const [x, z] = point(u, v);
    b.pole(x, y, z, d, h, color);
  };
  const sign = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    rot: number,
    ...args: (string | number)[]
  ) => {
    const [x, z] = point(u, v);
    (b.sign as any)(
      x,
      y,
      z,
      w,
      h,
      angle + rot,
      ...(args as [string | number] as any),
    );
  };
  return { point, points, path, barrier, floor, quad, slope, box, pole, sign };
}
