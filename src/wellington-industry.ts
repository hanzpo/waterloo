import type { Frontage } from "./king-student-mesh.ts";
import type { Parcel } from "./wellington-lots.ts";
import { door, plant, shell } from "./wellington-lots.ts";

function dock(f: Frontage, x: number, width = 3.8) {
  const a = x - width / 2,
    b = x + width / 2;
  f.panel(a - 0.13, b + 0.13, -0.17, 4.14, 0x373735, 0.028);
  f.panel(a, b, -0.14, 3.96, "dock", 0.05);
  f.box(a - 0.18, b + 0.18, 4.12, 4.3, 0.01, 0.43, 0x606369);
}

function ribbon(f: Frontage, l: number, r: number, y: number, h: number) {
  f.bays(l, r, y, y + h, Math.ceil((r - l) / 5), 1, "glasspanel", 0.04);
  f.box(l - 0.04, r + 0.04, y - 0.12, y, 0, 0.13, 0xa29d91);
}

export function seeds(p: Parcel) {
  const { main, side } = p;
  const h = 7.35;
  shell(p, h, "cement", 0xe1dcce);
  for (const i of [3, 10, 14, 16, 17, 18]) {
    const f = side(i);
    ribbon(f, 0.57, f.length - 0.57, 1.1, 1.84);
    f.panel(0, f.length, 3.52, 4.08, 0x2d503d, 0.022);
  }
  const front = side(7);
  door(front, front.length / 2, "77");
  front.box(0.08, front.length - 0.08, 3.26, 3.6, 0, 1.72, 0x29503b);
  front.panel(0.33, front.length - 0.33, 3.84, 6.63, "osc", 0.06);
  side(6).panel(0.5, 4.59, 3.84, 6.63, "osc", 0.06);
  side(16).panel(21.45, 25.4, 4.22, 6.88, "osc", 0.06);
  for (const i of [1, 12, 28, 34, 40]) {
    const f = side(i);
    dock(f, f.length / 2);
    if (f.length > 12) f.panel(1, 2.12, 0, 2.3, "exit", 0.06);
  }
  const rear = side(31);
  const roof = rear.point;
  rear.deck(0.24, 92.9, -12.7, -0.15, h + 1, "seam");
  rear.panel(0.24, 92.9, h, h + 1, 0xd3d3ce, -0.15);
  rear.panel(92.9, 0.24, h, h + 1, 0xacb2b0, -12.7);
  main.wall(roof(0.24, -12.7), roof(0.24, -0.15), h, h + 1, 0xd3d3ce);
  main.wall(roof(92.9, -0.15), roof(92.9, -12.7), h, h + 1, 0xd3d3ce);
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 6; j++) {
      const x = 3 + i * 8,
        z = 16 + j * 6.7;
      rear.deck(x, x + 1.25, -z - 1.25, -z, h + 0.036, 0x8e8c86);
    }
  }
  for (const x of [11, 31, 48, 68, 82]) plant(main, rear, h, x, 27, 2.6, 3.45);
  return h;
}

export function offices(p: Parcel) {
  const h = 7.2;
  shell(p, h, "brick", 0xd5b991);
  for (const i of [1, 3, 4, 5, 7, 8]) {
    const f = p.side(i);
    f.panel(0, f.length, 3.37, 4.39, "red", 0.023);
    f.panel(0, f.length, 6.26, h - 0.29, "red", 0.023);
    ribbon(f, 0.43, f.length - 0.43, 4.43, 1.78);
    f.bays(
      0.44,
      f.length - 0.44,
      0.65,
      3.2,
      Math.ceil(f.length / 4),
      1,
      "glass",
      0.036,
    );
    if (i === 1 || i === 3 || i === 4)
      f.box(0.22, f.length - 0.22, 3.21, 3.49, 0.03, 0.65, 0x5f503f);
  }
  door(p.side(4));
  door(p.side(1), 2.4, undefined, "upperdoor");
  plant(p.main, p.side(4), h, 5, 5, 2.3, 2.8);
  return h;
}

export function warehouse(p: Parcel) {
  const { main, side } = p;
  const h = 5.2,
    ridge = h + 1.46;
  shell(p, h, "cement", 0xcfcec9);
  const a = side(3),
    b = side(1);
  for (const f of [a, b]) {
    const half = f.length / 2;
    f.panel(0, half, h, [ridge, h], "seam");
    f.panel(half, f.length, h, [h, ridge], "seam");
    f.panel(half - 1.08, half + 1.08, 4.43, 5.02, "vent", 0.026);
  }
  const front = a.point(a.length / 2),
    rear = b.point(b.length / 2);
  main.quad(
    a.point(0),
    front,
    rear,
    b.point(b.length),
    [h, ridge],
    [ridge, h],
    "seam",
  );
  main.quad(
    front,
    a.point(a.length),
    b.point(0),
    rear,
    [ridge, h],
    [h, ridge],
    "seam",
    0xdfdedc,
  );
  dock(a, 5.3, 4.2);
  a.panel(11.4, 12.64, -0.04, 2.28, "exit", 0.035);
  a.panel(11.45, 12.59, 2.32, 3.07, "325", 0.05);
  const sideDoor = side(0);
  door(sideDoor);
  for (const x of [6, 28]) dock(sideDoor, x, 4.3);
  dock(b, 11.8);
  return ridge;
}

