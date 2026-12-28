import type { FrontageMesh } from "./king-student-mesh.ts";
import { logo, type Block } from "./victoria-shops.ts";
import { plant } from "./victoria-south-block.ts";

const cream = 0xd9ccb1,
  graphite = 0x34383c,
  silver = 0xb9bcbc;
const glazing = [0xe4eaed, 0xd8dddc, 0xb9cbd2, 0xddd7cc, 0xe2e6e2];

function apartments(p: Block) {
  const { main, trim, height: h, style } = p;
  const one = style === "one",
    west = style === "garmentWest";
  const [x, z, angle, width, depth, levels] = one
    ? [2416, 3516, -40, 32, 34, 14]
    : west
      ? [2030.6, 3642.3, -24, 31.5, 22.8, 16]
      : [2085, 3607, -24, 26.4, 38, 15];
  const radians = (angle * Math.PI) / 180;
  const base = main.face(
    [x, z],
    [x + Math.cos(radians), z + Math.sin(radians)],
  );
  const points = [
    base.point(-width / 2, -depth / 2),
    base.point(-width / 2, depth / 2),
    base.point(width / 2, depth / 2),
    base.point(width / 2, -depth / 2),
  ];
  const roof = h + levels * 3.06;
  for (let i = 0; i < 4; i++) {
    const a = points[i],
      b = points[(i + 1) % 4],
      f = main.face(a, b),
      g = trim.face(a, b);
    const w = f.length,
      n = Math.round(w / 4.7),
      step = w / n;
    f.bays(0, w, h, roof, n, levels, "balcony", 0, glazing);
    main.collision(a, b, 0.05, h - 0.07, roof + 0.25);
    for (let j = 0; j < n; j++) {
      if (j !== 1 && j !== n - 2) continue;
      const l = j * step,
        r = l + step;
      f.bays(l, r, h, roof, 1, levels, one ? "grey" : "buff", 0.03);
      f.bays(
        l + 0.46,
        r - 0.46,
        h + 0.29,
        roof - 0.17,
        1,
        levels,
        "curtain",
        0.061,
        0xbccdd2,
      );
    }
    for (let j = 0; j <= levels; j++) {
      const y = h + 3.06 * j;
      if (j === 0) continue;
      for (const [l, r] of [
        [0.07, step - 0.06],
        [2 * step + 0.04, w - 2 * step - 0.04],
        [w - step + 0.06, w - 0.07],
      ]) {
        if (r <= l + 0.6) continue;
        const d = one ? 1.59 : 1.3;
        f.box(
          l,
          r,
          y - 0.17,
          y + 0.04,
          0.015,
          d,
          one ? 0xf4f2ec : silver,
          0xb5b3ae,
        );
        f.bays(
          l + 0.04,
          r - 0.04,
          y + 0.04,
          y + 1.01,
          Math.ceil((r - l) / 3),
          1,
          "guard",
          d - 0.06,
          0xb2c3cc,
        );
        g.panel(l, r, y + 1.02, y + 1.08, graphite, d - 0.035);
        for (const edge of [l, r])
          trim.wall(
            g.point(edge, 0.08),
            g.point(edge, d - 0.04),
            y + 0.04,
            y + 1.06,
            "guard",
          );
      }
    }
    f.panel(0.05, w - 0.05, roof, roof + 0.27, 0xd8d9da, 0.008);
  }
  main.cap(points, roof, "roof");
  base.box(
    -6.4,
    6.4,
    roof + 0.01,
    roof + 3.64,
    -4.2,
    4.2,
    "metal",
    0x8c8d8c,
    true,
  );
  base.bays(-5.8, 5.8, roof + 0.88, roof + 2.96, 5, 1, "vent", 4.25);
  plant(base, -8.55, 1, roof, 2.1);
}

function stack(m: FrontageMesh, x: number, z: number, y: number) {
  const ring = (radius: number) =>
    Array.from({ length: 20 }, (_, i) => [
      x + Math.cos((Math.PI * i) / 10) * radius,
      z + Math.sin((Math.PI * i) / 10) * radius,
    ]);
  for (const [bottom, top, a, b] of [
    [0, 21, 1.85, 1.43],
    [21, 22, 1.48, 1.48],
    [22, 23, 1.43, 1.62],
    [23, 23.63, 1.65, 1.65],
  ]) {
    const lower = ring(a),
      upper = ring(b);
    lower.forEach((p, i) => {
      const j = (i + 1) % lower.length;
      m.quad(
        lower[j],
        p,
        upper[i],
        upper[j],
        bottom + y,
        top + y,
        "brick",
        0xb6927e,
      );
    });
  }
  m.cap(ring(1.65), y + 23.63, 0x34302d);
}

