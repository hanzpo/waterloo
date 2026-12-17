// Third-floor finishes shared by the three bookable rooms. Split the
// slab at the carpet edges, so no two walking surfaces share a normal.
import { rectangle as rect } from "./plan.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { RepeatWrapping } from "three";
import { canvas, textures as t, PI } from "./build.ts";
import { journalDoors } from "./library-floor.ts";
import { partition } from "./student-room.ts";
import { roomFront } from "./interior-jambs.ts";
import { pane, vinyl } from "./door-joinery.ts";
import { serviceFront } from "./porter-fixed.ts";

let learning: MeshStandardMaterial,
  sand: MeshStandardMaterial,
  reading: MeshStandardMaterial;
function carpet() {
  if (learning) return;
  learning = t.broadloom.clone();
  learning.color.set(0xffffff);
  learning.map = canvas(512, 512, (g, w, h) => {
    // Staggered strips of silver and dark grey with occasional rose dashes.
    g.fillStyle = "#918d85";
    g.fillRect(0, 0, w, h);
    for (const [u, a, b, c] of [
      [0, 0, 155, 0],
      [0, 350, 512, 0],
      [1, 33, 232, 0],
      [1, 327, 463, 1],
      [2, 156, 461, 2],
      [3, 72, 182, 1],
      [3, 182, 372, 2],
      [4, 0, 97, 0],
      [4, 394, 512, 0],
      [5, 146, 253, 1],
      [5, 253, 510, 2],
      [6, 77, 250, 0],
      [7, 215, 420, 2],
      [8, 296, 426, 1],
      [9, 39, 351, 0],
      [10, 79, 236, 2],
      [11, 322, 463, 2],
      [12, 0, 100, 1],
      [12, 182, 391, 0],
      [13, 81, 158, 0],
      [14, 131, 282, 2],
      [14, 282, 399, 1],
      [15, 28, 138, 2],
    ]) {
      g.fillStyle = ["#75726d", "#b27582", "#535051"][c];
      g.fillRect(u * 32, a, 32, b - a);
    }
    for (let i = 0; i < w; i++) {
      g.fillStyle = [
        "#e9decd35",
        "#24232640",
        "#f6ecdc2d",
        "#2b2b2b25",
        "#a8a8a822",
      ][i % 5];
      g.fillRect(i, 0, 1, h);
    }
  });
  learning.map.wrapS = learning.map.wrapT = RepeatWrapping;
  learning.userData.scale = 3.893;
  sand = t.broadloom.clone();
  sand.color.set(0xad9486);
  reading = t.broadloom.clone();
  reading.color.set(0xffffff);
  reading.map = canvas(192, 192, (g, w, h) => {
    g.fillStyle = "#a59b8b";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#746855";
    g.lineWidth = 2.4;
    for (let x = 0; x < 192; x += 24)
      for (let y = 0; y < 192; y += 24) {
        g.save();
        g.translate(x + 12, y + 12);
        g.rotate(((x / 24 + (2 * y) / 24) * PI) / 2);
        g.strokeRect(-6, -9, 13, 14);
        g.strokeStyle = "#c7bcac";
        g.strokeRect(-4, -6, 15, 14);
        g.restore();
      }
  });
  reading.map.wrapS = reading.map.wrapT = RepeatWrapping;
  reading.userData.scale = 0.711;
}

