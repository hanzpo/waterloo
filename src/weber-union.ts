import { MeshStandardMaterial, type Object3D } from "three";
import { texture } from "./build.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import { frontageMesh, type FrontageMesh } from "./king-student-mesh.ts";
import { weberMesh } from "./king-weber.ts";
import { apron, asphalt, stalls, storefront } from "./king-weber-lots.ts";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import images from "./weber-union-signs.json" with { type: "json" };

const sites: Record<string, LotRow<string>[]> = {
  "6_4": [[2567.4, 1986.8, "ultramar"]],
  "6_5": [
    [2486.9, 1995.9, "enterprise"],
    [2577.7, 2023.7, "annex"],
    [2522.6, 2021.7, "health"],
    [2617.1, 2068.7, "stockie"],
    [2548.9, 2078.2, "school"],
    [2642.2, 2160, "avis"],
    [2554.4, 2219.9, "forbes"],
    [2699.2, 2251.4, "carimex"],
    [2705.5, 2289.8, "office"],
    [2719.8, 2363.5, "vijay"],
    [2635.5, 2320.3, "storage"],
  ],
};
const charcoal = 0x303235,
  cream = 0xeeeae1,
  silver = 0xb7b9ba,
  red = 0xc41c2e,
  blue = 0x12447d;
let decals: MeshStandardMaterial;

export function weberUnion(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  modeled: Set<number[]>,
) {
  if (!sites[key]) return;
  if (!decals) {
    const map = texture("art/WeberUnion");
    map.flipY = false;
    decals = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.6,
    });
  }
  const main = weberMesh(group, edges),
    detail = weberMesh(group, edges),
    signs = frontageMesh(group, edges, { images, material: decals });
  kingLots(key, data, sites, (name, ring, row) => {
    drawSite(main, detail, signs, road, ring, name);
    modeled.add(row);
    return false;
  });
  main.finish("Weber at Union");
  signs.finish("Weber at Union signs");
  const trim = detail.finish("Union forecourts");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere!;
    details.push((pos, phone) => {
      trim.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 65 : 125)) ** 2;
    });
  }
}