function hall(p: Block) {
  const f = p.side(1),
    w = f.length,
    d = p.side(0).length,
    h = p.height;
  const [a, b, c, e] = [f.point(0), f.point(w), f.point(w, -d), f.point(0, -d)];
  const near = f.point(w / 2),
    far = f.point(w / 2, -d);
  p.main.quad(a, near, far, e, [h, h + 5.17], [h + 5.17, h], "shingle");
  p.main.quad(near, b, c, far, [h + 5.17, h], [h, h + 5.17], "shingle");
  for (const face of [p.side(1), p.side(3)]) {
    face.panel(0, face.length / 2, h, [h + 5.17, h], "brick");
    face.panel(face.length / 2, face.length, h, [h, h + 5.17], "brick");
    const x = face.length / 2;
    for (const j of [-1, 0, 1]) {
      const u = x + j * 1.59,
        top = h + 1.5 - Math.abs(j) * 1.6;
      face.panel(u - 0.61, u + 0.61, 3.56, top, "pane", 0.054);
      face.panel(u - 0.61, u, top, [top + 0.92, top], "pane", 0.054);
      face.panel(u, u + 0.61, top, [top, top + 0.92], "pane", 0.054);
    }
  }
  f.box(1.28, w - 1.28, 2.89, 3.14, 0.04, 1.75, cream, graphite);
}

function clock(p: Block) {
  const f = p.side(15),
    x = f.length / 2,
    h = p.height;
  f.box(
    x - 2.51,
    x + 2.51,
    h + 0.01,
    h + 3.37,
    -5.56,
    -0.53,
    "buff",
    cream,
    true,
  );
  const apex = f.point(x, -3.04),
    rim = [
      f.point(x - 2.94, -0.1),
      f.point(x + 2.94, -0.1),
      f.point(x + 2.94, -5.99),
      f.point(x - 2.94, -5.99),
    ];
  for (let i = 0; i < 4; i++)
    p.main.quad(
      rim[i],
      rim[(i + 1) % 4],
      apex,
      apex,
      h + 3.38,
      h + 6.8,
      "shingle",
      0x84918d,
    );
  f.box(
    x - 0.18,
    x + 0.18,
    h + 6.52,
    h + 7.6,
    -3.21,
    -2.87,
    graphite,
    graphite,
    true,
  );
}

