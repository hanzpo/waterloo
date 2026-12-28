import type { Parcel } from "./wellington-lots.ts";
import { door, plant, shell } from "./wellington-lots.ts";

export function margaret(p: Parcel) {
  const { side, main, ring } = p;
  const h = 10.3,
    stone = 0xd1caba;
  shell(p, h, "red", 0xd4b8ad);
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    f.panel(0, w, 0, 0.76, "cement", 0.018, stone);
    f.panel(0, w, 9.44, 9.67, stone, 0.024);
    if (w < 4 || i === 32) return;
    if (i >= 11 && i <= 13) {
      f.bays(0.88, w - 0.88, 6.53, 8.95, 6, 1, "glasspanel", 0.04);
      for (let j = 0; j < 7; j++) {
        const a = 0.57 + ((w - 1.48) * j) / 6;
        f.box(a, a + 0.31, 0.74, 9.36, 0.01, 0.22, "red", 0x844537);
      }
    } else {
      const count = Math.max(1, Math.round(w / 6));
      for (const y of i === 7 ? [5.9] : [1.28, 5.9]) {
        f.bays(
          0.54,
          w - 0.54,
          y,
          y + 2.88,
          count,
          1,
          "brickwindow",
          0.037,
          0xe3d2c4,
        );
        f.box(0.55, w - 0.55, y - 0.1, y, 0, 0.12, stone);
      }
    }
  });
  door(side(7));
  const front = side(32),
    x = front.length / 2;
  front.panel(x - 2.08, x + 2.08, -0.05, 4.88, "portal", 0.089);
  for (const l of [0.46, front.length - 1.31]) {
    front.box(l, l + 0.85, 0.11, h + 0.38, 0, 0.49, "red", 0x78392b);
    front.box(
      l - 0.06,
      l + 0.91,
      h + 0.37,
      h + 0.53,
      -0.07,
      0.58,
      stone,
      stone,
      true,
    );
  }
  front.box(x - 1.58, x + 1.58, 4.82, 5.34, 0.014, 0.44, stone);
  front.panel(x - 1.24, x + 1.24, 5.35, 7.53, "upper", 0.073);
  front.panel(x - 0.94, x + 0.94, 7.91, 9.37, "upper", 0.043);
  plant(main, side(11), h, 4, 8, 6, 9, 1.8);
  plant(main, side(27), h, 4, 10, 2.3, 4);
  plant(main, side(29), h, 5, 7, 2.8, 3.1);
  return h;
}

export function ebenezer(p: Parcel) {
  const h = 6.04;
  shell(p, h, "red", 0xcfaf98);
  for (const i of [0, 2]) {
    const f = p.side(i);
    for (let j = 0; j < 5; j++) {
      const l = 1.79 + j * 3.22;
      f.panel(l, l + 1.25, 1.49, 4.42, "pane", 0.043);
      f.box(l - 0.09, l + 1.34, 1.36, 1.49, 0, 0.16, 0xc5bfae);
    }
  }
  const front = p.side(1);
  front.panel(0, front.length, 0, 0.49, "cement", 0.024);
  door(front, 4.58, "316", "entry");
  front.box(2.48, 6.43, 3.21, 3.49, 0, 1.12, 0x343942);
  front.panel(7.37, 10.77, 1.89, 4.72, "church", 0.045);
  front.panel(0, front.length, 5.25, 5.47, 0xe1d4bb, 0.028);
  p.side(3).panel(0.78, 1.94, -0.08, 2.23, "exit", 0.047);
  plant(p.main, front, h, 4, 12, 2, 2.8);
  return h;
}

