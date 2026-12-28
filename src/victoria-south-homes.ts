import type { Frontage } from "./king-student-mesh.ts";
import {
  charcoal,
  ivory,
  panel,
  plant,
  sign,
  upright,
  type Building,
} from "./victoria-south-block.ts";

const masonry = [0xe8dacf, 0xdbb6a4, 0xffeadd, 0xc2b4ae, 0xe6dfd1, 0xfbf0e7];
const siding = [0xe2e1dc, 0xd1c3ae, 0xc0c6bd, 0x9daab3, 0xf5eee4, 0xb8bbb8];
const shingles = [0xb8bdc0, 0xd5b9a3, 0x94989d, 0x8b8580, 0xb3aaa0, 0x818991];

function roof(p: Building, h: number, tone: number) {
  const f = p.side(p.street);
  const [x, z] = f.point(0),
    [u, v] = f.point(1);
  const dx = u - x,
    dz = v - z;
  let l = 0,
    r = f.length,
    near = 0,
    far = 0;
  for (const [a, b] of p.ring) {
    const along = (a - x) * dx + (b - z) * dz,
      depth = (b - z) * dx - (a - x) * dz;
    l = Math.min(l, along);
    r = Math.max(r, along);
    near = Math.max(near, depth);
    far = Math.min(far, depth);
  }
  const over = [478, 480, 456, 458].includes(Number(p.address)) ? 0.046 : 0.19;
  const corners = [
    f.point(l - over, near + over),
    f.point(r + over, near + over),
    f.point(r + over, far - over),
    f.point(l - over, far - over),
  ];
  const front =
    p.style === "front" || (p.style === "hip" && r - l < near - far);
  const hip = p.style === "hip";
  const width = front ? r - l : near - far;
  const length = front ? near - far : r - l;
  const inset = hip ? Math.min(width * 0.41, length * 0.44) : 0;
  const top = h + Math.min(hip ? 2.32 : 3.05, width * (hip ? 0.237 : 0.35));
  const span = (l + r) / 2,
    middle = (far + near) / 2;
  const a = front
    ? f.point(span, near + over - inset)
    : f.point(r + over - inset, middle);
  const b = front
    ? f.point(span, far - over + inset)
    : f.point(l - over + inset, middle);
  const ridge = front ? [a, a, b, b] : [b, a, a, b];
  const trim = p.finish === "clinker" ? 0xdbd7d1 : ivory;
  f.deck(l - over, r + over, near + over, far - over, h - 0.135, 0xbebbb4);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = p.main.face(corners[i], corners[j]);
    const w = side.length;
    side.panel(0, w, h - 0.14, h, trim);
    if (!hip && ridge[i] === ridge[j]) {
      const cover = p.levels === 1 ? "planks" : p.finish;
      side.panel(0, w / 2, h, [top, h], cover, 0, siding[tone]);
      side.panel(w / 2, w, h, [h, top], cover, 0, siding[tone]);
      const edge = p.trim.face(corners[i], corners[j]);
      edge.panel(
        0,
        w / 2,
        [h - 0.03, top - 0.135],
        [top + 0.018, h + 0.075],
        trim,
        0.017,
      );
      edge.panel(
        w / 2,
        w,
        [top - 0.135, h - 0.03],
        [h + 0.075, top + 0.018],
        trim,
        0.017,
      );
      if (top > h + 1.83) {
        const attic = top > h + 2.45;
        panel(
          edge,
          w / 2,
          attic ? 0.76 : 0.48,
          h + 0.38,
          attic ? 1.04 : 0.41,
          attic ? "sash2" : "louvre",
          0.036,
        );
      }
    } else
      p.main.quad(
        corners[i],
        corners[j],
        ridge[j],
        ridge[i],
        h,
        top,
        "shingle",
        shingles[tone],
      );
  }
  if (width > 5 && length > 8 && tone % 2 === 0) {
    const c = span + (r - l) * 0.23;
    const d = middle - (near - far) * 0.14;
    const y = top + 0.56;
    const roofline = p.side(p.street, p.trim);
    roofline.box(
      c - 0.29,
      c + 0.29,
      h - 0.02,
      y,
      d - 0.32,
      d + 0.32,
      "brick",
      "brick",
      true,
    );
    roofline.box(
      c - 0.35,
      c + 0.35,
      y,
      y + 0.09,
      d - 0.38,
      d + 0.38,
      charcoal,
      charcoal,
      true,
    );
  }
  return top;
}

