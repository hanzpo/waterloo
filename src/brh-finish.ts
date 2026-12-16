import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";

// Rounded fieldstone of mixed sizes laid in pale mortar. A periodic
// Voronoi diagram keeps the joints continuous at all four tile edges.
function rubble(g: CanvasRenderingContext2D, w: number, h: number) {
  let seed = 1850;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const tones = [
    "#94846e",
    "#957564",
    "#70645a",
    "#857a6b",
    "#686058",
    "#8b7660",
    "#635a54",
    "#82786d",
    "#9b8270",
    "#77695f",
  ];
  g.fillStyle = "#cbbfaf";
  g.fillRect(0, 0, w, h);
  const nx = 10,
    ny = 14;
  const points = Array.from({ length: nx * ny }, () => [
    rand() * 0.86,
    rand() * 0.86,
    tones[Math.floor(rand() * tones.length)],
  ]);
  const at = (x: number, y: number): [number, number, string | number] => {
    const [u, v, color] = points[((x + nx) % nx) + nx * ((y + ny) % ny)];
    return [
      ((x + (u as number)) * w) / nx,
      ((y + (v as number)) * h) / ny,
      color,
    ];
  };
  for (let j = -1; j <= ny; j++)
    for (let i = -1; i <= nx; i++) {
      const [x, y, color] = at(i, j);
      let poly = [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ];
      for (let v = j - 2; v <= j + 2; v++)
        for (let u = i - 2; u <= i + 2; u++) {
          if (u === i && v === j) continue;
          const [a, b] = at(u, v);
          const dx = a - x,
            dy = (b - y) * 1.62;
          const mid =
            ((a - x) * dx + (b - y) * dy) * 0.5 - 1.974 * Math.hypot(dx, dy);
          const next: number[][] = [];
          let [r, s] = poly.at(-1)!;
          let previous = r * dx + s * dy - mid;
          for (const [p, q] of poly) {
            const side = p * dx + q * dy - mid;
            if (side > 0 !== previous > 0) {
              const t = previous / (previous - side);
              next.push([r + (p - r) * t, s + (q - s) * t]);
            }
            if (side <= 0) next.push([p, q]);
            previous = side;
            r = p;
            s = q;
          }
          poly = next;
        }
      g.beginPath();
      let [r, s] = poly.at(-1)!;
      for (const [u, v] of poly) {
        g.lineTo(x + 0.827 * r + 0.173 * u, y + 0.827 * s + 0.173 * v);
        g.lineTo(x + 0.168 * r + 0.832 * u, y + 0.168 * s + 0.832 * v);
        r = u;
        s = v;
      }
      g.closePath();
      g.fillStyle = color as string | CanvasGradient | CanvasPattern;
      g.fill();
      g.lineWidth = 1.81;
      g.strokeStyle = "#4b3c3373";
      g.stroke();
    }
  for (let i = 0; i < 24488; i++) {
    g.fillStyle = i % 2 ? "#ecdaba2b" : "#19150e23";
    g.fillRect(rand() * w, rand() * h, rand() * 4.51, rand() * 3.38);
  }
}

const brown = "#452c1d",
  red = "#8f372a",
  cream = "#f0e6cd",
  blue = "#293b52",
  gold = "#d6ae68";
function box(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function text(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  c: string,
  w: number,
) {
  g.font = "bold " + size + "px Georgia";
  g.textAlign = "center";
  g.fillStyle = c;
  g.fillText(s, x, y, w);
}
function disk(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string,
) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = c;
  g.fill();
}

