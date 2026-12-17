import { canvas } from "./build.ts";
import { paint, type Brush } from "./lester-paint.ts";

// Addresses are part of the painted transom or the door itself.
// Spare cells share the delivery-door and roll-up grille artwork.
// prettier-ignore
const names = [
 "321", "308", "295A", "295B", "280", "", "", "277",
 "273", "267", "265", "", "259", "257", "", "251",
 "245", "", "341", "333", "325B", "325A", "342", "338",
 "334", "330", "326", "322", "318", "264", "262", "260",
 "350", "114", "", "", "", "", "", "",
 "", "", "", "", "", "", "", "",
];

// Names and colours follow the photographed storefronts.
// A sign is a UV region of the fascia, including on angled corner returns.
// prettier-ignore
const legends = [
 ["308","","#dedcd3","#272829"],
 ["280","","#adafae","#1d1e1f"],
 ["茶 言","ＴＥＡ ＴＡＬＫ","#201d20","#eee7db"],
 ["洗 脸 猫","FACE-WASH CAT","#f0d37a","#382d28"],
 ["QR VAPE","","#171a1c","#b8ef64"],
 ["领尚发艺","FASHION SALON","#ece6dc","#af3936"],
 ["NICE HAIRCUT","B A R B E R   S H O P","#141416","#d8c992"],
 ["HAPPY LEAF","CANNABIS","#d7d4c9","#212424"],
 ["LESTER MEDICAL","AND EDUCATIONAL CENTRE","#25272b","#a7cd57"],
 ["KABOB PLACE","P E R S I A N   C U I S I N E","#181719","#f5ede1"],
 ["TOP CHICKEN","KOREAN FRIED CHICKEN","#1c2025","#efce96"],
 ["LooBapBap","—  T A S T Y   K   F O O D  —","#211f24","#de8665"],
 ["Pearl","","#1b1b21","#66b7b5"],
 ["Naija Jollof","","#25242a","#f38644"],
 ["SKIN 101","A E S T H E T I C  C L I N I C","#e8e4db","#302e2c"],
 ["现 在 茶","NOW TEA","#171919","#f2efe7"],
 ["SAGE","P L A T I N U M   I I","#ded8c4","#25262a"],
 ["Manna’s Food Express Inc.","","#f1eee3","#983039"],
 ["MILK TEA","FRUIT TEA    •    TOPPINGS","#30615e","#f5efdd"],
 ["BAP","BIBIMBAP    •    ROLLS","#372a2a","#f8d4a4"],
 ["KABOB","RICE    •    SALADS","#442923","#f4d6ab"],
 ["CHICKEN","ORIGINAL   •   SPICY","#9f3b2b","#fff2d4"],
 ["CUTS","FADES    •    STYLING","#282329","#e4cd92"],
 ["RICE","BOWLS    •    SIDES","#dad2ad","#4c3e32"],
 ["WEVE","","#6a8886","#ece8da"],
 ["Manna’s","Super Market","#f1eee5","#963437"],
 ["321","","#2c3237","#e2dbcb"],
 ["295   B","","#282824","#e8e0cc"],
 ["295   A","","#282824","#e8e0cc"],
 ["洗 脸 猫    •    FACE-WASH CAT","","#d3aa52","#342521"],
 ["VAPE   •   ACCESSORIES","","#2a313b","#cfdd95"],
 ["THE RED BOX","","#271e21","#d45553"],
];

