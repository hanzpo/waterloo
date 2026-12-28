import type { Site, Building } from "./victoria-west-site.ts";
import { stamp, steel, charcoal, plant, walk } from "./victoria-west-site.ts";

export function apartment(
  floors: number,
  front: number,
  entry: number,
): Building {
  return (p) => {
    const h = floors * 3.04 + 0.67;
    const tower = floors > 5;
    const tone = tower ? 0xe7cbb5 : 0xf8eddf;
    for (let i = 0; i < p.ring.length; i++) {
      const f = p.side(i),
        w = f.length;
      f.panel(0, w, -0.05, 0.43, "concrete", 0, 0xa09892);
      f.panel(0, w, h - 0.24, h, tower ? 0x655248 : charcoal);
      if (w < 3.68) {
        f.bays(0, w, 0.43, h - 0.24, 1, floors, "red", 0, tone);
        continue;
      }
      const n = Math.max(1, Math.round(w / 5.58)),
        step = w / n;
      for (let j = 0; j < n; j++) {
        const left = j * step,
          right = left + step;
        const a = j === 0 ? left + 1.35 : left,
          b = j === n - 1 ? right - 1.35 : right;
        const balcony =
          (tower &&
            w > 11.1 &&
            (j === 0 || j === n - 1 || (n === 9 && j === 4))) ||
          (!tower && n >= 5 && j % 3 === 1);
        for (let k = 0; k < floors; k++) {
          const y = 0.43 + k * 3.04;
          const skin =
            balcony && k > 0
              ? "suite" + ((k + j) % 2)
              : "flat" + ((j * 2 + k * 5 + i) % 3);
          f.panel(left, right, y, y + 3.04, skin, 0, tone);
          if (!balcony || k === 0) continue;
          f.box(a + 0.06, b - 0.06, y - 0.23, y - 0.066, 0, 1.26, "concrete");
          f.panel(
            a + 0.1,
            b - 0.1,
            y - 0.066,
            y + 0.98,
            tower ? "guard" : "rail",
            1.224,
          );
          p.main.wall(
            f.point(a + 0.09),
            f.point(a + 0.09, 1.23),
            y - 0.066,
            y + 0.98,
            "rail",
          );
          p.main.wall(
            f.point(b - 0.09, 1.23),
            f.point(b - 0.09),
            y - 0.066,
            y + 0.98,
            "rail",
          );
        }
      }
      if (w > 12)
        for (const x of [0.06, w - 0.24])
          f.panel(x, x + 0.18, 0.44, h - 0.24, steel, 0.022);
    }
    const f = p.side(front),
      d = p.side(front, p.trim);
    f.panel(entry - 2.06, entry + 2.06, 0.079, 3.12, "lobby", 0.04);
    stamp(f, entry, 1.87, 0.057, 2.69, "entry", 0.063);
    f.box(entry - 2.34, entry + 2.34, 2.89, 3.16, 0, 2.15, 0x575551);
    walk(f, entry, 4.69, 2.16);
    p.main.cap(p.ring, h, "roof");
    if (tower) {
      d.box(
        entry - 3.89,
        entry + 3.89,
        h - 0.1,
        h + 2.57,
        -12.42,
        -4.33,
        "metal",
        "panel",
        true,
      );
      for (const u of [entry - 2.67, entry + 2.67]) plant(d, u, -2.25, h);
    }
    return h;
  };
}

function pitch(p: Site, eave: number, rise: number, tone: number) {
  const { ring } = p;
  let longest = 0;
  for (let i = 1; i < ring.length; i++)
    if (p.side(i).length > p.side(longest).length) longest = i;
  const f = p.side(longest);
  const [x, z] = f.point(0),
    [u, v] = f.point(1);
  const points = ring.map(([a, b]) => [
    (a - x) * (u - x) + (b - z) * (v - z),
    (b - z) * (u - x) - (a - x) * (v - z),
  ]);
  const a = Math.min(...points.map(([s]) => s)) - 0.21,
    b = Math.max(...points.map(([s]) => s)) + 0.21;
  const back = Math.min(...points.map(([, d]) => d)) - 0.16,
    front = Math.max(...points.map(([, d]) => d)) + 0.16;
  const m = (back + front) / 2,
    offset = Math.min((b - a) * 0.35, (front - back) * 0.42);
  const fl = f.point(a, front),
    fr = f.point(b, front),
    bl = f.point(a, back),
    br = f.point(b, back);
  const peak = eave + rise,
    l = f.point(a + offset, m),
    r = f.point(b - offset, m);
  p.main.quad(fl, fr, r, l, eave, peak, "shingle", tone);
  p.main.quad(br, bl, l, r, eave, peak, "shingle", tone);
  p.main.quad(bl, fl, l, l, eave, peak, "shingle", tone);
  p.main.quad(fr, br, r, r, eave, peak, "shingle", tone);
  f.box(a, b, eave - 0.16, eave, back, front, 0x766e67, undefined, true);
}

export function homes(
  front: number,
  entry: number,
  colour: number,
  single = false,
): Building {
  return (p) => {
    const height = single ? 3.46 : 5.97;
    for (let i = 0; i < p.ring.length; i++) {
      const f = p.side(i),
        w = f.length,
        n = Math.max(1, Math.round(w / 3.63));
      const brick = single || w < 3;
      f.panel(0, w, -0.046, 0.27, "concrete");
      for (let j = 0; j < n; j++) {
        const a = (j * w) / n,
          b = ((j + 1) * w) / n;
        const hasDoor = i === front && entry >= a && entry < b;
        const blank = w < 2.8;
        const variant = (j + i) % 2;
        f.panel(
          a,
          b,
          0.27,
          3.13,
          hasDoor ? "brickDoor" : blank ? "plain" : "brick" + variant,
          0,
          0xe0c7ac,
        );
        if (!single)
          f.panel(
            a,
            b,
            3.13,
            height,
            brick ? "plain" : "side" + variant,
            0,
            colour,
          );
        if (!hasDoor && !blank && j % 3 === 1 && w > 18)
          stamp(f, (a + b) / 2, 2.18, 0.084, 2.39, "patio", 0.034);
      }
      if (single) f.panel(0, w, 3.13, height, 0xbbb4ae);
    }
    const f = p.side(front);
    stamp(f, entry, 1.14, 0.045, 2.24, "exit", 0.053);
    f.box(entry - 1.2, entry + 1.2, 2.48, 2.68, 0, 1.06, charcoal);
    walk(f, entry, 1.91, 1.28);
    pitch(p, height, single ? 1.98 : 2.36, single ? 0xaa9487 : 0xb6bcbb);
    return height + 1.8;
  };
}
