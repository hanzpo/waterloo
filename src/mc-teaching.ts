import type { sixthClasses } from "./mc-seminars.ts";
import type { Frame } from "./plan.ts";
import type { steppedFourth } from "./mc-four-floor.ts";
import type { firstClasses, secondClasses } from "./mc-classrooms.ts";
import type { tutte } from "./mc-seminars.ts";
import type { secondLabs } from "./mc-lab-floor.ts";
import type { consulting } from "./mc-four-floor.ts";
import type { Group } from "three";
import type { World } from "./world.ts";
import { MeshStandardMaterial, Vector2, Vector3 } from "three";
import { Build, PI, canvas, textures as t } from "./build.ts";
import { swivelChair } from "./lecture.ts";
import { chairShell } from "./student-chair.ts";
import { floorWalls } from "./plan.ts";
import { officeCeiling } from "./mc-office-fronts.ts";
import { classrooms, roomSeats } from "./mc-classrooms.ts";

// In this frame the instructor stands at v = 0 and looks down the aisles.
const ink = 0x242526,
  grey = 0x888788,
  offwhite = 0xe1e0da,
  steel = 0x434240;
const moulded = swivelChair();
moulded.userData.furnitureLod = chairShell.userData.furnitureLod
  .clone()
  .rotateY(PI)
  .translate(0, -0.432, 0);
const shellFinish = new MeshStandardMaterial({ roughness: 0.325 });

export function looseTable(
  b: Build,
  x: number,
  z: number,
  w: number,
  finish: number,
) {
  b.box(x, 0.729, z, w - 0.016, 0.039, 0.593, finish);
  b.box(x, 0.664, z, w - 0.094, 0.09, 0.447, steel);
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.081);
    for (const v of [-0.226, 0.226])
      b.box(u, 0.36, z + v, 0.037, 0.719, 0.038, ink);
  }
}

export function fixedTable(
  b: Build,
  a: number,
  d: number,
  z: number,
  n: number,
) {
  const w = d - a,
    x = (a + d) / 2;
  b.box(x, 0.745, z, w, 0.027, 0.438, 0x99958f);
  b.box(x, 0.712, z, w - 0.009, 0.039, 0.432, ink);
  b.box(x, 0.531, z - 0.133, w - 0.055, 0.313, 0.037, 0x494644);
  b.box(x, 0.268, z + 0.013, w - 0.064, 0.083, 0.091, steel);
  for (let i = 0; i <= n; i += 2) {
    const u = a + 0.057 + (i * (w - 0.114)) / n;
    b.box(u, 0.348, z + 0.028, 0.072, 0.697, 0.157, ink);
    b.box(u, 0.026, z + 0.066, 0.116, 0.048, 0.414, steel);
  }
}

function seating(b: Build, r: any) {
  const pitch = r.rows[1] - r.rows[0];
  for (const [a, d, n] of r.banks) {
    const center = (a + d) / 2,
      w = d - a;
    for (const z of r.rows) {
      if (r.loose) {
        // A five-seat run in the centre is two doubles and a single,
        // with the narrow table against the outer aisle.
        for (let i = 0; i < n; i += 2) {
          const places = Math.min(n - i, 2);
          looseTable(
            b,
            a + ((i + places / 2) * w) / n,
            z,
            (places * w) / n,
            r.number === "1056" ? 0x585658 : 0xc9c2aa,
          );
        }
      } else fixedTable(b, a, d, z, n);
    }
    // These continuous banks are too narrow to walk between. The cross
    // aisles, spaces beside the two columns and teaching strip remain free.
    const start = r.rows[0] - (r.loose ? 0.297 : 0.219),
      end = r.rows.at(-1) + r.chair + 0.227;
    b.walls.rect(center, (end + start) / 2, w, end - start, false);
    b.contact(
      center,
      (end + start) / 2,
      w * 1.567,
      end - start + pitch * 3.9,
      0.017,
    );
  }
  for (const { u, v } of roomSeats(r)) deskChair(b, u, v, r.loose);
}

