import type { WeberForm } from "./weber-blocks.ts";
import type { Frontage } from "./king-student-mesh.ts";

const sandstone = 0xc5b99f,
  charcoal = 0x363838,
  linen = 0xe4e0d3;

function portico(f: Frontage, d: Frontage, u: number, wide: boolean) {
  const span = Math.min(wide ? 2.03 : 1.29, u - 0.11, f.length - u - 0.11);
  if (span < 0.51) return;
  f.panel(u - span, u + span, 0.025, 2.58, wide ? "lobby" : "kingDoor", 0.064);
  d.box(
    u - span - 0.08,
    u + span + 0.08,
    2.597,
    2.789,
    0.024,
    1.34,
    charcoal,
    0x6c6964,
  );
  d.deck(u - span, u + span, 0.026, 1.45, 0.072, "apron");
}

function archedWindow(
  f: Frontage,
  d: Frontage,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const r = w * 0.5;
  f.panel(x - r, x + r, y, y + h, "kingDouble", 0.04, 0x989489);
  d.box(
    x - r - 0.085,
    x + r + 0.085,
    y - 0.134,
    y - 0.04,
    0.02,
    0.155,
    sandstone,
  );
  const height = (i: number) => Math.sqrt(1 - (i / 5) ** 2) * r;
  for (let i = -5; i < 5; i++) {
    const a = x + (i * r) / 5,
      b = x + ((i + 1) * r) / 5;
    const top = [y + h + height(i), y + h + height(i + 1)];
    d.panel(a, b, y + h, [top[1], top[0]], 0x454447, 0.046);
    d.panel(a, b, top, [top[1] + 0.176, top[0] + 0.176], sandstone, 0.061);
  }
}

function sanctuary(
  f: Frontage,
  d: Frontage,
  u: number,
  top: number,
  historic: boolean,
) {
  const width = f.length;
  const count = Math.max(1, Math.round(width / (historic ? 3.28 : 4.9)));
  for (let i = 0; i < count; i++) {
    const x = (width * (i + 0.5)) / count;
    if (u >= 0 && Math.abs(x - u) < 2.1) continue;
    if (i && Math.abs(x - width / count / 2 - u) > 1.6) {
      const post = x - width / count / 2;
      d.box(
        post - 0.183,
        post + 0.183,
        0.02,
        top - 0.51,
        0.012,
        0.341,
        "buffMortar",
      );
      d.box(
        post - 0.219,
        post + 0.219,
        top - 0.51,
        top - 0.42,
        0,
        0.38,
        sandstone,
      );
    }
    archedWindow(
      f,
      d,
      x,
      1.36,
      Math.min(1.55, width / count - 0.84),
      Math.max(1.37, top - 3.59),
    );
  }
}

const glazing: Partial<Record<WeberForm, [string, number]>> = {
  mill: ["standing", 0.452],
  store: ["shop", 0.553],
  galleria: ["ribbon", 0.035],
  school: ["pair", 0.27],
  court: ["glassFin", 0.553],
  tower: ["balcony", 0.59],
  courts: ["office", 0.035],
};

export function civic(
  f: Frontage,
  d: Frontage,
  form: WeberForm,
  street: boolean,
  door: number,
  floors: number,
  top: number,
) {
  const w = f.length;
  const school = form === "school",
    mill = form === "mill",
    galleria = form === "galleria",
    courthouse = form === "court",
    tower = form === "tower";
  const hero = street || door > 0,
    step = top / floors;
  const church = form === "church" || form === "chapel";
  if (door > 0) portico(f, d, door, !mill && w > 6.45);
  if (w < 2.4) return;
  if (church) {
    sanctuary(f, d, door, top, form === "church");
    return;
  }
  const count = Math.max(
      1,
      Math.round(w / (tower ? 3.24 : mill ? 3.44 : school ? 2.57 : 3.78)),
    ),
    bay = w / count;
  const cap = galleria
    ? 0xa98864
    : courthouse
      ? 0xdbcbb4
      : mill
        ? 0xab947c
        : linen;
  if (door > 0 && form === "store") {
    f.panel(
      0.03,
      w - 0.03,
      top - 0.85,
      top - 0.05,
      "cladding",
      0.085,
      0x575659,
    );
  }
  if (hero || tower) {
    d.box(
      0.145,
      w - 0.145,
      top - 0.135,
      top + 0.046,
      0.004,
      0.12,
      mill ? charcoal : cap,
    );
  }
  if (galleria || form === "courts") {
    for (let j = 1; j < floors; j++) {
      const h = j * step;
      f.panel(
        0,
        w,
        h - 0.46,
        h + 0.23,
        galleria ? "silver" : "fluted",
        0.045,
        galleria ? 0xd4af87 : 0x7d8793,
      );
    }
  }
  if (courthouse && hero) {
    f.panel(0, w, step - 0.11, top - 0.26, "retaining", 0.021, 0xf5eddf);
    for (let i = 0; i <= count; i++) {
      const x = 0.15 + ((w - 0.3) * i) / count;
      d.box(x - 0.132, x + 0.132, step - 0.064, top - 0.29, 0.023, 0.27, linen);
    }
  }
  const [skin, gap] = glazing[form] ?? ["pale", 0.553];
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * bay;
    const a = i * bay + gap,
      b = (i + 1) * bay - gap;
    if (b - a < 0.67) continue;
    const balcony = tower && i % 4 === 1 && hero;
    for (let j = 0; j < floors; j++) {
      const h = step * j;
      if (!j && door > 0 && Math.min(b, door + 2.08) > Math.max(a, door - 2.08))
        continue;
      const lower =
        h +
        (!j && form === "store"
          ? 0.24
          : balcony
            ? 0.17
            : courthouse && j
              ? 0.11
              : 0.776);
      const upper =
        h + step - (form === "store" ? 0.98 : galleria ? 0.54 : 0.58);
      if (upper - lower < 0.3) continue;
      f.panel(a, b, lower, upper, skin, 0.057, school ? 0xece0cb : 0xffffff);
      if (hero && (mill || school))
        d.box(
          a - 0.05,
          b + 0.05,
          lower - 0.112,
          lower - 0.042,
          0.03,
          0.149,
          sandstone,
        );
      if (balcony && j) {
        d.box(a - 0.27, b + 0.27, h - 0.13, h + 0.062, -0.012, 1.05, linen);
        d.panel(a - 0.25, b + 0.25, h + 0.06, h + 0.97, "railing", 1.032);
      }
    }
    if (galleria && hero && Math.abs(x - door) > 2.35)
      d.box(
        x - 0.205,
        x + 0.205,
        0,
        step + 0.035,
        0.086,
        0.536,
        linen,
        0xb5b0a6,
        true,
      );
  }
}
