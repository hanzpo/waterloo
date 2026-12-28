import type { Frontage } from "./king-student-mesh.ts";
import type { Parcel } from "./wellington-lots.ts";
import { door, plant, rectangle, shell } from "./wellington-lots.ts";

const slate = 0x292e35,
  limestone = 0xe6e1d6;
const podium = 14.1;

function balconies(f: Frontage, l: number, r: number, y: number, duo: boolean) {
  const trim = duo ? 0x969b9f : 0x626871;
  f.deck(l, r, 0, 1.49, y, 0x797b7d);
  f.deck(l, r, 1.49, 0, y - 0.2, 0xadaeab);
  f.panel(l, r, y - 0.2, y, trim, 1.49);
  f.bays(
    l,
    r,
    y,
    y + 1.06,
    Math.ceil((r - l) / 8),
    1,
    "rail",
    1.45,
    duo ? 0xe4f1ff : 0xabb7c4,
  );
  f.panel(l, r, y + 1.06, y + 1.12, slate, 1.45);
}

function tower(
  { main }: Parcel,
  axis: Frontage,
  x: number,
  z: number,
  w: number,
  d: number,
  floors: number,
  top: number,
) {
  const corners = rectangle(axis, x, z, w, d);
  const duo = floors === 36;
  const count = floors - 4;
  const step = (top - podium) / count;
  corners.forEach((a, i) => {
    const f = main.face(a, corners[(i + 1) % 4]),
      width = f.length;
    f.stop(0, width, 0, 0.04, podium, top);
    const bays = Math.round(width / 6.3);
    const span = width / bays;
    const l = i % 2 ? 0.12 : span + 0.16,
      r = i % 2 ? width - span - 0.16 : width - 0.12;
    for (let j = 0; j < count; j++) {
      const y = podium + j * step;
      for (let k = 0; k < bays; k++) {
        const tone = k === 0 && i % 2 === 0 ? 0xcbced3 : 0xffffff;
        f.panel(
          span * k,
          span * (k + 1),
          y,
          y + step,
          "unit" + ((j * 7 + k * 5 + i + Math.floor((j + k) / 4)) % 3),
          0,
          tone,
        );
      }
      if (j > 0) balconies(f, l, r, y, duo);
    }
    for (const u of [l, r]) {
      const end = main.face(
        f.point(u, u === l ? 0 : 1.49),
        f.point(u, u === l ? 1.49 : 0),
      );
      for (let j = 1; j < count; j++) {
        const y = podium + j * step;
        end.panel(0, 1.49, y - 0.2, y, 0x8c8e91);
        end.panel(0, 1.49, y, y + 1.08, "rail", 0, 0xb9c5cd);
      }
    }
    const pier = i % 2 ? r : l;
    const frame = duo ? 0xbbbfc2 : limestone;
    f.box(
      pier - 0.15,
      pier + 0.15,
      podium + 0.02,
      top - 0.5,
      0,
      1.53,
      frame,
      0x9c9c98,
    );
    const shade = duo ? slate : 0xa08055;
    for (const u of i % 2 ? [width - 0.45, width - 1.12] : [0.03, 0.7])
      f.box(u, u + 0.41, podium + 0.04, top - 0.6, 0, 0.35, shade);
    f.box(
      0.02,
      width - 0.02,
      top - 0.52,
      top + 0.35,
      -0.01,
      1.58,
      frame,
      0x929496,
      true,
    );
  });
  main.cap(corners, top, "roof", 0xcdcfd2);
  plant(main, axis, top, x + 0.23 * w, z + 0.27 * d, 0.52 * w, 0.48 * d, 4.6);
  plant(
    main,
    axis,
    top + 4.6,
    x + 0.29 * w,
    z + 0.36 * d,
    0.26 * w,
    0.22 * d,
    1.2,
  );
  for (let k = 0; k < 4; k++)
    plant(main, axis, top, x + 4 + k * 4.8, z + 2, 2.2, 3);
}

