import { text } from "./cif-sports.ts";

const paper = "#f3f1e8",
  ink = "#24252a",
  gold = "#f8be32",
  darkwood = "#554036",
  turquoise = "#517771";

function rect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function disk(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fill();
}

function path(g: CanvasRenderingContext2D, d: string, color: string) {
  g.fillStyle = color;
  g.fill(new Path2D(d));
}

function eye(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  path(
    g,
    "M -44 0 Q -4 -55 44 0 Q 4 55 -44 0 Z M -32 0 Q -1 37 32 0 Q 2 -37 -32 0 Z",
    color,
  );
  disk(g, 0, 0, 13, color);
  g.restore();
}

function crest(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  path(g, "M -33 -35 L 33 -35 L 33 1 Q 29 23 0 38 Q -29 23 -33 1 Z", gold);
  path(g, "M -33 -3 L 0 -20 L 33 -3 L 33 6 L 0 -10 L -33 6 Z", ink);
  for (const [x, y] of [
    [-18, -23],
    [18, -23],
    [0, 12],
  ]) {
    g.save();
    g.translate(x, y);
    path(
      g,
      "M -7 -4 L 1 -3 L -1 -8 L 5 -2 L 2 2 L 7 4 L 4 8 L 1 5 L -4 6 L -7 3 L -2 2 L -4 0 Z",
      "#ae3825",
    );
    g.restore();
  }
  g.restore();
}

function chart(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  rect(g, x - w / 2, y, w, h, paper);
  for (const [i, row] of [
    "E",
    "F P",
    "T O Z",
    "L P E D",
    "P E C F D",
    "E D F C Z P",
  ].entries()) {
    const size = h * [0.224, 0.141, 0.102, 0.076, 0.06, 0.052][i];
    const t = y + h * [0.16, 0.39, 0.569, 0.698, 0.808, 0.91][i];
    text(
      g,
      row,
      x,
      t,
      w * [0.278, 0.482, 0.678, 0.744, 0.808, 0.891][i],
      size,
      ink,
    );
  }
}

function spectacles(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  g.lineWidth = r * 0.108;
  g.strokeStyle = color;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(x + s * 1.163 * r, y, r, 0, Math.PI * 2);
    g.stroke();
  }
  rect(g, x - 0.172 * r, y - 0.087 * r, r * 0.344, r * 0.127, color);
}

function bindery(g: CanvasRenderingContext2D) {
  const colours = [
    "#74513d",
    "#556169",
    "#745148",
    "#bd9767",
    "#314756",
    "#536451",
    "#e1d0a4",
  ];
  for (let row = 0; row < 5; row++) {
    const y = 60 * row;
    let x = 0;
    for (let i = 0; x < 400; i++) {
      const w = 5 + ((i * 47 + row * 31) % 10);
      const h = 37 + ((i * 23 + row * 11) % 19);
      rect(g, x + 1, y + 58 - h, w - 1, h, colours[(i * 5 + row) % 7]);
      rect(g, x + 2, y + 62 - h, w - 3, 2, "#ccbf9c");
      rect(g, x + 2, y + 46, w - 3, 7, paper);
      rect(g, x + 2, y + 49, w - 3, 1, "#756652");
      x += w;
    }
    rect(g, 0, y + 58, 400, 2, "#c09e7b");
  }
}

function history(g: CanvasRenderingContext2D) {
  rect(g, 6, 7, 288, 186, "#e7e3d6");
  for (let j = 0; j < 3; j++) {
    rect(g, 12 + j * 95, 11, 86, 178, "#fbf9f1");
    text(g, "WATERLOO", 55 + j * 95, 22, 67, 8, ink);
    for (let k = 0; k < 48; k++) {
      const x = 21 + 95 * j + (k % 6) * 13.6,
        y = 42 + 18.4 * Math.floor(k / 6);
      const shade = 67 + ((19 * k + 13 * j) % 90);
      rect(g, x - 5.5, y - 9, 11, 14, "#ccc8bd");
      disk(g, x, y - 3.7, 4.2, "#4e4b45");
      disk(
        g,
        x,
        y - 2.8,
        3.34,
        "rgb(" + shade + "," + shade + "," + shade + ")",
      );
      rect(g, x - 4.7, y + 1, 9.4, 4, "#57554f");
      rect(g, x - 3, y + 7, 6, 1, ink);
    }
  }
}

