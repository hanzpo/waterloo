// The artwork is printed once on entering PAC. Dimensions of the varnished
// court are in metres. Dimensions on the signs refer to the Blender UV sheet.
const black = "#18171b",
  gold = "#edbc3b",
  white = "#f6f4ec";

function lettering(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: string,
  font = "bold 80px Arial",
) {
  g.save();
  g.fillStyle = colour;
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.translate(x, y);
  const width = g.measureText(text).width;
  g.scale(w / width, h / 57);
  g.fillText(text, 0, 28.5);
  g.restore();
}

function path(
  g: CanvasRenderingContext2D,
  d: string,
  color: string,
  width = 0,
) {
  const p = new Path2D(d);
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke(p);
  } else {
    g.fillStyle = color;
    g.fill(p);
  }
}

// A varsity shield and a swept, angular helmet drawn for the game.
export function shield(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
) {
  g.save();
  g.translate(x, y);
  g.scale(w / 100, w / 100);
  path(g, "M-47 -26 Q0 -45 47 -26 Q46 14 0 46 Q-46 14 -47 -26Z", black);
  path(g, "M-44 -24 Q0 -42 44 -24 Q43 14 0 43 Q-43 14 -44 -24Z", white);
  path(g, "M-42 -23 Q0 -40 42 -23 Q40 14 0 40 Q-40 14 -42 -23Z", gold);
  path(
    g,
    "M-37 36 Q-24 30 -27 15 C-34 -14 -5 -25 24 -9 L18 -4 Q-11 -16 -19 4 Q-23 31 -37 36Z",
    black,
  );
  path(
    g,
    "M-19 26 Q-15 20 -17 14 C-19 -3 -3 -9 10 -5 Q23 -1 23 10 L9 10 L11 13 L22 16 L26 35 L-3 24 Q-11 19 -10 6 Q-12 20 -19 26Z",
    black,
  );
  path(
    g,
    "M0 -4 Q12 -1 14 6 L10 6 Q8 0 0 -4 M-14 22 Q-9 18 -9 7 Q-7 19 -1 25Z",
    white,
  );
  lettering(g, "WATERLOO", 0, -39, 53, 5.1, black);
  g.font = "900 80px Georgia";
  g.textAlign = "center";
  g.lineJoin = "round";
  for (const [j, letter] of [..."WARRIORS"].entries()) {
    const offset = j - 3.5;
    g.save();
    g.translate(offset * 11.81, -17.6 + offset ** 2 * 0.606);
    g.rotate(offset * 0.087);
    g.scale(0.192, 0.235);
    g.strokeStyle = black;
    g.lineWidth = 16;
    g.strokeText(letter, 0, -2);
    g.strokeStyle = white;
    g.lineWidth = 9;
    g.strokeText(letter, 0, -2);
    g.fillStyle = black;
    g.fillText(letter, 0, -2);
    g.restore();
  }
  g.restore();
}

// Freehand dedication on the two maple strips outside the volleyball lines.
function dedication(g: CanvasRenderingContext2D, x: number, y: number) {
  g.save();
  g.translate(x, y);
  g.scale(0.0203, 0.0203);
  g.lineCap = "round";
  g.lineJoin = "round";
  path(
    g,
    "M41 -12 C54 -28 8 -20 -1 -2 C-14 21 27 2 28 -7 C24 -11 10 1 14 5 Q17 9 28 -4 Q21 14 43 -5 Q45 -8 41 -9 Q35 -6 39 -1 Q46 -6 48 -6 C42 10 60 5 68 -18 C70 -28 48 -10 57 6 Q62 11 74 -2",
    black,
    1.72,
  );
  path(
    g,
    "M70 -19 Q85 -27 140 -18 M101 -20 Q91 -9 88 5 M114 -6 C103 -12 92 7 105 5 C119 3 117 -10 111 -8 Q106 6 138 -7 L122 4 Q148 -2 137 14 C130 22 117 20 128 11 Q157 -6 167 -5 Q154 -3 162 4 C170 11 188 -3 181 -6 Q176 -9 171 1 Q170 11 198 0 M145 6 Q157 -20 168 -21 Q172 -19 161 -11 M165 -17 Q198 -24 203 -16",
    black,
    1.72,
  );
  path(g, "M5 12 L119 12 M144 12 L193 12", black, 0.725);
  lettering(g, "C O U R T", 94, 21, 97, 10, black, "80px Arial");
  g.restore();
}

