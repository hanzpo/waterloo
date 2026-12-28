import type { CityFacade } from "./city-buildings.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";

type Plan = Parameters<CityFacade>[1];
type Roof = Parameters<NonNullable<ReturnType<CityFacade>>>[0];
type Profile = [
  number: number,
  face: number,
  style: string,
  finish: string,
  porch: number,
];
const white = 0xeee7d5,
  charcoal = 0x3b3c3b;
const doors = ["woodDoor", "glassDoor", "redDoor", "oak", "entrance"];
const paint = [0xf0e5cf, 0xc6d2d3, 0xe4e4dd, 0xe0c8ab, 0xeceae1, 0xb6c2ba];
const masonry = [0xfff7eb, 0xf5efe6, 0xe7d4bf, 0xeae5de, 0xdccdc3];

export function numberPlate(
  f: Frontage,
  x: number,
  y: number,
  no: number,
  d = 0.095,
) {
  if (!no) return;
  const text = String(no),
    start = x - text.length * 0.055;
  f.panel(
    start - 0.035,
    x * 2 - start + 0.035,
    y - 0.035,
    y + 0.23,
    0x282421,
    d,
  );
  for (let i = 0; i < text.length; i++) {
    const a = start + i * 0.11;
    f.panel(a, a + 0.11, y, y + 0.195, "n" + text[i], d + 0.006);
  }
}

function canopy(
  m: FrontageMesh,
  f: Frontage,
  x: number,
  depth: number,
  style: string,
  skin: string,
  seed: number,
) {
  const wide = style === "anne" || style === "porch" || style === "semi";
  const fascia = seed % 5 === 1 ? charcoal : white;
  const span = wide
    ? Math.min(7.6, f.length - 0.42)
    : Math.min(3, f.length - 0.42);
  const a = Math.max(0.21, Math.min(x - span / 2, f.length - span - 0.21)),
    b = a + span;
  const h = 2.49,
    front = depth - 0.19;
  f.deck(a, b, -0.015, depth, 0.076, "sill", 0xb4ada3);
  f.panel(a, b, -0.03, 0.076, "base", depth);
  f.box(a - 0.1, b + 0.1, h, h + 0.156, -0.01, depth, fascia);
  const slope = wide ? 0.56 : 0.35;
  m.quad(
    f.point(a - 0.1, depth),
    f.point(b + 0.1, depth),
    f.point(b + 0.1),
    f.point(a - 0.1),
    h + 0.156,
    h + 0.156 + slope,
    "shingle",
    0x969392,
  );
  for (const left of [true, false]) {
    const u = left ? a - 0.1 : b + 0.1;
    m.wall(
      f.point(u, left ? 0 : depth),
      f.point(u, left ? depth : 0),
      h + 0.156,
      left ? [h + 0.156, h + 0.156 + slope] : [h + 0.156 + slope, h + 0.156],
      "siding",
      fascia,
    );
  }
  if (depth < 1.1) return;
  for (const u of [a + 0.135, b - 0.135]) {
    if (Math.abs(x - u) < 0.78) continue;
    const pier = wide ? 0.165 : 0.126;
    f.box(
      u - pier,
      u + pier,
      0.043,
      0.84,
      front - pier,
      front + pier,
      skin,
      undefined,
      true,
    );
    f.box(
      u - 0.085,
      u + 0.085,
      0.822,
      h + 0.01,
      front - 0.085,
      front + 0.085,
      fascia,
      undefined,
      true,
    );
    f.stop(u, u, front, pier, -0.2, h);
    const v = x + (u < x ? -0.81 : 0.81);
    if (Math.abs(v - u) > 0.57) {
      f.panel(u, v, 0.094, 0.94, "railing", front, fascia);
      f.panel(v, u, 0.094, 0.94, "railing", front, fascia);
      f.box(
        v - 0.044,
        v + 0.044,
        0.065,
        0.962,
        front - 0.045,
        front + 0.045,
        fascia,
        undefined,
        true,
      );
      f.stop(u, v, front, 0.05, -0.2, 0.94);
    }
  }
}

function gable(
  f: Frontage,
  i: number,
  plan: Plan,
  roof: Roof,
  wall: string,
  tint: number,
  front: boolean,
  style: string,
) {
  const w = f.length,
    cut = roof.cuts.get(i),
    ring = plan.ring;
  const left = roof.level(ring[(i + 1) % ring.length])!,
    right = roof.level(ring[i])!,
    eave = roof.eave;
  const points = [[0, left]];
  if (cut) points.push([(1 - cut.t) * w, roof.level(cut.r)!]);
  points.push([w, right]);
  const paint =
    style === "anne"
      ? "shakes"
      : style === "porch" || style === "cottage"
        ? "siding"
        : wall;
  for (let j = 1; j < points.length; j++) {
    const [x, h] = points[j - 1],
      [u, y] = points[j];
    if (Math.max(h, y) > eave + 0.001)
      f.panel(x, u, eave, [y, h], paint, 0, paint === wall ? tint : 0xf1e3cf);
    if (front || w > 4)
      f.panel(
        x,
        u,
        [h - 0.14, y - 0.14],
        [y, h],
        style === "works" ? charcoal : white,
        0.049,
      );
  }
  if (!front || !cut || w < 3) return;
  const [mid, high] = points[1];
  const span = Math.min(w - mid, mid);
  if (high - eave > 1.55 && span > 1.68) {
    const skin = style === "anne" ? "arched" : "sash1";
    f.panel(mid - 0.41, mid + 0.41, eave + 0.16, eave + 1.12, skin, 0.045);
  } else if (high - eave > 1.05 && span > 1.3)
    f.panel(mid - 0.29, mid + 0.29, eave + 0.24, eave + 0.64, "vent", 0.052);
}

