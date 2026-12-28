import type { Frontage } from "./king-student-mesh.ts";

const trim = 0xf0ede5,
  shadow = 0x393739,
  bronze = 0x534740;
const siding = [0xe6decf, 0xbac1bd, 0xe4e6df, 0xcac1af, 0x8b989c];
const doors = ["woodDoor", "redDoor", "glassDoor", "woodDoor"];

function porch(
  f: Frontage,
  x: number,
  wide: boolean,
  traditional: boolean,
  color: number,
) {
  const w = f.length;
  const a = wide ? Math.max(0.19, x - 3.28) : Math.max(0.13, x - 0.94);
  const b = wide ? Math.min(w - 0.19, x + 3.28) : Math.min(w - 0.13, x + 0.94);
  const depth = wide ? 1.53 : 0.96;
  const y = traditional ? 2.77 : 2.48;
  f.box(a, b, 0.012, 0.117, 0, depth, "base", "apron");
  f.box(a - 0.1, b + 0.1, y, y + 0.158, 0, depth + 0.14, trim, trim);
  f.deck(a - 0.14, b + 0.14, 0, depth + 0.19, y + 0.177, "shingle", 0x827970);
  if (!wide) return;
  for (const u of [a + 0.13, b - 0.13]) {
    f.box(
      u - 0.086,
      u + 0.086,
      0.115,
      y + 0.006,
      depth - 0.25,
      depth - 0.08,
      trim,
      trim,
      true,
    );
    f.box(
      u - 0.154,
      u + 0.154,
      0.117,
      0.79,
      depth - 0.31,
      depth - 0.019,
      "brick",
      "brick",
      true,
    );
    f.box(
      u - 0.176,
      u + 0.176,
      0.792,
      0.86,
      depth - 0.33,
      depth,
      color,
      color,
      true,
    );
  }
  for (const [l, r] of [
    [a + 0.24, x - 0.75],
    [x + 0.75, b - 0.24],
  ]) {
    if (r - l < 0.43) continue;
    f.panel(l, r, 0.118, 0.88, "railing", depth - 0.15);
    f.box(l - 0.03, r + 0.03, 0.884, 0.952, depth - 0.2, depth - 0.096, trim);
  }
}

function opening(
  f: Frontage,
  trimFace: Frontage,
  x: number,
  y: number,
  w: number,
  h: number,
  variant: number,
  detail: boolean,
  heritage: boolean,
) {
  const a = x - w / 2,
    b = x + w / 2;
  const texture = w > 1.64 ? "pair" + (variant % 3) : "sash" + (variant % 4);
  const edge = heritage ? 0xdbceb3 : trim;
  if (detail) {
    f.panel(a - 0.075, b + 0.075, y - 0.056, y + h + 0.068, edge, 0.026);
    trimFace.box(
      a - 0.118,
      b + 0.118,
      y - 0.124,
      y - 0.051,
      0.012,
      0.152,
      "base",
      edge,
    );
    if (heritage)
      trimFace.box(
        a - 0.107,
        b + 0.107,
        y + h + 0.078,
        y + h + 0.221,
        0.006,
        0.111,
        edge,
      );
  }
  f.panel(a, b, y, y + h, texture, 0.048);
}

export function residential(
  f: Frontage,
  d: Frontage,
  form: string,
  street: boolean,
  door: number,
  floors: number,
  height: number,
  seed: number,
) {
  const w = f.length;
  const hero = street || door > 0,
    heritage = form === "porch" || form === "convent";
  const wide = form === "row",
    ranch = form === "ranch";
  const step = height / floors;
  const paint = siding[(seed >>> 6) % siding.length];
  if (!hero && w < 2.1) return;
  if (door > 0) {
    const half = Math.min(wide ? 0.81 : 0.55, door - 0.14, w - door - 0.14);
    if (half > 0.33) {
      f.panel(
        door - half - 0.073,
        door + half + 0.073,
        0.043,
        2.364,
        trim,
        0.027,
      );
      f.panel(
        door - half,
        door + half,
        0.055,
        2.305,
        wide ? "doorPair" : doors[(seed >>> 8) % doors.length],
        0.048,
      );
      if (street && w >= 3.74) {
        porch(d, door, heritage || wide, heritage, paint);
      } else if (w > 2.5)
        d.box(door - 0.83, door + 0.83, 2.41, 2.53, 0, 0.62, trim);
    }
  }
  if (hero && step > 2.6 && floors > 1 && !heritage && seed & 2) {
    f.bays(
      0,
      w,
      step + 0.04,
      height - 0.115,
      Math.ceil(w / 4),
      floors - 1,
      "whiteBoard",
      0.013,
      paint,
    );
    f.panel(0, w, step - 0.048, step + 0.068, trim, 0.033);
  }
  for (let floor = 0; floor < floors; floor++) {
    const base = floor * step;
    const left = door > 0 && !floor ? door - (wide ? 1.29 : 1.02) : 0;
    const right = door > 0 && !floor ? door + (wide ? 1.29 : 1.02) : 0;
    for (const [l, r] of [
      [0, left],
      [right, w],
    ]) {
      const span = r - l;
      if (span < 1.46) continue;
      const count = Math.max(
        1,
        Math.round(span / (hero ? (ranch ? 4.86 : 3.04) : 4.32)),
      );
      const pitch = span / count;
      const h = Math.min(step - 1.14, heritage ? 1.58 : ranch ? 1.29 : 1.39);
      const full = hero && !floor && pitch > 2.93 && !heritage;
      const width = Math.min(
        pitch - 0.74,
        full ? 2.43 : heritage ? 1.06 : 1.48,
      );
      if (width < 0.53) continue;
      for (let j = 0; j < count; j++) {
        const x = l + (0.5 + j) * pitch;
        opening(
          f,
          d,
          x,
          base + Math.max(0.67, (step - h) * 0.57),
          width,
          h,
          (seed >>> 5) + floor + j,
          hero,
          heritage,
        );
        if (hero && heritage && pitch > 3.23 && seed % 4 === 0)
          for (const sign of [-1, 1]) {
            const u = x + (width * 0.5 + 0.26) * sign;
            f.panel(
              u - 0.14,
              u + 0.14,
              base + 0.81,
              base + 0.81 + h,
              "louvre",
              0.038,
              0x454f51,
            );
          }
      }
    }
  }
  if (hero && w > 3.5) {
    d.box(
      0.196,
      w - 0.196,
      height - 0.144,
      height - 0.028,
      0.002,
      0.188,
      trim,
      shadow,
    );
    for (const x of [0.102, w - 0.102]) {
      if (w > 5.46)
        d.box(
          x - 0.034,
          x + 0.034,
          0.085,
          height - 0.152,
          0.017,
          0.087,
          heritage ? bronze : trim,
        );
    }
  }
}
