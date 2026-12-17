import type { Painter, SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { RepeatWrapping } from "three";
import { canvas } from "./build.ts";

let details: CanvasTexture,
  stones: CanvasTexture,
  seams: CanvasTexture,
  ribs: CanvasTexture,
  tiles: CanvasTexture;

// Each elevation is assigned in the Grebel mesh. The high rooms share two
// sets of curtains. Rows beneath them carry the noticeboard and lettering.
function elevations(g: CanvasRenderingContext2D) {
  const porcelain = "#dbd8cd",
    dark = "#221f23",
    ink = "#2a2b31",
    silver = "#c7c7c4",
    chalk = "#f3eee4",
    burgundy = "#772d30",
    walnut = "#79513b";
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: CanvasGradient | string,
  ) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  function type(
    x: number,
    y: number,
    w: number,
    size: number,
    text: string,
    color = chalk,
    font = "bold ",
    family = "Arial",
  ) {
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = font + size + "px " + family;
    g.fillText(text, x, y, w);
  }
  function glass(x: number, y: number, w: number, h: number, shade: boolean) {
    const reflection = g.createLinearGradient(x, y, x + w * 0.14, y + h);
    reflection.addColorStop(0, shade ? "#344049" : "#688294");
    reflection.addColorStop(0.49, shade ? "#272f33" : "#506370");
    reflection.addColorStop(0.5, shade ? "#232628" : "#404e55");
    reflection.addColorStop(1, shade ? "#181718" : "#333d46");
    rect(x, y, w, h, reflection);
    rect(x, y, w, h * 0.086, "#161a2264");
    rect(x, y, 3, h, "#17191b82");
  }
  function curtain(x: number, y: number, w: number, h: number, light: number) {
    rect(x, y, w, h, light ? "#c1baac" : "#978677");
    for (let i = 0; i < w; i += 3) {
      const t = Math.round(40 + 32 * Math.cos(i * 0.73));
      rect(x + i, y, 2.2, h, "rgba(54,43,36," + t / 148 + ")");
    }
    rect(x, y, w, 9, "#56372654");
    rect(x, y + h - 9, w, 9, "#33241f36");
  }
  for (let j = 0; j < 2; j++) {
    const x = 320 * j;
    for (const [y, h] of [
      [0, 256],
      [256, 168],
    ]) {
      rect(x, y, 320, h, porcelain);
      for (let i = 0; i < 5; i++) {
        let u = x + 5 + 62.7 * i;
        rect(u - 1, y + 4, 61, h - 8, "#514f4f");
        glass(u + 2, y + 6, 56, h - 14, (j + i + (y ? 1 : 0)) % 3 === 0);
        if ((i + 2 * j + (y ? 2 : 1)) % 6 < 2)
          curtain(u + 2, y ? y + 9 : 82, 55, y ? 115 : 144, j);
        if (!y) {
          rect(u - 1, y + 69, 61, 5, silver);
          rect(u, y + 74, 59, 2, ink);
        }
        rect(u, y + h - 40, 59, 5, porcelain);
        if (i === 1 || i === 3) {
          g.strokeStyle = silver;
          g.lineWidth = 2;
          g.strokeRect(u + 2, y + h - 34, 55, 24);
        }
      }
    }
  }
  // Library, banded strip windows of the Academic Building and low
  // sidelights beneath the chapel. The top row is cropped by the gables.
  rect(640, 0, 96, 256, "#252323");
  glass(646, 6, 84, 244, true);
  rect(646, 187, 84, 7, dark);
  rect(649, 189, 77, 1, "#746e69");
  for (let i = 0; i < 2; i++) {
    const x = 736 + 144 * i;
    rect(x, 0, 144, 256, porcelain);
    glass(x + 6, 6, 132, 244, true);
    rect(x + 87, 4, 6, 248, porcelain);
    if (!i) rect(x, 51, 144, 6, porcelain);
    rect(x, 175, 90, 6, porcelain);
    g.strokeStyle = porcelain;
    g.lineWidth = 3;
    g.strokeRect(x + 10, 183, 73, 63);
  }
  rect(640, 256, 256, 168, porcelain);
  for (let i = 0; i < 4; i++) {
    const x = 642 + 63 * i;
    glass(x + 1, 260, 58, 160, false);
    rect(x + 1, 259, 58, i === 1 ? 82 : 109, i === 2 ? "#a69e90" : "#ccc6bb");
    rect(x, 385, 60, 4, silver);
    if (i % 2 === 0) {
      g.strokeStyle = silver;
      g.lineWidth = 2;
      g.strokeRect(x + 4, 391, 53, 24);
    }
  }
  rect(896, 256, 128, 168, silver);
  glass(901, 261, 118, 158, true);
  rect(980, 258, 6, 163, silver);
  rect(898, 378, 82, 6, silver);

  // Cut directly into the brick return beside the entrance.
  rect(0, 688, 512, 100, "#7d4c41");
  for (let j = 0; j < 15; j++)
    for (let i = 0; i < 27; i++) {
      const x = i * 21 - (j % 2) * 10.5;
      rect(
        x,
        688 + j * 6.7,
        20,
        5.9,
        (i * 16 + j * 3) % 5 ? "#60392e" : "#673b30",
      );
    }
  // A line drawing of the white Grebel tree and lettering. The actual
  // entrance has white metal letters anchored individually to the masonry.
  function tree(x: number, y: number, s: number) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineWidth = 2.4;
    g.strokeStyle = chalk;
    for (let j of [-1, 1]) {
      g.scale(j, 1);
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.moveTo(2 + 4 * k, 33);
        g.bezierCurveTo(2 + 4 * k, -3, 25 + 5 * k, 8, 42, -22);
        g.bezierCurveTo(24, -12, 6, -21, 0, -21);
        g.bezierCurveTo(11, -15, 2 + 4 * k, -19, 2 + 4 * k, 33);
        g.stroke();
      }
      g.scale(j, 1);
    }
    for (let i = -1; i < 2; i++) {
      g.fillStyle = "#de4845";
      g.beginPath();
      g.ellipse(i * 10, -29 + Math.abs(i) * 2, 5.6, 3.2, -0.4, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  tree(64, 736, 1.08);
  type(301, 718, 372, 48, "Conrad Grebel", chalk, "", "Georgia");
  type(303, 760, 363, 36, "University College", chalk, "");
  rect(0, 788, 512, 72, "#285548");
  tree(40, 824, 0.73);
  type(289, 823, 423, 35, "Conrad Grebel University College");
  for (const [y, text] of [
    [860, "Main Entrance    •    Reception"],
    [901, "Reception"],
    [942, "Main campus   →"],
    [983, "Servery"],
  ] satisfies [number, string][]) {
    const w = y === 860 ? 512 : y === 901 ? 170 : 256;
    rect(0, y, w, 41, ink);
    type(w / 2, y + 21, w - 13, y === 860 ? 27 : 24, text);
  }
  for (const [x, y, w, text] of [
    [170, 901, 172, "Dining Room"],
    [342, 901, 170, "Chapel"],
    [256, 942, 256, "←  Dining Room"],
    [256, 983, 256, "Reception   →"],
  ] satisfies [number, number, number, string][]) {
    rect(x, y, w, 41, ink);
    type(x + w * 0.5, y + 21, w - 13, 23, text);
  }
  for (let i = 0; i < 2; i++) {
    const x = 512 + 128 * i;
    rect(x, 688, 128, 288, dark);
    rect(x + 3, 690, 122, 284, "#665b54");
    rect(x + 7, 695, 114, 276, walnut);
    for (let j = 0; j < 56; j++)
      rect(
        x + 8 + 2 * j,
        696,
        2,
        275,
        "rgba(255,213,154," + (0.24 + 0.132 * Math.sin(j * 13)) + ")",
      );
    if (!i) {
      rect(x + 23, 719, 31, 127, dark);
      glass(x + 26, 722, 25, 121, true);
      rect(x + 26, 802, 25, 7, porcelain);
    } else {
      rect(x + 30, 781, 68, 17, ink);
      type(x + 64, 790, 61, 10, "STAFF");
    }
    rect(x + 8, 948, 112, 21, "#a4a4a2");
    rect(x + 100, 822, 11, 30, "#433f3e");
    rect(x + 102, 823, 9, 27, silver);
    rect(x + 80, 839, 28, 7, "#46382f");
    rect(x + 79, 838, 27, 5, silver);
    for (let j = 0; j < 3; j++) rect(x + 5, 708 + j * 107, 5, 16, silver);
    rect(x + 7, 695, 4, 277, "#31140846");
    rect(x + 7, 695, 113, 5, "#31140849");
  }
  rect(512, 976, 128, 48, ink);
  type(576, 1001, 104, 23, "▲   3   ▼");
  rect(640, 976, 128, 48, "#296948");
  type(704, 1001, 105, 26, "EXIT  ↗");
  rect(768, 688, 256, 224, walnut);
  rect(773, 693, 246, 214, "#29564f");
  type(896, 709, 224, 15, "Grebel Community");
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 2; j++) {
      g.save();
      g.translate(801 + i * 47, 765 + j * 89);
      g.rotate(Math.cos(7.38 * i + 0.7 * j) * 0.046);
      const color = [burgundy, "#235676", "#b06b2a", "#497265"][
        (i + 3 * j) % 4
      ];
      rect(-21, -38, 42, 75, porcelain);
      rect(-20, -36, 40, 17, color);
      type(0, -27, 34, 7, ["Concert", "Events", "Music", "Chapel", "Art"][i]);
      if ((i + j) % 3 > 0) rect(-18, -16, 36, 24, color);
      for (let k = (i + j) % 3 > 0 ? 6 : 0; k < 12; k++)
        rect(-17, -14 + 4 * k, k % 3 === 2 ? 19 : 33, 1.1, "#625c54");
      rect(-1, -37, 4, 3, ink);
      g.restore();
    }
  rect(768, 912, 256, 74, "#744036");
  type(896, 934, 228, 26, "Conrad Grebel", chalk, "", "Georgia");
  type(896, 964, 220, 20, "University College", chalk, "");
  rect(768, 986, 256, 38, ink);
  type(896, 1005, 239, 21, "Academic Building");
}

