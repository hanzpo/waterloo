import { RepeatWrapping } from "three";
import { canvas } from "./build.js";

// Eight modules per repeat. A single wall quad can cover an entire
// storey. Opaque paint carries the sash, frame, rail and blind detail.
// The sixteenth strip is the charcoal parapet at 308.
// prettier-ignore
const finishes = [
  ["#b76e58", "#ccb09a", 2], // rouge panels
  ["#cdc1a7", "#968671", 2], // buff limestone
  ["#65707e", "#404956", 2], // grey infill
  ["#675f5b", "#847875", 2], // charcoal brick
  ["#a57f67", "#74573e", 3], // older clay
  ["#bab4a6", "#dad3c6", 2], // split face podium
  ["#62747b", "#b9bbba", 3], // open balcony face
  ["#80949d", "#d1d4cd", 2], // vertical band
  ["#b88e72", "#856f5d", 3], // basement sash
  ["#e5ded1", "#717379", 2], // corner flats
  ["#b14e39", "#722b1c", 2], // orange walk-up
  ["#9c5c4d", "#754539", 2], // dark red brick
  ["#b9afa6", "#938379", 2], // pale concrete
  ["#ddd6c3", "#a7a196", 3], // siding
  ["#918979", "#e3ded1", 2], // masonry rail
  ["#41464d", "#52555a", 1],
];

function paint(g) {
  const rect = (x, y, w, h, colour) => {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  };
  function pane(x, y, w, h, i) {
    const colour = g.createLinearGradient(x, y, x + w * 0.21, y + h);
    colour.addColorStop(0, ["#657d90", "#566671", "#708695", "#657575"][i % 4]);
    colour.addColorStop(1, ["#283136", "#373e42", "#253038"][(i * 5) % 3]);
    rect(x, y, w, h, colour);
    const drop = [0, 0.4, 0.88, 0, 0.29, 0, 0, 0.95, 0, 0.64, 0][i % 11] * h;
    if (drop > 0) {
      rect(x, y, w, drop, i % 2 ? "#c4bbae" : "#aaa89f");
      for (let j = 3; j < drop; j += 3.4) rect(x, y + j, w, 1, "#493f3926");
    }
    rect(x, y, w, 4, "#16181940");
    rect(x, y, 2, h, "#14161742");
  }
  return { rect, pane };
}

function walls() {
  const image = canvas(1280, 2048, (g) => {
    const { pane, rect } = paint(g);
    for (const [r, [fill, mortar, count]] of finishes.entries()) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(160 * i, 128 * r);
        rect(0, 0, 160, 128, fill);
        if (r === 13) {
          for (let y = 0; y < 128; y += 8) {
            rect(0, y, 160, 1.1, mortar);
            rect(0, y + 1, 160, 1, "#ffffff66");
          }
        } else if ([1, 3, 4, 5, 8, 11].includes(r)) {
          const size = r === 1 || r === 5 ? 8 : 4;
          for (let j = 0; j < 128 / size; j++) {
            rect(0, j * size, 160, 0.62, mortar);
            for (let k = 0; k < 160 / (size * 2.5); k++) {
              const x = size * 2.5 * (k + (j % 2) / 2);
              rect(x, j * size, 0.64, size, mortar);
              if ((i + k * 13 + j * 41) % 7 < 3)
                rect(x, j * size, size * 2.5, size, "#32231a12");
            }
          }
        } else {
          rect(0, 0, 1.2, 128, mortar);
          rect(0, 0, 160, 1.5, mortar);
        }
        const balcony = r === 6 || r === 14;
        const ribbon = r === 7;
        if (r !== 15) {
          const pale = r === 13 || r === 4 || r === 8;
          const wide = r === 4 || r === 11 || r === 8;
          const frame = pale ? "#dfded8" : "#343639";
          const w = ribbon
            ? 160
            : balcony
              ? 148
              : wide
                ? 102
                : r === 2
                  ? 91
                  : 79;
          const h = ribbon
            ? 128
            : balcony
              ? 106
              : r === 8
                ? 46
                : r === 9
                  ? 86
                  : 66;
          const x = (160 - w) / 2;
          const y = ribbon ? 0 : balcony ? 10 : 23;
          rect(x - 2, y - 2, w + 4, h + 5, "#221e214a");
          rect(x, y, w, h, frame);
          for (let n = 0; n < count; n++)
            pane(
              x + 2 + (n * w) / count,
              y + 2,
              w / count - 3,
              h - 4,
              7 * i + r * 11 + n,
            );
          if (ribbon || balcony || r === 1 || r === 2)
            rect(x, y + h * 0.65, w, 2.4, ribbon ? "#bfc7c7" : frame);
          if (!ribbon)
            rect(x - 3, y + h, w + 6, 2.9, r === 2 ? "#777e85" : "#cec5b4");
          if (ribbon) {
            rect(0, 0, 160, 2, mortar);
            rect(0, 0, 2.6, 128, mortar);
          }
          if (balcony) {
            rect(0, 0, 160, 19, "#1c1d204f");
            rect(0, 79, 160, 42, r === 6 ? "#8aa5b776" : "#adaaa4");
            for (let j = 0; j < 160; j += r === 6 ? 40 : 8)
              rect(j, 78, 1.7, 43, mortar);
            rect(0, 78, 160, 2.9, "#dbd8cf");
            rect(0, 118, 160, 9, "#d4cfc4");
            rect(0, 126, 160, 2, "#534f49");
          }
        }
        g.restore();
      }
    }
  });
  image.wrapS = RepeatWrapping;
  image.flipY = false;
  return image;
}

