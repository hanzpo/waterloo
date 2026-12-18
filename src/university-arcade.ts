import type { repeatPanel } from "./repeat-panel.ts";
import type { Build } from "./build.ts";
import { circle, meal, relief, shopPanels, tile, word } from "./shop-panel.ts";
import { drawPrize } from "./claw-machine.ts";
import { byId } from "./places.ts";
import { axes } from "./plan.ts";
import {
  arcadeLevel,
  arcadeRegisters,
  clawBanks,
} from "./university-arcade-floor.ts";

const milk = "#fff8e9",
  brass = "#ffd895",
  dark = "#212125",
  pine = "#145342";
function machineRow(
  sign: (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    a: number,
    dw: number,
    dh: number,
    draw: (g: CanvasRenderingContext2D) => void,
    res?: number,
  ) => ReturnType<typeof repeatPanel>,
  bank: number[],
  i: number,
) {
  const [x, z, a, n] = bank;
  const w = n * 0.946,
    pixels = n * 96;
  // Interior and header strips follow the depth of each case. The crown,
  // hoist, joystick, button and chute are modelled separately.
  const strip = (
    depth: number,
    y: number,
    h: number,
    height: number,
    paint: (g: CanvasRenderingContext2D, j: number) => void,
  ) => {
    sign(
      x + Math.sin(a) * depth,
      arcadeLevel + y,
      z,
      w,
      h,
      a,
      pixels,
      height,
      (g: CanvasRenderingContext2D) => {
        for (let j = 0; j < n; j++) {
          g.save();
          g.translate(j * 96, 0);
          paint(g, j);
          g.restore();
        }
      },
      n > 8 ? 896 : 512,
    );
  };
  strip(0.531, 2.04, 0.182, 19, (g: CanvasRenderingContext2D) => {
    word(g, "☆ UniClaw ☆", 48, 10, 14, 85, "#fff7ef", "bold @ Trebuchet MS");
  });
  strip(-0.103, 1.154, 0.507, 51, (g: CanvasRenderingContext2D, j: number) => {
    for (let k = 0; k < 3; k++) {
      const type = (i + j + k) % 5;
      drawPrize(g, 19 + 29 * k, 24 + 4 * Math.sin(j + k), 16, type);
    }
  });
  strip(0.265, 1.08, 0.351, 36, (g: CanvasRenderingContext2D, j: number) => {
    for (let k = 0; k < 2; k++)
      drawPrize(g, 27 + 42 * k, 19, 17, (j + i + k + 2) % 5);
  });
}

