import type { Building, Campus } from "./types.ts";
import { serviceOutlines, serviceNames } from "./campus-services-plan.ts";
import { removeLotBOverlays } from "./lot-b.ts";
import { courtOutline } from "./court-floor.ts";
import { westOutline } from "./west-plaza-floor.ts";
import { phoOutline } from "./pho-floor.ts";
import { rowOutline } from "./plaza-floor.ts";
import { stcOutline } from "./stc-floors.ts";
import { b2Outline } from "./biology-two-floor.ts";
import { physicsOutline } from "./physics-plan.ts";
// Surveyed polygons include the roofs of several links between buildings.
// Trim their elevated lobes once, so render geometry, map and collision agree.
export function groundPlan(code: string, outline: number[][]) {
  if (serviceOutlines[code]) return serviceOutlines[code];
  const p = outline;
  if (!code && p[0]?.[0] === 480.83 && p[0][1] === 101.52) return courtOutline;
  // The survey also has a duplicate polygon inside the high dining room.
  if (!code && p[0]?.[0] === 576.82 && p[0][1] === 108.34) return [];

  if (!code && p[0]?.[0] === 389.31 && p[0][1] === 82.66) return westOutline;
  if (!code && p[0]?.[0] === 453.98 && p[0][1] === 158.43) return [];

  if (!code && p[0]?.[0] === 386.82 && p[0]?.[1] === 55.51) return phoOutline;
  if (!code && p[0]?.[0] === 423.12 && p[0]?.[1] === 42.51) return rowOutline;
  // The narrow LHI link sits above the walk up to the south EXP entrance.
  if (code === "ESC") return p.filter(([x, z]) => z >= -38.23);
  if (code === "BMH") return [p[0], ...p.slice(4)];
  // This footprint traces the open roof on BMH Green. The pavilion has
  // freestanding cedar columns and no enclosing wall.
  if (!code && p[0]?.[0] === 12.8 && p[0][1] === -211.59) return [];
  if (code === "DC") {
    // The South Wing and the C2 crossing both include high links over paths.
    const main = p.filter(
      ([x, z]) => z <= -35.77 && !(x < 183 && z > -85.01 && z < -81.1),
    );
    return [...main, main[0]];
  }
  if (code === "MC") return p.map(([x, z]) => [x, z > -58.8 ? -58.54 : z]);
  // The link is also a separate, unlabelled roof polygon.
  if (!code && p.some(([x, z]) => x === 263.87 && z === 226.58)) return [];
  if (code === "PHY") return physicsOutline;
  if (code === "E2") {
    // Both the service lane and the 102 m cross-path run below links.
    return p.filter(([x, z]) => x > 197 && (z >= 103 || x < 280));
  }
  // The top-floor span to DWE covers a continuous public walkway.
  if (code === "CPH") {
    return [
      ...p.slice(0, p.findIndex(([x, z]) => x === 351.55 && z === 216) + 1),
      [339.03, 216],
      [339.03, 210.82],
      [328.34, 210.82],
      ...p.slice(p.findIndex(([x, z]) => x === 323.55 && z === 210.61)),
    ];
  }
  if (!code && p[0]?.[0] === 363.35 && p[0][1] === 207.17) return [];
  if (code === "E3")
    return p
      .filter(([x, z]) => !(x > 309 && z >= 8 && z < 35))
      .map(([x, z]) =>
        x >= 241.81 && x <= 257.72 && z > 13 && z < 21.31
          ? [x, +(z - 2.06).toFixed(3)]
          : x >= 316.52 && x <= 316.57 && z >= 44.93 && z <= 62.55
            ? [312.368, z]
            : [x, z],
      );
  if (code === "PSE")
    return p.filter(([x, z]) => !(x > 441 && z < -28 && z > -34));
  // The PAC-to-SLC link is elevated over the paved court.
  if (!code && p[0]?.[0] === -85.99 && p[0][1] === -162.07) return [];
  if (code === "SLC")
    return p.filter(([x, z]) => x < 0 || z < -150 || z > -144);
  // The Ring Road overhang and the upper links to NH and QNC project
  // over public pavement. Use the plan at the level of the entrance.
  if (code === "STC") return [...stcOutline, stcOutline[0]];
  if (code === "B2") return [...b2Outline, b2Outline[0]];
  if (code === "ESC") {
    const shell = p.filter(
      ([x, z]) => x >= 95 && !(z < -40 && x > 105 && x < 111),
    );
    return [...shell, shell[0]];
  }
  if (
    !code &&
    p.some(([x, z]) => x > 352 && x < 358 && Math.abs(z - 235.9) < 0.15) &&
    p.some(([x, z]) => x > 399 && z > 280)
  )
    return p.filter(([, z]) => z > 280);
  // The green-roof servery is part of the hilltop model.
  if (!code && p.some(([x, z]) => x > 291 && x < 314 && z > 826 && z < 850))
    return [];
  if (!code && p.some(([x, z]) => x === 36.52 && z === 8.18)) return [];
  return p;
}

export function campusPlan(geo: Campus): Campus {
  removeLotBOverlays(geo);
  geo.buildings = geo.buildings
    .map(([code, name, l, m, p]) => [
      code,
      serviceNames[code] || name,
      l,
      m,
      groundPlan(code, p),
    ])
    .filter((a) => (a[4] as number[][]).length > 2) as Building[];
  // Separate polygon for the detached southern wing below the service road.
  geo.buildings.push([
    "DC-S",
    "Davis Centre south wing",
    3,
    "glass",
    [
      [215.865, -12.262],
      [249.344, -12.262],
      [249.344, 19.232],
      [215.865, 19.232],
      [215.865, -12.262],
    ],
  ]);
  return geo;
}
