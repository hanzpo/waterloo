import { dark, decal, post, shell } from "./lodge-lots.ts";
import { entrance, sign, type Plot } from "./victoria-north-sites.ts";

const olive = 0x636755,
  weathered = 0x778275,
  belly = 0xa5afa9;

function displayPlane(p: Plot) {
  const m = p.main,
    f = m.face([4662.15, 3486.66], [4663.15, 3486.72]);
  const y = 8.72;
  f.box(-0.154, 0.154, 4.33, y - 0.18, -0.154, 0.154, dark, dark, true);
  f.box(-0.91, 0.91, 4.34, 4.62, -0.53, 0.53, "metal", dark, true);
  for (const n of [-1, 1])
    m.wall(
      f.point(-1.27, n * 0.14),
      f.point(0.01, n * 0.14),
      [4.63, 6.43],
      [6.57, 4.74],
      dark,
    );
  const body = [
    [-4.13, 0.04, 0.09, 0.02],
    [-3.62, 0.41, 0.47, 0.02],
    [-2.41, 0.52, 0.58, 0.02],
    [-0.85, 0.58, 0.68, 0.05],
    [0.56, 0.51, 0.63, 0.09],
    [2.89, 0.25, 0.31, 0.17],
    [4.45, 0.092, 0.16, 0.21],
  ];
  const section = ([x, w, h, z]: number[], i: number) => {
    const t = (i * Math.PI) / 4;
    return { pt: f.point(x, w * Math.cos(t)), h: y + z + h * Math.sin(t) };
  };
  for (const [i, a] of body.slice(0, -1).entries()) {
    const b = body[i + 1];
    for (let j = 0; j < 8; j++) {
      const u = section(a, j),
        v = section(b, j),
        s = section(b, j + 1),
        t = section(a, j + 1);
      m.quad(
        u.pt,
        v.pt,
        s.pt,
        t.pt,
        [u.h, v.h],
        [s.h, t.h],
        j >= 4
          ? belly
          : i === 0
            ? 0x464a46
            : i === 3 && j >= 1 && j <= 2
              ? 0x3a4e57
              : (i + j) % 4
                ? olive
                : weathered,
      );
    }
  }
  const cockpit = [
    [-0.62, 0.4, 0.51],
    [0.04, 0.31, 1.08],
    [0.83, 0.245, 1.01],
    [1.47, 0.21, 0.47],
  ];
  for (let i = 0; i < 3; i++) {
    const [a, l, h] = cockpit[i],
      [b, r, t] = cockpit[i + 1];
    m.quad(
      f.point(a, l),
      f.point(b, r),
      f.point(b, -r),
      f.point(a, -l),
      [y + h, y + t],
      [y + t, y + h],
      0x576b71,
    );
    m.wall(f.point(a, l), f.point(b, r), y + 0.38, [y + t, y + h], 0x32454e);
    m.wall(f.point(b, -r), f.point(a, -l), y + 0.38, [y + h, y + t], 0x32454e);
  }
  for (const side of [-1, 1]) {
    for (const tail of [false, true]) {
      const tip = tail ? 1.68 : 5.55,
        count = tail ? 3 : 6;
      for (let j = 0; j < count; j++) {
        const points = [j, j + 1].map((k) => {
          const t = k / count,
            r = Math.sqrt(1 - 0.987 * t * t) * (tail ? 0.62 : 1.32),
            x = tail ? 3.61 + 0.094 * t : -0.91 + 0.45 * t;
          return {
            a: f.point(x - r, side * t * tip),
            b: f.point(x + r, side * t * tip),
            h: y + (tail ? 0.17 : -0.36 + 0.57 * t),
          };
        });
        const [u, v] = side > 0 ? points.reverse() : points;
        m.quad(u.a, u.b, v.b, v.a, u.h, v.h, j % 3 ? weathered : olive);
        m.quad(u.b, u.a, v.a, v.b, u.h - 0.117, v.h - 0.117, belly);
        m.wall(u.b, v.b, [u.h - 0.117, v.h - 0.117], [v.h, u.h], olive);
        m.wall(v.a, u.a, [v.h - 0.117, u.h - 0.117], [u.h, v.h], belly);
        if (j === count - 1) {
          const end = side > 0 ? u : v;
          m.wall(
            side > 0 ? end.a : end.b,
            side > 0 ? end.b : end.a,
            end.h - 0.117,
            end.h,
            weathered,
          );
        }
      }
    }
    const fin = f.point(4.04, side * 0.066);
    m.quad(
      side > 0 ? f.point(3.18, 0.081) : f.point(4.66, -0.081),
      side > 0 ? f.point(4.66, 0.081) : f.point(3.18, -0.081),
      side > 0 ? f.point(4.56, 0.066) : fin,
      side > 0 ? fin : f.point(4.56, -0.066),
      y + 0.18,
      [y + 1.56, y + 1.59],
      olive,
    );
    for (let i = 0; i < 3; i++) {
      const angle = 2.09 * i + 0.36;
      const prop = (r: number, offset: number) => ({
        pt: f.point(
          -3.76 + side * 0.028,
          r * Math.sin(angle) + offset * Math.cos(angle),
        ),
        h: y + r * Math.cos(angle) - offset * Math.sin(angle),
      });
      const a = prop(0.17, -side * 0.082),
        b = prop(0.17, side * 0.082),
        c = prop(1.56, side * 0.062),
        d = prop(1.56, -side * 0.062);
      m.quad(a.pt, b.pt, c.pt, d.pt, [a.h, b.h], [c.h, d.h], dark);
    }
  }
  m.collision(f.point(-3.65), f.point(4.04), 0.39, y - 0.54, y + 0.61);
}