// Window prints occupy bounded regions of each pane. The back of each
// print is visible from the restaurant, as it is on the street.
function poster({ g, rect }: Brush, i: number) {
  const disc = (x: number, y: number, r: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
  };
  const sheet =
    ["#e5d9c9", "#dbc7b0", "#252325", "#27282a", "#222126"][i - 43] ??
    (i === 34 ? "#773424" : i === 35 ? "#194449" : "#75313b");
  rect(0, 0, 192, 192, sheet);
  if (i === 43 || i === 44) {
    for (let j = 0; j < 2; j++) {
      const cx = 49 + j * 86,
        y = 39 + (j ? -4 : 15);
      const colour = ["#b46e4d", "#6c9862", "#cc6477", "#d68f32"][
        (i - 43) * 2 + j
      ];
      rect(cx + 6, y - 26, 7, 59, "#312226");
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(cx - 31, y);
      g.lineTo(cx + 31, y);
      g.lineTo(cx + 24, 138);
      g.lineTo(cx - 24, 138);
      g.fill();
      for (let k = 0; k < 8; k++)
        disc(
          cx - 14 + 9 * (k % 4),
          132 - Math.floor(k / 4) * 9,
          3.5,
          "#302325",
        );
      rect(cx - 34, y - 3, 68, 9, "#34272a");
      disc(cx, 89, 17, "#f6efd2");
      g.fillStyle = "#422c2b";
      g.font = "bold 24px serif";
      g.fillText("茶", cx, 99);
    }
    rect(0, 146, 192, 46, "#73bbb3");
  } else {
    const dish =
      i === 45
        ? "#ebd58d"
        : i === 46
          ? "#c37835"
          : i === 35
            ? "#f6e1cc"
            : "#9e4a42";
    disc(96, 75, 67, "#ae915f");
    disc(96, 75, 62, "#ede0ce");
    disc(96, 75, 55, "#a46a48");
    for (let k = 0; k < 26; k++) {
      const r = 12 + ((k * (i * 2 + 1)) % 34);
      disc(
        96 + Math.cos(k * 4.6) * r,
        74 + Math.sin(k * 4.6) * r,
        9,
        [dish, dish, "#87975d", "#f7cb70", "#e7cba5"][k % 5],
      );
    }
  }
  g.fillStyle = "#fff4e0";
  g.font = "bold 20px Arial";
  g.fillText(
    ["MILK TEA", "FRUIT TEA", "RICE", "CHICKEN", "LooBapBap"][i - 43] ??
      (i === 34 ? "BIRYANI" : i === 35 ? "DUMPLINGS" : "CURRY"),
    96,
    176,
    172,
  );
}

// Addresses on the small transoms.
function plates({ g, rect }: Brush) {
  const plates = [
    ["343 Lester", "#353032", "#eeeae0"],
    ["325", "#c2a58c", "#4c3d33"],
    ["333", "#dbd4c4", "#585351"],
    ["350", "#bfab88", "#534130"],
  ];
  for (const [j, [title, base, ink]] of plates.entries()) {
    rect(0, j * 48, 192, 48, base);
    g.fillStyle = ink;
    g.font = j ? "bold 36px Georgia" : "bold 35px Arial";
    g.fillText(title, 96, j * 48 + 36, 174);
  }
}

// A sash is a single sealed sheet in a masonry reveal.
function sash({ rect, pane }: Brush, i: number) {
  for (let j = 0; j < 4; j++) {
    const x = (j % 2) * 96;
    const y = Math.floor(j / 2) * 96;
    const tint = i === 3 ? "#38393b" : "#e4e3dc";
    rect(x, y, 96, 96, "#343435");
    rect(x + 2, y + 2, 92, 92, tint);
    const count = i === 1 ? 1 : j === 3 ? 3 : 2;
    const width = 88 / count;
    for (let n = 0; n < count; n++) {
      const left = x + 6 + width * n;
      pane(left, y + 6, width - 4, 84, j * 3 + n + i);
      if (j !== 2) rect(left, y + (j === 1 ? 64 : 40), width - 4, 3, tint);
    }
  }
}

function garageDoor({ rect }: Brush) {
  rect(0, 0, 192, 192, "#612d28");
  for (let j = 0; j < 5; j++) {
    rect(4, 4 + 37 * j, 184, 35, "#a24738");
    rect(4, 6 + 37 * j, 184, 2, "#d77b63");
    rect(4, 34 + 37 * j, 184, 4, "#823629");
  }
  rect(84, 109, 24, 5, "#4f3935");
}