function drawSite(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
  name: string,
) {
  function face(i: number, m = main) {
    return m.face(ring[(i + 1) % ring.length], ring[i]);
  }
  function walls(
    h: number,
    skin: string,
    tint: number,
    roof: number,
    vents: number[][],
  ) {
    for (let i = 0; i < ring.length; i++) {
      const f = face(i);
      f.bays(
        0,
        f.length,
        -0.055,
        h,
        Math.ceil(f.length / 4),
        Math.ceil(h / 5),
        skin,
        0,
        tint,
      );
      f.panel(0, f.length, 0.032, 0.24, "concrete", 0.012, 0x93918d);
      f.panel(0, f.length, h - 0.16, h, charcoal, 0.022);
    }
    main.cap(ring, h, "roof", roof);
    for (const [x, z] of vents) {
      const f = detail.face([x, z], [x + 1, z]);
      f.box(
        -1.32,
        1.32,
        h - 0.01,
        h + 0.84,
        -0.91,
        0.91,
        "louver",
        "metal",
        true,
      );
      f.deck(-1, 1, -0.64, 0.64, h + 0.855, "louver");
    }
  }
  function door(i: number, u: number, w = 1.58, h = 2.62) {
    const f = face(i);
    f.panel(
      u - w / 2 - 0.09,
      u + w / 2 + 0.09,
      0.032,
      h + 0.08,
      charcoal,
      0.076,
    );
    f.panel(u - w / 2, u + w / 2, 0.04, h, "entry", 0.098);
  }
  function badge(
    i: number,
    id: keyof typeof images,
    u: number,
    w: number,
    y: number,
    h: number,
    d = 0.22,
  ) {
    const l = u - w / 2,
      r = u + w / 2;
    face(i).box(
      l - 0.039,
      r + 0.039,
      y - 0.041,
      y + h + 0.041,
      0.015,
      d,
      silver,
    );
    face(i, signs).panel(l, r, y, y + h, id, d + 0.02);
  }
  function tower(
    x: number,
    z: number,
    id: keyof typeof images,
    w: number,
    y: number,
    h: number,
    color = charcoal,
  ) {
    const a = [x, z],
      b = [x + 1, z - 0.45],
      f = main.face(a, b),
      s = signs.face(a, b),
      half = w / 2;
    const gap = id === "tower" ? 0.51 : half * 0.68;
    for (const u of [-gap, gap]) {
      f.box(u - 0.117, u + 0.117, -0.06, y, -0.127, 0.127, color, color, true);
      f.stop(u, u, 0, 0.155, -0.15, y);
    }
    f.box(
      -half - 0.065,
      half + 0.065,
      y - 0.047,
      y + h + 0.047,
      -0.218,
      0.218,
      color,
      color,
      true,
    );
    f.stop(-half, half, 0, 0.22, y - 0.047, y + h + 0.047);
    for (const dir of [-1, 1])
      s.panel(-dir * half, dir * half, y, y + h, id, dir * 0.237);
  }
  function shutters(i: number, start: number, count: number, w = 3.66) {
    const f = face(i);
    for (let j = 0; j < count; j++) {
      const l = start + j * (w + 0.67);
      f.panel(l - 0.09, l + w + 0.09, 0.042, 3.58, charcoal, 0.03);
      f.panel(l, l + w, 0.046, 3.47, "bayDoor", 0.049);
    }
  }
  function canopy(
    i: number,
    l: number,
    r: number,
    y: number,
    d: number,
    color: number,
  ) {
    const f = face(i);
    f.box(l, r, y, y + 0.39, 0, d, color, cream);
    f.panel(l, r, y + 0.375, y + 0.515, red, d + 0.024);
  }
  switch (name) {
    case "ultramar": {
      road.polygon(
        [
          [2534.8, 1976.2],
          [2557.9, 1976.4],
          [2576.7, 2007.1],
          [2550.5, 2016.1],
          [2545.6, 2005.1],
        ],
        asphalt,
      );
      walls(4.28, "pale", 0xe9e0cf, 0x68676a, [[2566.1, 1993.2]]);
      const f = face(2),
        s = face(2, signs),
        g = face(2, detail);
      storefront(f, 0.45, 15.16, 2.9, 9, 4);
      f.box(0.02, 15.59, 3, 4.27, 0, 0.32, blue);
      badge(2, "ultra", 10.41, 1.13, 3.06, 1.13, 0.43);
      door(3, 4.76);
      f.deck(0, 15.58, 0, 1.74, apron, "paving");
      f.box(-5.7, 3.42, 4.59, 5.73, 2.34, 16.22, blue, blue, true);
      f.deck(-5.68, 3.4, 16.21, 2.36, 4.577, cream);
      f.deck(-5.62, 3.34, 2.44, 16.12, 5.745, "roof");
      const yellow = 0xffc12f;
      for (const [l, r, d] of [
        [-5.7, 3.42, 16.24],
        [3.42, -5.7, 2.32],
      ]) {
        f.panel(l, r, 4.61, 4.79, yellow, d);
        s.panel(
          l < r ? -2.75 : 0.47,
          l < r ? 0.47 : -2.75,
          4.82,
          5.69,
          "ultraText",
          d,
        );
      }
      for (const u of [-5.7, 3.42]) {
        const a = f.point(u, u < 0 ? 2.34 : 16.22),
          b = f.point(u, u < 0 ? 16.22 : 2.34);
        main.face(a, b).panel(0, 13.88, 4.61, 4.79, yellow, 0.017);
        signs.face(a, b).panel(6.46, 7.42, 4.8, 5.72, "ultra", 0.02);
      }
      for (const d of [5.66, 12.9]) {
        f.deck(-6.42, 4.1, d - 2.88, d + 2.88, 0.047, "concrete");
        f.box(
          -4.13,
          1.86,
          0.04,
          0.18,
          d - 0.6,
          d + 0.6,
          "paving",
          "concrete",
          true,
        );
        f.box(
          -1.4,
          -0.86,
          0.176,
          4.6,
          d - 0.28,
          d + 0.28,
          "cladding",
          blue,
          true,
        );
        f.stop(-3.66, 1.39, d, 0.57, -0.15, 2.26);
        f.stop(-1.13, -1.13, d, 0.31, 2.26, 4.6);
        for (const u of [-2.71, 0.45]) {
          f.box(
            u - 0.51,
            u + 0.51,
            0.177,
            2.21,
            d - 0.31,
            d + 0.31,
            blue,
            silver,
            true,
          );
          for (const dir of [-1, 1])
            s.panel(
              u - dir * 0.492,
              u + dir * 0.492,
              0.22,
              2.16,
              "pump",
              d + dir * 0.33,
            );
          g.deck(u - 0.47, u + 0.47, d + 0.24, d - 0.24, 4.55, 0xfff9da);
        }
        for (const u of [-3.86, 1.59])
          g.box(
            u - 0.066,
            u + 0.066,
            0.17,
            1.09,
            d - 0.07,
            d + 0.07,
            yellow,
            yellow,
            true,
          );
      }
      tower(2536.9, 1981.2, "ultra", 2.59, 3.84, 2.59, blue);
      stalls(detail, [2568.5, 2007.8], [2557.7, 2012.45], 4);
      break;
    }
    case "enterprise": {
      road.polygon(
        [
          [2462.6, 1976.3],
          [2507.1, 1976.1],
          [2523.7, 2013.1],
          [2485.1, 2012.1],
          [2480, 2016.1],
          [2463.7, 2014.8],
        ],
        asphalt,
      );
      walls(4.16, "pale", 0xf6f4ec, 0x979184, [[2489.8, 2004.3]]);
      for (const i of [0, 1, 2, 3]) {
        const f = face(i);
        f.box(0.015, f.length - 0.015, 3.06, 4.15, 0, 0.28, 0x106b46);
        if (i !== 2)
          storefront(
            f,
            0.46,
            f.length - 0.46,
            2.84,
            i === 0 ? 8 : 5,
            i === 0 ? 4 : -1,
          );
      }
      door(2, 5.15);
      badge(0, "enterprise", 6.85, 5.3, 3.09, 1.02, 0.37);
      badge(1, "enterprise", 4.81, 5.3, 3.09, 1.02, 0.37);
      tower(2503.1, 1981.8, "enterprise", 4.21, 2.83, 0.96);
      stalls(detail, [2464.3, 2013.8], [2464.1, 1983.8], 11);
      stalls(detail, [2506.9, 2006.5], [2499.5, 2006.2], 3);
      break;
    }
    case "annex": {
      walls(6.94, "cladding", 0xbfbcba, 0x595859, [[2578.7, 2034]]);
      const f = face(2);
      f.bays(0.48, 19.8, 4.12, 5.74, 9, 1, "ribbon", 0.036);
      storefront(f, 0.63, 12.95, 2.89, 7, -1);
      door(2, 8.45);
      shutters(2, 14.26, 1, 4.56);
      f.box(0.03, 20.21, 3.07, 3.51, 0, 0.84, charcoal);
      face(3).bays(0.64, 7.75, 0.61, 2.78, 4, 1, "glass", 0.024);
      break;
    }
    case "health":
    case "school": {
      const school = name === "school";
      const h = school ? 4.92 : 4.48;
      walls(
        h,
        "buff",
        school ? 0xe0bd98 : 0xc4aa90,
        school ? 0xd5d0c8 : 0x8e8b8a,
        school
          ? [
              [2440, 2090],
              [2481, 2094],
              [2510, 2088],
              [2522, 2111],
              [2542, 2106],
            ]
          : [
              [2454, 2037],
              [2479, 2030],
              [2502, 2047],
              [2510, 2031],
            ],
      );
      for (const i of school ? [0, 1, 5, 7] : [0, 1, 3]) {
        const f = face(i);
        const n = Math.floor(f.length / 5.38);
        f.box(
          0.033,
          f.length - 0.033,
          2.94,
          h - 0.067,
          0,
          0.32,
          school ? "shingles" : "cladding",
          charcoal,
        );
        for (let j = 0; j < n; j++) {
          const u = (f.length * (j + 0.5)) / n;
          if (!school && i === 1 && Math.abs(u - 44.7) < 2.9) continue;
          if (school)
            face(i, signs).panel(
              u - 1.81,
              u + 1.81,
              0.62,
              3.01,
              "school",
              0.048,
            );
          else f.panel(u - 1.87, u + 1.87, 0.83, 2.71, "office", 0.044);
          f.box(u - 1.96, u + 1.96, 2.71, 2.87, 0, 0.47, cream);
        }
      }
      if (school) {
        door(4, 4.55);
        const f = face(3);
        storefront(f, 0.54, 15.84, 2.82, 10, 4);
        f.box(0.03, 16.34, 2.85, 5.42, 0, 0.69, "shingles", "metal", true);
        badge(3, "schoolID", 8.21, 2.24, 3.04, 2.24, 0.74);
        badge(0, "schoolID", 22.4, 1.81, 3.01, 1.81, 0.38);
        shutters(6, 7.7, 3);
        tower(2561.4, 2106.1, "schoolID", 2.18, 0.87, 2.18, 0x134460);
        stalls(detail, [2548.6, 2138.3], [2509.6, 2138.3], 14);
      } else {
        door(1, 44.7, 2.36);
        face(1).box(40.21, 49.17, 2.87, 4.65, 0, 1.46, 0x59646a, "metal", true);
        badge(1, "health", 44.69, 7.64, 2.99, 1.52, 1.56);
        badge(0, "health", 16.3, 7.2, 3.03, 1.28, 0.39);
        tower(2531.2, 2040.4, "health", 4.55, 1.12, 1.06);
      }
      break;
    }
    case "stockie": {
      walls(6.58, "panels", 0xe3dfd7, 0x777472, [
        [2614.6, 2088.4],
        [2612.3, 2111.8],
      ]);
      for (const i of [4, 5, 6, 7]) {
        const f = face(i);
        const w = f.length;
        f.bays(
          0.28,
          w - 0.28,
          0.24,
          3.71,
          Math.round(w / 2.15),
          1,
          "glass",
          0.04,
        );
        f.box(
          i === 5 ? 0.34 : 0.03,
          w - 0.03,
          3.75,
          5.47,
          0,
          0.32,
          0xe3e0da,
          charcoal,
        );
        f.bays(
          0.06,
          w - 0.06,
          5.49,
          6.35,
          Math.ceil(w / 3),
          1,
          "shingles",
          0.023,
        );
      }
      door(6, 11.33, 2.41, 3.12);
      const f = face(6);
      f.deck(0, 25.86, 0, 1.35, apron, "paving");
      f.box(8.05, 14.61, 3.61, 6.78, 0, 0.62, 0xc2bfb8, "metal", true);
      badge(6, "stock", 11.33, 5.84, 4.47, 1.58, 0.72);
      badge(6, "dodge", 4.06, 5.35, 4.06, 1.09, 0.39);
      badge(6, "jeep", 19.91, 3.32, 3.99, 1.32, 0.39);
      badge(7, "stockWide", 9.31, 8.11, 3.81, 1.58, 0.39);
      badge(4, "stock", 9.54, 5.13, 3.93, 1.37, 0.39);
      shutters(3, 3.81, 4, 4.42);
      tower(2578.4, 2077.9, "stockWide", 5.14, 4.38, 1.28, silver);
      break;
    }
    case "avis": {
      walls(4.59, "cladding", 0x96989c, 0x8e8985, [[2641, 2168.4]]);
      for (const i of [1, 2, 3]) {
        const f = face(i);
        f.box(0.015, f.length - 0.015, 3.03, 4.49, 0, 0.36, red, charcoal);
      }
      const f = face(2);
      f.bays(0.45, 17.19, 0.46, 2.87, 10, 1, "glass", 0.043);
      f.deck(0, 17.74, 0, 1.59, apron, "paving");
      door(2, 8.86);
      badge(2, "avis", 4.76, 3.38, 3.1, 1.29, 0.42);
      badge(2, "budget", 12.57, 5.09, 3.1, 1.29, 0.42);
      badge(3, "avis", 3.68, 3.38, 3.1, 1.29, 0.42);
      badge(1, "budget", 3.71, 5.08, 3.1, 1.29, 0.42);
      tower(2620.7, 2167.1, "avis", 2.95, 3.34, 1.31, red);
      break;
    }
    case "forbes": {
      walls(7.32, "panels", 0xf2f3f3, 0xb9b5b2, [
        [2545.7, 2239.1],
        [2574.2, 2243.8],
        [2586.8, 2211.6],
        [2603.2, 2236],
      ]);
      for (let i = 7; i <= 20; i++) {
        const f = face(i);
        const width = f.length;
        const left = i === 20 ? 16.2 : 0;
        face(i, signs).bays(
          left,
          width,
          0.23,
          6.1,
          Math.max(1, Math.round((width - left) / 5.5)),
          1,
          "glass",
          0.036,
        );
        f.panel(left, width, 6.1, 7.24, "panels", 0.063, 0xd9dee0);
        f.panel(left, width, 6.06, 6.17, charcoal, 0.088);
        f.panel(left, width, 7.17, 7.33, "metal", 0.091);
      }
      const chevy = face(8);
      chevy.box(4.75, 12.46, 3.56, 7.95, 0, 0.81, blue, blue, true);
      for (const x of [5.13, 12.08])
        chevy.box(x - 0.37, x + 0.37, 0.044, 3.56, 0, 0.77, blue);
      door(8, 8.61, 2.69, 3.43);
      badge(8, "chev", 8.61, 6.31, 4.46, 2.91, 0.91);
      badge(8, "forbes", 16.8, 3.71, 6.15, 1.01, 0.12);
      const buick = face(20);
      buick.box(25.7, 31.56, 3.61, 6.68, 0, 0.84, 0xb3babc, "metal", true);
      for (const u of [26.19, 31.07])
        buick.box(u - 0.47, u + 0.47, 0.04, 3.61, 0, 0.79, "cladding");
      door(20, 28.63, 2.45, 3.42);
      badge(20, "gm", 28.63, 4.32, 3.83, 2.15, 0.91);
      badge(20, "forbes", 35.8, 3.71, 6.15, 1.01, 0.14);
      for (const i of [1, 22]) shutters(i, 1.5, i === 1 ? 4 : 5, 4.67);
      face(5).bays(0.41, 13.11, 0.41, 3.07, 7, 1, "glass", 0.035);
      badge(5, "forbes", 6.8, 5.22, 4.15, 1.51);
      tower(2605.8, 2198.2, "chev", 3.45, 5.23, 1.72, silver);
      tower(2630.8, 2252.8, "tower", 3.25, 5.73, 3.35, silver);
      for (const [x, z, h] of [
        [2594, 2171.8, 7.71],
        [2598.5, 2178.6, 8.69],
        [2602.3, 2186.2, 7.71],
      ]) {
        const f = main.face([x, z], [x + 1, z - 0.44]);
        f.box(-0.048, 0.048, -0.03, h, -0.048, 0.048, silver, silver, true);
        f.stop(0, 0, 0, 0.069, -0.15, h);
        const a = signs.face([x, z], [x + 1, z - 0.44]);
        a.panel(0.05, 2.67, h - 1.47, h - 0.16, "flag", 0.02);
        a.panel(2.67, 0.05, h - 1.47, h - 0.16, "flag", -0.02);
      }
      break;
    }
    case "carimex": {
      walls(4.86, "pale", 0xf1e8d0, 0x99918a, [
        [2687.1, 2252.8],
        [2694.5, 2266.9],
      ]);
      for (const i of [10, 8, 7, 6]) {
        const f = face(i);
        f.bays(
          0.16,
          f.length - 0.16,
          0.41,
          3,
          Math.round(f.length / 2),
          1,
          "glass",
          0.038,
        );
        if (i !== 10)
          canopy(
            i,
            0.03,
            f.length - (i === 7 ? 1.22 : 0.03),
            3.06,
            1.18,
            cream,
          );
      }
      door(7, 4.47);
      face(10).box(0.02, 11.99, 3.16, 5.62, 0, 0.28, 0xe1d5b8, cream, true);
      badge(10, "carimex", 5.99, 8.45, 3.61, 1.66, 0.36);
      badge(7, "carimex", 4.51, 5.78, 3.65, 1.11);
      shutters(11, 1, 4, 4.03);
      shutters(2, 1.27, 3);
      tower(2659.8, 2255.6, "carimex", 4.69, 3.3, 1.09, red);
      break;
    }
    case "office": {
      walls(10.56, "brickShop", 0xc29685, 0xdbdcd8, [
        [2702.3, 2305.2],
        [2704.3, 2317.5],
      ]);
      for (let i = 0; i < 4; i++) {
        const f = face(i);
        const n = i % 2 ? 6 : 10;
        for (let j = 0; j < 3; j++) {
          const y = 0.91 + 3.25 * j;
          for (let k = 0; k < n; k++) {
            const u = ((k + 0.5) * f.length) / n;
            if (i === 2 && k === 4) continue;
            f.panel(u - 1.25, u + 1.25, y, y + 1.73, "office", 0.032);
            f.panel(u - 1.29, u + 1.29, y - 0.11, y, "concrete", 0.05);
          }
        }
        f.panel(0, f.length, 9.63, 10.48, "cladding", 0.033, 0xdfdfe1);
      }
      const f = face(2);
      f.bays(13.56, 16.79, 0.17, 10.48, 2, 3, "glass", 0.066);
      door(2, 15.18, 2.44);
      f.box(12.31, 18.07, 2.87, 3.34, 0, 2.3, charcoal, "metal");
      badge(2, "remax", 15.18, 5.39, 3.39, 1.58, 0.26);
      tower(2688.4, 2321.5, "remax", 3.5, 1.03, 1.13, blue);
      break;
    }
    case "vijay": {
      walls(4.17, "brick", 0xb27b62, 0x8b8780, [[2710.1, 2377.5]]);
      door(0, 8.16);
      for (const i of [1, 2, 3]) {
        const f = face(i);
        f.bays(
          0.62,
          f.length - 0.62,
          0.66,
          2.51,
          9,
          1,
          "glass",
          0.035,
          0xd4bfab,
        );
        f.box(0.06, f.length - 0.06, 2.62, 3.99, 0, 0.48, 0x691c1f, charcoal);
      }
      door(2, 6.71);
      badge(2, "vijay", 9.61, 5.46, 2.34, 2.21, 0.58);
      badge(1, "vijay", 8.84, 5.46, 2.34, 2.21, 0.58);
      tower(2699.21, 2364.78, "vijay", 3.31, 1.91, 1.4, 0x722c2b);
      break;
    }
    case "storage": {
      const orange = 0xea671c;
      walls(8.12, "pale", 0xb78a6b, 0xe9e6df, [
        [2608.1, 2333.7],
        [2572.1, 2356.4],
        [2587.3, 2397.7],
        [2651.1, 2407.2],
        [2650.2, 2382.3],
        [2617.2, 2432.2],
      ]);
      for (let i = 0; i < ring.length; i++) {
        const f = face(i);
        f.panel(0, f.length, 7.25, 7.98, orange, 0.045);
        f.panel(0, f.length, 3.82, 4.12, "concrete", 0.043);
        const n = Math.round(f.length / 5.67);
        for (let j = 0; j < n; j++) {
          const u = ((j + 0.5) * f.length) / n;
          f.panel(u - 1.94, u + 1.94, 5.58, 6.78, "ribbon", 0.033, 0xa6b6bb);
        }
      }
      for (const i of [1, 2, 3]) {
        const f = face(i);
        const n = Math.floor(f.length / 4.3);
        f.bays(0.46, f.length - 0.46, 0.49, 3.21, n, 1, "poolWindow", 0.04);
      }
      door(1, 15.05, 2.22);
      door(3, 21.36, 2.54);
      face(1).box(10.24, 19.85, 3.34, 3.79, 0, 1.54, orange);
      badge(1, "storage", 15.05, 6.77, 4.13, 3.51);
      badge(2, "storage", 26.6, 8.73, 3.47, 4.48);
      badge(3, "storage", 14.69, 6.77, 4.13, 3.51);
      shutters(6, 6.3, 6, 4.6);
      shutters(6, 79.7, 6, 4.6);
      shutters(7, 6.9, 4, 4.6);
      tower(2686.2, 2424.4, "storage", 3.91, 2.91, 2.13, orange);
      break;
    }
  }
}
