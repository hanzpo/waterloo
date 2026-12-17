// Three designs from the Library and IST photographs. The handhold in the
// coloured seats is open even against a bright window. Units face +Z.
import { pair } from "./porter-furniture.ts";
import type { Build } from "./build.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MeshStandardMaterial,
} from "three";
import { textures as t } from "./build.ts";
import { chairSled } from "./student-chair.ts";
import { porterSeats } from "./porter-classes.ts";

function mould(far: boolean) {
  const positions: number[] = [],
    colours: number[] = [],
    indices: number[] = [];
  const colour = new Color();
  function add(x: number, y: number, z: number, finish: number) {
    colour.set(finish);
    colours.push(colour.r, colour.g, colour.b);
    positions.push(x, y, z);
    return positions.length / 3 - 1;
  }
  function quad(a: number, b: number, c: number, d: number) {
    indices.push(a, b, c, a, c, d);
  }
  // Horizontal outlines run from the front left round to the back.
  function pad(rings: number[][], tone = 0xffffff) {
    let last: number[] | null = null;
    for (const [i, [y, left, right, back, front, r]] of rings.entries()) {
      const profile = far
        ? [
            [left, front],
            [right, front],
            [right, back],
            [left, back],
          ]
        : [
            [left + r, front],
            [right - r, front],
            [right, front - r],
            [right, back + r],
            [right - r, back],
            [left + r, back],
            [left, back + r],
            [left, front - r],
          ];
      const row = profile.map(([x, z]) => add(x, y, z, tone));
      if (last)
        for (let j = 0; j < row.length; j++) {
          const n = (j + 1) % row.length;
          quad(last[j], last[n], row[n], row[j]);
        }
      if (i === 0 || i === rings.length - 1) {
        const cap = profile.map(([x, z]) => add(x, y, z, tone));
        if (!i) cap.reverse();
        for (let k = 2; k < cap.length; k++)
          indices.push(cap[0], cap[k - 1], cap[k]);
      }
      last = row;
    }
  }
  function finish() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new Float32BufferAttribute(colours, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  return { add, quad, pad, finish };
}

function shell(form: string, far: boolean) {
  const { add, quad, pad, finish } = mould(far);
  const task = form === "task";
  const pan = [
    [0.404, -0.18, 0.18, -0.188, 0.169, 0.067],
    [0.424, -0.222, 0.222, -0.212, 0.218, 0.066],
    [0.451, -0.226, 0.226, -0.216, 0.229, 0.075],
    [0.465, -0.184, 0.184, -0.187, 0.201, 0.069],
  ];
  pad(far ? [pan[0], pan[3]] : pan, task ? 0x696c72 : 0xe3e1db);
  // The grey back has five shallow ribs under the lumbar curve. The
  // Sandbox back narrows at its base and has a rounded handhold at its top.
  const rows = task
    ? [
        [0.392, 0.183, -0.169],
        [0.524, 0.194, -0.201],
        [0.557, 0.202, -0.208],
        [0.579, 0.204, -0.21, 1],
        [0.592, 0.205, -0.214],
        [0.614, 0.206, -0.214, 1],
        [0.627, 0.206, -0.219],
        [0.649, 0.207, -0.221, 1],
        [0.662, 0.207, -0.226],
        [0.684, 0.208, -0.229, 1],
        [0.697, 0.208, -0.235],
        [0.719, 0.209, -0.241, 1],
        [0.732, 0.21, -0.247],
        [0.826, 0.213, -0.263],
        [0.846, 0.19, -0.267],
      ]
    : [
        [0.418, 0.155, -0.184],
        [0.487, 0.142, -0.213],
        [0.551, 0.163, -0.209],
        [0.686, 0.201, -0.242],
        [0.749, 0.207, -0.269, 1],
        [0.758, 0.205, -0.274, 2],
        [0.79, 0.201, -0.28, 2],
        [0.798, 0.197, -0.283, 1],
        [0.819, 0.191, -0.287],
        [0.831, 0.159, -0.287],
      ];
  const outline = far ? [rows[0], rows.at(-1)] : rows;
  let last!: { face: number[]; rear: number[] };
  for (const [i, [y, w, z, detail]] of (outline as number[][]).entries()) {
    const slot = detail === 2 ? 0.071 : 0.059;
    const profile = far ? [-w, w] : task ? [-w, 0, w] : [-w, -slot, slot, w];
    const edge = (back: boolean) =>
      profile.map((x) => {
        const off = task && detail && back ? 0.009 : 0;
        return add(
          x,
          y,
          z + (back ? -0.014 : 0.013) + off + ((x / w) ** 2 - 1) * 0.036,
          back && task && detail ? 0x999796 : 0xffffff,
        );
      });
    const face = edge(false),
      rear = edge(true);
    const end = face.length - 1;
    for (let j = 0; j < end; j++) {
      if (!i) quad(face[j], rear[j], rear[j + 1], face[j + 1]);
      if (i === outline.length - 1)
        quad(face[j], face[j + 1], rear[j + 1], rear[j]);
      if (!last) continue;
      if (!far && !task && j === 1 && i >= 5 && i <= 7) {
        if (i === 5)
          quad(last.face[j], last.face[j + 1], last.rear[j + 1], last.rear[j]);
        if (i === 7) quad(face[j], rear[j], rear[j + 1], face[j + 1]);
        quad(last.face[j], last.rear[j], rear[j], face[j]);
        quad(last.face[j + 1], face[j + 1], rear[j + 1], last.rear[j + 1]);
      } else {
        quad(last.face[j], last.face[j + 1], face[j + 1], face[j]);
        quad(last.rear[j + 1], last.rear[j], rear[j], rear[j + 1]);
      }
    }
    if (last) {
      quad(last.face[0], face[0], rear[0], last.rear[0]);
      quad(last.rear[end], rear[end], face[end], last.face[end]);
    }
    last = { face, rear };
  }
  return finish();
}

// Rolling teaching chairs have a five-star base. The Sandbox tables use
// the integrated storage tray and three casters instead.
function chassis(bin: boolean, far: boolean) {
  const { add, quad, pad, finish } = mould(far);
  pad(
    [
      [0.08, -0.034, 0.034, -0.034, 0.034, 0.014],
      [0.426, -0.029, 0.029, -0.029, 0.029, 0.014],
    ],
    0x6c6a68,
  );
  if (bin)
    pad(
      [
        [0.071, -0.213, 0.213, -0.21, 0.227, 0.118],
        [0.116, -0.246, 0.246, -0.233, 0.249, 0.127],
      ],
      0x898680,
    );
  const n = bin ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      c = Math.cos(a),
      s = Math.sin(a);
    const at = (x: number, y: number, z: number, col = 0xa9a8a2) =>
      add(c * x + s * z, y, c * z - s * x, col);
    const arm = (
      w: number,
      y: number,
      z: number,
    ): [number, number, number, number] => [
      at(-w, y, z),
      at(w, y, z),
      at(w, y - 0.034, z),
      at(-w, y - 0.034, z),
    ];
    const f = arm(0.019, 0.089, 0.283),
      b = arm(0.028, 0.143, 0.031);
    quad(f[0], f[1], b[1], b[0]);
    quad(f[0], b[0], b[3], f[3]);
    quad(f[1], f[2], b[2], b[1]);
    if (far) continue;
    quad(f[2], f[3], b[3], b[2]);
    quad(f[0], f[3], f[2], f[1]);
    const caster = (y: number, w: number) =>
      [
        [-w, 0.314],
        [w, 0.314],
        [w, 0.251],
        [-w, 0.251],
      ].map(([x, z]) => at(x, y, z, 0x353434));
    const low = caster(0.008, 0.019),
      high = caster(0.065, 0.024);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad(low[j], low[k], high[k], high[j]);
    }
    quad(...(high as [number, number, number, number]));
  }
  return finish();
}

