import { shield } from "./pac-art.ts";

// One decal sheet for the competition wall, deck, corridor signs and
// console displays. Its UV islands are assigned on the Blender meshes.
const gold = "#edc345",
  paper = "#eeeae2",
  ink = "#191b21";

export function poolArt(g: CanvasRenderingContext2D) {
  function block(
    x: number,
    y: number,
    w: number,
    h: number,
    colour: string | CanvasGradient,
  ) {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  }
  function line(
    x: number,
    y: number,
    width: number,
    size: number,
    text: string,
    colour: string,
    style = "bold",
  ) {
    g.fillStyle = colour;
    g.font = style + " " + size + "px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, x, y, width);
  }
  function disk(x: number, y: number, r: number, colour: string) {
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
  }
  // Two differently sized banners hang over the spare lane lines.
  shield(g, 121, 104, 221);
  block(252, 10, 217, 146, ink);
  line(321, 54, 123, 82, "CW", paper);
  line(361, 119, 198, 36, "SWIMMING", paper);
  g.fillStyle = "#c62b30";
  g.fill(
    new Path2D(
      "M421 24L430 41L438 36L435 54L448 47L448 54L458 56L452 68L458 72L435 85L437 91L424 89L423 101L420 101L418 89L405 91L407 85L384 72L390 68L384 56L394 54L394 47L407 54L404 36L412 41Z",
    ),
  );
  g.fillStyle = ink;
  g.fill(new Path2D("M486 12H1010L979 43L1010 73H486L516 43Z"));
  line(748, 43, 433, 32, "Home of Waterloo Swimming", gold, "italic bold");
  block(251, 184, 228, 56, ink);
  line(365, 213, 211, 40, "WATERLOO", gold);
  for (const [i, word] of ["SHALLOW", "DEEP"].entries()) {
    const x = 486 + 164 * i;
    block(x, 88, 151, 88, ink);
    line(x + 75, 113, 136, 29, word, gold);
    line(x + 75, 150, 136, 33, "AREA", gold);
  }
  block(819, 87, 193, 87, "#b8241d");
  line(915, 133, 164, 72, "EXIT", "#fff8e4");
  for (const [i, c] of [..."WARRIORS"].entries()) {
    block(490 + 40 * i, 178, 40, 58, "#f3cc29");
    line(510 + i * 40, 197, 27, 29, c, ink, "900");
  }
  block(821, 180, 178, 64, "#2b131b");
  // A fixed training split from the red clock over the deck.
  line(910, 214, 167, 59, "34:20", "#ff6a69");
  for (const [i, title] of ["WOMEN", "MEN", "LANE SCHEDULE"].entries()) {
    const x = [8, 251, 496][i],
      w = i === 2 ? 255 : 235;
    block(x, 262, w, 119, "#282728");
    line(x + w / 2, 272, w - 11, 11, title, gold);
    for (let j = 0; j < 12; j++) {
      const y = 282 + 8 * j;
      line(
        x + w / 2,
        y,
        56,
        6,
        ["FREESTYLE", "BACKSTROKE", "BUTTERFLY", "MEDLEY"][j % 4],
        gold,
      );
      for (const s of [-1, 1]) {
        const a = x + w / 2 + s * w * 0.296;
        block(a - 31, y, 49 + ((j * 11 + i * 3) % 17), 1.1, "#9d9784");
        block(a - 31, y + 2, 24 + ((j * 7 + i) % 16), 0.8, "#73716a");
      }
    }
  }
  block(766, 262, 245, 119, "#171820");
  line(889, 291, 213, 18, "WATERLOO SWIMMING", gold);
  line(889, 338, 211, 37, "LANE SWIM", paper);
  // Early CIAU championships beside the blocks, green and blue
  // provincial pennants beyond the diving tank.
  for (let i = 0; i < 10; i++) {
    const x = 8 + i * 97;
    const trim = [
      "#87352e",
      "#8c3834",
      "#983f2e",
      "#803430",
      "#00644d",
      "#124639",
      "#253c61",
      "#04593c",
      "#203358",
      "#3f4451",
    ][i];
    block(x, 394, 90, 131, trim);
    block(x + 4, 398, 82, 124, paper);
    block(x + 7, 401, 76, 118, trim);
    block(x + 9, 403, 72, 112, paper);
    line(x + 45, 424, 57, 19, i < 4 ? "CIAU" : "OUA", trim, "italic bold");
    if (i < 4)
      line(
        x + 45,
        445,
        58,
        11,
        ["1975–76", "1976–77", "1978–79", "1977–78"][i],
        trim,
      );
    line(x + 45, 464, 62, 10, "SWIMMING", ink);
    line(x + 45, 480, 62, 10, "& DIVING", ink);
    line(x + 45, 496, 62, 9, "CHAMPIONS", trim);
  }
  // PAC 2021. Original monitor artwork follows the palettes visible
  // in the opening photographs.
  block(8, 540, 180, 98, ink);
  shield(g, 98, 575, 68);
  line(98, 619, 169, 14, "GAMING LOUNGE", paper);
  for (const [i, colour] of ["#f19858", "#3cb6f9", "#e75fee"].entries()) {
    const x = 195 + 187 * i;
    const sky = g.createLinearGradient(x, 540, x, 625);
    sky.addColorStop(0, ["#313454", "#173551", "#49206b"][i]);
    sky.addColorStop(1, colour);
    block(x, 540, 180, 98, sky);
    disk(x + 96 - 23 * i, 594, 18, "#f5e7d2");
    g.save();
    g.translate(x, 540);
    g.fillStyle = ["#7b5447", "#1d4a79", "#602663"][i];
    g.fill(new Path2D("M0 34L33 59L60 36L81 69L124 51L146 32L180 62V98H0Z"));
    g.fillStyle = "#151626";
    g.fill(new Path2D("M0 63L40 76L66 61L100 84L153 56L180 77V98H0Z"));
    g.restore();
  }
  block(761, 540, 252, 125, paper);
  line(886, 563, 232, 17, "SWIM PRACTICE", "#273451");
  for (let i = 0; i < 4; i++) {
    block(771, 579 + 19 * i, 229, 1, "#7489ad");
    line(797, 589 + 19 * i, 43, 12, ["100", "200", "400", "800"][i], "#244979");
    block(829, 588 + 19 * i, 127 + i * 11, 1.5, "#2e4876");
  }
  // Blade and wall signs use the same contrast scheme as PAC East.
  for (const [i, title] of [
    "2021  ESPORTS",
    "2022  STUDIO 3",
    "2024  STUDIO 4",
    "POOL GALLERY",
  ].entries()) {
    const x = [8, 246, 486, 761][i],
      w = i === 3 ? 246 : 227;
    block(x, 655, w, 82, ink);
    line(x + w * 0.5, 691, w - 18, 25, title, paper);
    block(x + 4, 727, w - 8, 6, gold);
  }
  for (const [i, title] of [
    "PAC POOL",
    "1066  POOL",
    "CHANGEROOMS",
  ].entries()) {
    const x = [8, 245, 717][i],
      w = i === 2 ? 289 : 223;
    block(x, 747, w, 81, ink);
    line(x + w / 2, 790, w - 16, 35, title, gold);
  }
  block(8, 842, 222, 74, ink);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 15; j++)
      block(
        12 + j * 14.3,
        846 + i * 13.3,
        12,
        11,
        ["#755ab3", "#8f4060", "#7d8057", "#388977", "#38578a"][
          Math.floor(j / 3)
        ],
      );
  block(256, 842, 77, 165, "#14151a");
  for (let i = 0; i < 3; i++) {
    disk(295, 871 + i * 52, 22, ["#bb4380", "#4d97d5", "#39859b"][i]);
    disk(295, 871 + i * 52, 16, "#1b1b1c");
  }
  // Black numbers beside each starting position are printed onto
  // the mosaic with no backing plate.
  for (let lane = 0; lane < 6; lane++)
    line(367 + lane * 42, 862, 33, 36, String(lane + 1), ink);
  block(508, 944, 21, 25, "#fff");
  disk(942, 944, 59, paper);
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    disk(942 + Math.cos(angle) * 49, 944 + Math.sin(angle) * 49, 2.8, ink);
  }
  block(940, 903, 5, 42, "#c34c3e");
  block(942, 942, 34, 4, ink);
  disk(942, 944, 5, ink);
}

// Grey patterned broadloom with narrow dashes of yellow between
// the workstations. Each repeat covers four strips of carpet tile.
export function loungeCarpet(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  g.fillStyle = "#afaea6";
  g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 3) {
    g.fillStyle = ["#535256", "#b5b3ab", "#a0a29b", "#666461", "#8b8b7e"][
      (x * 11) % 5
    ];
    g.fillRect(x, 0, 2, h);
    if (x % 9 !== 0) continue;
    for (let y = (x * 43) % 19; y < h; y += 27) {
      g.fillStyle = x % 45 === 0 ? "#f1c977" : "#393a39";
      g.fillRect(x, y, 2, 18);
    }
  }
}