function porch(p: Building, wide: boolean, tone: number) {
  const f = p.side(p.entry, p.trim);
  const w = f.length,
    x = p.door;
  const l = wide ? 0.25 : Math.max(0.05, x - 1.21),
    r = wide ? w - 0.25 : Math.min(w - 0.05, x + 1.21);
  const d = wide ? 1.55 : 0.86;
  f.deck(l, r, 0, d + 0.18, 0.048, "paving", 0xe2ddd6);
  const finish = tone === 2 ? charcoal : ivory;
  p.trim.quad(
    f.point(l, d),
    f.point(r, d),
    f.point(r),
    f.point(l),
    2.58,
    2.96,
    "shingle",
    shingles[tone],
  );
  p.trim.wall(f.point(l), f.point(l, d), 2.54, [2.58, 2.96], finish);
  p.trim.wall(f.point(r, d), f.point(r), 2.54, [2.96, 2.58], finish);
  f.deck(l, r, d, 0, 2.54, 0x9c968f);
  f.panel(l, r, 2.44, 2.61, finish, d + 0.012);
  if (!wide) return;
  for (const u of [l + 0.13, r - 0.13]) {
    upright(f, u, 2.5, d - 0.13, 0.074, finish);
    f.box(
      u - 0.145,
      u + 0.145,
      0.032,
      0.76,
      d - 0.275,
      d + 0.015,
      p.finish,
      p.finish,
      true,
    );
    if (Math.abs(u - x) > 2.08) {
      const left = u < x ? u + 0.095 : x + 0.85,
        right = u < x ? x - 0.85 : u - 0.095;
      f.panel(left, right, 0.14, 0.92, "rail", d - 0.12);
      f.panel(right, left, 0.14, 0.92, "rail", d - 0.16);
      f.stop(left, right, d - 0.14, 0.05, 0, 0.92);
    }
  }
}

function windows(
  f: Frontage,
  g: Frontage,
  a: number,
  b: number,
  level: number,
  street: boolean,
  tone: number,
) {
  const w = b - a;
  if (w < (street ? 1.54 : 2.35)) return;
  const count = Math.max(1, Math.floor(w / (street ? 2.92 : 4.1)));
  const pane = street && w / count > 2.43 && (level === 0 || tone % 2 === 0);
  const width = pane
    ? Math.min(2.49, (w / count) * 0.73)
    : Math.min(1.05, (w / count) * 0.56);
  const y = 0.92 + 2.74 * level,
    h = street ? 1.42 : 1.14;
  for (let j = 0; j < count; j++) {
    const x = a + ((j + 0.5) * w) / count;
    panel(
      f,
      x,
      width,
      y,
      h,
      pane ? "pair" + ((tone + j) % 2) : "sash" + ((tone + level + j) % 3),
      0.037,
    );
    if (!street) continue;
    panel(g, x, width + 0.16, y - 0.109, 0.105, "sill", 0.054);
    if (tone === 0 || tone === 4 || level === 1)
      panel(g, x, width + 0.1, y + h + 0.016, 0.103, ivory, 0.053);
    if (!pane && tone === 1 && w / count > 2.24) {
      for (const s of [-1, 1])
        panel(
          g,
          x + s * (width / 2 + 0.186),
          0.29,
          y,
          h,
          "louvre",
          0.049,
          0x687e89,
        );
    }
  }
}

export function home(p: Building) {
  const [, z] = p.ring[0];
  const tone = Math.round(z * 10) % 6;
  const h = p.levels * 2.74 + 0.57;
  const sidingWall = p.finish === "siding" || p.finish === "planks";
  const tint = (sidingWall ? siding : masonry)[tone];
  const porchFront =
    p.street === p.entry &&
    p.side(p.entry).length > 4.3 &&
    p.door > 1.18 &&
    tone !== 3;
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i),
      g = p.side(i, p.trim);
    const w = f.length,
      street = i === p.street,
      door = i === p.entry;
    const upper = p.levels > 1 && tone % 3 === 0 && !sidingWall;
    const bays = Math.max(1, Math.round(w / 5.5));
    f.bays(
      0,
      w,
      -0.06,
      upper ? 3.03 : h,
      bays,
      upper ? 1 : p.levels,
      p.finish,
      0,
      tint,
    );
    if (upper) f.bays(0, w, 3.03, h, bays, 1, "planks", 0, siding[tone]);
    if (w < 1.23) continue;
    if (street || door)
      g.panel(0.02, w - 0.02, 0.035, 0.37, "base", 0.016, 0xaaa49d);
    if (door) {
      panel(
        f,
        p.door,
        1.1,
        0.047,
        2.19,
        ["woodDoor", "storm", "redDoor"][tone % 3],
        0.058,
      );
      windows(f, g, 0, p.door - 0.75, 0, street, tone);
      windows(f, g, p.door + 0.75, w, 0, street, tone);
    } else windows(f, g, 0, w, 0, street, tone);
    if (p.levels > 1) windows(f, g, 0, w, 1, street, tone);
    if (street && w > 4.31) {
      g.panel(0.08, 0.16, 0.12, h - 0.16, ivory, 0.066);
      if (w > 5.2) panel(g, w - 0.78, 0.43, 0.16, 0.29, "vent", 0.056);
    }
  }
  if (p.side(p.entry).length > 2.34) porch(p, porchFront, tone);
  const address = p.address;
  const mark =
    address === 182
      ? "law"
      : address === 178
        ? "sprout"
        : address === 170
          ? "salon"
          : undefined;
  if (mark) {
    const f = p.side(p.street);
    const x = f.length * (address === 170 ? 0.22 : 0.76);
    sign(
      p.main,
      f.point(x, 4.12),
      f.point(x + 1, 4.12),
      2.43,
      0.61,
      mark === "law" ? 1.21 : mark === "sprout" ? 0.57 : 0.98,
      mark,
      mark === "law" ? charcoal : ivory,
    );
  }
  return roof(p, h, tone);
}

