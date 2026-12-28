import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { plant } from "./victoria-south-block.ts";
import images from "./victoria-central-atlas.json" with { type: "json" };

export interface Block {
  main: FrontageMesh;
  trim: FrontageMesh;
  side(index: number, mesh?: FrontageMesh): Frontage;
  ring: number[][];
  entry: number;
  door: number;
  street: number;
  height: number;
  style: string;
  brand: string | undefined;
}

export function logo(
  f: Frontage,
  key: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  offset = 0.14,
) {
  const [, , w, h] = images[key as keyof typeof images];
  const ratio = w / h,
    height = Math.min(maxWidth / ratio, maxHeight),
    half = (height * ratio) / 2;
  f.panel(x - half, x + half, y - height / 2, y + height / 2, key, offset);
}

const fascia: Record<string, number> = {
  mcd: 0x37383a,
  swiss: 0x6c2924,
  harvey: 0x243955,
  tim: 0x4e3432,
  enterprise: 0x10563f,
  starword: 0x1d382e,
  beer: 0x282624,
  oil: 0xb32d28,
  ta: 0x333334,
  ren: 0x16538a,
  nissan: 0xb72136,
  bmw: 0xe3e2dd,
  acura: 0x51575f,
  market: 0x752426,
};
const cladding = [0xdecfb9, 0xebe6df, 0xd1c4ae, 0xc8cbd0, 0xadb0ae, 0xf7f2e5];
const inks = [0x43413c, 0x585a5c, 0x85443a, 0x2e3f50, 0x5b5248, 0x325456];
export function storefront(p: Block) {
  const { style, brand, main, trim, height: h, ring, entry, street } = p;
  const dealer = style === "dealership",
    factory = style === "factory",
    auto = style === "service",
    food = style === "restaurant";
  const seed = Math.floor(ring[0][0] * 10) % 6;
  const accent = (brand && fascia[brand]) || inks[seed],
    light = cladding[seed];
  const skin = dealer
    ? "panel"
    : factory
      ? "block"
      : auto
        ? "seam"
        : food
          ? brand === "mcd"
            ? "metal"
            : "clinker"
          : seed % 2
            ? "buff"
            : "pale";
  for (let i = 0; i < ring.length; i++) {
    const f = p.side(i),
      g = p.side(i, trim),
      w = f.length;
    const face = i === street,
      publiclyVisible = face || i === entry;
    const showroom =
      dealer && (face || i === entry || (w > 18 && i !== ring.length - 1));
    const top = showroom ? h - 1.67 : food ? 3.26 : Math.min(h - 1.55, 3.8);
    f.bays(
      0,
      w,
      -0.08,
      h,
      Math.ceil(w / 5.7),
      Math.ceil(h / 5.6),
      skin,
      0,
      dealer ? 0xfafafa : light,
    );
    f.panel(0, w, h - 0.17, h, accent, 0.014);
    if (w < 2) continue;
    f.panel(0.02, w - 0.02, 0.03, 0.49, "stone", 0.017, 0xada9a2);
    if (auto || factory) {
      f.panel(0.04, w - 0.04, h - 1.21, h - 0.95, accent, 0.022);
      if (publiclyVisible || w > 22) {
        const n = Math.max(1, Math.round(w / (factory ? 7.4 : 4.6))),
          step = w / n;
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5) * step,
            half = Math.min(step * 0.41, 2.04);
          if (i === entry && Math.abs(x - p.door) < half + 1.1) {
            f.panel(x - half, x + half, 0.34, 2.82, "glass", 0.041);
            continue;
          }
          const overhead = auto || (!face && j < 4 && j % 3 !== 2);
          if (overhead && half > 1.24) {
            f.panel(x - half, x + half, 0.032, 4.02, "bay", 0.046);
            g.panel(
              x - half - 0.07,
              x + half + 0.07,
              4.04,
              4.23,
              0x444747,
              0.064,
            );
            g.panel(
              x - half - 0.055,
              x - half + 0.04,
              0.15,
              1.14,
              0xf6b33e,
              0.086,
            );
          } else {
            f.panel(
              x - half,
              x + half,
              face ? 1 : 2.8,
              face ? 3.19 : 4.12,
              "pane",
              0.037,
            );
            if (factory)
              g.panel(x - half, x + half, h - 2.28, h - 1.56, "vent", 0.042);
          }
        }
      }
    } else if (style === "motel") {
      const n = Math.max(1, Math.round(w / 5.7));
      for (let j = 0; j < n; j++) {
        const a = (w * j) / n,
          b = (w * (j + 1)) / n;
        for (const y of [0, 3.15]) {
          f.panel(a + 0.19, b - 0.19, y + 0.31, y + 2.65, "suite0", 0.036);
          if (b - a > 3.65)
            f.panel(a + 0.28, a + 1.37, y + 0.064, y + 2.32, "redDoor", 0.06);
        }
      }
      if (w > 10) {
        f.box(1, w - 1, 3.01, 3.18, 0, 0.94, 0xb3a58c);
        f.bays(1, w - 1, 3.18, 4.12, n, 1, "guard", 0.92);
      }
    } else if (
      publiclyVisible ||
      showroom ||
      food ||
      (w > 15 && style === "strip")
    ) {
      const n = Math.max(1, Math.round(w / (dealer ? 4.25 : 3.72))),
        step = w / n;
      for (let j = 0; j < n; j++) {
        const a = j * step + 0.12,
          b = (j + 1) * step - 0.13;
        const door = style === "strip" && j % 3 === 1;
        f.bays(
          a,
          b,
          door ? 0.036 : dealer ? 0.27 : 0.52,
          top,
          1,
          showroom ? 2 : 1,
          door ? "lobby" : showroom ? "window" : "glass",
          0.036,
          j % 3 === 1 ? 0xd9d9d6 : 0xffffff,
        );
        if (w > 4 && j > 0)
          g.panel(
            a - 0.24,
            a - 0.02,
            0.08,
            top,
            showroom ? 0xbebfbc : accent,
            0.049,
          );
      }
      f.panel(
        0.025,
        w - 0.025,
        top,
        h - 0.18,
        dealer ? 0xdfdeda : accent,
        0.043,
      );
      if (face || showroom) {
        g.box(
          0.045,
          w - 0.045,
          top - 0.095,
          top + 0.086,
          0.045,
          showroom ? 0.91 : 0.51,
          accent,
          0x979894,
        );
        if (style === "strip") {
          g.panel(0.02, w - 0.02, h - 0.6, h - 0.4, 0xad3833, 0.073);
          for (let j = 1; j < n; j += 3)
            g.panel(
              step * j - 0.16,
              step * j + 0.16,
              0.07,
              h - 0.31,
              "stone",
              0.088,
            );
        }
      }
    } else if (w > 6 && w < 42) {
      const n = Math.ceil(w / 7.8);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) * w) / n;
        f.panel(x - 1.28, x + 1.28, 1.28, 2.67, "pane", 0.025);
        if (j % 3 === 1)
          g.panel(x - 0.56, x + 0.56, h - 1.18, h - 0.48, "vent", 0.038);
      }
    }
    if (face && ring[0][0] === 10086.6) {
      for (const [j, name] of ["pharm", "dental", "gyros", "saucy"].entries()) {
        logo(
          f,
          name,
          w * (0.105 + j * 0.236),
          4.87,
          w * 0.196,
          name === "pharm" ? 1.03 : 1.76,
        );
      }
    }
    if (brand && face) {
      if (brand === "mcd") {
        f.box(0.3, 3.9, 0.02, h + 0.92, -0.05, 0.24, 0xb62122);
        logo(f, brand, 2.1, h - 0.85, 2.68, 2.68, 0.26);
        f.panel(4.03, w - 0.19, 3.98, 4.15, 0xffc82a, 0.114);
      } else if (dealer) {
        const x = brand === "bmw" ? w * 0.8 : w * 0.31;
        f.box(x - 2.48, x + 2.48, top - 0.64, h + 1.18, -0.2, 0.28, 0xe4e5e4);
        logo(f, brand, x, h - 0.32, 4.35, 2.78, 0.307);
      } else {
        const y = factory ? h - 2.62 : auto ? h - 1.08 : (top + h) / 2 - 0.04;
        logo(
          f,
          brand,
          w / 2,
          y,
          Math.min(9, w * 0.82),
          factory ? 2.48 : auto ? 1.76 : h - top - 0.31,
        );
      }
    }
  }
  main.cap(ring, h, "roof", 0xdfdbd5);
  const f = p.side(street, trim);
  if (f.length > 9 && p.ring.length < 12) plant(f, f.length * 0.38, -2.43, h);
  if (f.length > 26) plant(f, f.length * 0.64, -3.52, h, 2.9);
}