export function deskChair(
  b: Build,
  u: number,
  v: number,
  loose: boolean,
  yaw = 0,
) {
  b.shape(
    moulded,
    u,
    0.432,
    v,
    1,
    1,
    1,
    loose ? 0x323234 : 0x1d1c1e,
    yaw,
    0,
    0,
    shellFinish,
  );
  if (loose) {
    // Slightly splayed square tube legs on the free-standing chairs.
    const c = Math.cos(yaw),
      sn = Math.sin(yaw);
    for (const dx of [-0.179, 0.179])
      for (const s of [-1, 1])
        b.box(
          u + dx * c + s * 0.147 * sn,
          0.218,
          v - dx * sn + s * 0.147 * c,
          0.026,
          0.43,
          0.029,
          ink,
          yaw,
          -s * 0.12,
        );
  } else {
    b.box(u, 0.294, v - 0.169, 0.068, 0.062, 0.427, ink);
    b.box(u, 0.37, v - 0.013, 0.083, 0.12, 0.093, steel);
  }
}

const chalk = new Map<boolean, MeshStandardMaterial>();
function slate(lesson: any) {
  if (!chalk.has(lesson)) {
    const map = canvas(768, 180, (g, w, h) => {
      g.fillStyle = "#303436";
      g.fillRect(0, 0, w, h);
      g.lineCap = "round";
      // Partly erased chalk above and beneath the working area.
      g.strokeStyle = "#d5d6ce0c";
      for (const [x, y, X, Y] of [
        [42, 78, 219, 66],
        [203, 37, 451, 44],
        [577, 135, 704, 113],
        [37, 146, 243, 102],
        [277, 95, 661, 101],
      ]) {
        g.beginPath();
        g.lineWidth = 26;
        g.moveTo(x, y);
        g.quadraticCurveTo((x + X) / 2, y - 21, X, Y);
        g.stroke();
      }
      g.font = "italic 20px Georgia";
      g.fillStyle = "#e1e1d6bc";
      if (lesson === "induction") {
        g.fillText("P ( 1 )  :   1  =  1·2 / 2", 38, 41);
        g.fillText("P ( k + 1 )", 38, 84);
        g.fillText("S ( k + 1 ) = S ( k ) + ( k + 1 )", 118, 122);
        g.fillText("=  k ( k + 1 ) / 2  +  ( k + 1 )", 431, 122);
        g.fillStyle = "#e4cc86d1";
        g.fillText("=  ( k + 1 ) ( k + 2 ) / 2", 431, 153);
        return;
      }
      if (lesson === "basis") {
        g.fillText("T (v + w) = T (v) + T (w)", 51, 45);
        g.fillText("T (cv) = cT (v)", 51, 89);
        g.fillText("B = { (1, 2), (3, 1) }", 51, 139);
        g.strokeStyle = "#d1d3cf9f";
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(392, 137);
        g.lineTo(723, 137);
        g.moveTo(453, 158);
        g.lineTo(453, 14);
        g.stroke();
        g.strokeStyle = "#f5d370d3";
        for (const [x, y] of [
          [491, 61],
          [567, 99],
        ]) {
          const a = Math.atan2(y - 137, x - 453);
          g.beginPath();
          g.moveTo(453, 137);
          g.lineTo(x, y);
          for (const side of [-0.39, 0.39]) {
            g.moveTo(x, y);
            g.lineTo(x - 11 * Math.cos(a + side), y - 11 * Math.sin(a + side));
          }
          g.stroke();
        }
        g.setLineDash([4, 5]);
        g.beginPath();
        g.moveTo(491, 61);
        g.lineTo(605, 23);
        g.lineTo(567, 99);
        g.stroke();
        g.fillText("v + w", 620, 35);
        return;
      }
      if (lesson === "flows") {
        g.font = "italic 22px Georgia";
        g.fillText("User flow", 44, 49);
        g.fillText("Where does a new", 43, 101);
        g.fillText("student start?", 45, 135);
        g.font = "18px Georgia";
        g.strokeStyle = "#d1d3cfa2";
        g.textAlign = "center";
        g.lineWidth = 1.8;
        for (const [name, x, y] of [
          ["Browse", 316, 92],
          ["Filter", 471, 50],
          ["Search", 471, 134],
          ["Details", 635, 92],
        ] as [string, number, number][]) {
          g.strokeRect(x - 56, y - 22, 112, 44);
          g.fillText(name, x, y + 6);
        }
        for (const y of [50, 134]) {
          g.beginPath();
          g.moveTo(372, 92);
          g.lineTo(394, 92);
          g.lineTo(394, y);
          g.lineTo(415, y);
          g.moveTo(527, y);
          g.lineTo(552, y);
          g.lineTo(552, 92);
          g.lineTo(579, 92);
          g.stroke();
        }
        return;
      }
      if (lesson === "heap") {
        // The room is used for data structures. This worked example
        // and the calculus sketch in 1056 are original board dressing.
        g.fillText("A = [ 3, 5, 9, 8, 12, 11, 14 ]", 47, 51);
        g.fillText("A[ i ]  ≤  A[ 2i + 1 ]", 51, 102);
        g.fillText("A[ i ]  ≤  A[ 2i + 2 ]", 50, 139);
        const nodes = [
          [548, 23, 3],
          [457, 79, 5],
          [639, 79, 9],
          [412, 144, 8],
          [503, 144, 12],
          [594, 144, 11],
          [685, 144, 14],
        ];
        g.textAlign = "center";
        g.lineWidth = 1.5;
        for (const [i, [x, y, v]] of nodes.entries()) {
          g.fillText(String(v), x, y + 7);
          g.strokeStyle = "#efe4cebe";
          g.beginPath();
          g.arc(x, y, 17, 0, 2 * PI);
          g.stroke();
          if (i) {
            const [a, b] = nodes[(i - 1) >> 1],
              s = Math.atan2(b - y, a - x);
            g.beginPath();
            g.moveTo(x + 18 * Math.cos(s), y + 18 * Math.sin(s));
            g.lineTo(a - 18 * Math.cos(s), b - 18 * Math.sin(s));
            g.stroke();
          }
        }
        return;
      }
      g.fillText("f (x) = sin x", 78, 61);
      g.fillText("f′ (x) = cos x", 82, 111);
      g.fillStyle = "#f7d274ca";
      g.fillText("π", 529, 110);
      g.fillStyle = "#e2dfccc9";
      g.fillText("2π", 675, 108);
      g.strokeStyle = "#dbdddcb8";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(307, 82);
      g.lineTo(727, 82);
      g.moveTo(387, 13);
      g.lineTo(387, 156);
      g.stroke();
      g.beginPath();
      g.moveTo(320, 131);
      g.bezierCurveTo(392, 131, 390, 33, 461, 33);
      g.bezierCurveTo(523, 33, 546, 131, 607, 131);
      g.bezierCurveTo(660, 131, 688, 48, 722, 39);
      g.strokeStyle = "#efe7d8cf";
      g.lineWidth = 2.2;
      g.stroke();
    });
    chalk.set(
      lesson,
      new MeshStandardMaterial({
        map,
        roughness: 0.891,
        normalMap: t.stone.normalMap,
        normalScale: new Vector2(0.046, 0.046),
      }),
    );
  }
  return chalk.get(lesson);
}
export function board(
  b: Build,
  x: number,
  length: number,
  live: boolean | string | ((b: any, x: number, width: number) => void) = false,
) {
  b.box(x, 1.502, 0.051, length, 1.493, 0.089, 0xaba99f);
  if (typeof live === "function") live(b, x, length);
  else if (live) {
    const l = x - length / 2 + 0.029,
      r = x + length / 2 - 0.029;
    b.face(
      [
        [l, 0.783, 0.103],
        [r, 0.783, 0.103],
        [r, 2.218, 0.103],
        [l, 2.218, 0.103],
      ],
      slate(live)!,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
  } else b.box(x, 1.501, 0.094, length - 0.057, 1.436, 0.022, 0x323638);
  b.box(x, 0.764, 0.113, length, 0.041, 0.14, 0x96948f);
  b.box(x - 0.29, 0.809, 0.14, 0.179, 0.047, 0.067, ink);
  b.box(x - 0.29, 0.836, 0.14, 0.178, 0.012, 0.067, 0xb1926e);
  b.box(x + 0.435, 0.79, 0.159, 0.078, 0.013, 0.014, 0xebe4dc);
}

export function screen(
  b: Build,
  x: number,
  w: number,
  drop: number,
  ceiling = 3.03,
) {
  b.box(x, 2.697, 0.163, w + 0.177, 0.141, 0.137, 0xdcd9ce);
  if (drop) {
    b.box(x, 2.632 - drop / 2, 0.171, w, drop, 0.022, ink);
    b.box(x, 2.629 - drop / 2, 0.185, w - 0.092, drop - 0.055, 0.009, 0xe2dfd3);
  }
  b.box(x, 2.621 - drop, 0.168, w + 0.026, 0.043, 0.038, ink);
  b.box(x, 2.582 - drop, 0.17, 0.071, 0.047, 0.016, 0x3a3a36);
  b.box(
    x - 0.035,
    (2.832 + ceiling) / 2,
    4.41,
    0.055,
    ceiling - 2.832,
    0.054,
    steel,
  );
  b.box(x - 0.035, 2.808, 4.41, 0.416, 0.132, 0.331, offwhite);
  b.box(x - 0.013, 2.792, 4.235, 0.342, 0.087, 0.024, 0x565751);
  b.pole(x + 0.085, 2.794, 4.214, 0.073, 0.039, 0x172435, 0, PI / 2);
}

// The metal console has a recessed equipment cabinet, a preview monitor
// tilted toward the instructor and a separate folding document camera.
export function consoleDesk(b: Build, x: number, z: number, camera = true) {
  b.walls.rect(x, z, 1.717, 0.643, false);
  b.box(x, 0.056, z, 1.483, 0.112, 0.528, steel);
  b.box(x, 0.538, z, 1.574, 0.891, 0.583, 0x777771);
  b.box(x, 0.995, z, 1.722, 0.06, 0.655, 0xb4aea6);
  b.box(x, 0.554, z + 0.295, 1.458, 0.735, 0.021, 0x6b6a67);
  b.box(x - 0.291, 0.534, z - 0.298, 0.772, 0.706, 0.021, ink);
  b.box(x + 0.39, 0.537, z - 0.301, 0.465, 0.731, 0.027, 0x4c4c4e);
  b.box(x - 0.375, 1.065, z - 0.119, 0.43, 0.059, 0.183, ink);
  b.box(x - 0.375, 1.202, z - 0.067, 0.066, 0.342, 0.039, steel);
  b.box(x - 0.375, 1.329, z - 0.075, 0.582, 0.353, 0.052, ink, 0, 0.186);
  b.box(x - 0.375, 1.335, z - 0.103, 0.545, 0.302, 0.009, 0x2c3941, 0, 0.186);
  b.contact(x, z, 2.388, 1.234, 0.021);
  if (!camera) return;
  b.box(x + 0.412, 1.059, z - 0.016, 0.46, 0.075, 0.329, offwhite);
  b.box(x + 0.612, 1.255, z + 0.104, 0.056, 0.39, 0.058, offwhite);
  b.box(
    x + 0.51,
    1.441,
    z + 0.043,
    0.259,
    0.051,
    0.071,
    offwhite,
    0,
    0.082,
    0.087,
  );
  b.box(x + 0.401, 1.417, z + 0.034, 0.048, 0.048, 0.051, ink);
}

function teachingEnd(b: Build, r: any) {
  if (r.number === "1056") {
    board(b, -2.151, 6.073, "calculus");
    board(b, 2.996, 4.211);
    screen(b, 3.126, 3.178, 1.856);
    consoleDesk(b, -2.812, 1.079);
  } else if (r.number === "1085") {
    board(b, -4.871, 4.857);
    board(b, 0, 4.86, "heap");
    board(b, 4.871, 4.857);
    screen(b, -3.437, 3.55, 0);
    screen(b, 3.437, 3.55, 0);
    consoleDesk(b, 2.345, 1.436);
    b.box(-1.719, 0.753, 1.327, 1.528, 0.048, 0.704, 0x86624c);
    b.box(-1.719, 0.372, 1.478, 1.451, 0.744, 0.055, 0x624b3e);
    for (const x of [-2.407, -1.031])
      b.box(x, 0.364, 1.314, 0.067, 0.728, 0.579, steel);
    b.walls.rect(-1.719, 1.327, 1.528, 0.704, false);
  } else if (r.number === "2017") {
    // The three board widths follow the unequal openings between piers
    // at the front of 2017. The neighboring room reverses this sequence.
    board(b, -6.387, 1.958);
    board(b, -1.627, 5.163, "flows");
    board(b, 4.588, 5.217);
    screen(b, 4.316, 3.47, 1.885);
    consoleDesk(b, -0.401, 1.304, r.camera);
  } else if (r.number === "2054") {
    board(b, -4.741, 5.079);
    board(b, 1.602, 5.261, "heap");
    board(b, 6.492, 2.448);
    screen(b, -4.632, 3.48, 0);
    consoleDesk(b, 0.194, 1.329, r.camera);
  } else if (r.number === "2034") {
    board(b, -2.25, 5.418, "basis");
    board(b, 2.838, 4.731);
    screen(b, 2.741, 3.55, 0);
    consoleDesk(b, -2.765, 1.4, r.camera);
  } else if (r.number === "2035") {
    board(b, -2.727, 4.765);
    board(b, 2.409, 5.462, "flows");
    screen(b, -2.785, 3.612, 1.974);
    consoleDesk(b, 2.847, 1.361, r.camera);
  } else if (r.number === "2038") {
    board(b, -2.541, 5.28, "calculus");
    board(b, 2.658, 5.079);
    screen(b, 2.721, 3.384, 0.959);
    consoleDesk(b, -2.787, 1.463, r.camera);
  }
}

function ceiling(b: Build, r: any) {
  const edge = r.width / 2;
  b.floor(
    [
      [-edge, 0],
      [edge, 0],
      [edge, r.depth],
      [-edge, r.depth],
    ],
    3.018,
    officeCeiling(),
    [],
    true,
  );
  for (const x of r.lights[0]) {
    for (const z of r.lights[1]) {
      b.box(x, 3.005, z, 0.609, 0.043, 1.218, grey);
      b.box(x, 2.982, z, 0.545, 0.021, 1.144, 0xffffff, 0, 0, 0, t.lit);
    }
  }
  for (const x of [-2.85, 2.85]) {
    for (const z of [2.731, 7.496]) {
      b.box(x, 3.009, z, 0.595, 0.034, 0.595, 0x666660);
      b.box(x, 2.978, z, 0.438, 0.033, 0.438, 0xc6c3bd);
      b.box(x, 2.955, z, 0.298, 0.028, 0.298, 0xdbd7ce);
    }
  }
  // Felt absorbers, interrupted by the columns and high wall speakers.
  for (const side of [-1, 1]) {
    const x = (edge - 0.044) * side;
    const panels =
      r.number === "2034"
        ? side === -1
          ? [2.26, 4.201, 8.055, 10.412]
          : [2.877, 5.112, 9.415, 11.397]
        : r.number === "2035" || r.number === "2038"
          ? side === -1
            ? [2.771, 4.71, 7.745, 9.624]
            : [2.26, 4.201, 8.055, 10.412]
          : r.loose
            ? [2.26, 4.631, 7, 9.215]
            : [1.815, 4.212, 6.61, 9.007];
    for (const z of panels) {
      b.box(x, 2.019, z, 0.076, 1.139, 1.782, 0xa8a499);
    }
    b.box(
      x - 0.104 * side,
      2.577,
      r.number.startsWith("203") ? 1.731 : 0.934,
      0.282,
      0.342,
      0.218,
      ink,
      0,
      0,
      side * 0.089,
    );
  }
}

// The flat rooms have solid floor plates. Keep the hall and the inside
// face of each door visible from outside even while the desks are culled.
export function registerClass(world: any, r: any, g: Group) {
  const [x, z] = r.frame.point(0, 0);
  const [u, v] = r.frame.point(0, r.depth / 2);
  const floor = r.y + (world.datum ?? 0);
  g.name = "MC " + r.number;
  g.rotation.y = r.frame.angle;
  g.position.set(x, r.y, z);
  g.userData.center = new Vector3(u, floor + 1.36, v);
  g.userData.range = r.range ?? Math.hypot(r.width, r.depth) / 2 + 10;
  // A solid perimeter separates the upper rooms across the closed
  // office banks. Keep the opposite hallway, plus a full door swing on
  // the far side. The doors to 4059 and 4061 share a landing.
  if (r.runs) {
    const [a, c] = r.frame.point(-r.width / 2, 0),
      [d, e] = r.frame.point(r.width / 2, r.depth);
    const margin = r.breaks ? 5.69 : 5.15;
    g.userData.views = [
      [
        Math.min(a, d) - margin,
        Math.min(c, e) - margin,
        Math.max(a, d) + margin,
        Math.max(c, e) + margin,
      ],
    ];
  }
  g.userData.eyeMin = floor - 0.31;
  g.userData.eyeMax = floor + 3.384;
  for (const mesh of g.children) mesh.castShadow = false;
  world.group.add(g);
}
export function installClassrooms(world: World) {
  for (const r of classrooms) {
    const b = new Build(Infinity);
    b.walls = floorWalls(
      world.walls.between(r.y - 0.23, r.y + 1.589),
      r.frame,
    ) as any;
    seating(b, r);
    teachingEnd(b, r);
    ceiling(b, r);
    registerClass(world, r, b.finish());
  }
}
