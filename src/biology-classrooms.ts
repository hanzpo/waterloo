import * as T from "three";
import { Build, PI } from "./build.ts";
import { site } from "./site.ts";
import { axes } from "./plan.ts";
import { swivelChair } from "./lecture.ts";
import { biologyFloors } from "./science-levels.ts";
import {
  biologyClassDoors,
  biologyPracticals,
  banks370,
  seat370,
  gatherings,
  gatheringSeats,
} from "./biology-classroom-floor.ts";

const black = 0x282b30,
  steel = 0x90979a,
  maple = 0xc99f72;
const seat = swivelChair();

function finish(
  b: Build,
  batch: Build,
  name: string,
  x: number,
  y: number,
  z: number,
  range: number,
  enclosed = false,
) {
  const group = batch.finish();
  group.name = name;
  group.userData.center = new T.Vector3(x, y + 1.28, z);
  group.userData.range = range;
  if (enclosed) {
    group.userData.eyeMin = y - 0.47;
    group.userData.eyeMax = y + 3.989;
  }
  for (const mesh of group.children) mesh.castShadow = false;
  b.group.add(group);
}

function chair(
  b: Build,
  { x, y, z, angle }: { x: number; y: number; z: number; angle: number },
  colour: number,
) {
  b.shape(seat, x, y - 0.023, z, 1, 1, 1, colour, angle + PI);
  b.pole(x, y - 0.236, z, 0.062, 0.419, black);
  for (const r of [-0.08, PI / 2 - 0.08])
    b.box(x, y - 0.427, z, 0.463, 0.057, 0.063, steel, r);
}

function lecture370(b: Build) {
  const y = biologyFloors[2];
  const batch = new Build(Infinity);
  for (const row of banks370) {
    const { x, z, w } = row;
    batch.box(x, y + 0.754, z, 0.604, 0.057, w, maple);
    batch.box(x - 0.237, y + 0.514, z, 0.048, 0.435, w - 0.082, 0xa99076);
    batch.box(x, y + 0.686, z, 0.497, 0.076, w - 0.106, black);
    for (const v of [-2.707, 0, 2.707]) {
      batch.box(x, y + 0.348, z + v, 0.117, 0.651, 0.056, steel);
      batch.box(x, y + 0.036, z + v, 0.521, 0.065, 0.078, black);
    }
    for (let i = 0; i < 5; i++) {
      const p = seat370(row, i);
      chair(batch, p, (row.row + i) % 4 === 2 ? 0x424f5d : 0x364452);
      // Paired power and network modules below the cable tray.
      batch.box(x + 0.245, y + 0.659, p.z, 0.041, 0.106, 0.177, 0x56575a);
      if ((i + 3 * row.row + (row.side < 0 ? 3 : 1)) % 5 !== 0) continue;
      // Open laptops alternate with bare work surfaces for lectures.
      batch.box(x + 0.003, y + 0.795, p.z, 0.254, 0.026, 0.333, steel);
      batch.box(x + 0.018, y + 0.811, p.z, 0.166, 0.009, 0.287, black);
      batch.box(
        x - 0.124,
        y + 0.89,
        p.z,
        0.021,
        0.202,
        0.333,
        black,
        0,
        0,
        0.17,
      );
      batch.box(
        x - 0.111,
        y + 0.893,
        p.z,
        0.009,
        0.182,
        0.311,
        0x364356,
        0,
        0,
        0.17,
      );
    }
  }
  finish(b, batch, "B1 370 workstations", 46.693, y, 28.933, 19, true);
}