function base(p: Parcel, duo: boolean) {
  const { main, ring, side } = p;
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    const stone = duo || i < 7 || i === 9;
    f.panel(0, w, -0.32, 0.13, 0x5c5b59);
    f.panel(0, w, 0.13, 4.1, slate);
    f.bays(
      0,
      w,
      4.1,
      podium - 0.26,
      Math.ceil(w / 6),
      3,
      stone ? "ribs" : "red",
      0,
      stone ? (duo ? 0x595d64 : limestone) : 0xd4b3a9,
    );
    f.panel(0, w, podium - 0.26, podium, 0x51575b);
    if (w < 2) return;
    const lobby = duo ? i === 6 : i === 3;
    const n = lobby ? 3 : Math.max(1, Math.round(w / 4.6));
    for (let j = 0; j < n; j++) {
      const l = (j * w) / n,
        r = ((j + 1) * w) / n;
      f.panel(l + 0.17, r - 0.17, 0.13, 3.81, "shop", 0.028);
      const c = duo ? 0x988978 : stone ? limestone : 0x8d5142;
      f.box(l + 0.04, l + 0.22, 0.01, 4.16, 0, 0.17, c);
      if (duo) {
        f.bays(l + 0.12, r - 0.42, 4.34, podium - 0.74, 1, 3, "unit2", 0.034);
        f.panel(r - 0.42, r - 0.05, 4.18, podium - 0.42, "clad", 0.045);
      } else if (stone)
        f.bays(
          l + 0.14,
          r - 0.14,
          4.34,
          podium - 0.74,
          1,
          3,
          "band",
          0.034,
          0xd2d4d4,
        );
      else
        f.bays(
          l + 0.25,
          r - 0.25,
          4.21,
          podium - 0.66,
          1,
          3,
          "tall",
          0.034,
          0xd5c8c3,
        );
    }
    if (w > 5 && !lobby) {
      f.box(0.85, w - 0.85, 3.66, 4.09, 0.01, 0.77, slate, 0x453e38);
    }
  });
  main.cap(ring, podium, "roof", 0xe2dbcf);
}

function lobby(f: Frontage, logo: string) {
  const x = f.length / 2;
  door(f, x, logo === "duo" ? "25" : undefined, "upperdoor");
  f.box(0.25, f.length - 0.25, 3.24, 4.26, 0.02, 2.65, slate, 0x494643);
  f.panel(x - 2.05, x + 2.05, 3.27, 4.23, logo, 2.68);
  f.deck(0.35, f.length - 0.35, 2.55, 0.25, 3.221, "clad");
}

export function union(p: Parcel) {
  const { side, ring, main } = p;
  base(p, false);
  lobby(side(3), "station");
  door(side(5), 1.28, "5", "upperdoor");
  door(side(0), 4, "15", "upperdoor");
  side(9).panel(3.4, 10, 4.39, 5.99, "station", 0.08);
  const axis = main.face(ring[12], ring[7]);
  tower(p, axis, 3, 4.5, 31, 25.5, 18, 56.3);
  tower(p, axis, 61, 6, 28, 27, 28, 87.8);
  for (let i = 0; i < 5; i++)
    plant(main, axis, podium, 42 + i * 3, 29, 2.17, 4, 1.46);
  return podium;
}

export function duo(p: Parcel) {
  base(p, true);
  lobby(p.side(6), "duo");
  const axis = p.side(16);
  tower(p, axis, 1.7, 2, 33, 26.5, 36, 109);
  for (let i = 0; i < 3; i++)
    plant(p.main, axis, podium, 4 + i * 6, 32, 4, 3, 1.7);
  axis.deck(2.2, 31.9, -46.6, -37, podium + 0.04, 0x968977);
  for (const d of [38, 45])
    axis.deck(3, 31, -d - 1, -d, podium + 0.065, 0xaf5c43);
  for (const l of [3, 30])
    axis.deck(l, l + 1, -44.99, -39.01, podium + 0.065, 0xaf5c43);
  return podium;
}

export function kingCorner(p: Parcel) {
  shell(p, 7.2, "red", 0xd4c1ac);
  for (const i of [2, 3, 5, 6]) {
    const f = p.side(i),
      w = f.length;
    f.bays(0.46, w - 0.46, 0.34, 3.14, Math.round(w / 4), 1, "glass", 0.026);
    f.box(0.7, w - 0.7, 3.2, 3.69, 0.01, 0.64, 0x302e2b);
    f.bays(
      0.24,
      w - 0.24,
      4,
      6.6,
      Math.round(w / 6),
      1,
      "brickwindow",
      0.025,
      0xe1d2bf,
    );
  }
  door(p.side(5));
  plant(p.main, p.side(2), 7.2, 7, 4, 3, 4);
  return 7.2;
}
