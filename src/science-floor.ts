import type { Walls } from "./motion.ts";
import { clubAt, clubWalls } from "./stc-clubs.ts";
import {
  biologyOneY,
  biologyOneName,
  biologyOneWalls,
  biologyOneDoors,
} from "./biology-one-floor.ts";
import {
  b2Outline,
  quantumBridge,
  biologyDoors,
  biologyTwoWalls,
  biologyTwoY,
  biologyTwoName,
} from "./biology-two-floor.ts";
import { scienceFloors, biologyFloors, mezzanine } from "./science-levels.ts";
import { floorWalls, onPlan, axes } from "./plan.ts";
import { stairEdges } from "./levels.ts";
import {
  scienceStairs,
  plates,
  basementCut,
  stcOutline,
  well,
  nhBridge,
  rails,
  teachingY,
  hallAt,
} from "./stc-floors.ts";
import { auditorium, theatres, outsideStep } from "./teaching-plan.ts";
import { stcDoors, partitions } from "./stc-walls.ts";
import {
  seminars,
  seminarRows,
  conference,
  workBays,
  roomAt,
} from "./stc-rooms.ts";

export {
  scienceFloors,
  scienceStairs,
  b2Outline,
  quantumBridge,
  basementCut,
  stcOutline,
  well,
  nhBridge,
  auditorium,
};
export const scienceDoors = [...stcDoors, ...biologyDoors, ...biologyOneDoors];
const [b, g, m, t, fourth, fifth] = scienceFloors;
export function inScienceArea(x: number, z: number) {
  return x >= -28.35 && x <= 72.716 && z >= 8.042 && z < 96.24;
}
export function scienceY(x: number, z: number, h: any) {
  const older = biologyTwoY(x, z, h) ?? biologyOneY(x, z, h);
  if (older !== undefined) return older;
  if (z < 40.05 || x < -20.091 || x > 53.32) return 0;
  return teachingY(x, z, h) ?? 0;
}
export function scienceLocation(x: number, z: number, y: number) {
  if (!inScienceArea(x, z)) return "";
  if (y > biologyFloors[1] - 1.2 && onPlan(x, z, quantumBridge))
    return "Biology 2 · Quantum Nano Centre link";
  if (y > t - 1 && onPlan(x, z, nhBridge))
    return "Science Teaching Complex · Needles Hall link";
  const biology = biologyTwoName(x, z, y) || biologyOneName(x, z, y);
  if (biology) return biology;
  if (z < 40.05 || x < -20.091 || x > 53.32) return "";
  const hall = hallAt(x, z, y);
  if (hall) return "STC · Lecture hall " + hall.name;
  const room = clubAt(x, z, y) || roomAt(x, z, y);
  if (room) return "STC · " + room;
  if (y < g - 1.19 && onPlan(x, z, basementCut))
    return y > mezzanine - 1.21 ? "STC · Mezzanine" : "STC · Lower atrium";
  if (
    !onPlan(x, z, stcOutline) &&
    !(
      y > m - 1 &&
      plates.some((p) => Math.abs(y - p.y) < 0.9 && onPlan(x, z, p.outline))
    )
  )
    return "";
  if (y < m - 2.1 && x > 16.811 && x < 23.493 && z > 73.424 && z < 79.457)
    return "STC · Starbucks";
  if (z < 46.08 && x < 41.85) return "STC · B2 Atrium";
  if (Math.abs(y - m) < 1.03 && x > 29.54 && z > 63.61 && z < 84.13)
    return "STC · Student commons";
  if (y > fifth - 1.95) return "Science Teaching Complex · fifth floor";
  if (y > fourth - 1.95) return "Science Teaching Complex · fourth floor";
  if (y > t - 1.95) return "Science Teaching Complex · third floor";
  return y > m - 2.1
    ? "Science Teaching Complex · second floor"
    : "Science Teaching Complex · first floor";
}

