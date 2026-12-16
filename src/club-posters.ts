import type { Build } from "./build.ts";
import { clubs, northClubs, southClubs } from "./stc-clubs.ts";

// Original artwork sized for the slim black frames in the club rooms.
const paper: Record<string, string[]> = {
  1023: ["#073951", "#5bd5ce", "#ffdb6d", "SCIENCE", "SOCIETY"],
  1028: ["#201f43", "#78d5e0", "#ff9075", "MATERIALS &", "NANOSCIENCES"],
  1029: ["#0d4336", "#b5dd82", "#f9c159", "BIOLOGY", "UNDERGRADS"],
  1032: ["#173059", "#8bd8e6", "#f2a688", "SCIENCE &", "BUSINESS"],
  1036: ["#141538", "#a39ae8", "#f4d194", "DARK", "MATTER"],
  1037: ["#55234f", "#86d4c0", "#f8aca4", "BIOCHEM", "STUDENTS"],
  1042: ["#5a1d35", "#ff9e89", "#ffcf90", "BIOMEDICAL", "SCIENCE"],
};
function print(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  number: string,
) {
  const [ink, accent, bright, line1, line2] = paper[number];
  const ivory = "#f4efdb";
  ctx.save();
  ctx.scale(width / 360, height / 510);
  const slab = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const disc = (x: number, y: number, r: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const type = (
    word: string,
    x: number,
    y: number,
    size: number,
    c: string,
  ) => {
    ctx.fillStyle = c;
    ctx.font = "bold " + size + "px Arial";
    ctx.fillText(word, x, y, 320);
  };
  slab(0, 0, 360, 510, ink);
  slab(19, 17, 322, 2, ivory);
  type("WATERLOO", 20, 42, 17, ivory);
  type("STC    " + number, 237, 42, 17, ivory);
  ctx.save();
  ctx.beginPath();
  ctx.rect(19, 59, 322, 264);
  ctx.clip();
  ctx.translate(180, 191);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  if (number === "1036") {
    // Spiralling knots and fine rings on the physics journal cover.
    for (let i = 0; i < 183; i++) {
      const u = i * 2.399,
        r = 11 * Math.sqrt(i);
      disc(r * Math.cos(u), r * Math.sin(u), i % 13 === 1 ? 1.79 : 0.84, ivory);
    }
    ctx.rotate(-0.42);
    ctx.scale(1, 0.651);
    for (let arm = 0; arm < 3; arm++) {
      ctx.rotate((2 * Math.PI) / 3);
      for (let i = 0; i < 297; i++) {
        const a = i / 75,
          r = 17 + 0.481 * i;
        disc(
          r * Math.cos(a),
          r * Math.sin(a),
          4.964 - 0.014 * i,
          arm === 0 ? bright : accent,
        );
      }
    }
    disc(0, 0, 17, ivory);
  } else if (number === "1029") {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(35, 104, 134, 129, 128, 82);
        ctx.bezierCurveTo(120, 33, 48, 2, 0, 0);
        ctx.fillStyle = side < 0 ? bright : accent;
        ctx.fill();
        for (let i = 0; i < 8; i++)
          disc(35 + i * 10, 24 + i * 8, 5 + i * 0.77, ink);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(1, -24);
      ctx.quadraticCurveTo(2, -57, 31, -76);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 10; i++) disc(0, i * 8 - 28, 9 - i * 0.422, ivory);
  } else if (number === "1028") {
    ctx.rotate(-0.16);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 9; i++) {
        const x = i * 34 - 142 + (j % 2) * 17,
          y = j * 31 - 92;
        for (const [a, b] of [
          [34, 0],
          [17, 31],
          [-17, 31],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + a, y + b);
          ctx.stroke();
        }
      }
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 9; i++)
        disc(
          i * 34 - 142 + (j % 2) * 17,
          j * 31 - 92,
          8,
          (i + j) % 3 ? ivory : bright,
        );
  } else if (number === "1032") {
    ctx.rotate(-0.18);
    for (let i = 0; i < 9; i++) {
      const h = 33 + ((i * i * 3 + 18 * i) % 171);
      slab(i * 31 - 133, 94 - h, 21, h, i % 3 === 2 ? bright : accent);
      disc(i * 31 - 122, 80 - h, 6, ivory);
    }
  } else if (number === "1037") {
    for (let i = 0; i < 28; i++) {
      const angle = i * 2.398,
        r = 24 * Math.sqrt(i),
        x = r * Math.cos(angle),
        y = r * Math.sin(angle);
      disc(x, y, 23, i % 3 ? bright : accent);
      disc(x, y, 20, ink);
      disc(x + 4, y - 3, 11, i % 3 ? accent : ivory);
    }
  } else if (number === "1042") {
    for (let i = 0; i < 54; i++) {
      const a = (i * Math.PI) / 27;
      const x = 96 * Math.sin(a) ** 3,
        y =
          -6 *
          (13 * Math.cos(a) -
            5 * Math.cos(2 * a) -
            2 * Math.cos(3 * a) -
            Math.cos(4 * a));
      disc(x, y, 6, i % 2 ? accent : bright);
    }
    ctx.strokeStyle = ivory;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (const [x, y] of [
      [-146, 0],
      [-46, 0],
      [-32, -22],
      [-16, 26],
      [4, -45],
      [22, 15],
      [36, 0],
      [146, 0],
    ])
      ctx.lineTo(x, y);
    ctx.stroke();
  } else {
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i % 2 === 0 ? bright : accent;
      ctx.fillRect(-13, -112, 26, 68);
    }
    disc(0, 0, 31, ivory);
  }
  ctx.restore();
  slab(19, 341, 322, 2, accent);
  type(line1, 19, 409, 54, ivory);
  type(line2, 19, 468, 54, bright);
  slab(19, 488, 322, 3, ivory);
  ctx.restore();
}

