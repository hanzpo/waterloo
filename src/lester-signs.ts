const ivory = "#fcf4db",
  leaf = "#6cb632";

// Draws in parts of the sign: 0.5 is the middle, and 1 is the far edge.
function signPen(g: CanvasRenderingContext2D, w: number, h: number) {
  function rect(colour: string, x = 0, y = 0, ww = 1, hh = 1) {
    g.fillStyle = colour;
    g.fillRect(w * x, h * y, w * ww, h * hh);
  }
  function text(
    label: string,
    y: number,
    size: number,
    colour = "#fff",
    width = 0.935,
    x = 0.5,
    face = "bold",
  ) {
    g.fillStyle = colour;
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = face + " " + size * h + "px Arial";
    g.fillText(label, x * w, y * h, w * width);
  }
  function circle(x: number, y: number, r: number) {
    g.beginPath();
    g.arc(w * x, h * y, Math.min(w, h) * r, 0, 2 * Math.PI);
  }
  function disc(x: number, y: number, r: number, colour: string) {
    circle(x, y, r);
    g.fillStyle = colour;
    g.fill();
  }
  function ring(x: number, y: number, r: number, colour: string) {
    circle(x, y, r);
    g.strokeStyle = colour;
    g.lineWidth = w * 0.019;
    g.stroke();
  }
  return { g, w, h, rect, text, disc, ring };
}
type Pen = ReturnType<typeof signPen>;

const counter =
  (name: string, kicker: string, colour: string) =>
  ({ rect, text }: Pen) => {
    rect(colour);
    text(name, 0.381, 0.61, ivory, 0.868);
    text(kicker, 0.813, 0.206, ivory, 0.845, 0.5, "500");
  };
const menu =
  (label: string) =>
  ({ text }: Pen) =>
    text(label, 0.5, 0.55);
const floor =
  (level: string) =>
  ({ rect, text }: Pen) => {
    rect("#121419");
    text(level, 0.515, 0.923, "#f6b66d");
  };

