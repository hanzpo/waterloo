import { shield } from "./pac-art.ts";
import { text } from "./cif-sports.ts";

const ink = "#1c1c21",
  gold = "#f6bc1d",
  paper = "#f6f4eb";

function rect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
) {
  g.fillStyle = color;
  g.fillRect(x, y, width, height);
}

export function path(g: CanvasRenderingContext2D, d: string, color: string) {
  g.fillStyle = color;
  g.fill(new Path2D(d));
}

// The large emblem is cut at the south entrance and the vertical slot of
// vision glass. The remainder of the gold panels share a continuous UV run.
export function fieldWall(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 1000, h / 407);
  rect(g, 0, 0, 1000, 407, "#dba014");
  const brown = "#56341b";
  path(
    g,
    "M209 349 C212 306 151 216 193 83 Q206 38 240 0 H609 L655 39 L605 96 Q513 17 415 34 C311 47 224 146 239 262 L253 357 Z",
    brown,
  );
  path(
    g,
    "M270 265 C241 99 391 -9 530 62 L518 83 Q470 58 436 64 Q586 82 584 222 H520 Q517 265 586 260 L612 432 H483 Q402 354 271 404 Q313 357 288 257 Q265 170 326 105 Q237 174 270 265Z",
    brown,
  );
  path(
    g,
    "M433 87 Q514 103 548 169 L513 169 Q507 117 433 87 M328 137 Q273 195 317 295 Q332 339 322 374 Q375 347 428 363 Q276 287 328 137Z",
    "#dba014",
  );
  for (let x = 0; x < 1000; x += 40.97) rect(g, x, 0, 0.68, 407, "#fbebbd50");
  for (let y = 0; y < 407; y += 74.26) rect(g, 0, y, 1000, 0.92, "#60341b4a");
  text(g, "U N I V E R S I T Y   O F", 925, 29, 101, 7.8, ink);
  text(g, "WATERLOO", 925, 46, 123, 15, ink);
  g.save();
  g.translate(925, 75);
  path(g, "M-19 -16 H19 L17 6 Q16 15 0 25 Q-16 15 -17 6Z", ink);
  path(g, "M-16 -13 H16 L15 4 Q13 14 0 22 Q-13 14 -15 4Z", "#f3cb50");
  path(g, "M-15 1 L0 -8 L15 1 V7 L0 -2 L-15 7Z", "#a72e30");
  path(g, "M-13 9 L0 0 L13 9 L11 12 L0 6 L-11 12Z", "#a72e30");
  g.restore();
}

function scoreboard(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  sport = "hockey",
) {
  const field = sport === "football",
    court = sport === "basketball";
  const middle = w / 2;
  rect(g, 0, 0, w, h, "#b7b5aa");
  rect(g, 6, 6, w - 12, h - 12, "#202226");
  rect(g, 12, 14, w - 24, h * 0.18, gold);
  text(
    g,
    field ? "W A R R I O R    F I E L D" : "WATERLOO   WARRIORS",
    middle,
    h * 0.09 + 14,
    w * 0.69,
    h * 0.102,
    ink,
  );
  for (let i = 0; i < 2; i++) {
    const x = w * (0.18 + i * 0.64);
    text(g, i ? "GUEST" : "HOME", x, h * 0.38, w * 0.192, h * 0.079, paper);
    rect(g, x - 48, h * 0.459, 96, h * 0.273, "#111215");
    text(g, "0", x, h * 0.596, 36, h * 0.206, "#ff7048", "bold 80px monospace");
    text(
      g,
      field ? (i ? "TO GO" : "DOWN") : court ? "FOULS" : "SHOTS",
      x,
      h * 0.831,
      w * 0.159,
      h * 0.063,
      paper,
    );
  }
  rect(g, middle - 86, h * 0.318, 172, h * 0.249, "#111215");
  text(
    g,
    field ? "15:00" : court ? "10:00" : "20:00",
    middle,
    h * 0.436,
    148,
    h * 0.147,
    "#fcaa5c",
    "bold 80px monospace",
  );
  text(
    g,
    field || court ? "QTR" : "PERIOD",
    middle,
    h * 0.655,
    88,
    h * 0.062,
    paper,
  );
  text(g, "1", middle, h * 0.81, 26, h * 0.152, "#ff8054");
}