function stripe(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  endX: number,
  endY: number,
  color: string,
  width = 0.05,
) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(endX, endY);
  g.stroke();
}

function basket(g: CanvasRenderingContext2D) {
  g.fillStyle = black;
  g.fillRect(-2.45, -14, 4.9, 5.8);
  g.strokeStyle = black;
  g.lineWidth = 0.05;
  g.beginPath();
  g.arc(0, -8.2, 1.8, 0, Math.PI);
  g.stroke();
  const t = Math.acos(6.6 / 6.75);
  g.beginPath();
  g.moveTo(6.6, -14.0);
  g.arc(0, -12.425, 6.75, t, Math.PI - t);
  g.lineTo(-6.6, -14);
  g.stroke();
  for (const side of [-1, 1]) {
    for (const [dist, width] of [
      [1.75, 0.05],
      [2.6, 0.4],
      [3.85, 0.05],
      [4.7, 0.05],
    ]) {
      g.fillRect(2.45 * side - 0.085, dist - 14, 0.17, width);
    }
  }
  g.strokeStyle = gold;
  g.beginPath();
  g.moveTo(1.3, -12.8);
  g.arc(0, -12.425, 1.3, 0, Math.PI);
  g.lineTo(-1.3, -12.8);
  g.stroke();
  lettering(g, "WATERLOO", -2.11, -14.362, 3.14, 0.412, white);
  lettering(g, "WARRIORS", 2.11, -14.362, 3.14, 0.412, white);
  shield(g, 0, -14.363, 0.739);
  g.save();
  g.rotate(-Math.PI / 2);
  lettering(g, "#GOBLACKGOGOLD", -8.068, -7.858, 6.035, 0.421, gold);
  lettering(g, "GOWARRIORSGO.CA", 7.766, -7.858, 6.46, 0.421, gold);
  dedication(g, -7.12, -5.513);
  g.restore();
}

export function floorPaint(
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  g.translate(width / 2, height / 2);
  g.scale(width / 18, height / 32);
  g.fillStyle = black;
  g.fillRect(-8.203, -14.73, 16.406, 29.46);
  g.clearRect(-7.5, -14, 15, 28);
  stripe(g, -7.5, 0, 7.5, 0, black, 0.044);
  basket(g);
  g.rotate(Math.PI);
  basket(g);
  g.strokeStyle = gold;
  g.lineWidth = 0.05;
  g.strokeRect(-4.5, -9, 9, 18);
  for (const v of [-3, 3]) {
    stripe(g, -4.5, v, 4.5, v, gold);
    for (let i = 1; i < 5; i++) {
      const x = 4.5 + i * 0.31;
      stripe(g, x - 0.17, v, x, v, gold);
      stripe(g, -x, v, -x + 0.17, v, gold);
    }
  }
  g.rotate(Math.PI / 2);
  shield(g, 0, 0, 5.531);
}

function board(g: CanvasRenderingContext2D) {
  const amber = "#ffc64e";
  lettering(g, "HOME OF THE", 232, 351, 104, 10, white);
  lettering(g, "WATERLOO WARRIORS", 232, 372, 315, 25, gold);
  shield(g, 40, 369, 49);
  shield(g, 422, 369, 49);
  for (const x of [63, 402]) {
    lettering(g, "PLYR   FLS   PTS", x, 403, 86, 8, white);
    for (const row of [0, 1, 2, 3, 4]) {
      for (const off of [-26, 0, 26]) {
        lettering(g, "88", x + off, 423 + row * 22, 15, 12, "#41262a");
      }
    }
  }
  lettering(g, "10:00", 232, 409, 101, 28, amber, "bold 80px monospace");
  lettering(g, "PERIOD", 232, 448, 49, 10, white);
  lettering(g, "1", 232, 468, 10, 18, amber);
  for (const [x, team] of [
    [148, "HOME"],
    [315, "GUEST"],
  ] satisfies [number, string][]) {
    g.fillStyle = "#eaebce";
    g.fillRect(x - 29, 397, 58, 18);
    lettering(g, "WATERLOO", x, 406, 49, 9, black);
    lettering(g, team, x, 435, 51, 12, white);
    lettering(g, "0", x, 466, 17, 30, amber, "bold 80px monospace");
    lettering(g, "FOULS   T.O.L", x, 503, 69, 9, white);
    lettering(g, "0    2", x, 526, 52, 18, "#c55242");
  }
  lettering(g, "PLAYER  FOUL", 232, 503, 70, 9, white);
  lettering(g, "SCORE          MATCH          SCORE", 229, 581, 212, 10, white);
  lettering(
    g,
    "1                  2                   3",
    229,
    606,
    170,
    12,
    "#cacbd6",
  );
}

