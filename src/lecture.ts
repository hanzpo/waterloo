import type { Frame } from "./plan.ts";
import * as T from "three";
import { Build, textures as t, PI } from "./build.ts";
import { auditorium, theatres, banks, chairStation } from "./teaching-plan.ts";
import { site } from "./site.ts";

// A single bent shell. Stations from the raised lip over the seat pan,
// through the lumbar curve, to the rounded shoulders of the chair back.
export function swivelChair() {
  const profile = [
    [0.041, -0.266, 0.172, 0.043],
    [0.037, -0.248, 0.218, 0.029],
    [0.018, -0.136, 0.231, 0.023],
    [0, 0.044, 0.225, 0.019],
    [0.012, 0.119, 0.207, 0.018],
    [0.039, 0.164, 0.193, 0.022],
    [0.149, 0.182, 0.19, 0.027],
    [0.271, 0.205, 0.224, 0.033],
    [0.354, 0.234, 0.225, 0.034],
    [0.386, 0.243, 0.208, 0.027],
    [0.405, 0.243, 0.149, 0.021],
  ];
  const positions: number[] = [],
    indices: number[] = [];
  for (const [j, [y, z, w, r]] of profile.entries()) {
    // The moulded edge rolls under the seat. Each station describes
    // a closed transverse section rather than a double sided sheet.
    const prev = profile[Math.max(0, j - 1)],
      next = profile[Math.min(profile.length - 1, j + 1)];
    const a = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
    for (const [i, [u, d]] of [
      [-w, 0.04],
      [-w * 0.79, r + 0.016],
      [w * 0.79, r + 0.016],
      [w, 0.04],
      [w * 0.981, -r],
      [-w * 0.981, -r],
    ].entries()) {
      positions.push(u, y + d * Math.cos(a), z - d * Math.sin(a));
      if (!j) continue;
      const k = 6 * (j - 1),
        n = (i + 1) % 6;
      indices.push(k + i, k + i + 6, k + n, k + n, k + i + 6, k + n + 6);
    }
  }
  const k = (profile.length - 1) * 6;
  for (let n = 1; n < 5; n++) indices.push(0, n, n + 1, k, k + n + 1, k + n);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

// Rows are instanced by room to avoid drawing all six auditoria
// whenever somebody is near a single classroom.
const charcoal = 0x373937,
  foot = 0x4f5352,
  maple = 0xe1c18a,
  trim = 0x8d8f90;
const chair = swivelChair();
function tables(b: Build, room: (typeof theatres)[number], i: number) {
  const { frame, base, rise } = room;
  const { box } = site(b, frame);
  const h = base + i * rise;
  for (const row of banks(room, i)) {
    const { angle: a, count } = row;
    const c = Math.cos(a),
      s = Math.sin(a);
    let [cx, cz] = chairStation(row, (count - 1) / 2);
    const span = count * 0.608;
    function desk(
      u: number,
      y: number,
      v: number,
      d: number,
      t: number,
      w: number,
      m: number,
    ) {
      box(cx + c * u + s * v, h + y, cz - s * u + c * v, d, t, w, m, a);
    }
    desk(-0.456, 0.755, 0, 0.492, 0.027, span - 0.015, maple);
    desk(-0.459, 0.722, 0, 0.489, 0.041, span - 0.019, foot);
    desk(-0.651, 0.571, 0, 0.031, 0.274, span - 0.069, 0xc89b5e);
    desk(-0.393, 0.275, 0, 0.091, 0.072, span - 0.129, foot);
    const legs = Math.max(1, Math.round(count / 3));
    for (let k = 0; k <= legs; k++) {
      const v = (span - 0.131) * (k / legs - 0.5);
      desk(-0.438, 0.356, v, 0.128, 0.694, 0.065, trim);
      desk(-0.45, 0.019, v, 0.256, 0.038, 0.125, 0xaaa99c);
    }
    for (let j = 0; j < count; j++) {
      const [u, v] = chairStation(row, j),
        [x, z] = frame.point(u, v);
      b.shape(
        chair,
        x,
        h + 0.448,
        z,
        1,
        1,
        1,
        0x5d5d5b,
        frame.angle + a + PI / 2,
      );
      desk(
        -0.183,
        0.306,
        row.sign * (j - (count - 1) / 2) * 0.608,
        0.441,
        0.061,
        0.064,
        foot,
      );
      desk(
        0.001,
        0.372,
        row.sign * (j - (count - 1) / 2) * 0.608,
        0.091,
        0.151,
        0.085,
        charcoal,
      );
    }
  }
  // Wheelchair positions in the first row have a clear underside.
  if (i === 0) {
    const main = room === auditorium;
    for (const side of main ? [-1, 1] : [-1]) {
      const u = (main ? 7.69 : 5.372) - 0.454,
        v = side * (main ? 5.131 : 2.395);
      const w = main ? 1.695 : 3.558;
      box(u, h + 0.804, v, 0.577, 0.053, w, maple);
      for (const dx of [-1, 1])
        box(u, h + 0.399, v + dx * (w / 2 - 0.059), 0.337, 0.788, 0.051, trim);
    }
  }
}
function steps(b: Build, room: (typeof theatres)[number]) {
  const main = room === auditorium;
  const { frame, rows, front, pitch, base, rise } = room;
  const { box, quad, floor } = site(b, frame);
  for (let i = 1; i < rows; i++) {
    const start = front + (i - 1) * pitch,
      top = base + rise * i;
    for (let j = 0; j < 2; j++) {
      const edge = start + j * pitch * 0.5,
        level = top + (j - 1) * rise * 0.5;
      for (const v of main ? [0] : [-4.903, 4.903]) {
        const width = main ? 1.234 : 1.274;
        box(
          edge + pitch * 0.25,
          level - 0.123,
          v,
          pitch * 0.5,
          0.238,
          width,
          charcoal,
        );
        box(
          edge + 0.026,
          level - 0.002,
          v,
          0.049,
          0.011,
          width - 0.001,
          0x848481,
        );
        floor(
          quad(edge + 0.052, edge + pitch * 0.5, v - width / 2, v + width / 2),
          level,
          t.broadloom,
        );
        if (!j) {
          box(
            edge + 0.004,
            level - 0.066,
            v - width * 0.364,
            0.014,
            0.039,
            0.157,
            0xbabc9e,
          );
          box(
            edge + 0.004,
            level - 0.066,
            v + width * 0.364,
            0.014,
            0.039,
            0.157,
            0xbabc9e,
          );
        }
      }
    }
  }
}
export function podium(
  b: Build,
  frame: Frame,
  y: number,
  u: number,
  v: number,
) {
  const { box, point } = site(b, frame);
  box(u, y + 0.522, v, 0.821, 1.033, 1.943, 0x595958);
  box(u + 0.416, y + 0.541, v, 0.031, 0.951, 1.861, 0x777874);
  box(u, y + 1.062, v, 0.959, 0.057, 2.018, 0xe1e0d3);
  box(u + 0.09, y + 1.221, v + 0.41, 0.111, 0.274, 0.093, charcoal);
  const [x, z] = point(u + 0.138, v + 0.41);
  b.box(
    x,
    y + 1.439,
    z,
    0.546,
    0.318,
    0.059,
    0x242527,
    frame.angle + PI / 2,
    -0.204,
  );
  const [sx, sz] = point(u + 0.096, v + 0.41);
  b.box(
    sx,
    y + 1.439,
    sz,
    0.519,
    0.287,
    0.021,
    0x495057,
    frame.angle + PI / 2,
    -0.204,
  );
  box(u - 0.169, y + 1.111, v + 0.318, 0.171, 0.033, 0.48, 0x393936);
  box(u - 0.162, y + 1.116, v - 0.049, 0.126, 0.047, 0.066, 0x2d2c2d);
  const p = (x: number, h: number, z: number): [number, number, number] => {
    const [a, c] = point(u + x, v + z);
    return [a, y + h, c];
  };
  b.tube(p(0.262, 1.096, -0.486), p(0.223, 1.489, -0.444), 0.017, charcoal);
  b.tube(p(0.223, 1.489, -0.444), p(0.046, 1.523, -0.444), 0.036, 0x171819);
}
export function lecture(b: Build) {
  for (const room of theatres) {
    const batch = new Build(Infinity);
    for (let i = 0; i < room.rows; i++) tables(batch, room, i);
    steps(batch, room);
    const main = room === auditorium;
    podium(batch, room.frame, room.base, main ? 3.074 : 1.996, main ? 0 : 2.64);
    const [x, z] = room.frame.point(main ? 14 : 8, 0);
    const group = batch.finish();
    group.userData.center = new T.Vector3(x, room.base + 1.843, z);
    group.userData.range = main ? 33 : 23;
    // Through the upper doors the whole rake must remain visible.
    // Stop drawing its fittings once the player is above the ceiling.
    group.userData.eyeMin = room.base - 0.48;
    group.userData.eyeMax = room.base + room.rise * (room.rows - 1) + 3.37;
    group.name = "STC " + room.name + " seating";
    for (const mesh of group.children) mesh.castShadow = false;
    b.group.add(group);
  }
}