const styles = new Set([
  "garment",
  "garmentWest",
  "one",
  "mill",
  "tannery",
  "kaufman",
  "pharmacy",
  "health",
  "climb",
  "offices",
  "church",
  "clock",
]);
export function landmark(p: Block) {
  const { main, trim, ring, style, height: h, brand } = p;
  if (!styles.has(style)) return false;
  const condo = ["one", "garmentWest", "garment"].includes(style);
  const mill = style === "mill" || style === "tannery" || style === "kaufman";
  const glazingTower = style === "pharmacy",
    health = style === "health";
  const floors =
    style === "kaufman"
      ? 5
      : style === "offices" || health
        ? 3
        : glazingTower
          ? 7
          : condo
            ? Math.round(h / 3.4)
            : Math.round(h / 4);
  for (let i = 0; i < ring.length; i++) {
    const f = p.side(i),
      g = p.side(i, trim),
      w = f.length,
      face = i === p.street;
    const sand = style === "tannery" && (i < 4 || i > 20);
    const skin =
      mill || style === "church"
        ? sand
          ? "buff"
          : "brick"
        : glazingTower
          ? "curtain"
          : style === "climb"
            ? "block"
            : health
              ? "rib"
              : style === "one"
                ? "grey"
                : "buff";
    const tint = health
      ? 0xa57757
      : style === "climb"
        ? 0xd0bda0
        : glazingTower
          ? 0x80b7a6
          : style === "one"
            ? 0x666668
            : 0xffffff;
    f.bays(0, w, -0.06, h, Math.ceil(w / 5.5), floors, skin, 0, tint);
    f.panel(0, w, h - 0.29, h, graphite, 0.016);
    if (w < 1.89) continue;
    if (style === "church") {
      if (i % 2 === 0) {
        for (let j = 0; j < 5; j++) {
          const x = ((j + 0.5) * w) / 5;
          f.panel(x - 0.8, x + 0.8, 2.13, 6.54, "pane", 0.04);
          f.panel(x - 0.8, x, 6.54, [7.37, 6.54], "pane", 0.04);
          f.panel(x, x + 0.8, 6.54, [6.54, 7.37], "pane", 0.04);
        }
      }
      continue;
    }
    if (style === "climb") {
      const n = Math.ceil(w / 4.2);
      for (let k = 0; k < n; k++) {
        const l = (k * w) / n,
          r = ((k + 1) * w) / n;
        f.panel(l + 0.06, l + 0.25, 0.09, h - 0.39, cream, 0.054);
        if ([5, 7, 9, 15].includes(i))
          f.bays(l + 0.43, r - 0.32, 0.57, 6.27, 1, 2, "window", 0.042);
      }
      f.panel(0.04, w - 0.04, 6.43, 6.82, 0x9d8c77, 0.064);
      if (face) {
        f.panel(0, w * 0.5, h, [h + 1.24, h], "block", 0.008, tint);
        f.panel(w * 0.5, w, h, [h, h + 1.24], "block", 0.008, tint);
        logo(f, "grr", w / 2, 6.67, 7.14, 5.32);
      }
      continue;
    }
    const n =
        style === "offices" && face
          ? 11
          : Math.max(1, Math.round(w / (health ? 2.68 : mill ? 4.35 : 4.02))),
      step = w / n;
    for (let j = 0; j < n; j++) {
      const a = j * step,
        b = (j + 1) * step;
      if (mill) {
        if (!sand)
          f.panel(
            a + 0.03,
            a + 0.35,
            0.32,
            h - 0.14,
            style === "kaufman" ? cream : 0x955a43,
            0.077,
          );
        if (sand && i < 3 && j % 3) continue;
      }
      for (let k = 0; k < floors; k++) {
        const y = (h * k) / floors,
          top = (h * (k + 1)) / floors;
        if (
          k === 0 &&
          i === p.entry &&
          Math.abs((a + b) / 2 - p.door) < step / 2 + 0.5
        )
          continue;
        if (glazingTower || condo || (k === 0 && health)) {
          const green = glazingTower
            ? [0x9cbeba, 0xb5cfa9, 0x84aca6, 0x879f91, 0x7aa9a8][
                (j * 7 + k) % 5
              ]
            : glazing[(k + 3 * j) % 5];
          f.panel(
            a + 0.06,
            b - 0.07,
            y + 0.13,
            top - 0.29,
            glazingTower ? "curtain" : k ? "window" : "lobby",
            0.043,
            green,
          );
          if (glazingTower) g.panel(a + 0.01, a + 0.09, y, top, silver, 0.076);
        } else if (health) {
          if (j % 5 === 2) continue;
          const c = a + 0.53 * step;
          f.panel(c - 0.46, c + 0.46, y + 0.23, top - 0.17, "sash0", 0.044);
          g.panel(c - 0.68, c - 0.51, y + 0.21, top - 0.16, 0xe3ded1, 0.061);
        } else {
          const l = a + (mill ? 0.51 : 0.72),
            r = b - (mill ? 0.26 : 0.69);
          if (r - l < 0.33) continue;
          f.panel(
            l,
            r,
            y + 0.66,
            top - 0.58,
            mill ? "pane" : "office",
            0.047,
            glazing[(k + j) % 5],
          );
          g.panel(l - 0.11, r + 0.1, y + 0.51, y + 0.66, cream, 0.061);
          if (mill)
            for (let t = 1; t < 4; t++) {
              const x = l + (t * (r - l)) / 4;
              g.panel(
                x - 0.032,
                x + 0.032,
                y + 0.68,
                top - 0.6,
                graphite,
                0.079,
              );
            }
        }
      }
    }
    if (mill || condo || glazingTower) {
      for (let j = 1; j <= floors; j++) {
        const y = (h * j) / floors;
        f.panel(
          0.01,
          w - 0.01,
          y - 0.33,
          y - 0.12,
          style === "one" ? graphite : mill ? cream : silver,
          0.065,
        );
      }
    }
    if (face && brand) logo(f, brand, w * 0.53, h - 2.53, 12, 3.03, 0.151);
    if (style === "offices" && face) {
      f.box(
        w / 2 - 3.18,
        w / 2 + 3.18,
        3.04,
        h + 1.12,
        0.016,
        0.46,
        "stone",
        cream,
      );
      f.bays(w / 2 - 1.86, w / 2 + 1.86, 3.25, h + 0.22, 1, 3, "curtain", 0.48);
      f.box(
        w / 2 - 4.06,
        w / 2 + 4.06,
        2.76,
        3.05,
        0.03,
        2.15,
        cream,
        graphite,
      );
    }
  }
  if (style === "church") hall(p);
  else main.cap(ring, h, "roof", 0xd8d6d0);
  if (condo) apartments(p);
  else if (style === "clock") clock(p);
  else if (style === "tannery") stack(main, 2343, 3654, h);
  else if (!["church", "climb"].includes(style)) {
    const f = p.side(p.street, trim);
    if (f.length > 8) plant(f, f.length * 0.32, -4, h, 2.74);
  }
  return true;
}
