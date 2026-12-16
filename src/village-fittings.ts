import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { canvas } from "./build.ts";
import { villageGrade } from "./village-grade.ts";

const ochre = new MeshStandardMaterial({ color: 0xcfa75d });
const post = 0x3c4142;

function access(g: CanvasRenderingContext2D) {
  g.fillStyle = "#477988";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = g.strokeStyle = "#eeeada";
  g.lineWidth = 9;
  g.beginPath();
  g.arc(54, 17, 10, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(54, 31);
  g.lineTo(60, 67);
  g.lineTo(86, 67);
  g.lineTo(102, 98);
  g.lineTo(113, 92);
  g.moveTo(58, 47);
  g.lineTo(80, 47);
  g.moveTo(85, 87);
  g.arc(53, 80, 32, 0.22, 4.36);
  g.stroke();
}

function stripe(
  b: Build,
  [x, z]: number[],
  [a, c]: number[],
  w: number,
  mat = ochre,
) {
  const l = Math.hypot(a - x, c - z),
    steps = Math.ceil(l / 0.75);
  const u = ((z - c) * w) / (2 * l),
    v = ((a - x) * w) / (2 * l);
  const p = (i: number, sign: number): [number, number] => [
    x + ((a - x) * i) / steps + u * sign,
    z + ((c - z) * i) / steps + v * sign,
  ];
  for (let i = 1; i <= steps; i++) {
    const corners = [p(i - 1, 1), p(i, 1), p(i, -1), p(i - 1, -1)];
    b.face(
      corners.map(([x, z]) => [x, villageGrade(x, z)! + 0.002, z]),
      mat,
      corners,
    );
  }
}
function westCourt(b: Build, sign: MeshStandardMaterial) {
  // The two accessible spaces sit at the east end of the island.
  // The unloading aisle along the entrance walk stays open.
  for (const side of [-1, 1]) {
    const x = -501.96,
      z = side < 0 ? -271.43 : -268.31;
    for (let i = 0; i < 7; i++) {
      const u = i === 6 ? -500.08 : -518.94 + 3.036 * i;
      stripe(b, [u, z + side * 0.11], [u, z + side * 5.77], 0.086);
    }
    const v = z + side * 3.94;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    const p = corners.map(([a, c]) => [x + a * 0.736, v + c * 0.736]);
    b.face(
      p.map(([u, w]) => [u, villageGrade(u, w)! + 0.008, w]),
      sign,
      corners.map(([a, c]) => [(1 - side * a) * 0.5, (1 - side * c) * 0.5]),
      [0, 2, 1, 0, 3, 2],
    );
    const s = z - side * 0.322;
    const y = villageGrade(x, s);
    b.pole(x, y! + 0.9, s, 0.062, 1.92, post);
    b.box(x, y! + 1.7, s, 0.372, 0.54, 0.051, 0xe6e6dc);
    const u = s + 0.044 * side;
    b.face(
      corners.map(([a, c]) => [
        x + side * a * 0.157,
        y! + 1.744 + c * 0.157,
        u,
      ]),
      sign,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
    b.walls.between(y! - 0.46, y! + 1.5).add([x, s], [x, s], 0.068);
    for (let i = 0; i < 6; i++) {
      const a = i === 5 ? x : -517.423 + i * 3.036;
      const c = z + side * 0.61;
      b.box(a, villageGrade(a, c)! + 0.041, c, 1.86, 0.163, 0.193, 0xafada5);
    }
  }
  for (let j = 0; j <= 4; j++) {
    const x = -524.75 + j * 2.51,
      z = -295.42 + j * 1.35;
    stripe(b, [x, z], [x - 2.31, z + 4.41], 0.091);
  }
  for (const [x, z] of [
    [-487.32, -275.34],
    [-488.11, -270.42],
    [-522.84, -295.78],
  ]) {
    const y = villageGrade(x, z);
    b.pole(x, y! + 0.39, z, 0.392, 0.807, 0x747578);
    b.walls.between(y! - 0.54, y! + 0.467).add([x, z], [x, z], 0.198, false);
  }
}
export function villageFittings(b: Build) {
  const sign = new MeshStandardMaterial({ map: canvas(128, 128, access) });
  westCourt(b, sign);
}
