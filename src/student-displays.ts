import type { Build } from "./build.ts";
import { MeshStandardMaterial, RepeatWrapping } from "three";
import { canvas, textures as t, PI } from "./build.ts";
import { axes } from "./plan.ts";
import { frame } from "./student-room.ts";

// Original campus bulletin boards. Combine the papers in a single face
// so the pins, curling corners and flyers cannot fight the backboard.
const notices = [
  ["Clubs Fair", "#f1c738", "#162a42"],
  ["OPEN MIC", "#ed715d", "#1f292e"],
  ["Bike Centre", "#285778", "#ffe8b9"],
  ["VOLUNTEER", "#fff4ce", "#3b4347"],
  ["mathNEWS", "#e6e5e1", "#272423"],
  ["WUSA", "#142c4d", "#e5ebf1"],
  ["UW Thrift", "#94c9b7", "#222b38"],
  ["STUDY", "#eceacb", "#93272e"],
  ["The Bomber", "#19232e", "#ead590"],
  ["Imprint", "#e3ded7", "#2d2b2b"],
];
export function noticeboard(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  col = 8,
  seed = 0,
  paper = "#b69a50",
) {
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  const W = w / (col + 0.4),
    H = Math.min(W * 1.41, h * 0.48);
  for (let i = 0; i < col * 2; i++) {
    const id = (i * 7 + seed + Math.floor(i / col) * 3) % notices.length;
    if (id === 6 && i % 3 === 1) continue;
    const [title, stock, ink] = notices[id];
    g.save();
    g.translate(
      (0.72 + (i % col) + Math.sin(i) * 0.082) * W,
      h * (i < col ? 0.285 : 0.72) + Math.sin(i * 7.11) * h * 0.056,
    );
    g.rotate(Math.sin(i * 11 + 2) * 0.137);
    g.scale(W * (0.8 + id * 0.018), H * (0.8 + (i % 4) * 0.046));
    g.fillStyle = "rgba(29,23,20,.42)";
    g.fillRect(-0.466, -0.46, 1, 1);
    g.fillStyle = stock;
    g.fillRect(-0.5, -0.5, 1, 1);
    g.fillStyle = ink;
    g.font = "900 14px Arial";
    g.save();
    g.scale(0.013, 0.012);
    g.fillText(title, -32, -22, 65);
    g.restore();
    if (id % 2) {
      g.beginPath();
      g.arc(-0.12, -0.074, 0.137, 0, 2 * PI);
      g.fill();
      g.fillRect(0.051, -0.123, 0.361, 0.186);
    } else {
      g.fillRect(-0.425, -0.167, 0.847, 0.258);
      g.fillStyle = stock;
      for (let j = 0; j < 3; j++)
        g.fillRect(-0.304 + 0.262 * j, -0.133, 0.079, 0.161);
      g.fillStyle = ink;
    }
    for (let j = 0; j < 4; j++)
      g.fillRect(-0.411, 0.169 + j * 0.066, j === 3 ? 0.461 : 0.826, 0.015);
    g.fillStyle = "#b84634";
    g.beginPath();
    g.arc(0, -0.455, 0.027, 0, 2 * PI);
    g.fill();
    g.restore();
  }
}