// The sampler, quilt, clock face, porch tablet and two lecterns use the
// same eight-by-eight sheet. No imagery is embedded in the model.
function prints(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 1024, h / 1024);
  box(g, 0, 0, 1024, 1024, cream);
  const tile = (
    x: number,
    y: number,
    a: number,
    b: number,
    c: string,
    draw: () => void,
  ) => {
    g.save();
    g.translate(128 * x, 128 * y);
    g.beginPath();
    g.rect(0, 0, a * 128, b * 128);
    g.clip();
    box(g, 0, 0, a * 128, b * 128, c);
    draw();
    g.restore();
  };
  const star = (x: number, y: number, r: number, c: string) => {
    g.save();
    g.translate(x, y);
    g.fillStyle = c;
    g.beginPath();
    for (let j = 0; j < 16; j++) {
      const t = (j * Math.PI) / 8,
        dist = r * (j % 2 ? 0.365 : 1);
      g.lineTo(dist * Math.cos(t), dist * Math.sin(t));
    }
    g.closePath();
    g.fill();
    g.restore();
  };
  tile(0, 0, 4, 4, blue, () => {
    box(g, 12, 12, 488, 488, red);
    box(g, 22, 22, 468, 468, cream);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = 22 + i * 78,
          y = 22 + j * 78,
          k = (i + j) % 2;
        box(g, x + 2, y + 2, 74, 74, k ? blue : gold);
        star(x + 39, y + 39, 43, k ? cream : red);
        star(x + 39, y + 39, 16, k ? red : blue);
      }
    for (let j = 0; j < 512; j += 6) {
      box(g, 0, j, 512, 1, "#fcdfbf38");
      box(g, j, 0, 1, 512, "#302c2036");
    }
  });
  tile(6, 0, 2, 2, brown, () => {
    disk(g, 128, 128, 116, gold);
    disk(g, 128, 128, 108, cream);
    const roman = [
      "XII",
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
    ];
    for (let i = 0; i < 60; i++) {
      g.save();
      g.translate(128, 128);
      g.rotate((i * Math.PI) / 30);
      box(g, -1, -102, 2, i % 5 ? 5 : 11, brown);
      if (!(i % 5)) text(g, roman[i / 5], 0, -65, 23, brown, 44);
      g.restore();
    }
    for (const [ang, length] of [
      [-0.97, 51],
      [0.88, 75],
    ]) {
      g.save();
      g.translate(128, 128);
      g.rotate(ang);
      box(g, -3, -length, 6, length + 17, brown);
      disk(g, 0, -length + 9, 6, brown);
      g.restore();
    }
    disk(g, 128, 128, 9, gold);
  });
  tile(4, 2, 2, 2, "#504a3d", () => {
    for (const offset of [6, 130]) {
      box(g, offset, 7, 120, 242, "#e8e7dc");
      for (let k = 0; k < 8; k++)
        box(g, offset + 10 + k * 13, 15, 2, 226, "#a49f95");
      for (const y of [17, 220]) box(g, offset + 7, y, 106, 14, "#fcfbf2");
      const hinge = offset < 10 ? offset + 4 : offset + 55;
      for (const y of [31, 207]) box(g, hinge, y, 61, 6, "#423e38");
      const x = offset + (offset < 10 ? 98 : 18);
      box(g, x, 115, 8, 24, "#382e28");
    }
  });
  tile(6, 2, 2, 2, brown, () => {
    box(g, 6, 6, 244, 244, gold);
    box(g, 13, 13, 230, 230, "#403125");
    text(g, "BRUBACHER", 128, 81, 27, gold, 197);
    text(g, "HOUSE", 128, 121, 32, cream, 176);
    text(g, "1850", 128, 198, 55, gold, 159);
  });
  tile(0, 4, 4, 2, cream, () => {
    box(g, 9, 9, 494, 238, brown);
    box(g, 13, 13, 486, 230, cream);
    text(g, "BRUBACHER HOUSE", 256, 69, 38, red, 454);
    box(g, 34, 86, 442, 3, gold);
    text(g, "A Pennsylvania German farmhouse", 255, 128, 24, brown, 445);
    text(g, "Built in 1850", 255, 176, 26, brown, 346);
    text(g, "MUSEUM   •   UNIVERSITY OF WATERLOO", 255, 225, 18, blue, 430);
  });
  tile(4, 4, 2, 3, cream, () => {
    text(g, "KITCHEN GARDEN", 128, 57, 23, red, 219);
    box(g, 30, 80, 196, 224, "#927b50");
    for (let i = 0; i < 4; i++) {
      const x = 45 + (i % 2) * 93,
        y = 94 + Math.floor(i / 2) * 107;
      box(g, x, y, 72, 89, "#54331d");
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 4; b++)
          disk(
            g,
            x + 17 + a * 20,
            y + 14 + b * 20,
            7,
            i % 2 ? "#82a347" : "#b7a731",
          );
    }
    text(g, "FOUR SQUARE", 128, 346, 24, brown, 215);
  });
  tile(6, 4, 2, 4, brown, () => {
    box(g, 10, 12, 236, 500, red);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        const x = 25 + i * 108,
          y = 34 + j * 151;
        box(g, x, y, 96, 127, "#632b20");
        box(g, x + 5, y + 6, 85, 116, "#994736");
      }
    disk(g, 218, 277, 10, brown);
  });
  tile(0, 6, 3, 2, brown, () => {
    for (let i = 0; i < 58; i++)
      box(g, 0, i * 4.5, 384, 4.5, [blue, red, gold, "#9b8b7b", brown][i % 5]);
    for (let x = 9; x < 384; x += 11) box(g, x, 0, 2, 256, "#fff7db47");
  });
  tile(3, 6, 1, 2, red, () => {
    box(g, 8, 9, 112, 238, cream);
    for (let i = 0; i < 3; i++) star(64, 55 + 72 * i, 36, [red, blue, gold][i]);
  });
  tile(4, 7, 2, 1, "#285689", () => {
    text(g, "Frank Tompa Dr", 128, 86, 63, "#ffffff", 227);
  });
}