function stack(p: Building, i: number) {
  const f = p.side(i),
    g = p.side(i, p.trim),
    w = f.length;
  const modern = p.address === 663;
  const tall = p.levels >= 6;
  const floor = tall ? 2.94 : 2.81;
  const n = Math.max(1, Math.round(w / (tall ? 4.38 : 4.22)));
  for (let k = 0; k < p.levels; k++) {
    const y = 0.16 + k * floor;
    const balcony =
      tall &&
      k > 0 &&
      w >= 7.5 &&
      (modern || p.levels < 8 || i === p.street || i % 4 === 0);
    const skin = modern
      ? "suite" + ((i + 1) % 3)
      : balcony
        ? "balcony"
        : "walk" + ((i + k) % 3);
    const tint = modern
      ? 0xf5f7fc
      : p.address === 215 || p.address === 205
        ? 0xddc7b8
        : 0xffede0;
    f.bays(0, w, y, y + floor, n, 1, skin, 0, tint);
    if (balcony) {
      const step = w / n;
      for (let j = 0; j < n; j += modern ? 1 : 2) {
        const l = j * step + 0.09,
          r = (j + 1) * step - 0.09;
        g.box(l, r, y - 0.122, y + 0.03, 0, 1.04, ivory);
        g.panel(
          l + 0.03,
          r - 0.03,
          y + 0.03,
          y + 1.03,
          modern ? "guard" : "rail",
          1.03,
        );
        p.trim.wall(
          g.point(l, 0),
          g.point(l, 1.04),
          y + 0.03,
          y + 1.03,
          "guard",
        );
        p.trim.wall(
          g.point(r, 1.04),
          g.point(r, 0),
          y + 0.03,
          y + 1.03,
          "guard",
        );
      }
    }
  }
}

export function apartments(p: Building) {
  const rows = p.style === "rows",
    dark = p.address === 600 || p.address === 660;
  const h = (p.levels >= 6 ? 2.94 : 2.81) * p.levels + 0.58;
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i),
      g = p.side(i, p.trim),
      w = f.length;
    if (rows || w < 3.36) {
      const cover = dark
        ? i % 2 === 0
          ? "clad"
          : "grey"
        : rows
          ? p.finish
          : "brick";
      f.bays(
        0,
        w,
        -0.04,
        h,
        Math.ceil(w / 5),
        p.levels,
        cover,
        0,
        dark ? 0x646369 : 0xddc9b8,
      );
      if (w >= 3.32) {
        const n = Math.max(
          1,
          Math.round(w / (p.address === 660 ? 3.96 : 5.27)),
        );
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) * w) / n;
          for (let k = 1; k < p.levels; k++) {
            panel(
              f,
              x,
              Math.min(2.26, (w / n) * 0.56),
              k * 2.81 + 0.73,
              1.56,
              dark ? "pane" : "pair0",
            );
            if (p.address === 600 && k === 1 && w > 3.81) {
              g.box(
                x - 1.66,
                x + 1.66,
                k * 2.81 + 0.18,
                k * 2.81 + 0.31,
                0,
                0.94,
                charcoal,
              );
              panel(g, x, 3.23, k * 2.81 + 0.31, 0.93, "guard", 0.96);
            }
          }
          if (i === p.entry && Math.abs(p.door - x) < 2.05) continue;
          const door = i === p.street || p.address === 600;
          panel(
            f,
            x,
            door ? 1.04 : 1.7,
            door ? 0.051 : 0.89,
            door ? 2.24 : 1.42,
            door ? "storm" : "pair1",
          );
        }
      }
    } else {
      stack(p, i);
      f.panel(0, w, -0.055, 0.16, "base");
      f.panel(0, w, h - 0.42, h, ivory);
    }
    f.panel(0, w, h - 0.112, h, charcoal, 0.016);
  }
  const e = p.side(p.entry),
    x = p.door;
  panel(
    e,
    x,
    rows ? 1.08 : 1.86,
    0.049,
    2.35,
    rows ? "woodDoor" : "entry",
    0.087,
  );
  e.box(x - 1.17, x + 1.17, 2.45, 2.64, 0.01, 1.24, dark ? charcoal : ivory);
  e.deck(x - 1.09, x + 1.09, 0, 1.48, 0.056, "paving");
  p.main.cap(p.ring, h, "roof", p.address === 663 ? 0xf5f4ed : 0xb5b2ac);
  if (p.levels >= 5) {
    const g = p.side(p.street, p.trim);
    plant(g, g.length / 2, -4.68, h, 2.73);
    plant(g, g.length / 2, -7.64, h, 2.25);
  }
  return h;
}