function foodie({ g, w, h, rect, text, disc, ring }: Pen) {
  ring(0.5, 0.426, 0.311, leaf);
  disc(0.5, 0.475, 0.24, leaf);
  rect("#19211e", 0.226, 0.383, 0.551, 0.069);
  text("foodie fruitie", 0.853, 0.153);
  for (const x of [0.41, 0.5, 0.59]) {
    g.strokeStyle = leaf;
    g.lineWidth = 0.021 * w;
    g.beginPath();
    g.moveTo(x * w, 0.343 * h);
    g.quadraticCurveTo((x + 0.08) * w, 0.24 * h, x * w, 0.127 * h);
    g.stroke();
  }
}
function coco({ text, disc }: Pen) {
  disc(0.5, 0.352, 0.246, ivory);
  disc(0.581, 0.318, 0.206, "#232120");
  disc(0.447, 0.315, 0.038, ivory);
  text("CoCo", 0.738, 0.23, "#ff7034", 0.772, 0.5, "italic bold");
  text("FRESH TEA & JUICE", 0.911, 0.065);
}
function lamian({ text, ring }: Pen) {
  ring(0.5, 0.398, 0.309, ivory);
  text("宋", 0.415, 0.36, ivory, 0.491);
  text("SONG’S", 0.807, 0.146);
  text("LA MIAN", 0.956, 0.063);
}
function chefz({ text, ring }: Pen) {
  ring(0.5, 0.398, 0.309, ivory);
  text("HEY", 0.415, 0.168, ivory, 0.491);
  text("Hey Chefz", 0.807, 0.146);
}
function dental({ rect, text, disc }: Pen) {
  rect("#e0e9eb");
  disc(0.5, 0.236, 0.277, "#245780");
  text("UD", 0.236, 0.14, ivory);
  text("UNIVERSAL", 0.53, 0.119, "#234764");
  text("DENTAL", 0.656, 0.105, "#234764", 0.74);
  rect("#30728c", 0, 0.781, 1, 0.219);
  text("203 LESTER", 0.89, 0.058);
}
function dental2({ rect, text }: Pen) {
  rect("#504b49");
  text("UNIVERSAL DENTAL", 0.523, 0.613, "#faf7f1");
}
function nuri({ text }: Pen) {
  text("Andrew Nuri", 0.456, 0.407, "#ee4639", 0.967, 0.5, "italic bold");
  text("S T U D I O", 0.825, 0.169);
}
function directory({ rect, text }: Pen) {
  rect("#181b1c");
  text("LINDEN", 0.11, 0.097);
  text("V I L L A G E", 0.201, 0.058);
  for (const [i, row] of [
    "2   Foodie Fruitie",
    "1   Universal Dental",
    "1   Andrew Nuri",
    "1   CoCo",
    "1   Song’s La Mian",
    "1   Hey Chefz",
  ].entries()) {
    rect("#766b58", 0.08, 0.279 + i * 0.111, 0.84, 0.005);
    text(row, 0.336 + i * 0.111, 0.048, ivory, 0.839);
  }
}
function prices({ rect, text }: Pen) {
  rect("#342c28");
  for (const [i, [title, ...options]] of [
    ["CLASSICS", "House special", "Original", "Vegetarian", "Spicy"],
    ["SPECIALS", "Lunch combo", "Dinner special", "Family combo", "Take out"],
    ["DRINKS", "Oolong tea", "Green tea", "Soft drinks", "Water"],
  ].entries()) {
    const x = (i + 0.5) / 3;
    text(title, 0.163, 0.173, ivory, 0.262, x);
    rect("#f5b564", x - 0.135, 0.282, 0.27, 0.014);
    for (const [j, label] of options.entries())
      text(label, 0.388 + j * 0.165, 0.131, "#e4dac9", 0.268, x, "500");
  }
}
function plate({ rect, text, disc }: Pen, label: string, colour: string) {
  rect(colour);
  disc(0.5, 0.568, 0.41, "#f8e2b9");
  text(label, 0.119, 0.096, ivory, 0.85);
}
function sushi(pen: Pen) {
  plate(pen, "MAKI ROLLS", "#18463e");
  for (const [x, y] of [
    [0.371, 0.462],
    [0.594, 0.539],
    [0.417, 0.663],
    [0.659, 0.714],
  ]) {
    pen.disc(x, y, 0.127, "#202c26");
    pen.disc(x, y, 0.093, "#fffaf2");
    pen.disc(x, y, 0.041, "#f47c4f");
  }
}
function bowl(pen: Pen) {
  plate(pen, "RICE BOWLS", "#ab3028");
  pen.disc(0.5, 0.566, 0.346, "#ab6932");
  for (let i = 0; i < 6; i++)
    pen.disc(
      0.34 + (i % 3) * 0.157,
      0.437 + 0.231 * Math.floor(i / 3),
      0.088,
      i % 2 ? "#8eb15a" : "#ffd490",
    );
}
function teaart(pen: Pen) {
  plate(pen, "MILK TEA", "#dfa537");
  pen.rect("#b47545", 0.329, 0.362, 0.343, 0.427);
  pen.rect("#f8e7c3", 0.289, 0.362, 0.423, 0.049);
  pen.rect("#221817", 0.475, 0.245, 0.048, 0.121);
  for (let i = 0; i < 6; i++)
    pen.disc(
      0.376 + 0.112 * (i % 3),
      0.685 + 0.068 * Math.floor(i / 3),
      0.038,
      "#352119",
    );
}

const drawings: Record<string, (pen: Pen) => void> = {
  tea: counter("CoCo", "FRESH TEA & JUICE", "#d95c21"),
  noodles: counter("SONG'S", "LA MIAN", "#982721"),
  kitchen: counter("Hey Chefz", "KITCHEN", "#452f29"),
  upper: counter("foodie fruitie", "SUSHI  •  ROLLS  •  BENTO", "#206345"),
  menu0: menu("FRESH TEA"),
  menu1: menu("HAND PULLED NOODLES"),
  menu2: menu("SUSHI & ROLLS"),
  menu3: menu("HOT KITCHEN"),
  floor1: floor("1"),
  floor2: floor("2"),
  foodie,
  coco,
  lamian,
  chefz,
  dental,
  dental2,
  nuri,
  directory,
  prices,
  sushi,
  bowl,
  teaart,
  202: ({ text }) => {
    text("202", 0.551, 0.934, "#544339");
    text("202", 0.495, 0.918);
  },
  203: ({ text }) => text("203   LESTER", 0.503, 0.586, "#211d1b", 0.89),
};

export function lesterSign(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  drawings[key](signPen(g, w, h));
}
