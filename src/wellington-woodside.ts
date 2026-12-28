import type { Frontage } from "./king-student-mesh.ts";
import type { Parcel } from "./wellington-lots.ts";

const buff = 0xebd4ad,
  walnut = 0x49362b,
  eave = 3.58;

function shuttered(f: Frontage, x: number, y: number, h: number) {
  f.panel(x - 0.57, x + 0.57, y, y + h, "upper", 0.046, 0xd1bb99);
  for (const l of [x - 1, x + 0.57])
    f.panel(l, l + 0.43, y, y + h, "seam", 0.061, 0x494438);
  f.box(x - 0.65, x + 0.65, y - 0.09, y, 0.02, 0.16, walnut);
}

function gable(f: Frontage, h: number) {
  const mid = f.length / 2;
  f.panel(0, mid, eave, [h, eave], "brick", 0, buff);
  f.panel(mid, f.length, eave, [eave, h], "brick", 0, buff);
  f.panel(
    0,
    mid,
    [eave - 0.12, h - 0.12],
    [h + 0.04, eave + 0.04],
    walnut,
    0.056,
  );
  f.panel(
    mid,
    f.length,
    [h - 0.12, eave - 0.12],
    [eave + 0.04, h + 0.04],
    walnut,
    0.056,
  );
}

export function woodside({ side, main, ring }: Parcel) {
  const axis = main.face(ring[9], ring[10]),
    at = axis.point;
  const cross = main.face(at(0, 13.65), at(0, 0));
  ring.forEach((_, i) => {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.19,
      eave,
      Math.ceil(f.length / 5),
      1,
      "brick",
      0,
      buff,
    );
    f.panel(0, f.length, 0, 0.33, "cement", 0.023, 0xa29583);
    if (i === 1 || i === 5) f.panel(0, f.length, eave, 3.65, "brick", 0, buff);
    if (i === 3) f.panel(0, f.length, eave, 5.51, "brick", 0, buff);
    if (i === 7) f.panel(0, f.length, eave, 4.57, "brick", 0, buff);
    if (i === 2 || i === 6)
      f.panel(0, f.length, eave, [3.61, 4.57], "brick", 0, buff);
    if (i === 4) f.panel(0, f.length, eave, [4.57, 3.61], "brick", 0, buff);
  });
  function slope(
    f: Frontage,
    l: number,
    r: number,
    a: number,
    b: number,
    y: number,
    top: number,
  ) {
    const n = Math.ceil((r - l) / 5);
    for (let i = 0; i < n; i++) {
      const x = l + (i * (r - l)) / n,
        end = l + ((i + 1) * (r - l)) / n;
      main.quad(
        f.point(x, a),
        f.point(end, a),
        f.point(end, b),
        f.point(x, b),
        y,
        top,
        "shingle",
        0xeadfc6,
      );
    }
  }
  slope(axis, -0.31, 11.76, 11.54, 5.65, 3.32, 6.81);
  slope(axis, -0.31, 11.76, 5.65, -0.3, 6.81, 3.41);
  slope(axis, 11.43, 23.08, 12.41, 6.34, 3.35, 7.76);
  slope(axis, 11.43, 23.08, 6.34, -0.35, 7.76, 3.37);
  slope(cross, -0.36, 13.91, 27.91, 23.08, 3.2, 7.76);
  slope(cross, -0.36, 13.91, 23.08, 18.34, 7.76, 3.2);
  gable(main.face(at(0, 0), at(0, 11.11)), 6.8);
  gable(main.face(at(11.67, 0), at(11.67, 12.62)), 7.76);
  gable(side(11), 7.73);
  gable(main.face(at(27.51, 0), at(18.72, 0)), 7.72);
  for (const x of [2.42, 6.41]) {
    shuttered(side(11), x, 0.59, 2.39);
    shuttered(side(11), x, 4.03, 1.45);
  }
  for (const x of [1.46, 5.43]) shuttered(side(1), x, 0.78, 2.01);
  shuttered(side(5), 1.79, 0.78, 2.01);
  for (const x of [2.2, 6.56, 10.9]) shuttered(side(10), x, 0.7, 2.21);
  for (const x of [2, 5.73, 10.9, 15.1, 19.4, 24.91])
    shuttered(side(9), x, 0.74, 2.1);
  const porch = side(3);
  porch.panel(1.03, 2.51, -0.03, 2.72, "wooddoor", 0.054, 0x8f7b64);
  shuttered(porch, 5.29, 0.64, 2.27);
  axis.panel(11.59, 18.75, 3.13, 3.42, walnut, 12.36);
  axis.deck(11.65, 18.71, 12.35, 9.46, 3.21, "clad");
  for (const x of [12.16, 18.28]) {
    axis.box(
      x - 0.12,
      x + 0.12,
      -0.14,
      3.37,
      11.92,
      12.16,
      walnut,
      walnut,
      true,
    );
    axis.stop(x - 0.09, x + 0.09, 12.04, 0.12, 0, 3.35);
  }
  axis.panel(3.19, 7.27, 4.02, 5.53, "clad", 10.23);
  main.wall(at(3.19, 6.38), at(3.19, 10.23), 4.02, [5.53, 6.49], walnut);
  main.wall(at(7.27, 10.23), at(7.27, 6.38), 4.02, [6.49, 5.53], walnut);
  axis.panel(3.69, 6.77, 4.51, 5.39, "glasspanel", 10.265, 0xb2ad9a);
  slope(axis, 2.97, 7.51, 10.42, 6.38, 5.47, 6.49);
  for (const x of [10.27, 16.61, 22.36]) {
    const top = x < 11 ? 8.06 : 8.91;
    axis.box(x, x + 0.68, 6.21, top, 5.67, 6.51, "red", "red", true);
    axis.box(
      x - 0.08,
      x + 0.76,
      top - 0.02,
      top + 0.16,
      5.6,
      6.58,
      0x857567,
      0x857567,
      true,
    );
  }
  return [4.7, 5, 6.1, 6.1, 5.9, 4, 4.8, 4.9, 6.84, 7.76, 4.2, 7.76];
}
