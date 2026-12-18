import { osmowsLevel, osmowsName } from "./osmows.ts";
import { bhimasLevel, bhimasName } from "./bhimas-warung.ts";
import { woodsLevel, woodsName } from "./alvin-woods.ts";
import { servicesLevel, servicesName } from "./student-services.ts";
import { conradLevel, conradName } from "./conrad-hall.ts";
import { macdonaldLevel, macdonaldName } from "./macdonald-house.ts";
import { theatreLevel, theatreName } from "./theatre-auditorium.ts";
import { mortysLevel, mortysName } from "./mortys-pub.ts";
import { quadLevel, quadName } from "./laurier-quad.ts";
import { diningLevel, diningName } from "./laurier-dining.ts";
import { schlegelLevel, schlegelName } from "./schlegel-building.ts";
import { petersLevel, petersName } from "./peters-building.ts";
import { king192Level, king192Name } from "./king-192.ts";
import { alumniLevel, alumniName } from "./alumni-field.ts";
import { brickerLevel, brickerName } from "./bricker-academic.ts";
import { scienceLevel, scienceName } from "./laurier-science.ts";
import { king248Level, king248Name } from "./king-248.ts";
import { king247Level, king247Name } from "./king-247.ts";
import { king232Level, king232Name } from "./king-232.ts";
import { philsLevel, philsName } from "./phils.ts";
import { fnccLevel, fnccName } from "./fred-nichols.ts";
import { wllLevel, wllName } from "./laurier-library.ts";
import { ksrLevel, ksrName } from "./king-residence.ts";
import { musicLevel, musicName } from "./music-building.ts";
import { athleticLevel, athleticName } from "./athletic-complex.ts";
import { galleryLevel } from "./lazaridis-atrium.ts";
import { theatreLevel as auditoriumLevel } from "./lazaridis-theatre.ts";
import { caseLevel } from "./lazaridis-teaching.ts";
import { axes } from "./plan.ts";

// Code, floor height at a point, and room name at a point.
const sites: [
  code: string,
  level: (x: number, z: number, height: number) => number | undefined,
  name: (x: number, z: number, height: number) => string | undefined,
][] = [
  ["LAZ", lazLevel, lazName],
  ["FNCC", fnccLevel, fnccName],
  ["K210", osmowsLevel, osmowsName],
  ["K262", bhimasLevel, bhimasName],
  ["DAWB", woodsLevel, woodsName],
  ["WSS", servicesLevel, servicesName],
  ["CCH", conradLevel, conradName],
  ["WMD", macdonaldLevel, macdonaldName],
  ["WTA", theatreLevel, theatreName],
  ["K272", mortysLevel, mortysName],
  ["WQD", quadLevel, quadName],
  ["WDH", diningLevel, diningName],
  ["WSB", schlegelLevel, schlegelName],
  ["WPE", petersLevel, petersName],
  ["K192", king192Level, king192Name],
  ["AAF", alumniLevel, alumniName],
  ["WBA", brickerLevel, brickerName],
  ["WSC", scienceLevel, scienceName],
  ["K248", king248Level, king248Name],
  ["K247", king247Level, king247Name],
  ["K232", king232Level, king232Name],
  ["PHIL", philsLevel, philsName],
  ["WLL", wllLevel, wllName],
  ["KSR", ksrLevel, ksrName],
  ["SCM", musicLevel, musicName],
  ["WAC", athleticLevel, athleticName],
];

const codes = new Set(sites.map(([code]) => code));
export function isLaurier(code: string) {
  return codes.has(code);
}

export function laurierLevel(x: number, z: number, height = 0) {
  for (const site of sites) {
    const level = site[1](x, z, height);
    if (level !== undefined) return level;
  }
  return undefined;
}

export function laurierName(x: number, z: number, height = 0) {
  for (const site of sites) {
    const name = site[2](x, z, height);
    if (name) return name;
  }
  return "";
}

export const laz = axes(1252, 118, 0.018);
export const lazDoors = [
  { ...laz.door("LAZ", -12.45, 33.32, 0, 4.56, 0.08), banks: 2 },
  { ...laz.door("LAZ", -12.45, -25.95, Math.PI, 4.56, 0.08), banks: 2 },
  laz.door("LAZ", 37.62, 33.32, 0, 2.38, 0.08),
  laz.door("LAZ", 51.46, -11.58, Math.PI / 2, 2.32, 0.08),
  laz.door("LAZ", -0.937, 20.32, Math.PI, 1.5, 0.08, true),
  laz.door("LAZ", 11.687, 20.32, Math.PI, 1.5, 0.08, true),
  laz.door("LAZ", 37.1, -4.879, -Math.PI / 2, 1.913, 0.08, true),
  laz.door("LAZ", 37.1, 5.082, -Math.PI / 2, 1.913, 0.08, true),
].map((door) => ({ ...door, hardware: 0xa8aba6 }));

function local(x: number, z: number): [number, number] | undefined {
  if (x < 1202 || x > 1309 || z < 83 || z > 166) return;
  const [u, v] = laz.local(x, z);
  if (u >= -48 && u <= 55 && v >= -33.1 && v <= 45.95) return [u, v];
  return undefined;
}

function auditorium(u: number, v: number) {
  return ((u + 29.48) / 15.98) ** 2 + ((v - 4.48) / 21.13) ** 2 < 1;
}

function lazLevel(x: number, z: number, height: number) {
  const p = local(x, z);
  if (!p) return;
  const [u, v] = p;
  const upper = galleryLevel(u, v, height);
  if (upper !== undefined) return upper;
  const classroom = caseLevel(u, v);
  if (classroom !== undefined) return classroom;
  if (auditorium(u, v)) return auditoriumLevel(u, v);
  return u > -44 && u < 51.65 && v > -29 && v < 33.58 ? 0.08 : 0.058;
}

function lazName(x: number, z: number, height: number) {
  const p = local(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (height > 2.6 && galleryLevel(u, v, height) !== undefined)
    return (
      "Lazaridis Hall gallery, floor " +
      (height < 6.725 ? 2 : height < 11.175 ? 3 : 4)
    );
  if (auditorium(u, v)) return "Lazaridis Hall LH1001";
  if (u > -6.46 && u < 25.1 && v > 20.32 && v < 28.15)
    return "Lazaridis Hall student clubs";
  if (u > 37.1 && u < 51.46 && v > -9.86 && v < 16.04)
    return "Lazaridis Hall learning lab";
  if (u > 26.58 && u < 48.8 && v > 20.32 && v < 33.32)
    return u < 37.62 ? "Byte 75 Coffee and Social" : "Bob Astley Café Lounge";
  if (v > -28.7 && v < -13.4 && u >= -3.86 && u < 51.46)
    return "Lazaridis Hall LH" + (1009 + Math.floor((u + 3.86) / 18.44));
  if (u > -17 && u < 37 && v > -13.4 && v < 20.32)
    return "Lazaridis Hall Atrium";
  return "Lazaridis Hall";
}