export function clubPanels(b: Build, level: number) {
  b.panel(30.11, level + 1.549, 73.315, 2.979, 1.324, Math.PI, directory, 960);
  for (const {
    number,
    art: [x, z, angle],
  } of clubs) {
    const mesh = b.panel(
      x + 0.042 * Math.sin(angle),
      level + 1.716,
      z + 0.042 * Math.cos(angle),
      0.763,
      1.081,
      angle,
      (ctx, w, h) => print(ctx, w, h, number),
      288,
    );
    mesh.userData.range = 16;
    mesh.userData.eyeMin = level - 0.54;
    mesh.userData.eyeMax = level + 4.98;
  }
}

// Viewed facing south, with the gallery to the left and the café to the right.
function directory(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.save();
  ctx.scale(width / 960, height / 427);
  ctx.fillStyle = "#132b43";
  ctx.fillRect(0, 0, 960, 427);
  ctx.fillStyle = "#fbca49";
  ctx.fillRect(37, 27, 82, 6);
  ctx.font = "bold 32px Arial";
  ctx.fillStyle = "#f4efe4";
  ctx.fillText("Science Society   /   Club rooms", 37, 71);
  ctx.font = "bold 21px Arial";
  ctx.fillText("STC    1819", 810, 69);
  for (const row of [southClubs, northClubs])
    for (const [
      column,
      {
        name,
        number,
        x,
        edge: [a, b],
      },
    ] of row.entries()) {
      const south = row === southClubs;
      const i = row.length - 1 - column,
        w = (886 - 16 * (row.length - 1)) / row.length;
      const left = 37 + i * (w + 16),
        top = south ? 95 : 269;
      ctx.fillStyle = paper[number][0];
      ctx.fillRect(left, top, w, 109);
      ctx.fillStyle = paper[number][2];
      ctx.fillRect(left, top, w, 6);
      ctx.fillStyle = "#f4efe4";
      ctx.font = "bold 23px Arial";
      ctx.fillText(number, left + 16, top + 42);
      ctx.font = "bold 38px Arial";
      ctx.fillText(name, left + 16, top + 88, w - 24);
      ctx.fillRect(
        left + (w * (b - x)) / (b - a) - 16.5,
        south ? top + 109 : top - 6,
        33,
        6,
      );
    }
  ctx.font = "bold 22px Arial";
  ctx.fillStyle = "#fbca49";
  ctx.fillText("←   East gallery", 39, 245);
  ctx.fillText("Café   →", 828, 245);
  ctx.restore();
}