// The chapel has fieldstone walls with light raised mortar. Clip each
// irregular stone to the perpendicular bisectors of its neighbours.
function cobbles(g: CanvasRenderingContext2D, size: number) {
  const centre = (i: number, j: number, offset: number) =>
    ((offset +
      0.5 +
      0.38 *
        Math.sin(
          2.17 * ((i + 10) % 10) +
            3.44 * ((j + 10) % 10) +
            (offset === i ? 0 : 47.7),
        )) *
      size) /
    10;
  g.fillStyle = "#ae9d86";
  g.fillRect(0, 0, size, size);
  const faces = [
    "#7f604e",
    "#86644e",
    "#857066",
    "#927464",
    "#756355",
    "#977957",
    "#655244",
    "#9d7b66",
  ];
  for (let j = -1; j <= 10; j++)
    for (let i = -1; i <= 10; i++) {
      const cx = centre(i, j, i),
        cy = centre(i, j, j);
      let p = [
        [-80, -80],
        [80, -80],
        [80, 80],
        [-80, 80],
      ];
      for (let k = i - 2; k <= i + 2; k++)
        for (let l = j - 2; l <= j + 2; l++) {
          if (i === k && j === l) continue;
          const u = centre(k, l, k) - cx,
            v = centre(k, l, l) - cy;
          const d = ([x, y]: number[]) => (x - u / 2) * u + (y - v / 2) * v;
          const q: number[][] = [];
          for (let t = 0; t < p.length; t++) {
            const a = p[t],
              b = p[(t + 1) % p.length];
            const da = d(a),
              db = d(b);
            if (da <= 0) q.push(a);
            if (da < 0 !== db < 0) {
              const f = da / (da - db);
              q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
            }
          }
          p = q;
        }
      g.beginPath();
      for (let l = 0; l < p.length; l++) {
        const [x, y] = p[l],
          [u, v] = p[(l + 1) % p.length];
        g.lineTo(cx + 0.79 * x + 0.21 * u, cy + 0.79 * y + 0.21 * v);
        g.lineTo(cx + 0.84 * u + 0.16 * x, cy + 0.84 * v + 0.16 * y);
      }
      g.closePath();
      const grad = g.createLinearGradient(cx, cy - 24, cx + 8, cy + 26);
      grad.addColorStop(0, faces[(((i + 10) % 10) + 3 * ((j + 10) % 10)) % 8]);
      grad.addColorStop(1, "#564438");
      g.fillStyle = grad;
      g.fill();
      g.lineWidth = 2.7;
      g.strokeStyle = "#a3957c";
      g.stroke();
    }
}
function tiling(w: number, h: number, draw: Painter) {
  const map = canvas(w, h, draw);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.userData.sharedCampus = true;
  return map;
}
function panelGrid(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  const step = w / 4;
  for (let y = 0; y < h; y += step) {
    g.fillStyle = "#aeaba7";
    g.fillRect(0, y, w, 1);
    g.fillRect(y, 0, 1, h);
    g.fillStyle = "#fbfaf5";
    g.fillRect(2, y + 1, w, 1);
  }
}
export function grebelFinish(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (!name.startsWith("CGR • ")) return;
  const m = mesh.material;
  const shade = (
    base: MeshStandardMaterial,
    r: number,
    g: number,
    b: number,
    strength = 0.09,
  ) => {
    const surface = base.clone();
    surface.color.setRGB(r, g, b);
    if (surface.normalScale) surface.normalScale.setScalar(strength);
    mesh.material = surface;
    return surface;
  };
  switch (name.slice(6)) {
    case "details": {
      const map = (details ??= canvas(1024, 1024, elevations));
      map.flipY = false;
      map.userData.sharedCampus = true;
      m.map = map;
      m.color.set(0xffffff);
      m.roughness = 0.391;
      m.metalness = 0.139;
      m.envMap = tx.glass.envMap;
      m.envMapIntensity = 0.269;
      return;
    }
    case "glacial fieldstone": {
      m.map = stones ??= tiling(512, 512, cobbles);
      m.color.set(0xffffff);
      m.normalMap = tx.streambed.normalMap;
      m.normalScale.setScalar(0.245);
      return;
    }
    case "brushed sheet":
    case "aluminium trim": {
      m.map = seams ??= tiling(128, 4, (g) => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 128, 4);
        g.fillStyle = "#757675";
        g.fillRect(0, 0, 1.2, 4);
        g.fillStyle = "#dddcd5";
        g.fillRect(1, 0, 2, 4);
      });
      return;
    }
    case "laid panels": {
      m.map = ribs ??= tiling(128, 4, (g) => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 128, 4);
        for (let i = 0; i < 4; i++) {
          g.fillStyle = "#b1b3ac";
          g.fillRect(32 * i, 0, 2, 4);
          g.fillStyle = "#d0d0c8";
          g.fillRect(32 * i + 2, 0, 2, 4);
        }
      });
      return;
    }
    case "blonde brick":
      return shade(tx.buff, 1.58, 1.39, 1.26, 0.327);
    case "dark brick":
      return shade(tx.ironspot, 0.42, 0.374, 0.369, 0.187);
    case "sand plaster":
      return shade(tx.pebbled, 3.43, 2.792, 1.907, 0.028);
    case "oak":
      return shade(tx.wood, 1.871, 1.303, 0.942);
    case "walnut":
      return shade(tx.wood, 0.738, 0.482, 0.387);
    case "maple floor":
      return shade(tx.wood, 2.429, 2.013, 1.731);
    case "threshold mat":
      return shade(tx.broadloom, 0.594, 0.651, 0.682, 0.251);
    case "taupe carpet":
      return shade(tx.broadloom, 1.815, 1.771, 1.764, 0.193);
    case "counter":
      return shade(tx.terrazzo, 2.142, 2.198, 2.231, 0.064);
    case "square tile":
    case "terrace":
    case "acoustic": {
      m.map = tiles ??= tiling(512, 512, panelGrid);
      if (!name.endsWith("acoustic")) {
        m.normalMap = tx.path.normalMap;
        m.normalScale.setScalar(0.246);
      }
      return;
    }
  }
  return undefined;
}