function steelDoor(
  g: CanvasRenderingContext2D,
  width: number,
  paint: string,
  glazing: boolean,
) {
  const single = width === 100;
  rect(g, 0, 0, width, 200, "#48484a");
  rect(g, 6, 7, width - 12, 193, "#242629");
  for (let i = 0; i < (single ? 1 : 2); i++) {
    g.save();
    g.translate(i ? width - 8 : 8, 10);
    g.scale(i ? -1 : 1, 1);
    const w = single ? 84 : 91;
    rect(g, 0, 0, w, 189, paint);
    rect(g, 0, 167, w, 21, "#a2a2a0");
    rect(g, 4, 167, w - 8, 1, "#dddcd6");
    if (glazing) {
      rect(g, w - 37, 13, 27, 62, "#e5e1d7");
      rect(g, w - 34, 16, 21, 56, "#2f3f44");
      rect(g, w - 32, 18, 17, 29, "#596c71");
    } else {
      rect(g, w / 2 - 15, 35, 30, 14, "#3a3836");
      rect(g, w / 2 - 13, 38, 26, 2.5, paper);
      rect(g, w / 2 - 13, 43, 15, 2, gold);
    }
    for (const y of [15, 91, 153]) rect(g, 0, y, 2, 12, "#818281");
    rect(g, w - 14, 78, 9, 29, "#b5b3ad");
    rect(g, single ? w - 28 : 7, 93, single ? 20 : w - 16, 5, "#4f4b48");
    rect(g, single ? w - 28 : 7, 91, single ? 20 : w - 16, 4, "#dedede");
    g.restore();
  }
}

function cabinet(
  g: CanvasRenderingContext2D,
  title: string,
  trophies: boolean,
) {
  rect(g, 0, 0, 400, 300, "#56524b");
  rect(g, 6, 6, 388, 288, "#e2d4bc");
  rect(g, 13, 14, 374, 267, "#362c26");
  rect(g, 13, 14, 374, 59, ink);
  text(g, title, 200, 45, 299, 27, gold);
  for (let j = 0; j < 2; j++) {
    const y = 169 + 96 * j;
    rect(g, 20, y, 360, 6, "#ab9477");
    for (let i = 0; i < 5; i++) {
      const x = 57 + 71 * i;
      if (trophies && (i + j) % 3) {
        g.save();
        g.translate(x, y);
        path(
          g,
          "M-23 -65 H23 Q22 -32 4 -29 L6 -15 H-6 L-4 -29 Q-22 -32 -23 -65Z",
          "#e3b959",
        );
        rect(g, -13, -61, 5, 14, paper);
        rect(g, -19, -15, 38, 14, "#877258");
        rect(g, -11, -11, 22, 7, "#e3d2a1");
        g.restore();
      } else {
        rect(g, x - 24, y - 77, 48, 67, gold);
        rect(g, x - 21, y - 74, 42, 61, "#242324");
        shield(g, x, y - 54, 30);
        for (let q = 0; q < 3; q++)
          rect(g, x - 13, y - 33 + q * 5, 26, 2, "#d1c1a6");
      }
    }
  }
  path(g, "M188 74 H316 L208 280 H80Z", "#cadbde1f");
  rect(g, 198, 73, 4, 207, "#998875");
}