// Split shakes, tracked across the slope. Each course laps the one below.
function shakes(g: CanvasRenderingContext2D, w: number, h: number) {
  let seed = 2931;
  const random = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296;
  const height = h / 12;
  for (let row = 0; row < 12; row++) {
    const shift = (random() * w) / 10;
    for (let i = -1; i < 10; i++) {
      const x = (i * w) / 10 + shift,
        y = height * row;
      const shade = 136 + Math.floor(random() * 39);
      box(
        g,
        x,
        y,
        w / 10 + 1,
        height + 1,
        `rgb(${shade + 5}, ${shade}, ${shade - 9})`,
      );
      box(g, x, y, 1.86, height, "#413f3d9c");
      for (let n = 0; n < 21; n++) {
        box(
          g,
          x + (random() * w) / 10,
          y + height * random() * 0.26,
          random() * 1.37,
          height * 0.76,
          n % 2 ? "#332c2847" : "#ebded34a",
        );
      }
    }
    box(g, 0, row * height, w, 2.6, "#39332e91");
    box(g, 0, row * height + height - 1.94, w, 1.94, "#faf5dc84");
  }
}

// The texture follows the folded leaves. Alpha testing keeps the leaf
// outline and the gaps between petals without extra perimeter triangles.
function leaves(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 512, h / 768);
  const colors = [
    ["#283b17", "#8b9e4c"],
    ["#152d19", "#537940"],
    ["#435321", "#b6bd6d"],
    ["#233114", "#748634"],
  ];
  for (const [i, [low, high]] of colors.entries()) {
    g.save();
    g.translate(128 + 256 * (i % 2), 256 * Math.floor(i / 2));
    const light = g.createLinearGradient(0, 248, 0, 6);
    light.addColorStop(0, low);
    light.addColorStop(1, high);
    g.fillStyle = light;
    g.beginPath();
    g.moveTo(0, 249);
    g.bezierCurveTo(-28, 213, -113, 183, -102, 129);
    g.bezierCurveTo(-91, 74, -32, 30, 0, 7);
    g.bezierCurveTo(34, 36, 91, 58, 105, 129);
    g.bezierCurveTo(112, 184, 36, 227, 0, 249);
    g.closePath();
    g.fill();
    g.lineWidth = i === 2 ? 7 : 2.68;
    g.strokeStyle = high;
    g.stroke();
    g.clip();
    g.lineWidth = 1.86;
    g.strokeStyle = "#ded99771";
    for (let j = 0; j < 10; j++) {
      for (let s of [-1, 1]) {
        const y = 75 + j * 18;
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(s * 59, y - 22, s * 119, y - 92);
        g.stroke();
      }
    }
    box(g, -2, 7, 4, 241, "#c3cd83ab");
    g.restore();
  }
  g.save();
  g.translate(128, 640);
  for (let i = 0; i < 11; i++) {
    g.rotate((2 * Math.PI) / 11);
    g.beginPath();
    g.ellipse(0, 64, 19, 52, 0.115, 0, 2 * Math.PI);
    g.fillStyle = i % 2 ? "#f6be28" : "#edab23";
    g.fill();
  }
  disk(g, 0, 0, 42, "#542a1c");
  disk(g, -7, -5, 25, "#70432a");
  g.restore();
}

const timber = new Set([
  "walnut",
  "smooth pine",
  "weathered rails",
  "painted planks",
  "board and batten",
]);
export function finishBrh(
  mesh: SceneMesh,
  name: string,
  t: Record<string, MeshStandardMaterial>,
) {
  const kind = name.slice(6);
  const m = mesh.material;
  if (kind === "fieldstone" || kind === "museum prints") {
    const walls = kind === "fieldstone";
    m.map = walls ? canvas(768, 768, rubble) : canvas(1024, 1024, prints);
    m.color.set(0xffffff);
    if (walls) {
      m.map.wrapS = m.map.wrapT = RepeatWrapping;
      m.normalMap = t.stone.normalMap;
      m.normalScale.setScalar(0.274);
    } else m.map.flipY = false;
    return;
  }
  if (kind === "cream plaster") {
    m.normalMap = t.pebbled.normalMap;
    m.normalScale.setScalar(0.057);
    return;
  }
  if (kind === "cedar roof") {
    m.map = canvas(512, 512, shakes);
    m.map.wrapS = m.map.wrapT = RepeatWrapping;
    m.normalMap = t.shingle.normalMap;
    m.normalScale.setScalar(0.131);
    m.color.set(0xffffff);
    return;
  }
  if (kind === "kitchen garden") {
    m.map = canvas(512, 768, leaves);
    m.map.flipY = false;
    m.alphaTest = 0.51;
    m.side = DoubleSide;
    return;
  }
  const wood = timber.has(kind);
  const finish = wood
    ? t.wood
    : kind === "clay brick"
      ? t.brick
      : kind === "gravel"
        ? t.pebbled
        : null;
  if (!finish) return;
  const f = (mesh.material = finish.clone());
  f.color
    .copy(m.color)
    .multiplyScalar(wood ? (kind === "board and batten" ? 2.08 : 3.84) : 3.12);
  if (f.normalMap) f.normalScale.setScalar(wood ? 0.138 : 0.246);
}