export function legion(p: Parcel) {
  const h = 7.2,
    trim = 0x343436;
  shell(p, h, "red", 0xe0ac90);
  const f = p.side(5);
  f.panel(7.33, 13.21, 2.6, 6.51, "legion", 0.044);
  f.bays(0.46, 6.36, 0.09, 2.69, 2, 1, "glasspanel", 0.035, 0x947e70);
  door(f, 4.13, undefined, "entry");
  f.box(0.12, 6.76, 2.69, 3.03, 0, 2.35, trim);
  const east = p.side(0);
  for (let j = 0; j < 6; j++) {
    const x = 2.66 + 3.15 * j;
    east.panel(x - 0.44, x + 0.44, 1.35, 3.68, 0xe4dfd4, 0.04);
    east.panel(x - 0.44, x + 0.44, 3.68, 6.27, "stairs", 0.04);
    east.panel(x - 0.36, x + 0.36, 3.77, 6.2, "pane", 0.062);
  }
  for (const i of [2, 3, 4]) {
    const wall = p.side(i);
    wall.bays(
      0.65,
      wall.length - 0.65,
      4.69,
      6.57,
      Math.ceil(wall.length / 5),
      1,
      "band",
      0.025,
    );
  }
  const back = p.side(3);
  door(back, 7.75);
  back.box(5.59, 10.2, 2.85, 3.22, 0, 1.1, trim);
  for (const x of [3, 7]) plant(p.main, f, h, x, 4, 2.6, 2.86);
  return h;
}

export function apartments(p: Parcel) {
  const { side, ring, main } = p;
  const h = 16.5,
    anthracite = 0x393b42;
  const decks = [1, 5, 9, 15, 19, 23, 28, 32];
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    f.panel(0, w, -0.24, 2.47, 0x555354);
    f.bays(0, w, 2.47, 13.49, Math.ceil(w / 6), 3, "brick", 0, 0xfff6e8);
    f.bays(0, w, 13.49, h - 0.13, Math.ceil(w / 3), 1, "seam", 0, 0x484951);
    f.panel(0, w, h - 0.13, h, anthracite);
    if (w < 2.85) return;
    const balcony = decks.includes(i);
    const stair = i === 3 || i === 7;
    const bays = Math.max(1, Math.round(w / (balcony ? 5 : 3.92)));
    if ([13, 15, 17, 19, 23, 25].includes(i))
      f.bays(0.21, w - 0.21, 0, 2.34, Math.round(w / 3.15), 1, "garage", 0.033);
    else if (i !== 3)
      f.bays(0.43, w - 0.43, 0.43, 1.87, bays, 1, "upper", 0.037);
    for (let j = 0; j < 4; j++) {
      const y = 2.49 + j * 3.49;
      if (balcony) {
        const l = Math.max(0.28, (w - 4.32) / 2),
          r = w - l;
        f.bays(l, r, y, y + 2.46, bays, 1, "balcony", 0.038);
        f.box(l - 0.09, r + 0.09, y - 0.24, y, 0, 1.62, anthracite, 0x928d85);
        f.bays(l - 0.06, r + 0.06, y, y + 1.1, 2, 1, "rail", 1.57, 0x99a3a9);
        f.panel(l - 0.08, r + 0.08, y + 1.1, y + 1.16, anthracite, 1.57);
        main.wall(
          f.point(l - 0.06),
          f.point(l - 0.06, 1.57),
          y,
          y + 1.1,
          "rail",
          0x9b9d9d,
        );
        main.wall(
          f.point(r + 0.06, 1.57),
          f.point(r + 0.06),
          y,
          y + 1.1,
          "rail",
          0x9b9d9d,
        );
      } else if (stair) {
        f.panel(0.21, w - 0.21, y + 0.18, y + 3.23, "stairs", 0.043);
      } else if (i !== 34 && i !== 26) {
        for (let k = 0; k < bays; k++) {
          const center = (w * (k + 0.5)) / bays;
          f.panel(
            center - 1,
            center + 1,
            y + 0.75,
            y + 2.16,
            "upper",
            0.035,
            j === 3 ? 0xb8bcc0 : 0xfff8ee,
          );
        }
      }
    }
  });
  main.cap(
    ring.map(([x, z]) => [Math.fround(x), Math.fround(z)]),
    h,
    "roof",
  );
  const entry = side(3);
  entry.panel(0.04, entry.length - 0.04, 0, 2.96, "entry470", 0.074);
  entry.box(
    -0.05,
    entry.length + 0.05,
    2.92,
    3.24,
    0,
    2.02,
    "seam",
    anthracite,
  );
  entry.panel(1.22, 2.33, 3.33, 3.97, "470", 0.072);
  plant(main, side(12), h, 6, 16, 5.27, 4.35, 1.62);
  return h;
}