function teachingWalls(walls: Walls) {
  clubWalls(walls);
  for (const { a, q, y, top, openings } of partitions) {
    const band = walls.between(y - 0.242, top - 0.253);
    let p = a;
    for (const { l, r } of openings) {
      band.add(p, l, 0.064);
      p = r;
    }
    band.add(p, q, 0.064);
  }
  for (const flight of scienceStairs) stairEdges(walls, flight, false);
  for (const [a, q, y] of rails)
    walls.between((y as number) - 0.354, (y as number) + 1.088).add(a, q, 0.04);
  // Columns alongside the atrium and sloping café elevation.
  const lobby = walls.between(g - 0.144, m - 0.356);
  for (const p of [
    [-8.962, 46.524],
    [0.612, 46.524],
    [19.459, 46.524],
    [28.837, 46.524],
    [-8.96, 58.986],
  ])
    lobby.add(p, p, 0.293);
  for (const p of [
    [-17.775, 60.606],
    [-9.112, 66.148],
    [0.592, 72.67],
    [9.834, 78.943],
  ])
    lobby.add(p, p, 0.253);
  walls
    .between(g - 0.141, g + 2.975)
    .add([28.837, 55.784], [28.837, 55.784], 0.283);
  for (const y of [t, fourth]) {
    const layer = walls.between(y - 0.19, y + 2.09);
    for (const [n, s] of y === t
      ? [[62.188, 72.88]]
      : [
          [62.188, 65.725],
          [70.404, 78.023],
        ])
      layer.rect(29.257, (n + s) / 2, 0.329, s - n);
    layer.rect(29.257, 81.641, 0.329, 2.448);
  }
  // Back counters below the microscopes and chemistry lab sinks.
  for (const [l, r, z, y] of [
    [-11.867, 0.568, 57.589, t],
    [1.161, 14.731, 57.589, t],
    [15.472, 28.083, 57.589, t],
    [-11.874, 6.484, 57.494, fourth],
    [11.411, 28.079, 57.494, fourth],
  ]) {
    walls
      .between(y - 0.22, y + 1.257)
      .rect((l + r) / 2, z, r - l - 4.679, 0.69, false);
  }
  for (const room of theatres) {
    const main = room === auditorium;
    const { frame, front, back, base, rise, rows, pitch } = room;
    const stage = floorWalls(walls.between(base - 0.317, base + 1.2), frame);
    stage.rect(main ? 3.074 : 1.996, main ? 0 : 2.64, 1.104, 1.938, false);
    for (let j = 0; j < rows; j++) {
      const y = base + j * rise;
      const end = j === 0 ? front : front + j * pitch;
      const w = j === 0 ? 1.482 : pitch;
      const row = floorWalls(walls.between(y - 0.68, y + 1.083), frame);
      for (const s of [-1, 1]) {
        if (main) {
          const l = outsideStep(end - w) - 1.084,
            r = outsideStep(end) - 1.084;
          row.add([end - w, s * 0.613], [end, s * 0.613]);
          row.add([end - w, s * l], [end, s * r]);
          if (j === 0) row.add([end - w, s * 0.613], [end - w, s * l]);
          if (j === rows - 1) row.add([end, s * 0.613], [end, s * r]);
        } else {
          row.rect(end - w / 2, s * 6.524, w, 1.998);
        }
      }
      if (!main) row.rect(end - w / 2, 0, w, 8.499);
    }
  }
  for (const room of seminars) {
    const group = floorWalls(
      walls.between(room.y - 0.304, room.y + 1.211),
      room.frame,
    );
    for (const { u, v, width } of seminarRows(room))
      group.rect(u + 0.206, v, 1.001, width, false);
    group.rect(1.081, room.span * 0.262, 0.797, 1.11, false);
  }
  walls
    .between(m - 0.294, m + 1.177)
    .rect(conference.x, conference.z, 4.319, 2.017, false);
  for (const { y, tables } of workBays) {
    const band = walls.between(y - 0.302, y + 1.399);
    for (const [x, z, w, d, a, type] of tables) {
      const row = floorWalls(band, axes(x as number, z as number, a as number));
      row.rect(
        0,
        0,
        w as number,
        (d as number) +
          ((type === "hood" || type === "service"
            ? 0.116
            : type === "optics"
              ? 0.194
              : 0.472) as number),
      );
    }
  }
}
export function scienceWalls(walls: Walls) {
  biologyOneWalls(walls);
  biologyTwoWalls(walls);
  teachingWalls(walls);
}