// The slot number is also the UV cell in all three Lester models.
// Tenants are plain lettering from street views. Keep unidentified
// storefronts unbranded.
const names = [
  "321",
  "308",
  "295A",
  "295B",
  "280",
  "271",
  "268",
  "277",
  "273",
  "267",
  "265",
  "261",
  "259",
  "257",
  "253",
  "251",
  "245",
  "343",
  "341",
  "333",
  "325B",
  "325A",
  "342",
  "338",
  "334",
  "",
  "326",
  "322",
  "318",
  "264",
  "262",
  "260",
  "114",
  "116",
  "110",
  "",
  "",
  "",
  "",
  "",
  "TEA TALK",
  "QR VAPE",
  "KABOB PLACE",
  "TOP CHICKEN",
  "LooBaoBao",
  "",
  "",
  "",
];

function entries() {
  const image = canvas(1536, 960, (g) => {
    const { rect, pane } = paint(g);
    for (const [i, name] of names.entries()) {
      g.save();
      g.translate((i % 8) * 192, Math.floor(i / 8) * 160);
      const shop = i >= 40;
      const simple = i >= 22 && i < 32;
      const steel = simple ? "#795a49" : "#c1c3bd";
      const colour = shop
        ? [
            "#191618",
            "#19202b",
            "#151516",
            "#1c2025",
            "#2c2421",
            "#8d4836",
            "#ccb558",
            "#3d464a",
          ][i - 40]
        : i === 4
          ? "#65787c"
          : "#555459";
      rect(0, 0, 192, 160, steel);
      rect(0, 0, 192, 34, colour);
      rect(0, 0, 192, 3, "#1e1e1f");
      rect(0, 32, 192, 2, steel);
      g.font = shop ? "bold 20px Arial" : "bold 23px Arial";
      g.fillStyle = i === 41 ? "#b2d476" : i === 44 ? "#e1996a" : "#faf9ed";
      g.textAlign = "center";
      g.fillText(name, 96, 24, 178);
      for (let j = 0; j < 4; j++) {
        const x = j * 47 + 2;
        rect(x, 35, 46, 120, "#393c3c");
        pane(x + 2, 38, 42, 16, 0);
        pane(x + 2, 58, 42, 88, 10 + 8 * j);
        rect(x + 2, 90, 42, 3, steel);
        rect(x + 2, 146, 42, 8, steel);
      }
      for (const x of [87, 102]) {
        rect(x - 1, 86, 5, 26, "#343434");
        rect(x, 86, 2.2, 26, "#e3e1d9");
      }
      rect(0, 154, 192, 6, "#8d8881");
      g.restore();
    }
  });
  image.flipY = false;
  return image;
}

let wall, entry;
export function lesterPanel(mesh, name) {
  if (name !== "Lester elevations" && name !== "Lester entries") return;
  mesh.material.map =
    name === "Lester elevations" ? (wall ??= walls()) : (entry ??= entries());
  mesh.material.color.set(0xffffff);
}
