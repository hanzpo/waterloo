import { balconies, entrance, plantRoom, side } from "./lincoln-site.ts";
import type { Site } from "./lincoln-site.ts";

const mix = (a: number[], b: number[], t: number) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

function gables(site: Site, i: number) {
  const { main, ring } = site;
  const f = side(site, i),
    w = f.length;
  const a = ring[(i + 2) % 20],
    b = ring[i - 1];
  const back = (x: number) => mix(a, b, x / w);
  const l = 0.39 * w,
    r = 0.61 * w;
  const cuts = [0, 0.289 * w, l, r, 0.711 * w, w];
  const heights = [3.58, 13.32, 10.16, 10.16, 13.32, 3.58];
  for (const j of [0, 1, 3, 4]) {
    const x = cuts[j],
      u = cuts[j + 1];
    const y = heights[j],
      v = heights[j + 1];
    const n = Math.ceil((u - x) / 3.8);
    for (let k = 0; k < n; k++) {
      const start = k / n,
        end = (k + 1) / n;
      const p = x + (u - x) * start,
        q = x + (u - x) * end;
      const low = y + (v - y) * start,
        high = y + (v - y) * end;
      f.panel(p, q, -0.06, 3.25, "yellow");
      f.panel(p, q, 3.25, [high, low], "yellow");
      main.quad(
        f.point(p),
        f.point(q),
        back(q),
        back(p),
        [low, high],
        [high, low],
        "ribs",
        0x9ea9ac,
      );
    }
    f.panel(x, u, [y - 0.18, v - 0.18], [v, y], 0x7e8c98, 0.064);
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      for (const m of [5.65, 9.74, 14.11]) {
        if (m === 14.11 && j > 0) continue;
        const u = w / 2 + m * sign,
          y = 1.02 + j * 3.19;
        f.panel(u - 0.68, u + 0.68, y, y + 1.49, "pane", 0.029);
      }
    for (const x of [7.3, 13.02]) {
      const u = w / 2 + x * sign;
      f.panel(
        u - 0.21,
        u + 0.21,
        x < 10 ? 11.32 : 5.95,
        x < 10 ? 11.91 : 6.53,
        "vent",
        0.035,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    for (const [a, b] of [
      [0, l],
      [r, w],
    ]) {
      const dx = j * 3.28;
      f.panel(
        a === 0 ? dx : a,
        b === w ? w - dx : b,
        3.14 + j * 3.19,
        3.29 + j * 3.19,
        0xc6b18f,
        0.017,
      );
    }
  f.panel(l, r, -0.08, 3.24, "glass");
  balconies(site, f, l, r, 3.24, 19.36, 5, 2, "rail");
  f.panel(l, r, 19.36, 19.6, 0xd2bc95);
  if (i === 19) entrance(f, 15.63);
  for (const [p, q] of [
    [0, l],
    [r, w],
  ]) {
    const x = p === 0 ? q : p;
    const left = p === 0;
    main.wall(
      left ? back(x) : f.point(x),
      left ? f.point(x) : back(x),
      10.13,
      19.6,
      "yellow",
    );
    const inner = main.face(
      left ? ring[(i + 3) % 20] : back(p),
      left ? back(q) : ring[i - 2],
    );
    inner.bays(0, inner.length, 3.52, 19.6, 3, 5, "yellow");
  }
  return [back(r), f.point(r), f.point(l), back(l)];
}

export function residence(site: Site) {
  const { main, ring, path } = site;
  const north = gables(site, 19);
  const south = gables(site, 9);
  for (const i of [0, 8, 10, 18]) {
    const f = side(site, i);
    f.panel(0, f.length, -0.08, 3.58, "yellow");
    f.panel(0, f.length, 3.45, 3.61, 0x808d98, 0.017);
    f.panel(1.73, 2.91, 0.77, 2.39, "pane", 0.022);
  }
  for (const i of [1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17]) {
    const f = side(site, i),
      w = f.length;
    if (i === 4 || i === 14) {
      f.bays(0, w, -0.06, 3.24, 3, 1, "yellow");
      f.bays(0, w, 3.24, 19.35, 3, 5, "side");
      if (i === 14) {
        entrance(f, w / 2, 3.26, "lobby", 2.86);
        f.box(w / 2 - 2, w / 2 + 2, 2.74, 3.09, 0, 2.23, 0x55636a);
        path.polygon(
          [f.point(4), f.point(10), f.point(10, 6.8), f.point(4, 6.8)],
          0.036,
        );
      }
    } else if (i === 2 || i === 6 || i === 12 || i === 16) {
      f.bays(0, w, -0.06, 3.24, 1, 1, "yellow");
      balconies(site, f, 0, w, 3.24, 19.35, 5, 1, "rail");
    } else if (i === 1 || i === 7 || i === 11 || i === 17) {
      const y = 3.58 + 0.966 * w;
      f.panel(
        0,
        w,
        -0.06,
        i === 1 || i === 11 ? [3.58, y] : [y, 3.58],
        "yellow",
      );
      continue;
    } else f.bays(0, w, -0.06, 19.35, 1, 6, "yellow");
    f.panel(0, w, 19.35, 19.6, 0xd2bc95);
  }
  main.cap(
    [...ring.slice(2, 8), ...south, ...ring.slice(12, 18), ...north],
    19.6,
    "concrete",
  );
  const front = side(site, 19);
  plantRoom(front, front.length / 2, -16, 19.6, 5.2, 1.74, "yellow");
}