// Two-tone game-day vinyl for the north and east window bays.
function athlete(g: CanvasRenderingContext2D, basketball: boolean) {
  const light = "#e5dbc7",
    shadow = "#756552";
  rect(g, 0, 0, 150, 200, "#282725");
  path(g, "M0 28H98L52 166H0Z", gold);
  path(g, "M112 27H151V168H66Z", "#403f3a");
  for (let y = 36; y < 151; y += 10) rect(g, 0, y, 147, 2, "#0d100e50");
  for (let x = -7; x < 172; x += 9)
    path(g, `M${x} 167 l16 -32 h2 l-16 32 Z`, "#ffe39250");
  if (basketball) {
    // Jump shot, with the ball and wrist extending into the title.
    path(
      g,
      "M46 186 L54 131 L42 105 L63 82 L57 67 L90 66 L86 75 L108 84 L116 125 L99 157 L108 183Z",
      ink,
    );
    path(
      g,
      "M62 85 L48 104 L29 80 L38 62 L62 41 L71 39 L58 52 L46 74 L57 76 Z M83 82 L95 54 L85 35 L73 29 L76 24 L94 28 L113 59 L110 84 L99 99Z",
      light,
    );
    path(
      g,
      "M52 102 L32 81 L46 85 L51 79 L60 82 Z M102 82 L99 54 L91 36 L109 59 L109 82Z",
      shadow,
    );
    path(g, "M60 76 L57 57 Q67 40 87 54 L87 70 L79 83 L67 81Z", shadow);
    path(
      g,
      "M58 66 Q48 48 68 46 Q89 44 89 57 L70 54 L66 63 L62 60 L65 69Z M67 70 L71 72 L85 68 L79 81 L70 79Z",
      ink,
    );
    path(g, "M76 57L84 59L83 67L79 65Z M65 75L71 81L66 92L63 88Z", light);
    path(
      g,
      "M55 86 L66 80 L76 94 L87 80 L99 82 Q92 99 109 110 L96 124 L103 162 L56 161 L60 112Z",
      ink,
    );
    path(
      g,
      "M57 87 L52 111 L59 115 L64 137 L72 145 L61 146 L51 113 L52 95 Z M65 82 L76 93 L88 82 L89 86 L76 98 L65 88 Z M101 83 L98 102 L107 108 L107 111 L95 103 L97 81Z",
      gold,
    );
    text(g, "WATERLOO", 80, 108, 39, 6, light);
    text(g, "12", 80, 127, 22, 23, gold);
    g.beginPath();
    g.arc(73, 26, 15, 0, Math.PI * 2);
    g.fillStyle = "#da9235";
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 1.8;
    g.stroke();
    g.stroke(
      new Path2D(
        "M63 15L83 37 M62 36 L84 16 M58 22Q71 28 69 40 M76 12Q77 24 87 23",
      ),
    );
  } else {
    // Skater in profile, following the taped blade.
    path(
      g,
      "M-7 182 L40 113 L71 100 L85 116 L84 127 L63 126 L50 174 Z M24 162 L82 127 L109 170 Z",
      ink,
    );
    path(
      g,
      "M20 161 L37 124 L70 113 L80 120 L48 130 L32 157Z M54 145L66 138L92 159H79Z",
      shadow,
    );
    path(
      g,
      "M19 117 L41 76 L69 60 L91 62 L124 101 L109 115 L86 91 L72 120 L30 111 L33 96Z",
      light,
    );
    path(
      g,
      "M31 102 L70 112 L89 83 L94 91 L72 124 L25 115Z M74 73 L94 62 L102 73 L87 79Z M36 83 L44 74 L68 78 L62 90 L49 87Z",
      ink,
    );
    path(
      g,
      "M26 107 L71 117 L88 94 L84 107 L72 122 L24 112Z M49 83 L65 86 L62 92 L47 88Z",
      gold,
    );
    path(g, "M77 55 L96 43 L108 50 L106 65 L96 75 L83 68Z", shadow);
    path(
      g,
      "M74 57Q67 35 92 34Q112 34 112 51L95 49L87 65L81 61L77 62Z M89 69 L107 65 L99 72Z",
      ink,
    );
    path(
      g,
      "M78 43 L94 37 L104 43 L92 41Z M82 50 L88 48 L86 56 L82 54Z M93 53 L108 54 L105 60 L93 58Z",
      light,
    );
    path(g, "M36 83 L53 88 L61 112 L85 125 L73 140 L42 124 L34 117Z", light);
    path(
      g,
      "M33 99 L57 95 L59 104 L32 108 Z M48 130 L57 111 L70 116 L61 136Z M103 107 L112 93 L124 102 L120 117Z",
      ink,
    );
    path(
      g,
      "M47 125 L54 111 L59 112 L52 129Z M103 102 L112 91 L115 95 L106 107Z",
      gold,
    );
    path(g, "M45 148 L152 86 L152 91 L46 153Z", light);
    path(
      g,
      "M59 133 L72 116 L90 126 L84 141 L74 146Z M103 114 L116 99 L130 108 L126 121 L115 124Z",
      ink,
    );
    path(
      g,
      "M69 124 L83 131 L81 135 L66 127Z M116 104 L128 111 L126 115 L113 107Z",
      gold,
    );
    text(g, "W", 76, 90, 15, 13, ink);
  }
  rect(g, 0, 156, 150, 44, ink);
  text(g, basketball ? "BASKETBALL" : "HOCKEY", 75, 171, 118, 15, gold);
  text(g, "WATERLOO   WARRIORS", 75, 187, 113, 6.6, paper);
  if (basketball) {
    text(g, "GO", 33, 16, 37, 12, paper);
    text(g, "GOLD", 115, 16, 47, 12, paper);
  } else text(g, "GO  BLACK", 75, 16, 124, 12, paper);
}