// Painted limestone squares cast into the three bays at 268.
function limestone({ g, rect }: Brush) {
  rect(0, 0, 192, 192, "#633f32");
  rect(4, 4, 184, 184, "#7a5040");
  rect(8, 8, 176, 176, "#5f4132");
  g.beginPath();
  g.rect(10, 10, 172, 172);
  g.clip();
  for (const [x, y, radius] of [
    [12, 12, 65],
    [143, 31, 56],
    [83, 97, 32],
    [153, 125, 32],
    [25, 181, 54],
    [102, 160, 23],
    [180, 190, 24],
    [61, 62, 8],
    [15, 100, 13],
    [172, 82, 8],
    [66, 134, 5],
  ]) {
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fillStyle = "#d9c9b2";
    g.fill();
    g.strokeStyle = "#89604c";
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    g.arc(x, y + 1, radius - 3, 3.6, 6);
    g.strokeStyle = "#ab9581";
    g.stroke();
  }
}

// Raised masonry letter panels.
function addresses({ g, rect }: Brush, i: number) {
  const labels =
    i === 5 ? ["271", "268", "261", "251"] : ["277", "265", "253", "259"];
  for (const [j, address] of labels.entries()) {
    const brick = i === 11 && j < 2;
    const dark = brick || (i === 5 && j === 1);
    rect(0, j * 48, 192, 48, brick ? "#954f3d" : dark ? "#514038" : "#d1c5b6");
    g.fillStyle = dark ? "#f3ecdd" : "#403531";
    g.font = "bold 39px Arial";
    g.fillText(address, 96, j * 48 + 39, 137);
  }
}

// Leasing notice in the pane immediately north of the 268 lobby.
function leasing({ g, rect }: Brush) {
  rect(0, 0, 192, 192, "#eae5d3");
  rect(0, 0, 192, 45, "#395443");
  g.fillStyle = "#f3ecdb";
  g.font = "bold 25px Arial";
  g.fillText("FOR LEASE", 96, 32);
  for (let j = 0; j < 3; j++) {
    const x = 7 + j * 60;
    rect(x, 56, 55, 48, ["#a89775", "#9e8c79", "#b5b791"][j]);
    rect(x + 8, 62, 24, 34, "#526274");
    rect(x + 11, 62, 9, 26, "#8fb4be");
    rect(x + 23, 64, 7, 23, "#98a99f");
    rect(x + 33, 88, 18, 14, "#574f47");
  }
  g.fillStyle = "#394236";
  g.font = "bold 18px Arial";
  g.fillText("268 LESTER ST", 96, 129);
  rect(8, 141, 176, 4, "#79715b");
  rect(8, 152, 167, 4, "#79715b");
  rect(8, 163, 129, 4, "#79715b");
  rect(0, 179, 192, 13, "#395443");
}

function panelledDoor({ g, rect, pane }: Brush, i: number, name: string) {
  const green = i === 13;
  const fill = green ? "#214236" : "#ece8df";
  rect(0, 0, 192, 192, "#ebe7dd");
  rect(9, 4, 174, 188, "#4e4944");
  rect(13, 7, 166, 180, fill);
  if (i !== 16) {
    for (const x of [27, 104]) {
      rect(x, 102, 61, 73, "#22181756");
      rect(x + 4, 104, 57, 70, "#e6d9c652");
      rect(x + 8, 107, 46, 63, fill);
    }
    rect(47, 20, 98, 60, green ? "#b2b2a9" : "#c3c0b9");
    if (green) pane(52, 23, 88, 54, 1, false);
    else {
      rect(51, 22, 90, 55, "#dcdad4");
      for (let k = 0; k < 16; k++) rect(52, 23 + 3.3 * k, 88, 1, "#a59d9390");
    }
    g.font = "bold 15px Arial";
    g.fillStyle = green ? "#e8dbba" : "#393630";
    g.fillText(name, 96, 97);
  } else {
    rect(39, 15, 114, 152, "#a1937d46");
    rect(42, 17, 111, 150, fill);
  }
  rect(151, 96, 10, 14, "#473d30");
  rect(146, 99, 19, 6, "#bea680");
  rect(151, 87, 10, 5, "#716551");
}

