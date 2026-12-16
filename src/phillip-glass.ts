import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial, PlaneGeometry } from "three";
import { canvas } from "./build.ts";

// Sixteen lights per sheet. Blender's fixed panels and the moving shop
// leaves both sample the printed face directly, including the clear areas.
const shops = [
  ["HOO", "好來冰室", "HOOLAND", "#135145"],
  ["HEY", "H E Y T E A", "喜 茶", "#292928"],
  ["HYG", "Hi Yogurt", "优 格", "#14706a"],
  ["TAH", "TAHINI’S", "250 A + B", "#9d2931"],
  ["blair-myungga", "명 가", "MYUNG GA", "#302728"],
  ["blair-ups", "The UPS Store", "256 C", "#3b2922"],
  ["blair-ken", "K E N", "SUSHI HOUSE", "#241f1f"],
  ["icon-ohime", "O.Hime", "CAKE   •   TEA", "#755953"],
  ["icon-citystyle", "CITY STYLE", "SALON & BARBER", "#2a2927"],
  ["icon-hotpot", "黒  木", "KUROKI", "#852c25"],
  ["icon-popularpizza", "POPULAR", "PIZZA", "#ad3024"],
  ["icon-tsujiri", "TSUJIRI", "SINCE 1860", "#32442a"],
  ["icon-optical", "PREMIER", "OPTICAL", "#243e62"],
  ["society-starbucks", "STARBUCKS", "COFFEE", "#006241"],
];
let film: MeshStandardMaterial;
const leaves = new Map<number, PlaneGeometry>();
function rect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string | CanvasGradient,
) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function label(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  width: number,
  colour: string,
) {
  g.font = `bold ${size}px Arial`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = colour;
  g.fillText(text, x, y, width);
}
function disc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  colour: string,
) {
  g.beginPath();
  g.arc(x, y, size, 0, Math.PI * 2);
  g.fillStyle = colour;
  g.fill();
}
function sheet(
  h: number,
  draw: (g: CanvasRenderingContext2D, i: number) => void,
) {
  const map = canvas(512, h * 4, (g) => {
    for (let i = 0; i < 16; i++) {
      g.save();
      g.translate((i % 4) * 128, Math.floor(i / 4) * h);
      draw(g, i);
      g.restore();
    }
  });
  map.flipY = false;
  map.userData.sharedCampus = true;
  return map;
}
function print(g: CanvasRenderingContext2D, i: number) {
  rect(g, 0, 0, 128, 224, i < 14 ? "#424c5464" : "#7c918945");
  if (i < 14) {
    const [, name, detail, ink] = shops[i];
    const gold = i === 5 || i === 8;
    const paper = gold ? "#f8ca68" : "#faf9ee";
    if ([2, 6, 7, 13].includes(i)) {
      disc(g, 64, 56, 30, paper);
      disc(g, 64, 56, 28, ink);
    } else {
      rect(g, 27, 35, 74, 41, ink);
      rect(g, 31, 55, 66, 1, paper);
    }
    label(g, name, 64, 47, 11, 54, paper);
    label(g, detail, 64, 64, 8, 43, paper);
    rect(g, 6, 101, 12, 32, "#f5f0dfee");
    label(g, "P", 12, 106, 7, 8, ink);
    label(g, "U", 12, 113, 7, 8, ink);
    label(g, "L", 12, 120, 7, 8, ink);
    label(g, "L", 12, 127, 7, 8, ink);
    // Card marks by the latch. Keep the lower part of the door clear.
    for (const [k, c] of ["#244a79", "#d9993d", "#707e55"].entries()) {
      rect(g, 8, 76 + k * 7, 10, 6, c);
      rect(g, 9, 77 + k * 7, 8, 1, paper);
    }
  } else if (i === 14) {
    rect(g, 66, 34, 36, 48, "#edeadfed");
    rect(g, 68, 37, 32, 8, "#ab2926");
    label(g, "NOTICE", 84, 41, 6, 30, "#fffdf0");
    for (let k = 0; k < 6; k++)
      rect(g, 70, 50 + k * 4, k % 3 ? 23 : 28, 1, "#535556");
  } else {
    disc(g, 38, 55, 17, "#ecd217");
    rect(g, 21, 51, 34, 8, "#222526");
    label(g, "AUTOMATIC", 38, 46, 5, 23, "#222526");
    label(g, "CAUTION", 38, 55, 6, 31, "#fefbf5");
    label(g, "DOOR", 38, 64, 5, 18, "#222526");
    rect(g, 26, 74, 24, 22, "#21559c");
    label(g, "♿︎", 38, 86, 17, 19, "#fffdee");
  }
}
export function phillipFilm() {
  if (!film) {
    film = new MeshStandardMaterial({
      map: sheet(224, print),
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      roughness: 0.13,
      metalness: 0.32,
      envMapIntensity: 0.91,
    });
    film.forceSinglePass = true;
    film.name = "Phillip film";
  }
  return film;
}

export function phillipLeaf(
  b: Build,
  shop: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const id = shops.findIndex(([key]) => key === shop);
  if (id < 0) return false;
  if (!leaves.has(id)) {
    const plane = new PlaneGeometry();
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((id % 4) + 0.017 + 0.966 * uv.getX(i)) / 4,
        (Math.floor(id / 4) + 0.983 - 0.966 * uv.getY(i)) / 4,
      );
    leaves.set(id, plane);
  }
  b.shape(leaves.get(id)!, x, y, 0, w, h, 1, 0xffffff, 0, 0, 0, phillipFilm());
  return true;
}