const signs: Record<string, [number, number, string, number, number][]> = {
  "13_8": [[5468, 3535.1, "ta", 4.65, 4.4]],
  "14_8": [[5685, 3554.5, "tim", 5.4, 4.55]],
  "14_9": [
    [5836, 3600.4, "star", 2.46, 4.65],
    [5872.5, 3602.3, "oil", 4.52, 3.61],
  ],
  "15_8": [[6120.1, 3581.6, "mcd", 3.71, 7.13]],
  "15_9": [
    [6165, 3622.6, "swiss", 5.65, 4.35],
    [6245.1, 3624.8, "harvey", 4.6, 4.5],
  ],
  "16_9": [[6434.1, 3630.9, "enterprise", 4.24, 3.42]],
  "18_9": [[7513.5, 3659.6, "tim", 5.1, 4.53]],
  "18_8": [[7438, 3621.4, "nissan", 3.65, 4.89]],
  "19_9": [
    [7659.2, 3669.7, "ren", 4.92, 4.28],
    [7905.2, 3670.7, "market", 3.75, 4.08],
  ],
  "21_8": [[8794.5, 3569.3, "acura", 4.03, 5.16]],
  "22_8": [[8919.1, 3544.3, "bmw", 3.36, 5.52]],
};

export function pylons(key: string, mesh: FrontageMesh) {
  for (const [x, z, name, w, bottom] of signs[key] ?? []) {
    const f = mesh.face([x, z], [x + 0.15, z + 1]);
    const [, , u, v] = images[name as keyof typeof images],
      height = (w * v) / u;
    const pole = name === "mcd" ? 0x453e38 : 0x888886;
    f.box(-0.24, 0.24, -0.035, bottom + 0.02, -0.19, 0.19, pole, pole, true);
    f.stop(0, 0, 0, 0.27, -0.1, bottom);
    const half = w / 2 + 0.075;
    f.box(
      -half,
      half,
      bottom,
      bottom + height + 0.13,
      -0.2,
      0.2,
      0x4d5051,
      0x767776,
      true,
    );
    for (const sign of [-1, 1])
      f.panel(
        (-w * sign) / 2,
        (w * sign) / 2,
        bottom + 0.065,
        bottom + 0.065 + height,
        name,
        0.224 * sign,
      );
    f.stop(-half, half, 0, 0.21, bottom, bottom + height + 0.13);
  }
}