// Bench back and four wall details in the southern entrances.
function wallDetails({ g, rect }: Brush) {
  rect(0, 0, 192, 48, "#e3e7e2");
  g.fillStyle = "#172c49";
  g.font = "bold 27px Georgia";
  g.fillText("RentCorp", 114, 32, 134);
  g.beginPath();
  g.moveTo(18, 26);
  g.lineTo(33, 8);
  g.lineTo(47, 26);
  g.lineTo(38, 24);
  g.lineTo(38, 40);
  g.lineTo(27, 40);
  g.lineTo(27, 24);
  g.fill();
  rect(0, 48, 96, 48, "#eee4d5");
  g.save();
  g.scale(1.81, 1);
  g.fillStyle = "#403a34";
  g.font = "bold 19px Arial";
  for (let k = 0; k < 3; k++) g.fillText("245"[k], 12 + 14 * k, 89 - 8 * k);
  g.restore();
  rect(96, 48, 96, 48, "#eee7de");
  rect(99, 51, 90, 42, "#b34139");
  g.font = "bold 19px Arial";
  g.fillStyle = "#fff5df";
  g.fillText("F.D.C.", 144, 71, 76);
  g.font = "bold 11px Arial";
  g.fillText("KEEP CLEAR", 144, 86, 76);
  rect(0, 96, 192, 48, "#ece2cc");
  rect(4, 98, 184, 44, "#fff5e6");
  g.save();
  g.scale(1.67, 1);
  g.fillStyle = "#cc493b";
  g.font = "bold 37px Arial";
  g.fillText("EXIT", 57.5, 133, 93);
  g.restore();
  rect(0, 144, 192, 48, "#eeece8");
  rect(17, 149, 158, 38, "#44433f");
  rect(22, 150, 148, 36, "#929a94");
  rect(28, 156, 9, 27, "#753526");
  rect(23, 157, 145, 2, "#ad3f32");
  for (let k = 0; k < 10; k++) {
    rect(43 + k * 12, 161, 10, 23 - (k % 3), "#d6dad2");
    rect(49 + k * 12, 163, 4, 18, "#adb3b0");
  }
  rect(65, 151, 64, 4, "#c6bbb4");
  rect(68, 151, 56, 1, "#f8f1df");
  rect(22, 169, 148, 6, "#cce2e525");
}

// The two sectional garage colours.
function sectionalDoors({ rect }: Brush) {
  for (let j = 0; j < 2; j++) {
    rect(0, j * 96, 192, 96, j ? "#2e3d51" : "#93877c");
    for (let k = 0; k < 5; k++) {
      const y = j * 96 + 3 + k * 18;
      rect(2, y, 188, 17, j ? "#344e71" : "#e3dfd7");
      rect(3, y, 186, 2, "#ffffff2d");
      for (let n = 0; n < 4; n++) {
        rect(5 + n * 46, y + 3, 43, 10, "#100e1814");
        rect(8 + n * 46, y + 5, 37, 7, "#ffffff20");
      }
    }
  }
}