// The solid sheet closes service apertures, residence sidelights and
// shuttered retail bays. Its UV stations are shared across all four sites.
function louvers(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
) {
  const pitch = h / n;
  rect(g, x, y, w, h, "#23272b");
  for (let j = 0; j < n; j++) {
    rect(g, x, y + j * pitch, w, pitch * 0.48, "#757879");
    rect(g, x, y + j * pitch, w, pitch * 0.16, "#b2b6af");
  }
}

function glass(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  shade: boolean,
) {
  rect(g, x, y, w, h, "#191e20");
  const tint = g.createLinearGradient(x, y, x + w * 0.15, y + h);
  tint.addColorStop(0, "#6b8186");
  tint.addColorStop(0.43, "#35444c");
  tint.addColorStop(0.68, shade ? "#636865" : "#293334");
  tint.addColorStop(1, "#455052");
  rect(g, x + 2, y + 2, w - 4, h - 4, tint);
  if (shade) {
    rect(g, x + 2, y + 2, w - 4, h * 0.42, "#9c9b90");
    for (let j = 4; j < h * 0.42; j += 3)
      rect(g, x + 2, y + j, w - 4, 1, "#646863");
  }
  rect(g, x + 1, y + h - 1, w - 2, 1, "#9ca09e");
}
function pull(g: CanvasRenderingContext2D, x: number) {
  rect(g, x - 2, 61, 5, 18, "#222426");
  rect(g, x - 1, 60, 2, 17, "#c5c6bd");
  rect(g, x - 1, 62, 1, 13, "#f0ead7");
}
function solid(g: CanvasRenderingContext2D, id: number) {
  if (id === 12) {
    // Reserved parking on the exposed ends of Society's blade columns.
    const red = "#a53735",
      pale = "#f6f2df";
    rect(g, 0, 0, 128, 128, pale);
    rect(g, 4, 4, 120, 120, red);
    rect(g, 7, 7, 114, 114, pale);
    label(g, "RESERVED", 64, 24, 17, 103, red);
    label(g, "PARKING", 64, 45, 17, 104, red);
    rect(g, 7, 59, 114, 41, red);
    label(g, "P", 64, 78, 32, 56, pale);
    label(g, "SOCIETY 145", 64, 111, 10, 99, red);
    return;
  }
  const pale = id === 1 || id === 4 || id === 7;
  const body = pale ? "#bdbcb3" : id === 5 ? "#607366" : "#404246";
  rect(g, 0, 0, 128, 128, "#24272a");
  rect(g, 4, 4, 120, 120, pale ? "#807e77" : "#68696a");
  rect(g, 7, 6, 114, 117, "#1f2022");
  rect(g, 8, 8, 112, 113, body);
  if (id === 3 || id === 15) {
    louvers(g, 5, 6, 118, 116, id === 3 ? 22 : 14);
    for (const x of [33, 65, 96]) rect(g, x, 6, 1, 116, "#55595b");
  } else if (id === 4 || id === 5) {
    glass(g, 11, 10, 48, 105, true);
    rect(g, 62, 7, 3, 115, "#423e38");
    rect(g, 66, 8, 1, 114, "#d2cec3");
    rect(g, 68, 115, 50, 6, "#979997");
    pull(g, 72);
  } else if (id === 6) {
    for (const x of [6, 46, 86]) glass(g, x, 7, 36, 113, false);
    pull(g, 77);
  } else if (id === 7) {
    glass(g, 11, 10, 106, 58, false);
    glass(g, 11, 75, 106, 39, true);
    pull(g, 107);
  } else if (id === 10 || id === 11) {
    glass(g, 5, 6, 118, 115, id === 10);
    rect(g, 61, 6, 5, 116, "#596062");
    rect(g, 62, 6, 2, 116, "#b4b6b0");
    rect(g, 5, 41, 118, 4, "#596062");
    rect(g, 5, 42, 118, 2, "#b5b7b2");
  } else if (id >= 8 && id !== 9) {
    const h = id === 8 ? 19 : 9;
    rect(g, 5, 5, 118, 117, id === 8 ? "#a8acad" : "#29292d");
    if (id === 8) glass(g, 6, 5, 116, 13, false);
    glass(g, 8, h, 54, 116 - h, false);
    glass(g, 66, h, 54, 116 - h, false);
    if (id === 13) {
      rect(g, 20, 29, 30, 28, "#9b2832");
      label(g, "貢茶", 35, 42, 12, 28, "#f7ead9");
      label(g, "gong cha", 93, 43, 9, 42, "#f8f0e4");
    } else {
      rect(g, 77, 38, 21, 16, "#dad9cd");
      rect(g, 79, 40, 17, 3, "#9f3236");
    }
    pull(g, 55);
    pull(g, 73);
  } else {
    if (id === 2) rect(g, 63, 7, 2, 115, "#252629");
    if (id === 9) glass(g, 27, 16, 72, 35, true);
    rect(g, 9, 115, 110, 6, pale ? "#9f9d98" : "#626366");
    for (const y of [14, 57, 104]) rect(g, 117, y, 4, 5, "#8b8987");
    const latch = id === 2 ? 59 : 17;
    rect(g, latch - 3, 63, 6, 10, "#24292d");
    rect(g, latch - 2, 65, 13, 2, "#c9c7bc");
    if (id === 0 || id === 2) {
      rect(g, 26, 33, 18, 10, "#e0ded4");
      rect(g, 27, 34, 16, 3, "#9e3128");
    }
  }
}
let joinery: MeshStandardMaterial;
export function phillipJoinery() {
  return (joinery ??= new MeshStandardMaterial({
    name: "Phillip joinery",
    map: sheet(128, solid),
    roughness: 0.35,
    metalness: 0.23,
    envMapIntensity: 0.73,
  }));
}