function lounge(far: boolean) {
  const { pad, finish } = mould(far);
  pad(
    [
      [0.003, -0.343, 0.343, -0.347, 0.276, 0.021],
      [0.061, -0.344, 0.344, -0.349, 0.278, 0.02],
    ],
    0x756c64,
  );
  // Raked back, raised front of cushion and the two padded arms. Keep
  // the seams between the leather pieces on the near model only.
  pad(
    [
      [0.053, -0.387, 0.387, -0.373, 0.33, 0.054],
      [0.307, -0.411, 0.411, -0.401, 0.353, 0.065],
    ],
    0xb2aaa4,
  );
  const cushion = [
    [0.263, -0.294, 0.294, -0.179, 0.359, 0.049],
    [0.351, -0.306, 0.306, -0.204, 0.398, 0.053],
    [0.433, -0.286, 0.286, -0.193, 0.378, 0.064],
    [0.456, -0.254, 0.254, -0.168, 0.33, 0.065],
  ];
  pad(far ? [cushion[0], cushion[3]] : cushion);
  const back = [
    [0.284, -0.411, 0.411, -0.402, -0.187, 0.044],
    [0.519, -0.399, 0.399, -0.424, -0.159, 0.061],
    [0.821, -0.373, 0.373, -0.457, -0.251, 0.067],
    [0.876, -0.344, 0.344, -0.441, -0.286, 0.046],
    [0.89, -0.302, 0.302, -0.408, -0.324, 0.029],
  ];
  pad(far ? [back[0], back[3]] : back);
  for (const s of [-1, 1]) {
    const x = s * 0.358;
    const arm = [
      [0.159, x - 0.058, x + 0.058, -0.171, 0.335, 0.021],
      [0.298, x - 0.065, x + 0.065, -0.191, 0.371, 0.035],
      [0.581, x - 0.062, x + 0.062, -0.201, 0.397, 0.039],
      [0.622, x - 0.044, x + 0.044, -0.199, 0.362, 0.029],
    ];
    pad(far ? [arm[0], arm[3]] : arm, 0xe4dfd9);
  }
  return finish();
}
const grey = pair((far) => shell("task", far)),
  bright = pair((far) => shell("node", far)),
  five = pair((far) => chassis(false, far)),
  three = pair((far) => chassis(true, far)),
  leather = pair(lounge);
const finish = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.47,
});

export function seating(
  b: Build,
  seats: Pick<
    (typeof porterSeats)[number],
    "x" | "z" | "form" | "angle" | "colour"
  >[] = porterSeats,
) {
  for (const { x, z, form, angle: a, colour } of seats) {
    const unit = (g: BufferGeometry, c = 0xffffff, mat = finish) =>
      b.shape(g, x, 0, z, 1, 1, 1, c, a, 0, 0, mat);
    if (form === "lounge") unit(leather, colour);
    else if (form === "drum") {
      b.pole(x, 0.094, z, 0.378, 0.175, 0x494645);
      b.pole(x, 0.283, z, 0.398, 0.294, colour);
      b.pole(x, 0.429, z, 0.389, 0.009, 0x928f89);
    } else {
      const sled = form === "sled" || form === "map";
      unit(form === "task" || form === "sled" ? grey : bright, colour);
      if (sled) unit(chairSled, 0xb8b5ad, t.zinc);
      else unit(form === "task" ? five : three);
    }
    const r = form === "lounge" ? 0.387 : 0.228;
    b.contact(x, z, 3.38 * r, 3.575 * r, 0.016, a);
    b.walls.add([x, z], [x, z], r, false);
  }
}
