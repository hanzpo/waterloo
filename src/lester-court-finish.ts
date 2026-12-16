import { canvas } from "./build.ts";

// The six original graphics occupy the upper third of one atlas.
// Each print ends at the cut edge of its own fascia or pane.
// prettier-ignore
const signs: [string, number, number, number, number, string?][] = [
  ["RK",0,0,512,96,"#3f4548"],["246",512,0,256,96,"#e1ddd2"],
  ["250",768,0,256,96,"#af7846"],["styles0",0,96,288,160],
  ["styles1",288,96,288,160],["lease",576,96,448,160],
];

function lettering(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  const type = (
    label: string,
    c: string,
    y: number,
    s: number,
    font = "Arial",
  ) => {
    g.font = "bold " + h * s + "px " + font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = c;
    g.fillText(label, w / 2, h * y, w * 0.95);
  };
  if (key === "246" || key === "250")
    return type(key, key === "246" ? "#1d2021" : "#eee4ce", 0.5, 0.848);
  if (key === "RK") {
    type("RAZOR KING", "#c5a76a", 0.202, 0.484, "Georgia");
    type("BARBER SHOP", "#ecebe2", 0.728, 0.621);
  } else if (key === "lease") {
    g.fillStyle = "#53466c";
    g.fillRect(0, 0, w, h);
    type("COMMERCIAL", "#f1e5cc", 0.34, 0.179);
    type("FOR LEASE", "#ffffff", 0.626, 0.247);
  } else {
    g.fillStyle = "#202429";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#a69373";
    g.fillRect(0, h * 0.84, w, h * 0.024);
    type("R K", "#caae79", 0.36, 0.411, "Georgia");
    type(
      key === "styles0" ? "CUTS & FADES" : "BEARD TRIMS",
      "#efe9df",
      0.673,
      0.114,
    );
  }
}

// Four variants each of the dark brick wing's white sash, the tall blue
// bays and the glazed strips behind the 250 and 258 balcony guards.
// prettier-ignore
const windows: [string, string, string, number][] = [
 ["#879ca9","#455862","#dedfdc",2],
 ["#71919d","#304858","#ebe6de",2],
 ["#6a8fa9","#30475e","#abb6b8",2],
 ["#566a77","#293139","#464849",1],
 ["#8aa3b2","#47616d","#bec3c3",1],
 ["#6e8187","#343e48","#353e42",1],
 ["#8197a7","#46586c","#3b4145",1],
 ["#7b9398","#435362","#bac2c1",1],
];

export function courtSheet() {
  const tex = canvas(1024, 768, (g) => {
    for (const [key, x, y, w, h, base] of signs) {
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.rect(0, 0, w, h);
      g.clip();
      if (base) {
        g.fillStyle = base;
        g.fillRect(0, 0, w, h);
      }
      lettering(g, w, h, key);
      g.restore();
    }
    const rect = (
      x: number,
      y: number,
      w: number,
      h: number,
      col: string | number | CanvasGradient,
    ) => {
      g.fillStyle = col as string | CanvasGradient | CanvasPattern;
      g.fillRect(x, y, w, h);
    };
    for (let i = 0; i < 32; i++) {
      g.save();
      g.translate((i % 8) * 128, 256 + Math.floor(i / 8) * 128);
      if (i === 30) {
        rect(0, 0, 128, 128, "#594e69");
        lettering(g, 128, 128, "lease");
        g.restore();
        continue;
      }
      if (i === 31) {
        rect(0, 0, 128, 128, "#614138");
        for (let row = 0; row < 8; row++)
          for (let j = 0; j < 5; j++) {
            const x = 14 + 25 * j,
              y = 10 + 15.5 * row;
            rect(x - 3, y - 5, 6, 10, "#302b2a");
            rect(x - 7, y - 2, 14, 4, "#302b2a");
          }
        g.restore();
        continue;
      }
      const style = Math.floor(i / 4);
      const [top, low, trim, n] = windows[style];
      rect(0, 0, 128, 128, "#2e383f");
      rect(2, 2, 124, 124, trim);
      const pad = style > 3 ? 3 : 5;
      const width = (128 - 2 * pad) / n;
      const glass = g.createLinearGradient(0, 0, 27, 128);
      glass.addColorStop(0, top);
      glass.addColorStop(0.78, low);
      glass.addColorStop(1, "#2d373c");
      for (let j = 0; j < n; j++) {
        const x = pad + j * width + (j ? 1.69 : 0);
        const w = width - (n > 1 ? 1.69 : 0);
        rect(x, pad, w, 128 - 2 * pad, glass);
        const drop = [0.68, 0, 0.17, 0.31, 0.84, 0.13, 0.0, 0.96][
          (i * 3 + j * 4) % 8
        ];
        if (drop && style !== 7) {
          const h =
            drop * (128 - 2 * pad) * (style === 2 || style === 6 ? 0.55 : 1);
          rect(x, pad, w, h, i % 3 ? "#b3b4a9" : "#a1a59e");
          for (let y = pad + 2; y < h + pad; y += 4)
            rect(x, y, w, 1, "#29231c24");
        }
        rect(x, pad, w, 5, "#20212432");
        rect(x, pad, 2, 128 - 2 * pad, "#20212426");
        rect(x, 86, w, 12, "#deeaf40e");
        if ((style === 0 && j === 0) || (style === 2 && j === 1))
          rect(x, style === 0 ? 77 : 45, w, 3, trim);
      }
      g.restore();
    }
  });
  tex.flipY = false;
  return tex;
}