const lab = [
  [67.333, 165.409],
  [74.883, 165.409],
  [74.883, 177.243],
  [69.004, 177.243],
  [69.004, 175.183],
  [67.333, 175.183],
];
const entry = rect(67.333, 177.243, 74.883, 181.302);
const sandbox = [
  [76.312, 183.897],
  [78.264, 183.897],
  [78.264, 181.953],
  [86.373, 181.953],
  [86.373, 194.152],
  [76.312, 194.152],
];
const sims = rect(76.337, 194.152, 86.373, 200.649);
export function journalGround(
  b: Build,
  p: [[number, number], [number, number], [number, number], [number, number]],
  material: MeshStandardMaterial,
  holes: [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
  ][],
  tile: MeshStandardMaterial,
) {
  carpet();
  b.floor(
    [
      p[0],
      lab[0],
      lab[5],
      lab[4],
      lab[3],
      entry[0],
      entry[3],
      entry[2],
      lab[1],
      p[1],
      sandbox[3],
      sandbox[2],
      sandbox[1],
      sandbox[0],
      sandbox[5],
      sims[0],
      sims[3],
      sims[2],
      p[2],
      p[3],
    ],
    0,
    material,
    holes,
  );
  for (const [room, finish, height] of [
    [lab, learning, 2.855],
    [entry, learning, 2.855],
    [sandbox, sand, 2.866],
    [sims, reading, 2.871],
  ] satisfies [number[][], MeshStandardMaterial, number][]) {
    b.floor(room, 0, finish);
    b.floor(room, height, tile, [], true);
  }
  // The dropped ceiling continues into the Geospatial Centre, including
  // the angled reveal of its access door.
  b.floor(
    [
      [74.883, 165.409],
      p[1],
      sandbox[3],
      sandbox[2],
      [78.264, 182.486],
      [77.052, 182.486],
      [77.052, 181.754],
      [75.764, 182.577],
      [74.883, 181.281],
    ],
    2.866,
    tile,
    [],
    true,
  );
  // Shallow return from the classroom hall to the open journal ceiling.
  b.box(71.101, 3.103, 181.302, 7.606, 0.504, 0.053, 0xe3ded6);
  b.box(67.334, 3.104, 179.274, 0.095, 0.502, 4.017, 0xe3ded6);
}

const finish = 0xe4e1dc;
export function frontages(b: Build, h: number) {
  const wall = (a: number, z: number, x: number, v: number, w = 0.133) =>
    partition(b, [a, z], [x, v], h, finish, w);
  for (const d of journalDoors) {
    const y = d.name === "323" ? 2.855 : 2.18;
    b.box(
      d.x,
      (y + h) / 2,
      d.z + (d.name === "323" ? 0.105 : 0),
      d.width,
      h - y,
      0.134,
      finish,
      d.angle,
    );
  }
  wall(67.333, 165.409, 67.333, 175.183, 0.166);
  wall(67.333, 175.183, 69.004, 175.183, 0.193);
  wall(69.004, 175.183, 69.004, 177.239, 0.214);
  serviceFront(b, h, 0, 177.239, 67.269, 68.896, [[67.962, 1.071]]);
  b.box(74.561, h / 2, 177.214, 0.714, h, 0.745, 0xd7d3c8);
  b.walls.rect(74.561, 177.214, 0.714, 0.745);

  // The unobstructed side of 323 in the film has a flush white service
  // leaf between the two whiteboards. Its side away from 323 stays shut.
  wall(74.883, 165.409, 74.883, 169.084);
  wall(74.883, 170.166, 74.883, 176.841);
  b.box(
    74.883,
    (2.183 + h) / 2,
    169.625,
    1.082,
    h - 2.183,
    0.134,
    finish,
    -PI / 2,
  );
  roomFront(b, 74.816, 169.625, -PI / 2, {
    width: 1.082,
    height: 2.183,
    inset: 0.055,
    hand: -1,
    kick: false,
    paint: 0xe9e9e3,
    frame: 0xd5d1ce,
  });
  b.box(74.79, 2.063, 169.328, 0.063, 0.072, 0.253, 0xafaead);
  b.line([74.773, 169.301], [74.671, 169.192], 2.112, 0.019, 0.022, 0x777777);
  b.walls.add([74.883, 169.084], [74.883, 170.166], 0.067);

  // The break between 328 and the Sandbox is stepped, with a staff
  // door on the short return rather than another public entrance.
  wall(74.883, 177.586, 74.883, 181.281);
  wall(74.883, 181.281, 75.15, 181.689);
  wall(75.764, 182.577, 77.052, 181.754);
  wall(77.052, 181.754, 77.052, 182.486);
  wall(77.052, 182.486, 78.264, 182.486);
  wall(78.264, 181.953, 78.264, 182.486);
  wall(78.264, 181.953, 86.373, 181.953);
  wall(76.312, 182.297, 76.312, 183.966);
  wall(76.378, 183.897, 77.052, 183.897);
  serviceFront(b, h, PI / 2, 77.052, 182.547, 183.966, [[183.181, 0.936]]);
  wall(76.312, 184.986, 76.312, 194.152);
  wall(76.312, 194.152, 86.373, 194.152, 0.122);
  // Handrail in the 2023 photograph, along the inner edge of the
  // vestibule. Keep the continuation east of the open door clear.
  for (const x of [76.455, 77.173, 77.94])
    b.box(x, 0.494, 185.599, 0.031, 0.988, 0.033, 0x595652);
  b.box(77.194, 1.005, 185.599, 1.633, 0.051, 0.074, 0x55514c);
  b.walls.add([76.378, 185.599], [78.011, 185.599], 0.035, false);

  // The twin vertical lights in 338 are outside the jambs. A wooden
  // stool, short apron and matching head trim meet each wall opening.
  for (const [a, c] of [
    [194.213, 195.04],
    [195.673, 196.54],
    [198.378, 199.255],
    [199.888, 200.649],
  ])
    wall(76.337, a, 76.337, c, 0.122);
  for (const z of [195.3565, 199.5715]) {
    b.box(76.337, 0.409, z, 0.122, 0.818, 0.633, finish);
    b.box(76.337, (h + 2.18) / 2, z, 0.122, h - 2.18, 0.633, finish);
    b.walls.add([76.337, z - 0.317], [76.337, z + 0.317], 0.062);
    for (const s of [-1, 1]) {
      b.box(76.337, 1.499, z + s * 0.296, 0.139, 1.362, 0.041, 0x423936);
      b.box(76.337, 1.499 + s * 0.658, z, 0.145, 0.046, 0.553, 0x564941);
    }
    pane(b, 76.337, 1.499, z, 0.56, 1.284, t.insideGlass, 0xffffff, -PI / 2);
  }
  wall(76.337, 200.649, 86.373, 200.649, 0.112);
  for (const [d, label] of [
    [journalDoors[1], "Geospatial Centre"],
    [journalDoors[2], "EdTech Sandbox"],
    [journalDoors[3], "Sims Reading Room"],
  ])
    b.sign(
      (d as (typeof journalDoors)[number]).x +
        Math.sin((d as (typeof journalDoors)[number]).angle) * 0.08,
      2.397,
      (d as (typeof journalDoors)[number]).z +
        Math.cos((d as (typeof journalDoors)[number]).angle) * 0.08,
      (d as (typeof journalDoors)[number]).width - 0.029,
      0.184,
      (d as (typeof journalDoors)[number]).angle,
      label as string,
      "#40336c",
    );
}