// One sheet for the masonry recesses, arena boards and fixed doors. The
// Blender meshes use a 16 by 16 layout and a four-pixel bleed at each edge.
export function lettering(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 1600, h / 1600);
  rect(g, 0, 0, 1600, 1600, ink);
  function tile(
    x: number,
    y: number,
    u: number,
    v: number,
    color: string,
    draw: (a: number, b: number) => void,
  ) {
    g.save();
    g.translate(100 * x, 100 * y);
    g.beginPath();
    g.rect(0, 0, u * 100, v * 100);
    g.clip();
    rect(g, 0, 0, u * 100, v * 100, color);
    draw(100 * u, 100 * v);
    g.restore();
  }
  function label(x: number, y: number, u: number, word: string, light = false) {
    tile(x, y, u, 1, light ? gold : ink, (span) => {
      rect(g, 7, 85, span - 14, 7, light ? ink : gold);
      text(g, word, span / 2, 46, span * 0.83, 40, light ? ink : paper);
    });
  }
  label(0, 0, 7, "COLUMBIA   ICEFIELD");
  label(7, 0, 5, "ICEFIELD  ARENA", true);
  label(12, 0, 4, "WARRIORS  FUEL");
  label(0, 1, 6, "FIELD  HOUSE");
  label(6, 1, 5, "CIF   •   GYMS");
  label(11, 1, 5, "FITNESS  CENTRE", true);
  tile(0, 2, 4, 4, paper, () => shield(g, 200, 200, 348));
  tile(4, 2, 5, 3, ink, (w, h) => scoreboard(g, w, h));
  tile(9, 2, 3, 2, ink, () => {
    rect(g, 9, 9, 282, 182, "#302e2b");
    rect(g, 19, 24, 262, 116, "#131315");
    text(g, "12:00", 150, 85, 227, 72, "#fe6239", "bold 80px monospace");
    text(g, "WATERLOO", 150, 165, 162, 19, paper);
  });
  tile(12, 2, 4, 2, ink, () => {
    g.scale(0.8, 1);
    scoreboard(g, 500, 200, "basketball");
  });
  label(4, 5, 4, "WATERLOO    WARRIORS");
  label(9, 4, 7, "GO   BLACK      GO   GOLD", true);
  tile(8, 5, 2, 1, "#287755", () => text(g, "EXIT", 100, 50, 145, 53, paper));
  label(10, 5, 6, "ARENA    /    SEATING");
  for (let i = 0; i < 2; i++)
    tile(i * 2, 6, 2, 3, i ? ink : gold, () => {
      const contrast = i ? gold : ink;
      path(
        g,
        "M0 40 L200 125 V210 L0 124Z M0 151 L200 229 V273 L0 193Z",
        contrast,
      );
      rect(g, 0, 135, 200, 59, "#333337");
      text(g, "WATERLOO", 100, 27, 166, 20, contrast);
      shield(g, 100, 111, 135);
      text(g, i ? "GO GOLD" : "GO BLACK", 100, 216, 165, 30, paper);
      rect(g, 0, 249, 200, 51, ink);
      text(g, "W A R R I O R S", 100, 273, 158, 15, paper);
    });
  tile(4, 6, 4, 3, ink, () => cabinet(g, "COLUMBIA   ICEFIELD", true));
  tile(12, 6, 4, 3, ink, () => cabinet(g, "WALL  OF  HONOUR", false));
  tile(8, 6, 2, 3, "#655848", () => {
    rect(g, 7, 7, 186, 286, ink);
    path(
      g,
      "M11 84 L66 39 H134 L189 84 L183 201 L147 178 L143 244 H57 L53 178 L17 201Z",
      paper,
    );
    rect(g, 53, 203, 94, 28, gold);
    rect(g, 53, 209, 94, 14, ink);
    shield(g, 100, 124, 98);
    text(g, "HOCKEY", 100, 267, 109, 16, gold);
  });
  tile(10, 6, 2, 3, ink, () => {
    shield(g, 100, 96, 168);
    text(g, "WATERLOO", 100, 208, 174, 29, paper);
    text(g, "WARRIORS", 100, 248, 177, 42, gold);
  });
  tile(0, 9, 1, 2, ink, () => steelDoor(g, 100, "#75614e", true));
  tile(1, 9, 2, 2, ink, () => steelDoor(g, 200, "#6d7271", true));
  tile(3, 9, 1, 2, ink, () => steelDoor(g, 100, "#dddcd5", false));
  tile(4, 9, 2, 2, ink, () => steelDoor(g, 200, "#c8c8be", false));
  tile(6, 9, 2, 1, "#131719", () => {
    rect(g, 8, 8, 184, 84, "#26464d");
    for (let i = 0; i < 6; i++)
      rect(g, 18, 18 + i * 11, 75 + i * 11, 5, "#c4d4da");
  });
  for (let i = 0; i < 3; i++) label(8 + i * 2, 9, 2, "GYM " + (i + 1), true);
  tile(14, 9, 2, 1, "#121319", () => shield(g, 100, 65, 69));
  tile(6, 10, 1, 1, ink, () => {
    rect(g, 6, 7, 88, 13, gold);
    text(g, "CIF", 50, 35, 65, 17, paper);
    text(g, "COLUMBIA", 50, 63, 69, 6, paper);
    text(g, "ICEFIELD", 50, 75, 67, 6, paper);
  });
  for (let i = 0; i < 2; i++) {
    tile(7 + i, 10, 1, 1, i ? "#226598" : "#323135", () => {
      rect(g, 8, 10, 84, 8, paper);
      text(g, i ? "RECYCLE" : "WASTE", 50, 39, 76, 14, paper);
      for (let j = 0; j < 3; j++) {
        rect(g, 13 + 27 * j, 59 - 6 * (j % 2), 15, 24 + 6 * (j % 2), paper);
      }
    });
  }
  label(9, 10, 3, "CHANGE");
  tile(12, 10, 4, 1, ink, () => {
    shield(g, 49, 51, 69);
    text(g, "WARRIORS   FUEL", 232, 28, 248, 24, gold);
    text(g, "PROTEIN SMOOTHIE     /     BERRY SHAKE", 232, 59, 279, 15, paper);
    rect(g, 94, 81, 287, 4, gold);
  });
  for (const i of [0, 5])
    tile(i, 11, 1, 2, i === 5 ? gold : ink, () => {
      const color = i === 5 ? ink : gold;
      rect(g, 7, 6, 86, 4, color);
      text(g, "WATERLOO", 50, 32, 82, 12, color);
      shield(g, 50, 85, 84);
      text(g, i === 5 ? "CHAMPIONS" : "HOCKEY", 50, 145, 81, 14, color);
      rect(g, 8, 165, 84, 3, color);
      rect(g, 8, 173, 84, 3, color);
    });
  tile(1, 11, 1.5, 2, ink, () => athlete(g, false));
  tile(2.5, 11, 1.5, 2, ink, () => athlete(g, true));
  tile(4, 11, 1, 2, paper, () => {
    rect(g, 9, 13, 82, 52, ink);
    rect(g, 9, 64, 82, 9, gold);
    text(g, "CIF", 50, 40, 46, 24, paper);
    text(g, "GAME DAY", 50, 99, 79, 17, ink);
    text(g, "CHECK-IN", 50, 128, 72, 17, ink);
    g.save();
    g.translate(50, 164);
    g.scale(1, 1.64);
    shield(g, 0, 0, 30);
    g.restore();
  });
  tile(6, 11, 2, 2, "#326e9e", () => {
    path(
      g,
      "M57 58 A16 16 0 1 0 89 58 A16 16 0 1 0 57 58 M67 74 L73 125 H118 L139 165 L164 155 L159 144 L147 148 L127 111 H86 L84 100 H119 V88 H83 L82 74Z",
      paper,
    );
    g.strokeStyle = paper;
    g.lineWidth = 12;
    g.beginPath();
    g.arc(78, 132, 41, 0.24, 4.18);
    g.stroke();
  });
  tile(8, 11, 1, 2, paper, () => {
    rect(g, 7, 7, 86, 186, "#aca39c");
    rect(g, 10, 10, 80, 180, paper);
    text(g, "P", 50, 60, 31, 42, ink);
    g.beginPath();
    g.arc(50, 60, 31, 0, Math.PI * 2);
    g.moveTo(28, 38);
    g.lineTo(72, 82);
    g.strokeStyle = "#bd2731";
    g.lineWidth = 7;
    g.stroke();
    text(g, "NO", 50, 117, 42, 17, ink);
    text(g, "PARKING", 50, 139, 71, 14, ink);
    path(
      g,
      "M16 172 L28 161 V167 H72 V161 L84 172 L72 182 V176 H28 V182Z",
      ink,
    );
  });
  tile(9, 11, 2, 3, ink, () => {
    rect(g, 7, 7, 186, 91, gold);
    text(g, "CIF", 100, 52, 124, 54, ink);
    path(g, "M47 157 L100 111 L153 157 H122 V190 H78 V157Z", paper);
    text(g, "ICEFIELD", 100, 224, 145, 22, paper);
    text(g, "ARENA", 100, 259, 125, 22, gold);
    rect(g, 8, 281, 184, 6, gold);
  });
  tile(11, 11, 5, 2, ink, (w, h) => scoreboard(g, w, h, "football"));
  tile(0, 13, 4, 1, ink, () => {
    text(g, "WATERLOO", 94, 50, 148, 27, paper);
    shield(g, 200, 50, 55);
    text(g, "WARRIORS", 305, 50, 146, 27, paper);
  });
  for (const [x, u, n] of [
    [4, 3, 14],
    [7, 2, 6],
  ])
    tile(x, 13, u, u, "#484949", (w, h) => {
      for (let y = 8; y < h - 10; y += n) {
        rect(g, 8, y, w - 16, n * 0.842, n === 14 ? "#a59e92" : "#736f69");
        rect(g, 8, y, w - 16, n * 0.228, "#c6c2b4");
      }
    });
  tile(11, 13, 2, 1, ink, () => {
    rect(g, 9, 9, 79, 81, gold);
    text(g, "P", 48, 52, 43, 57, ink);
    text(g, "LOT", 143, 20, 61, 17, paper);
    text(g, "W", 143, 62, 79, 47, gold);
  });
  label(13, 13, 3, "P   •   LOT X", true);
  label(0, 14, 4, "WARRIOR  FIELD");
  tile(13, 14, 3, 1, ink, () => {
    rect(g, 0, 88, 300, 12, gold);
    g.scale(1.72, 1);
    shield(g, 87, 32, 48);
    text(g, "ICEFIELD  ARENA", 87, 71, 147, 14, paper);
  });
  tile(9, 14, 4, 2, "#bd2731", () => {
    rect(g, 100, 0, 200, 200, paper);
    path(
      g,
      "M200 16 L216 49 L236 39 L226 98 L257 73 L259 86 L282 87 L275 111 L286 116 L239 151 L245 166 L204 161 L205 186 H195 L196 161 L155 166 L161 151 L114 116 L125 111 L118 87 H141 L143 73 L174 98 L164 39 L184 49Z",
      "#bd2731",
    );
  });
  for (const [x, span, word] of [
    [0, 4, "WATERLOO"],
    [7, 2, "CIF"],
    [13, 3, "WARRIORS"],
  ] satisfies [number, number, string][])
    tile(x, 15, span, 1, x ? paper : gold, (w) => {
      text(g, word, w * 0.59, 49, w * 0.673, 43, ink);
      shield(g, w * 0.135, 50, w * 0.222);
    });
}