function meeting(b: Build, room: (typeof gatherings)[number]) {
  const batch = new Build(Infinity),
    { x, y, z, w, d, name } = room;
  const oak = name === "266" ? 0xbc8957 : 0x956c48;
  if (name === "266") {
    // A central cable well leaves a work surface on all four sides.
    for (const end of [-1, 1]) {
      batch.box(
        x,
        y + 0.757,
        z + end * (d * 0.5 - 0.423),
        w,
        0.064,
        0.842,
        oak,
      );
      batch.box(
        x + end * (w * 0.5 - 0.387),
        y + 0.757,
        z,
        0.769,
        0.064,
        d - 1.692,
        oak,
      );
      batch.box(
        x,
        y + 0.714,
        z + end * (d * 0.5 - 0.84),
        w - 0.034,
        0.088,
        0.028,
        0x805b3e,
      );
      for (const k of [-1.942, 0, 1.942]) {
        const a = z + end * (d * 0.5 - 0.421);
        batch.box(x + k, y + 0.372, a, 0.136, 0.714, 0.644, steel);
        batch.box(
          x + k,
          y + 0.788,
          a - end * 0.238,
          0.326,
          0.016,
          0.098,
          black,
        );
      }
    }
  } else {
    batch.box(x, y + 0.752, z, w, 0.066, d, oak);
    for (const s of [-1, 1]) {
      batch.box(x + s * 1.368, y + 0.361, z, 0.108, 0.714, 0.866, oak);
      batch.box(x, y + 0.624, z + s * 0.362, w - 0.233, 0.188, 0.049, 0x6a4936);
    }
  }
  for (const s of gatheringSeats(room))
    chair(batch, s, name === "266" ? 0x3e494b : 0x6f4040);
  finish(b, batch, "B1 " + name + " table", x, y, z, 18);
}

function practical(b: Build, room: (typeof biologyPracticals)[number]) {
  const {
    name,
    y,
    tables,
    building,
    box: [x1, z1, x2, z2],
  } = room;
  const batch = new Build(Infinity);
  for (const [n, { x, z, w, d, angle, stations, style }] of tables.entries()) {
    const s = site(batch, axes(x, z, angle));
    const top = style === "slate" ? 0x424c4c : 0x2e3235;
    const wood = style === "maple" ? 0xcfa879 : 0xd4d3c4;
    s.box(0, y + 0.074, 0, w - 0.176, 0.138, d - 0.257, black);
    s.box(0, y + 0.518, 0, w - 0.096, 0.757, d - 0.133, wood);
    s.box(0, y + 0.906, 0, w, 0.057, d, top);
    // A divided tray and white faceplates run between the two banks.
    s.box(0, y + 1.039, 0, w - 0.026, 0.22, 0.127, top);
    for (const side of [-1, 1])
      for (let j = 0; j < stations; j++) {
        const u = w * ((j + 0.5) / stations - 0.5);
        const face = side * (d / 2 - 0.057),
          v = side * (d / 2 + 0.252);
        s.box(u, y + 0.517, face, w / stations - 0.065, 0.721, 0.04, wood);
        s.box(u, y + 0.749, face + side * 0.047, 0.193, 0.034, 0.056, steel);
        s.box(u, y + 1.053, side * 0.072, 0.156, 0.097, 0.022, 0xe7e7dc);
        if ((n * 3 + j + side) % 7 === 0) continue;
        s.pole(u, y + 0.313, v, 0.054, 0.547, steel);
        s.pole(u, y + 0.057, v, 0.382, 0.068, black);
        s.pole(u, y + 0.596, v, 0.384, 0.081, black);
        if (style === "optics") {
          const q = side * 0.386;
          s.box(u, y + 0.966, q, 0.242, 0.059, 0.301, 0x1d2228);
          s.box(
            u - 0.061,
            y + 1.141,
            q - side * 0.058,
            0.086,
            0.296,
            0.096,
            0xe2e2d7,
          );
          s.box(u, y + 1.132, q, 0.202, 0.024, 0.166, black);
          s.box(u, y + 1.301, q, 0.193, 0.071, 0.126, 0xe2e2d7);
          s.pole(u, y + 1.384, q, 0.052, 0.115, black);
        }
      }
  }
  finish(
    b,
    batch,
    building + " " + name + " benches",
    (x1 + x2) / 2,
    y,
    (z1 + z2) / 2,
    46,
  );
}

export function biologyClassrooms(b: Build) {
  lecture370(b);
  for (const room of gatherings) meeting(b, room);
  for (const room of biologyPracticals) practical(b, room);
  for (const d of biologyClassDoors) {
    const label = d.name.slice(0, 3);
    const frame = site(b, axes(d.x, d.z, d.angle));
    frame.box(0, d.y + 2.689, 0.133, 0.924, 0.252, 0.053, 0x35404a);
    frame.sign(
      0,
      d.y + 2.689,
      0.166,
      0.911,
      0.242,
      0,
      d.building + "   " + label,
    );
  }
}