// The blank acoustic panels continue to the window returns, without
// covering the half-bay lights between the 03 limestone piers.
let grille: MeshStandardMaterial;
export function windowWall(
  b: Build,
  a: number,
  lo: number,
  hi: number,
  colour: number,
  top = 2.855,
) {
  const north = a === 0,
    offset = north ? 165.409 : 86.373;
  function box(
    start: number,
    end: number,
    y: number,
    h: number,
    v: number,
    d: number,
    c: number,
  ) {
    const u = (start + end) * 0.5;
    b.box(
      north ? u : offset - v,
      y,
      north ? offset + v : u,
      end - start,
      h,
      d,
      c,
      a,
    );
  }
  for (let k = -17; k <= 17; k++) {
    const u = (north ? 62.16 : 189.62) + k * 1.3716;
    const x = Math.max(lo, u - 0.4572),
      z = Math.min(hi, u + 0.4572);
    if (z - x > 0.023)
      box(x, z, (top + 0.631) / 2, top - 0.631, 0.054, 0.108, colour);
  }
  box(lo, hi, top - 0.06, 0.12, 0.062, 0.131, 0xe3e1db);
  box(lo, hi, 0.316, 0.632, 0.149, 0.298, 0xd7d4c9);
  box(lo, hi, 0.627, 0.034, 0.166, 0.341, 0xece7da);
  grille ??= vinyl(160, 32, (g, w, h) => {
    g.fillStyle = "#cbc8bd";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#66665f";
    for (let i = 0; i < 16; i++) g.fillRect(i * 10 + 2, 3, 6, h - 6);
  });
  for (let j = lo + 0.127; j < hi - 0.235; j += 0.814) {
    const w = Math.min(0.719, hi - j - 0.046),
      u = j + w / 2;
    pane(
      b,
      north ? u : offset - 0.301,
      0.529,
      north ? offset + 0.301 : u,
      w,
      0.115,
      grille,
      0xffffff,
      a,
    );
  }
  b.walls.add(
    north ? [lo, offset + 0.292] : [offset - 0.292, lo],
    north ? [hi, offset + 0.292] : [offset - 0.292, hi],
    0.011,
    false,
  );
}