export function leger(p: Parcel) {
  const { side, main } = p,
    h = 8.2;
  shell(p, h, "cement", 0xd3d4d0);
  const front = side(5);
  front.bays(0, front.length, -0.1, h - 0.24, 2, 2, "brick", 0.024, 0xf3c087);
  front.panel(0, front.length, 0, 0.43, 0xb8b1a5, 0.04);
  front.panel(0.62, 2.04, -0.04, 2.49, "door", 0.071, 0xbacdde);
  front.box(0.4, 2.35, 2.54, 2.73, 0.026, 0.66, 0x7d746f);
  front.panel(0.8, 1.98, 2.83, 3.53, "326", 0.056);
  front.panel(3.06, 7.5, 1.47, 3.03, "glasspanel", 0.059);
  front.panel(4.32, 6.43, 5.12, 6.62, "pane", 0.059);
  const east = side(4);
  for (const i of [3, 4, 8, 9, 11, 12]) {
    const f = side(i);
    f.panel(0, f.length, 3.64, 3.92, 0x434649, 0.024);
    f.panel(0, f.length, 0, 0.32, 0x838585, 0.024);
    for (let x = 3; x < f.length - 1; x += 6.4)
      f.panel(x - 1, x + 1, 5.28, 6.68, "pane", 0.04);
  }
  door(east);
  for (const x of [12, 28, 51, 60, 63])
    east.panel(x - 0.79, x + 0.79, 1.32, 3.23, "pane", 0.036);
  for (const x of [11, 23, 40])
    east.panel(x - 0.53, x + 0.53, 0, 2.3, "exit", 0.05);
  dock(side(9), 5);
  dock(side(9), 10);
  dock(side(11), 4.1);
  dock(side(12), 5.1);
  dock(side(8), 12);
  for (const x of [6, 23, 44, 57]) plant(main, east, h, x, 4, 1.44, 1.14, 0.88);
  return h;
}

export function christie(p: Parcel) {
  const { main, side } = p,
    h = 8.48;
  shell(p, h, "brick", 0x995e4d);
  for (const i of [0, 1, 2, 3, 8]) {
    const f = side(i),
      w = f.length;
    const bays = Math.round(w / 7);
    for (let j = 0; j < bays; j++) {
      const x = (j * w) / bays,
        end = ((j + 1) * w) / bays;
      f.panel(x + 0.13, end - 0.13, 1.16, 2.99, "glasspanel", 0.033);
      f.panel(x + 0.13, end - 0.13, 4.85, 6.73, "glasspanel", 0.033);
      f.box(x + 0.025, x + 0.32, 0.01, h - 0.06, 0, 0.25, 0xc5beb1);
    }
    f.panel(0, w, 0, 0.52, 0xada999, 0.022);
    f.panel(0, w, 3.46, 4.07, "cement", 0.028);
    f.panel(0, w, 7.04, h - 0.29, "ribs", 0.024, 0xdadbd4);
  }
  const front = side(1),
    x = front.length / 2;
  front.bays(x - 5.34, x + 5.34, 0.01, 3.38, 3, 1, "shop", 0.28);
  front.panel(x - 1.4, x + 1.4, 0, 2.8, "upperdoor", 0.31);
  front.box(x - 6, x + 6, 3.39, 4.03, 0, 2.88, 0x46484b);
  front.panel(x - 3.65, x + 3.65, 4.79, 6.61, "christie", 0.29);
  front.panel(x - 6.91, x - 5.69, 2.11, 2.92, "809", 0.09);
  side(3).panel(110, 121, 4.46, 7.21, "christie", 0.27);
  for (const i of [4, 5, 6, 7]) {
    const f = side(i);
    const bays = Math.round(f.length / 12);
    for (let j = 0; j < bays; j++) {
      const middle = ((j + 0.5) * f.length) / bays;
      f.panel(middle - 3.12, middle + 3.12, 5.26, 6.81, "glasspanel", 0.038);
      if ((i === 4 && j < 4) || (i === 7 && j > 0)) dock(f, middle);
      else if (j % 4 === 1)
        f.panel(middle - 0.63, middle + 0.63, 0, 2.4, "exit", 0.05);
    }
  }
  const end = side(5);
  end.deck(54, 182, -74, -5, h + 0.04, "cement", 0xaaa8a5);
  for (const x of [8, 35, 57, 88, 111, 143, 164, 191, 212]) {
    for (const z of [18, 46, 67, 80]) {
      if (x === 212 && z > 60) continue;
      plant(main, end, h, x, z, (x + z) % 3 === 0 ? 4.6 : 2.44, 3.45, 1.23);
    }
  }
  return h;
}