function rentalSigns({ g, rect }: Brush) {
  for (const [j, label] of ["HRS", "BK"].entries()) {
    const y = 96 * j;
    const tint = j ? "#397886" : "#248660";
    rect(0, y, 192, 96, "#efece1");
    rect(7, y + 7, 57, 51, tint);
    g.fillStyle = "#ffffff";
    g.font = "bold 27px Arial";
    g.fillText(label, 35, y + 42, 52);
    g.fillStyle = "#303d38";
    g.font = "bold 19px Arial";
    g.fillText("STUDENT", 127, y + 30, 111);
    g.fillText("HOUSING", 127, y + 51, 111);
    rect(0, y + 67, 192, 29, tint);
    g.fillStyle = "#ffffff";
    g.font = "bold 15px Arial";
    g.fillText(j ? "BK RENTS" : "HRS PROPERTY", 96, y + 87, 168);
  }
}

function houseDoor({ g, rect, pane }: Brush, i: number, name: string) {
  const finish =
    i === 33 || i === 29 || i === 31
      ? "#e5e2d8"
      : i === 30
        ? "#304869"
        : ["#665343", "#533e3a", "#665555", "#7a463d", "#d0cbbf", "#54646b"][
            i % 6
          ];
  rect(6, 4, 180, 183, "#242325");
  rect(11, 7, 170, 178, finish);
  for (const x of [24, 104]) {
    rect(x, 103, 64, 72, "#18151854");
    rect(x + 3, 105, 61, 70, "#fff1dd30");
    rect(x + 7, 110, 50, 59, finish);
  }
  if (i !== 36) {
    rect(24, 17, 144, 45, "#ede9e2");
    for (let j = 0; j < 3; j++) pane(28 + 47 * j, 20, 42, 39, i + j, false);
  }
  rect(58, 67, 76, 23, "#292b2e");
  g.font = "bold 19px Arial";
  g.fillStyle = "#ece7d1";
  g.fillText(name, 96, 85, 72);
  rect(154, 92, 18, 27, "#262627");
  rect(129, 97, 38, 5, "#aaa397");
}

function rollShutter({ rect }: Brush) {
  rect(0, 0, 192, 192, "#797a7b");
  for (let j = 0; j < 23; j++) {
    rect(0, 1 + j * 8, 192, 2, "#37393a");
    rect(0, 3 + j * 8, 192, 1, "#bfc0ba");
  }
}

const steel = (i: number) => (i === 0 || i === 8 ? "#373535" : "#c4c4bd");
function storefront({ g, rect, pane }: Brush, i: number, name: string) {
  const frame = steel(i);
  const single = i >= 40;
  const n = single ? 3 : 4;
  for (let j = 0; j < n; j++) {
    const w = 188 / n,
      x = 2 + w * j;
    rect(x, 3, w - 1, 181, "#3c3f3e");
    pane(x + 1, 5, w - 3, 35, 3 + j, false);
    pane(x + 2, 45, w - 4, 128, 7 + i * 3 + j, single && j > 0);
    rect(x + 1, 109, w - 2, 3, frame);
    rect(x + 1, 176, w - 2, 8, frame);
  }
  if (name) {
    rect(47, 4, 98, 36, "#222626d1");
    g.font = "bold 25px Arial";
    g.fillStyle = "#f5f0e5";
    g.fillText(name, 96, 31, 90);
  }
  for (const x of single ? [55] : [88, 102]) {
    rect(x - 1, 91, 5, 31, "#252526");
    rect(x, 91, 2.4, 31, "#e3e1d9");
  }
  rect(141, 71, 19, 22, "#e1ddd0");
  rect(143, 74, 15, 3, "#933a35");
  for (let j = 0; j < 3; j++) rect(143, 81 + j * 3, 14, 1, "#57514a");
  if (i === 42) {
    rect(65, 45, 123, 128, "#9daa69");
    for (let j = 0; j < 6; j++) rect(72 + j * 20, 45, 1, 128, "#8e887c");
  }
}