function doubleDoor(
  g: CanvasRenderingContext2D,
  glazed: boolean,
  single = false,
) {
  const n = single ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const x = i * 100;
    rect(g, x + 5, 6, 90, 191, glazed ? "#52646b" : "#aaa69b");
    rect(g, x + 10, 10, 80, glazed ? 80 : 62, glazed ? "#30464f" : "#53616a");
    if (glazed) rect(g, x + 10, 98, 80, 72, "#435359");
    rect(g, x + 9, 91, 82, 6, glazed ? "#d6d7cc" : "#73736c");
    rect(g, x + 10, 170, 80, 23, "#b2b4ad");
    rect(g, x + (i ? 9 : 84), 78, 5, 42, "#dfe2dc");
    if (!i) {
      rect(g, x + 32, 45, 30, 30, paper);
      rect(g, x + 32, 45, 30, 6, gold);
      for (let j = 0; j < 4; j++)
        rect(g, x + 36, 56 + j * 4, 22 - j * 2, 1, ink);
    }
  }
}

// One registration covers the inscription panels, illuminated lettering,
// notices, books and cases. All of them are part of the wall or cabinet UVs.
export function optSheet(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 1600, h / 1600);
  const cell = (
    x: number,
    y: number,
    w: number,
    h: number,
    bg: string,
    draw: (a: number, b: number) => void,
  ) => {
    g.save();
    g.translate(x * 100, y * 100);
    g.beginPath();
    g.rect(0, 0, w * 100, h * 100);
    g.clip();
    rect(g, 0, 0, w * 100, h * 100, bg);
    draw(w * 100, h * 100);
    g.restore();
  };
  const label = (
    x: number,
    y: number,
    w: number,
    word: string,
    secondary: string | null = null,
  ) => {
    cell(x, y, w, 1, ink, (width) => {
      rect(g, 0, 0, width, 9, gold);
      text(
        g,
        word,
        width / 2,
        secondary ? 38 : 54,
        width * 0.885,
        secondary ? 27 : 32,
        paper,
      );
      if (secondary) text(g, secondary, width / 2, 76, width * 0.74, 17, gold);
    });
  };
  label(0, 0, 7, "OPTOMETRY & VISION SCIENCE");
  label(7, 0, 6, "WATERLOO EYE INSTITUTE");
  label(13, 0, 3, "P   •   OV", "VISITOR PARKING");
  cell(0, 1, 6, 1, "#9cabad", () =>
    text(g, "Witer Learning Resource Centre", 300, 52, 563, 42, paper),
  );
  cell(6, 1, 5, 1, "#e9e6dd", () => {
    eye(g, 81, 37, 0.65, ink);
    text(g, "CANADIAN ASSOCIATION OF OPTOMETRISTS", 294, 34, 321, 13, ink);
    text(g, "S T U D E N T   C O M M O N S", 252, 72, 352, 16, ink);
  });
  cell(11, 1, 5, 1, ink, () => {
    text(g, "MUSEUM OF", 250, 28, 305, 19, gold);
    text(g, "VISION SCIENCE", 250, 63, 436, 31, paper);
  });
  // The south lantern has large optical graphics behind a black grid.
  cell(0, 2, 7, 2, "#9bb4a6", () => {
    const tint = g.createLinearGradient(0, 0, 0, 200);
    tint.addColorStop(0, "#dde5d5");
    tint.addColorStop(0.48, "#d4daca");
    tint.addColorStop(1, "#89a4a0");
    rect(g, 0, 0, 700, 200, tint);
    g.globalAlpha = 0.41;
    for (let i = 0; i < 4; i++) {
      const x = 72 + i * 182;
      disk(g, x, 119, 89, "#497577");
      for (let r = 63; r > 19; r -= 6) {
        g.lineWidth = 2.3;
        g.strokeStyle = "#c1d0b4";
        g.beginPath();
        g.arc(x, 119, r, 0, 2 * Math.PI);
        g.stroke();
      }
    }
    g.globalAlpha = 0.66;
    for (let i = 0; i < 3; i++)
      text(
        g,
        [
          "F   P   T   O   Z   E",
          "L  P  E  D  P  E  C  F  D",
          "E D F C Z P F E L O P Z",
        ][i],
        350,
        43 + i * 57,
        605,
        44 - i * 6,
        ink,
      );
  });
  cell(7, 2, 2, 2, paper, () => chart(g, 100, 7, 137, 188));
  cell(9, 2, 5, 3, "#58595b", () => {
    rect(g, 9, 10, 482, 277, "#fbfbfa");
    rect(g, 9, 10, 482, 53, "#203b47");
    text(g, "OPTOMETRY & VISION SCIENCE", 250, 36, 406, 21, paper);
    chart(g, 121, 76, 132, 197);
    text(g, "Visual optics", 323, 91, 173, 20, ink);
    for (let j = -2; j <= 2; j++) {
      g.beginPath();
      g.strokeStyle = j ? "#9b7463" : "#3a4f55";
      g.lineWidth = 2.3;
      g.moveTo(217, 182 + j * 22);
      g.lineTo(307, 182 + j * 22);
      g.lineTo(422, 182);
      g.stroke();
    }
    path(g, "M 307 112 Q 271 178 307 254 Q 337 182 307 112 Z", "#78aaafa8");
    rect(g, 413, 125, 5, 116, "#505b60");
  });
  cell(14, 2, 2, 4, ink, () => {
    rect(g, 0, 0, 200, 23, gold);
    text(g, "UNIVERSITY OF", 100, 102, 144, 11, paper);
    text(g, "WATERLOO", 100, 126, 153, 21, paper);
    crest(g, 100, 183, 1.033);
    eye(g, 100, 258, 0.716, gold);
    text(g, "WATERLOO", 100, 296, 131, 17, paper);
    text(g, "EYE INSTITUTE", 100, 318, 132, 12, paper);
    rect(g, 0, 362, 200, 5, "#66503b");
  });
  cell(0, 4, 4, 3, darkwood, () => bindery(g));
  cell(4, 4, 3, 2, darkwood, () => history(g));
  cell(7, 4, 2, 3, paper, () => chart(g, 100, 12, 165, 276));
  label(9, 5, 5, "ALUMNI HALL");
  cell(4, 6, 2, 1, "#1a844d", () => text(g, "EXIT", 100, 52, 152, 57, paper));
  label(9, 6, 5, "LECTURE THEATRE");
  label(6, 6, 1, "OPT");
  cell(0, 7, 1, 2, ink, () => doubleDoor(g, false, true));
  cell(1, 7, 2, 2, ink, () => doubleDoor(g, false));
  cell(3, 7, 2, 2, "#989a93", () => doubleDoor(g, true));
  cell(14, 7, 2, 2, "#c3c7c4", () => {
    for (let i = 0; i < 3; i++) {
      rect(g, 65 * i + 7, 20, 57, 151, ["#235e86", "#4b6d56", "#323535"][i]);
      rect(g, 65 * i + 14, 58, 43, 23, ink);
      text(
        g,
        ["RECYCLE", "ORGANICS", "WASTE"][i],
        65 * i + 35,
        113,
        49,
        11,
        paper,
      );
    }
  });
  cell(8, 8, 3, 2, "#f7efdd", () => {
    for (let j = 0; j < 2; j++)
      spectacles(g, 150, 55 + j * 91, 34, j ? ink : "#956a41");
  });
  cell(11, 8, 3, 2, turquoise, () => {
    text(g, "ALUMNI HALL", 150, 48, 224, 23, paper);
    text(g, "1968", 150, 112, 144, 53, paper);
    rect(g, 54, 158, 192, 6, gold);
  });
  label(0, 9, 5, "CORE", "OCULAR RESEARCH & EDUCATION");
  label(5, 9, 3, "OPTOMETRY");
  label(0, 10, 3, "STAIRS");
  label(3, 10, 5, "OPTOMETRY", "WEST ENTRANCE");
  label(8, 10, 4, "CLINIC");
  label(12, 10, 2, "P   •   X");
  cell(14, 10, 2, 1, paper, () => {
    disk(g, 44, 37, 24, gold);
    path(g, "M 11 75 Q 37 28 73 75 L 11 75 Z", "#63948b");
    text(g, "Bright", 127, 38, 93, 20, ink);
    text(g, "Starts", 127, 65, 98, 20, ink);
  });
  cell(10, 11, 2, 2, "#e4e2d9", () => doubleDoor(g, true));
  for (let i = 0; i < 3; i++)
    cell(5 + 3 * i, 13, 3, 2, paper, () => {
      rect(g, 0, 0, 300, 47, turquoise);
      text(
        g,
        ["SPECTACLES", "OPTICAL GLASS", "FRAME DESIGN"][i],
        150,
        26,
        236,
        16,
        paper,
      );
      spectacles(g, 150, 101, 33, i === 2 ? ink : darkwood);
      for (let k = 0; k < 4; k++)
        rect(g, 31, 151 + k * 8, 236 - 17 * k, 2, "#716758");
    });
  cell(14, 13, 2, 2, "#ebece9", () => {
    eye(g, 28, 97, 0.43, ink);
    text(g, "WATERLOO", 121, 82, 124, 29, ink);
    text(g, "EYE INSTITUTE", 121, 125, 129, 23, ink);
  });
  cell(0, 14, 5, 1, "#e8e5db", () => {
    crest(g, 67, 49, 1.01);
    text(g, "UNIVERSITY OF", 284, 29, 288, 16, ink);
    text(g, "WATERLOO", 287, 65, 314, 31, ink);
  });
  cell(10, 15, 6, 1, "#242629", () => {
    crest(g, 62, 47, 1.08);
    text(g, "SCHOOL OF OPTOMETRY", 342, 34, 440, 24, paper);
    text(g, "& VISION SCIENCE", 344, 73, 346, 22, gold);
  });
}