export function universityArcade(b: Build) {
  const sign = shopPanels(b, axes(0, 0, 0), arcadeRegisters, 0);
  // All banks play the same game. Use a single directory entry in the
  // front aisle and offer it throughout the room, never across its walls.
  b.actions.push({
    x: 753.31,
    y: arcadeLevel,
    z: 150.61,
    face: 0,
    building: "uniclaw",
    name: "Play UniClaw",
    shop: true,
    store: byId.uniclaw.store,
    reach: 17.3,
  });
  clawBanks.forEach((bank, i) => machineRow(sign, bank, i));

  // Two shallow shelves under the three-dimensional plush toys.
  for (const [row, y] of [6.61, 7.25].entries()) {
    sign(
      758.36,
      y,
      140.459,
      10.632,
      0.584,
      0,
      1170,
      64,
      (g: CanvasRenderingContext2D) => {
        for (let i = 0; i < 18; i++)
          drawPrize(g, i * 65 + 32, 33, 26, (i + row * 2) % 5);
      },
      1024,
    );
  }

  // Match the two black fascias and the plain metallic channels in between.
  const machi = (g: CanvasRenderingContext2D) => {
    word(g, "machi machi", 238, 44, 67, 401, milk, "bold @ Trebuchet MS");
    circle(g, 484, 42, 34, milk);
    circle(g, 484, 42, 30, dark);
    word(g, "麥吉", 484, 42, 21, 50, milk);
  };
  sign(746.57, 8.975, 158.307, 5.03, 0.572, 0, 550, 84, machi);
  sign(742.836, 8.975, 151.28, 5.56, 0.616, -Math.PI / 2, 550, 84, machi);
  sign(
    758.62,
    8.984,
    158.326,
    4.11,
    0.598,
    0,
    486,
    77,
    (g: CanvasRenderingContext2D) => {
      circle(g, 35, 39, 34, "#e879ae");
      drawPrize(g, 35, 40, 28, 0);
      word(g, "UniClaw", 268, 40, 72, 383, milk, "bold @ Trebuchet MS");
    },
  );
  // Wing mural on the dark recessed panel beside the arcade entrance.
  sign(
    757.52,
    7.493,
    155.801,
    2.768,
    1.224,
    0,
    462,
    204,
    (g: CanvasRenderingContext2D) => {
      for (const s of [-1, 1]) {
        g.save();
        g.translate(231, 102);
        g.scale(s, 1);
        for (let j = 0; j < 7; j++) {
          g.fillStyle = ["#ebd3b3", "#c5d3e6", "#a39bba"][j % 3];
          g.beginPath();
          g.ellipse(
            119 - j * 8,
            71 - j * 17,
            43 + j * 6,
            7.8,
            -0.35 + j * 0.116,
            0,
            Math.PI * 2,
          );
          g.fill();
        }
        g.restore();
      }
    },
    256,
  );

  sign(
    772.36,
    10.842,
    158.352,
    6.553,
    0.973,
    0,
    758,
    111,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "bb.q  V I L L A G E", 382, 55, 100, 733, brass);
    },
  );
  sign(
    772.36,
    8.967,
    158.338,
    10.65,
    0.558,
    0,
    1140,
    60,
    (g: CanvasRenderingContext2D) => {
      word(
        g,
        "KOREA’S FINEST FRIED CHICKEN   ♦   REAL CRISPY REAL KOREAN",
        570,
        32,
        44,
        1108,
        brass,
      );
    },
    768,
  );
  const pub = (g: CanvasRenderingContext2D) =>
    word(g, "bb.q  VILLAGE", 192, 37, 53, 358, brass);
  sign(800.991, 8.967, 155.67, 4.26, 0.56, Math.PI / 2, 384, 74, pub, 256);
  sign(
    796.82,
    8.974,
    158.321,
    6.732,
    0.555,
    0,
    704,
    61,
    (g: CanvasRenderingContext2D) => {
      word(
        g,
        "KOREAN KITCHEN      ◉      bb.q  VILLAGE",
        352,
        32,
        39,
        666,
        brass,
      );
    },
  );
  for (const x of [772.36, 796.76]) {
    const w = x < 780 ? 1.49 : 2.68;
    sign(
      x,
      7.184,
      155.82,
      w,
      1.341,
      0,
      364,
      242,
      (g: CanvasRenderingContext2D) => {
        tile(g, 364, 242, pine);
        pub(g);
        for (let i = 0; i < 3; i++) meal(g, 66 + 116 * i, 135, 60, i % 2);
        word(
          g,
          "GOLDEN FRIED   •   SOY GARLIC   •   WINGS",
          182,
          211,
          19,
          342,
          brass,
        );
      },
      320,
    );
  }
  for (const [x, w] of [
    [779.59, 3.29],
    [783.28, 3.52],
    [787.4, 4.17],
    [791.53, 3.46],
  ]) {
    sign(
      x,
      6.38,
      160.324,
      w,
      0.884,
      0,
      384,
      98,
      (g: CanvasRenderingContext2D) => {
        tile(g, 384, 98, pine);
        if (x === 783.28) {
          tile(g, 384, 98, milk);
          for (let i = 0; i < 4; i++) meal(g, 48 + 96 * i, 52, 49, i % 2);
        } else {
          g.strokeStyle = brass;
          g.lineWidth = 3;
          g.strokeRect(139, 17, 106, 64);
          word(g, "bb.q", 192, 47, 44, 95, brass);
        }
      },
      256,
    );
  }
  sign(
    749.714,
    7.294,
    151.98,
    0.423,
    0.531,
    -Math.PI / 2,
    126,
    164,
    (g: CanvasRenderingContext2D) => {
      tile(g, 126, 164, milk);
      word(g, "machi machi", 63, 28, 20, 113, dark);
      circle(g, 63, 82, 34, "#efabb5");
      word(g, "ORDER", 63, 137, 22, 110, dark);
    },
    128,
  );
  // Both menus use the game's price list, keeping printed and live orders in sync.
  for (const [id, x, y, z, w, h] of [
    ["machi", 747.72, 7.817, 144.846, 3.19, 0.859],
    ["bbq", 772.375, 7.663, 145.687, 4.693, 1.022],
  ] satisfies [string, number, number, number, number, number][]) {
    const { store } = byId[id];
    sign(x, y, z, w, h, 0, 622, 152, (g: CanvasRenderingContext2D) => {
      tile(g, 622, 152, store!.paint);
      const step = 622 / store!.menu.length;
      store!.menu.forEach(({ title, cost }, i) => {
        const u = step * (i + 0.5);
        word(g, title, u, 27, 25, step - 13, store!.ink);
        if (id === "bbq" && i < 2) meal(g, u - 38, 94, 49);
        else {
          g.fillStyle = id === "bbq" ? "#bb6c2b" : i ? "#e593a1" : "#bb8752";
          g.fillRect(u - 65, 60, 48, 68);
          g.fillStyle = milk;
          g.fillRect(u - 68, 54, 54, 9);
          g.fillRect(u - 65, 92, 48, 13);
        }
        word(g, "$" + cost, u + 39, 94, 32, 85, store!.ink);
      });
    });
  }
  sign(
    758.33,
    6.511,
    142.888,
    4.034,
    0.54,
    0,
    541,
    72,
    (g: CanvasRenderingContext2D) =>
      word(g, "☆   UniClaw    •    PRIZES   ☆", 268, 38, 49, 529, milk),
    320,
  );
}
