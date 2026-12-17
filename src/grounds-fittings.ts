import type { Campus } from "./types.ts";
import { westmountFixtures } from "./westmount-fixtures.ts";
import { cifSite } from "./cif-grade.ts";
import { optSite } from "./opt-site.ts";
import { collegeGrade } from "./college-grade.ts";
import { nrbGrade } from "./nrb-grade.ts";
import { gradGrade } from "./grad-grade.ts";
import { artsGrade } from "./arts-grade.ts";
import { parkArea, parkGrade } from "./park-grade.ts";
import { atGateway, southGrade } from "./south-grade.ts";
import { dweGrade } from "./dwe-grade.ts";
import { couttsGrade } from "./coutts-grade.ts";
import { e2Grade } from "./e2-grade.ts";
import { pollockGrade } from "./cph-grade.ts";
import { physicsGrade, physicsFinish } from "./physics-grade.ts";
import { northLighting } from "./north-ring.ts";
import { terminalLight } from "./terminal-parking.ts";
import { eastGrade } from "./east-grade.ts";
import { serviceGrade } from "./service-grade.ts";
import { westGrade } from "./porter-grade.ts";
import { pacGrade } from "./pac-grounds.ts";
import { groundShade } from "./ground-shade.ts";
import { drape } from "./paving.ts";
import { scienceGrade } from "./earth-grade.ts";
import { healthGrade } from "./health-grade.ts";
import { Build } from "./build.ts";

export function approachGrade(x: number, z: number) {
  if (x >= -106 && x <= 26 && z >= 635 && z <= 752.59) return parkGrade(x, z);
  return undefined;
}

function bench(b: Build, x: number, z: number) {
  const y =
    collegeGrade(x, z) ??
    southGrade(x, z) ??
    physicsGrade(x, z) ??
    dweGrade(x, z) ??
    e2Grade(x, z) ??
    couttsGrade(x, z) ??
    pacGrade(x, z) ??
    healthGrade(x, z) ??
    westGrade(x, z) ??
    scienceGrade(x, z) ??
    serviceGrade(x, z) ??
    eastGrade(x, z) ??
    0;
  // Keep the seats level. On the sloped verges fit the feet and their
  // contact shadows to the same surface as the pathways.
  const bank = [
    collegeGrade,
    physicsGrade,
    westGrade,
    pollockGrade,
    pacGrade,
  ].find((sample) => sample(x, z) !== undefined);
  if (bank && (bank !== pacGrade || (x < -130 && z > -175)))
    groundShade(
      b,
      x,
      z,
      3.2,
      1.34,
      0.041,
      bank === physicsGrade ? physicsFinish : drape,
    );
  else b.contact(x, z, 3.2, 1.34, y + 0.041);
  for (let i = 0; i < 6; i++)
    b.box(x, y + 0.48, z - 0.24 + 0.094 * i, 1.9, 0.065, 0.078, 0x925333);
  for (let i = 0; i < 4; i++)
    b.box(
      x,
      y + 0.65 + i * 0.09,
      z - 0.26 - i * 0.012,
      1.9,
      0.074,
      0.042,
      0x935337,
    );
  for (const s of [-0.74, 0.74]) {
    const foot = Math.min(
      y,
      bank?.(x + s, z - 0.22) ?? y,
      bank?.(x + s, z + 0.22) ?? y,
    );
    const height = y + 0.46 - foot;
    b.box(x + s, foot + height / 2, z, 0.085, height, 0.44, 0x303233);
    b.box(x + s, y + 0.67, z - 0.27, 0.07, 0.6, 0.055, 0x303233, 0, -0.12);
  }
  b.walls.below(y + 0.97).rect(x, z, 1.9, 0.58, false);
}

export function benches(b: Build, data: Campus) {
  for (const [x, z] of data.benches) {
    // The three indoor M3 benches are fitted at the atrium datum.
    if (x > 82 && x < 118 && z > -222 && z < -209) continue;
    if (parkArea(x, z)) continue;
    if (atGateway(x, z) || nrbGrade(x, z) !== undefined) continue;
    // The Rock Garden seats follow the diagonal paths and pergola.
    if (x > 46 && x < 82 && z > -50 && z < 0) continue;
    if (x === 134.76 && z === 63.89) continue; // Physics Walk alcove at EIT
    bench(b, x, z);
  }
}

// Lamps that the modelled streets and courts have in their own place.
const rebuilt = [
  [598.98, -423.8],
  // Ring Road's crook lamps sit behind the galvanized panels.
  [295.01, -104.05],
  [300.97, -79.76],
  [289.75, -146.74],
  [287.75, -164.91],
  [291.65, -127.56],
  [322.85, 10.05],
  [314.86, -15.23],
  // Hooked arm at the E3 loading crossing.
  [334.15, 47.06],
  [509.47, 139.62],
  [430.5, 80.45],
  [457.45, 95.45],
  [454.53, 138.13],
];

function lampReplaced(x: number, z: number) {
  // East-side lamps are on the surveyed utility line along Phillip.
  if (z >= -389 && z <= 148 && Math.abs(x - 613 - 0.033 * z) < 1.21)
    return true;
  return (
    rebuilt.some(([u, v]) => u === x && v === z) ||
    cifSite(x, z) ||
    optSite(x, z) ||
    nrbGrade(x, z) !== undefined ||
    atGateway(x, z) ||
    terminalLight(x, z) ||
    northLighting(x, z)
  );
}

export function lamps(b: Build, data: Campus) {
  const hydro = westmountFixtures(b, data.lights);
  for (const lamp of data.lights) {
    const [x, z] = lamp;
    if (hydro.has(lamp) || lampReplaced(x, z)) continue;
    const grade =
      approachGrade(x, z) ??
      collegeGrade(x, z) ??
      gradGrade(x, z) ??
      artsGrade(x, z) ??
      southGrade(x, z) ??
      physicsGrade(x, z) ??
      dweGrade(x, z) ??
      e2Grade(x, z) ??
      pacGrade(x, z) ??
      healthGrade(x, z) ??
      scienceGrade(x, z) ??
      eastGrade(x, z) ??
      0;
    b.pole(x, grade + 2.52, z, 0.12, 5, 0x303535);
    b.pole(x, grade + 5.1, z, 0.53, 0.23, 0xfdf5d4);
    b.pole(x, grade + 5.24, z, 0.71, 0.085, 0x273033);
    b.walls.below(grade + 5.28).add([x, z], [x, z], 0.085);
  }
}

export function drainGrates(b: Build) {
  for (let x of [244, 254, 266]) {
    b.box(x, 0.039, -110.7, 0.47, 0.01, 0.47, 0x505455);
    for (let i = 0; i < 8; i++)
      b.box(x - 0.185 + 0.051 * i, 0.045, -110.7, 0.024, 0.005, 0.41, 0x1e2828);
  }
}

export function bikeRacks(b: Build) {
  for (let i = 0; i < 9; i++) {
    const x = 243 + i * 1.31;
    for (const s of [-1, 1])
      b.pole(x, 0.43, -113.5 + s * 0.39, 0.053, 0.86, 0x757e7d);
    b.box(x, 0.84, -113.5, 0.055, 0.059, 0.81, 0x757e7d);
  }
  for (let x = 244; x < 255; x += 1.5) b.contact(x, -113.41, 2.9, 2.66);
  for (let x = 244; x < 249; x += 1.5) b.contact(x, -102.86, 2.2, 2.7);
  for (let x = 254; x < 257; x++) b.contact(x, -99, 2.8, 2.44);
}