function pennants(g: CanvasRenderingContext2D) {
  g.fillStyle = "#ca3329";
  g.fillRect(470, 338, 78, 169);
  g.fillStyle = white;
  g.fillRect(470, 380, 78, 84);
  g.save();
  g.translate(509, 422);
  g.rotate(Math.PI * 0.5);
  path(
    g,
    "M0 -33 L6 -21 L11 -25 L8 -5 L16 -13 L19 -9 L30 -12 L26 -1 L31 1 L13 16 L15 20 L1 18 L2 33 L-2 33 L-1 18 L-15 20 L-13 16 L-31 1 L-26 -1 L-30 -12 L-19 -9 L-16 -13 L-8 -5 L-11 -25 L-6 -21 Z",
    "#ca3329",
  );
  g.restore();
  shield(g, 602, 386, 67);
  lettering(g, "WE ARE", 602, 439, 52, 11, gold);
  lettering(g, "ONE", 602, 457, 44, 16, gold);
  lettering(g, "UNITED", 602, 489, 64, 13, white);
  for (const [x, title] of [
    [692.5, "ONTARIO"],
    [773.5, "NATIONAL"],
  ] satisfies [number, string][]) {
    g.fillStyle = "#e8dbc2";
    g.fillRect(x - 38, 333, 76, 160);
    lettering(g, title, x, 351, 60, 11, black, "bold 80px Georgia");
    lettering(g, "CHAMPIONS", x, 366, 65, 10, black, "bold 80px Georgia");
    shield(g, x, 393, 33);
    lettering(g, "WATERLOO", x, 421, 47, 8, black);
    g.fillStyle = black;
    g.fillRect(x - 17, 439, 34, 1.3);
    lettering(g, "W", x, 457, 18, 14, black, "bold 80px Georgia");
  }
}

// Each UV island has its own measured margin so the next sign does not
// creep into it when the GPU chooses a coarser mip level.
export function arenaGraphics(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  g.fillStyle = black;
  g.fillRect(0, 0, w, h);
  for (const [y, tall] of [
    [54, 64],
    [145, 43],
  ]) {
    lettering(g, "WATERLOO", 247, y, 391, tall, white);
    shield(g, 512, y, tall * 1.67);
    lettering(g, "WARRIORS", 777, y, 391, tall, white);
  }
  for (let i = 0; i < 8; i++) {
    lettering(g, "SECTION", 53 + i * 98, 201, 71, 10, white);
    lettering(g, String(i + 1), 53 + i * 98, 237, 29, 39, white);
  }
  for (const [i, label] of ["NORTH", "EAST", "SOUTH", "WEST"].entries()) {
    const x = 5 + 244 * i;
    shield(g, x + 26, 298, 39);
    lettering(g, label, x + 129, 298, label.length * 24, 23, gold);
  }
  board(g);
  pennants(g);
  shield(g, 535, 598, 114);
  lettering(g, "24", 883, 370, 63, 41, "#ed6840", "bold 80px monospace");
  lettering(g, "10:00", 907, 449, 116, 38, "#d94b3a", "bold 80px monospace");
  g.fillStyle = "#c4bca8";
  g.fillRect(832, 509, 139, 139);
  g.fillStyle = white;
  g.beginPath();
  g.arc(901, 577, 63, 0, 2 * Math.PI);
  g.fill();
  for (let i = 0; i < 12; i++) {
    const x = Math.sin((Math.PI * i) / 6),
      y = Math.cos((Math.PI * i) / 6);
    stripe(
      g,
      901 + x * 46,
      577 + y * 46,
      901 + x * 57,
      577 + y * 57,
      black,
      2.7,
    );
  }
  stripe(g, 901, 577, 931, 564, black, 5);
  stripe(g, 901, 577, 863, 554, black, 3.4);
  g.fillStyle = "#b33221";
  g.fillRect(835, 669, 154, 62);
  lettering(g, "EXIT", 912, 700, 113, 43, "#ffdab8");
  for (let i = 0; i < 13; i++) {
    const x = 37 + 66 * i;
    g.fillStyle = "#bfbfc0";
    g.fillRect(x - 27, 677, 55, 62);
    lettering(g, String.fromCharCode(65 + i), x, 706, 34, 42, black);
  }
}