export function tiledBrick(colour: string) {
  const map = canvas(256, 128, (g, w, h) => {
    g.fillStyle = "#7a7569";
    g.fillRect(0, 0, w, h);
    g.fillStyle = colour;
    for (let i = 0; i < 4; i++)
      for (let j = -1; j < 4; j++)
        g.fillRect(64 * j + 32 * (i % 2), 32 * i, 62.6, 30.65);
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  const m = new MeshStandardMaterial({ map, roughness: 0.52 });
  m.userData.scale = 0.812;
  map.repeat.y = 2;
  return m;
}

// Cash register and customer keypad, with a wedge foot under each screen.
// Positive local Z faces the waiting customer.
export function checkout(b: Build, x: number, y: number, z: number, a: number) {
  const { point } = axes(x, z, a);
  function piece(
    u: number,
    h: number,
    v: number,
    w: number,
    H: number,
    d: number,
    c: number,
    pitch = 0,
  ) {
    const [X, Z] = point(u, v);
    b.box(X, y + h, Z, w, H, d, c, a, pitch);
  }
  piece(0, 0.059, 0, 0.424, 0.118, 0.318, 0x1b1b1b);
  piece(0, 0.161, 0.055, 0.147, 0.123, 0.081, frame);
  piece(0, 0.293, 0, 0.405, 0.268, 0.078, 0x222427, -0.176);
  piece(0, 0.295, 0.043, 0.352, 0.219, 0.016, 0x343b3a, -0.176);
  piece(0.018, 0.309, 0.06, 0.238, 0.051, 0.018, 0x81a693, -0.176);
  piece(0.342, 0.084, 0.108, 0.089, 0.168, 0.121, frame);
  piece(0.342, 0.165, 0.131, 0.115, 0.201, 0.067, 0x1d1c1d, -0.679);
  piece(0.342, 0.197, 0.155, 0.081, 0.094, 0.028, 0x5a858a, -0.679);
  piece(0.342, 0.148, 0.193, 0.076, 0.032, 0.014, 0x534f42, -0.679);
}
export function sortingStation(b: Build, x: number, z: number, a: number) {
  const { point } = axes(x, z, a);
  b.box(x, 0.507, z, 1.838, 1.004, 0.712, 0x292827, a);
  b.box(x, 0.053, z, 1.802, 0.093, 0.699, 0x151619, a);
  b.box(x, 1.041, z, 1.851, 0.076, 0.725, 0x494747, a);
  for (const i of [-1, 0, 1]) {
    const [X, Z] = point(i * 0.596, 0);
    b.box(X, 1.085, Z, 0.386, 0.019, 0.259, 0x131316, a);
    const [p, q] = point(i * 0.596, -0.281);
    b.box(
      p,
      1.19,
      q,
      0.528,
      0.286,
      0.134,
      [0x48494a, 0x2d759d, 0xbd853a][i + 1],
      a,
    );
  }
  const [u, v] = point(0, 0.361);
  b.panel(
    u,
    0.549,
    v,
    1.753,
    0.841,
    a,
    (g, w, h) => {
      g.fillStyle = "#232425";
      g.fillRect(0, 0, w, h);
      g.textAlign = "center";
      for (const [i, title, c] of [
        [0, "LANDFILL", "#373739"],
        [1, "CONTAINERS", "#35749b"],
        [2, "PAPER", "#ce9330"],
      ] as [number, string, string][]) {
        const x = (w * (i + 0.5)) / 3;
        g.fillStyle = c;
        g.fillRect(x - w * 0.153, 0, w * 0.306, h);
        g.fillStyle = "#eeece5";
        g.font = "900 " + h * 0.085 + "px Arial";
        g.fillText(title, x, h * 0.18, w * 0.268);
        if (i !== 1) {
          for (let j = 0; j < 3; j++)
            g.fillRect(
              x - w * 0.068 + j * 5,
              h * 0.403 - j * 5,
              w * 0.112,
              h * 0.174,
            );
        } else {
          g.fillRect(x - w * 0.031, h * 0.313, w * 0.062, h * 0.307);
          g.fillRect(x - w * 0.019, h * 0.255, w * 0.038, h * 0.063);
        }
        g.font = "600 " + h * 0.049 + "px Arial";
        g.fillText("U N I V E R S I T Y   O F", x, h * 0.826);
        g.font = "900 " + h * 0.073 + "px Arial";
        g.fillText("WATERLOO", x, h * 0.909);
      }
    },
    384,
  );
  b.contact(x, z, 2.514, 1.202, 0.023, a);
  b.walls.add(point(-0.578, 0), point(0.578, 0), 0.357, false);
}