type Painting = (brush: Brush, i: number, name: string) => void;
// The artwork in each cell. A cell that is not here is a glazed door.
const artwork: [cells: number[], draw: Painting][] = [
  [[0], plates],
  [[1, 2, 3], sash],
  [[4], garageDoor],
  [[5, 11], addresses],
  [[6], limestone],
  [[12, 13, 16], panelledDoor],
  [[14], sectionalDoors],
  [[15], wallDetails],
  [[17], rentalSigns],
  [[34, 35, 37, 43, 44, 45, 46, 47], poster],
  [[41], leasing],
];
const doors: [cells: number[], draw: Painting][] = [
  [[9, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 36], houseDoor],
  [[38], rollShutter],
];
const find = (list: [number[], Painting][], i: number) =>
  list.find(([cells]) => cells.includes(i))?.[1];

function entry(brush: Brush, i: number, name: string) {
  const { g, rect } = brush;
  rect(0, 0, 192, 192, steel(i));
  g.textAlign = "center";
  g.fillStyle = "#f1ede0";
  const art = find(artwork, i);
  if (art) return art(brush, i, name);
  (find(doors, i) ?? storefront)(brush, i, name);
  rect(0, 186, 192, 6, "#8d8881");
}

function signboard({ g, rect }: Brush, i: number) {
  const [name, subtitle, ground, ink] = legends[i];
  rect(0, 0, 384, 112, ground);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const serif = i === 9 || i === 6 || i === 12;
  g.font =
    (i === 12 ? "italic " : "bold ") +
    (subtitle ? 59 : 78) +
    "px " +
    (serif ? "Georgia" : "Arial");
  g.fillStyle = ink;
  g.fillText(
    name,
    i === 3 ? 223 : 192,
    subtitle ? 40 : 59,
    i < 2 ? 113 : i === 3 ? 243 : 359,
  );
  if (i === 2) {
    rect(304, 18, 24, 51, "#9d2427");
    rect(310, 25, 13, 4, "#e4b19c");
    rect(310, 56, 13, 4, "#e4b19c");
  }
  if (i === 3) {
    g.fillStyle = "#29252c";
    g.beginPath();
    g.moveTo(28, 66);
    g.lineTo(22, 20);
    g.lineTo(44, 34);
    g.lineTo(66, 34);
    g.lineTo(84, 20);
    g.lineTo(82, 66);
    g.fill();
    rect(30, 60, 50, 9, "#f7eadb");
    rect(41, 45, 7, 5, "#f7eadb");
    rect(64, 45, 7, 5, "#f7eadb");
  }
  if (i === 4 || i === 5) {
    rect(5, 83, 374, 29, "#1d1e21");
    if (i === 4) {
      g.font = "bold 16px Arial";
      g.fillStyle = "#dbdcd8";
      g.fillText("VAPE    •    PODS    •    ACCESSORIES", 192, 98);
    }
  }
  if (subtitle) {
    g.font = "bold 22px Arial";
    g.fillStyle = i === 11 || i === 15 || i === 5 ? "#e4e1dd" : ink;
    g.fillText(subtitle, 192, i === 5 ? 96 : 87, 352);
  }
  if (i === 7) {
    rect(90, 67, 204, 36, "#333623");
    g.fillStyle = "#bfe490";
    g.font = "bold 28px Arial";
    g.fillText("CANNABIS", 192, 87);
  }
  if (i === 6 || i === 14) {
    rect(14, 8, 356, 2, ink);
    rect(14, 102, 356, 2, ink);
  }
}

export function entries() {
  const image = canvas(1536, 2048, (g) => {
    const brush = paint(g);
    const cell = (x: number, y: number, draw: () => void) => {
      g.save();
      g.translate(x, y);
      draw();
      g.restore();
    };
    for (const [i, name] of names.entries())
      cell((i % 8) * 192, Math.floor(i / 8) * 192, () => entry(brush, i, name));
    for (const i of legends.keys())
      cell((i % 4) * 384, 1152 + Math.floor(i / 4) * 112, () =>
        signboard(brush, i),
      );
  });
  image.flipY = false;
  return image;
}