function displayTank(p: Plot) {
  const m = p.main,
    f = m.face([4671.25, 3500.46], [4672.25, 3500.71]);
  const q = f.point;
  for (const x of [-1.3, 1.3]) {
    f.box(x - 0.327, x + 0.327, 0.034, 1.19, -2.47, 2.47, "rib", dark, true);
    f.panel(x - 0.302, x + 0.302, 0.037, 1.16, "rib", 2.486, 0x422f26);
    const outside = m.face(
      q(x + Math.sign(x) * 0.346, Math.sign(x) * 2.47),
      q(x + Math.sign(x) * 0.346, Math.sign(x) * -2.47),
    );
    for (let j = 0; j < 6; j++) {
      const u = 0.43 + 0.81 * j;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4,
          b = a + Math.PI / 4;
        outside.panel(
          u + 0.37 * Math.cos(a),
          u + 0.37 * Math.cos(b),
          [0.521 + 0.37 * Math.sin(a), 0.521 + 0.37 * Math.sin(b)],
          [0.521 + 0.16 * Math.sin(b), 0.521 + 0.16 * Math.sin(a)],
          olive,
          0.018,
        );
      }
    }
  }
  f.box(-1.02, 1.02, 0.51, 1.36, -2.48, 1.99, olive, weathered, true);
  m.quad(
    q(-1.03, 2.72),
    q(1.03, 2.72),
    q(1.03, 1.92),
    q(-1.03, 1.92),
    0.71,
    1.4,
    weathered,
  );
  m.wall(q(-1.03, 2.72), q(1.03, 2.72), 0.49, 0.71, olive);
  f.box(-1.53, 1.53, 1.22, 1.43, -2.61, 1.77, weathered, olive, true);
  for (let i = 0; i < 10; i++) {
    const pt = (k: number, r: number) =>
      q(
        Math.sin((k * Math.PI) / 5) * r,
        0.2 + Math.cos((k * Math.PI) / 5) * r * 1.3,
      );
    m.quad(
      pt(i, 1.11),
      pt(i + 1, 1.11),
      pt(i + 1, 0.78),
      pt(i, 0.78),
      1.39,
      2.33,
      i % 3 ? olive : weathered,
    );
  }
  m.cap(
    Array.from({ length: 10 }, (_, i) =>
      q(
        0.78 * Math.sin((i * Math.PI) / 5),
        0.2 + 1.014 * Math.cos((i * Math.PI) / 5),
      ),
    ),
    2.33,
    weathered,
  );
  f.box(-0.57, 0.08, 2.31, 2.52, -0.52, 0.01, olive, olive, true);
  f.box(-0.33, 0.33, 1.64, 2.04, 1.37, 1.81, weathered, olive, true);
  for (let i = 0; i < 8; i++) {
    const gun = (k: number, d: number) => ({
      pt: q(0.116 * Math.sin((k * Math.PI) / 4), d),
      h: 1.54 + d * 0.178 + 0.116 * Math.cos((k * Math.PI) / 4),
    });
    const a = gun(i, 1.79),
      b = gun(i + 1, 1.79),
      c = gun(i + 1, 5.09),
      d = gun(i, 5.09);
    m.quad(a.pt, b.pt, c.pt, d.pt, [a.h, b.h], [c.h, d.h], olive);
  }
  m.collision(q(0, -1.74), q(0, 1.7), 1.48, 0.02, 2.4);
  m.collision(q(0, 1.6), q(0, 5.07), 0.14, 1.85, 2.53);
}

export function surplus(p: Plot) {
  const h = 4.4;
  shell(p, h, "block", 0xc9bdb1);
  for (const [side, span, length] of [
    [11, 19.45, 46.79],
    [3, 18.63, 43.35],
  ]) {
    const f = p.side(side);
    for (let i = 0; i < 16; i++) {
      const l = (i * span) / 16,
        r = ((i + 1) * span) / 16;
      const rise = (u: number) =>
        h +
        0.027 +
        3.88 * Math.sqrt(Math.max(0, 1 - ((2 * u) / span - 1) ** 2));
      const a = rise(l),
        b = rise(r);
      p.main.quad(
        f.point(l),
        f.point(r),
        f.point(r, -length),
        f.point(l, -length),
        [a, b],
        [b, a],
        "rib",
        0x8a665c,
      );
      f.panel(l, r, h, [b, a], "seam", 0, 0xccbdb3);
      f.panel(r, l, h, [a, b], "seam", -length, 0xccbdb3);
    }
    decal(f, 5.9, 5.04, 1.04, 2.29, "bay");
    decal(f, 9.42, 6.43, 4.59, 1.72, "surplus", 0.05);
  }
  const front = p.side(9);
  front.bays(
    0.017,
    front.length - 0.017,
    0.03,
    h - 0.15,
    4,
    1,
    "stoneBerth",
    0.048,
  );
  front.box(0.26, front.length - 0.12, 3.44, 3.83, 0, 1.42, 0x827664, dark);
  decal(front, 5.68, 5.09, 0.73, 2.47, "spitfire", 0.094);
  const east = p.side(6);
  const office = p.side(7);
  office.bays(0.2, office.length - 0.2, 1.42, 2.78, 3, 1, "windows", 0.04);
  entrance(east, 4.57);
  east.box(1.42, 7.7, 2.86, 3.18, 0, 2.31, 0x837a67, dark);
  for (const x of [1.55, 7.57]) post(east, x, 2.88, 0.095, dark, 2.13);
  sign(p, 4665.61, 3502.5, "surplusPost", 4.1, 3.2, 3.18);
  displayPlane(p);
  displayTank(p);
  return 8.31;
}