function windows(
  f: Frontage,
  p: Plan,
  i: number,
  n: number,
  level: number,
  y: number,
  h: number,
  front: boolean,
  style: string,
  entry: number,
) {
  const bay = f.length / n;
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * bay;
    if (!level && Math.abs(entry - x) < bay * 0.5 + 0.05) continue;
    const v = (j * 11 + level * 29 + p.seed + i) % 17;
    if (!front && v % 5 === 0) continue;
    const multi = front && bay > 2.1 && (!level || v % 3 === 1);
    const w = Math.min(
      bay - 0.48,
      multi ? (style === "bungalow" ? 2.86 : 2.02) : 1.11,
    );
    const l = x - w / 2,
      r = x + w / 2;
    const top = y + h - 0.42,
      bot = top - Math.min(h - 0.94, front ? 1.74 : 1.39);
    const home = multi ? "pair" + (v % 3) : "sash" + (v % 4);
    const skin =
      style === "works"
        ? "panes"
        : style === "tudor"
          ? "shutters"
          : style === "anne" && level && !multi
            ? "arched"
            : style === "walkup" && multi
              ? "paired"
              : home;
    if (front) {
      f.panel(
        l - 0.064,
        r + 0.064,
        bot - 0.069,
        top + 0.089,
        style === "walkup" ? charcoal : white,
        0.032,
      );
      f.panel(l - 0.115, r + 0.115, bot - 0.113, bot + 0.017, "stone", 0.066);
      if (style === "anne" || style === "villa")
        f.panel(l - 0.14, r + 0.14, top + 0.04, top + 0.2, "foundation", 0.069);
    }
    f.panel(l, r, bot, top, skin, 0.055);
    if (front && style === "walkup" && level > 0 && n > 2 && j % 3 === 0) {
      f.box(l - 0.18, r + 0.18, y - 0.07, y + 0.06, 0, 0.94, 0xb7ab9d);
      f.panel(l - 0.18, r + 0.18, y + 0.054, y + 1.03, "railing", 0.918);
    }
  }
}

export function houseWalls(
  m: FrontageMesh,
  profiles: Record<number, (string | number)[]>,
): CityFacade {
  return (id, p) => {
    const profile = profiles[id] as Profile | undefined;
    if (!profile) return;
    return (roof) => {
      const [number, face, style, wall, depth] = profile;
      const { ring, seed, front } = p;
      const works = style === "works",
        garage = style === "garage";
      const palette = wall === "board" || wall === "siding" ? paint : masonry;
      const tint = palette[(seed >>> 8) % palette.length];
      const eave = roof.eave,
        levels = garage
          ? 1
          : works
            ? Math.max(1, Math.floor(eave / 3.3))
            : Math.max(1, Math.round(eave / 3.02));
      const step = eave / levels;
      for (let i = 0; i < ring.length; i++) {
        const f = m.face(ring[(i + 1) % ring.length], ring[i]),
          w = f.length;
        const show = i === face,
          door = i === front;
        const spans = p.visible?.[i];
        if (spans) {
          for (let j = 0; j < spans.length; j += 2)
            f.panel(
              (1 - spans[j + 1]) * w,
              (1 - spans[j]) * w,
              -0.081,
              eave,
              wall,
              0,
              tint,
            );
          continue;
        }
        const split =
          levels > 1 && style === "cottage" && seed % 3 === 1 ? step : eave;
        const count = Math.max(1, Math.round(w / 4.3));
        f.bays(
          0,
          w,
          -0.08,
          split,
          count,
          Math.ceil(split / 4.3),
          wall,
          0,
          tint,
        );
        if (split < eave)
          f.bays(0, w, split, eave, count, 1, "siding", 0, white);
        gable(f, i, p, roof, wall, tint, show, style);
        if (w < 1.41) continue;
        if (show || door) f.panel(0, w, -0.025, 0.34, "base", 0.021, 0xbab7b1);
        const n = door
          ? p.bays[i]
          : Math.max(1, Math.round(w / (show ? 3.31 : 4.9)));
        const bay = w / n;
        const x = door
          ? w - (p.door + 0.5) * bay
          : show && !garage && !works
            ? (seed % 2 ? 0.5 : n - 0.5) * bay
            : -10;
        if (!garage && w >= 1.82)
          for (let level = 0; level < levels; level++)
            windows(f, p, i, n, level, level * step, step, show, style, x);
        if ((works || garage) && show && w > 3.4) {
          const u = door ? x : w / 2,
            half = Math.min(u - 0.1, w - u - 0.1, 2.5);
          f.panel(
            u - half,
            u + half,
            0.04,
            Math.min(eave - 0.25, 3.75),
            garage ? "garage" : "garageDoor",
            0.059,
          );
          if (w > 7 && number) numberPlate(f, u, eave - 0.56, number);
          continue;
        }
        if (x < 0) continue;
        const paired = style === "semi" && bay > 2.18;
        const half = Math.min(paired ? 0.94 : 0.62, x - 0.06, w - x - 0.06);
        f.panel(
          x - half - 0.042,
          x + half + 0.042,
          0.014,
          2.334,
          0x363536,
          0.046,
        );
        f.panel(
          x - half,
          x + half,
          0.05,
          2.28,
          paired ? "doorPair" : works ? "service" : doors[seed % doors.length],
          0.061,
        );
        if (show) {
          if (w >= 3.32 && depth && eave >= 3.08 && !works)
            canopy(m, f, x, depth, style, wall, seed);
          numberPlate(f, x, 2.29, number);
        }
      }
    };
  };
}
