import type { Build } from "./build.ts";
import type { Frame } from "./plan.ts";
import {
  shopPanels,
  word,
  pen,
  circle,
  relief,
  meal,
  tile,
} from "./shop-panel.ts";
import {
  blair,
  blairLevel,
  fergus,
  hespeler,
  residenceRegisters,
} from "./residence-floor.ts";
// White-on-red plate directly above the two capped connections in each
// service wall, seen from inside Phillip Square.
export function firePlate(g: CanvasRenderingContext2D, address: number) {
  tile(g, 128, 128, "#eeebdf");
  g.fillStyle = "#b83424";
  g.fillRect(3, 3, 122, 122);
  word(g, address + " PHILLIP ST", 64, 17, 13, 110);
  word(g, "FIRE DEPARTMENT", 64, 50, 12, 110);
  word(g, "CONNECTION", 64, 66, 12, 110);
  word(g, "SERVES", 64, 94, 10, 110);
  word(g, address + " PHILLIP ST", 64, 109, 12, 110);
}

export function residenceSigns(b: Build) {
  const dark = "#222225",
    white = "#fffdf4",
    gold = "#f8bd35";
  const sign = shopPanels(b, blair, residenceRegisters, blairLevel);
  const name = (g: CanvasRenderingContext2D, label: string) => {
    relief(g);
    g.fillStyle = "#b91224";
    g.fillRect(3, 9, 67, 65);
    word(g, "RO", 36, 44, 40, 60);
    word(g, label, 391, 48, 66, 626);
  };
  sign(
    -29.117,
    8.263,
    3.33,
    6.034,
    0.527,
    0,
    672,
    62,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "256  PHILLIP", 336, 33, 54, 656);
    },
  );
  sign(
    -13.577,
    8.351,
    3.33,
    10.337,
    0.856,
    0,
    717,
    91,
    (g: CanvasRenderingContext2D) => name(g, "B L A I R   H O U S E"),
  );
  sign(
    -17.284,
    4.691,
    -22.71,
    0.538,
    0.538,
    Math.PI,
    128,
    128,
    (g: CanvasRenderingContext2D) => firePlate(g, 256),
    128,
  );
  sign(
    -12.027,
    7.753,
    -25.096,
    5.81,
    0.55,
    Math.PI,
    717,
    91,
    (g: CanvasRenderingContext2D) => name(g, "B L A I R   H O U S E"),
  );
  sign(
    -12.027,
    6.219,
    -24.125,
    1.56,
    0.281,
    Math.PI,
    238,
    50,
    (g: CanvasRenderingContext2D) => word(g, "2 5 6", 119, 26, 44, 202),
    192,
  );
  for (const [f, y, label, number] of [
    [fergus, 8.464, "F E R G U S   H O U S E", "2 5 4"],
    [hespeler, 8.264, "H E S P E L E R   H O U S E", "2 5 2"],
  ] satisfies [Frame, number, string, string][]) {
    const court = shopPanels(b, f, {}, y);
    court(
      0.066,
      2.677,
      -0.025,
      1.56,
      0.281,
      0,
      238,
      50,
      (g: CanvasRenderingContext2D) => word(g, number, 119, 26, 44, 202),
      192,
    );
    court(
      0.066,
      4.186,
      1.542,
      6.731,
      0.511,
      0,
      717,
      76,
      (g: CanvasRenderingContext2D) => {
        relief(g);
        word(g, label, 358, 42, 61, 692);
      },
    );
  }
  sign(
    -27.422,
    2.756,
    1.331,
    2.601,
    0.907,
    0,
    390,
    136,
    (g: CanvasRenderingContext2D) => {
      pen(
        g,
        dark,
        "M5 48 Q35 36 37 10 L351 10 Q354 35 385 47 L378 70 L356 66 L356 126 L33 126 L33 66 L10 72 Z",
      );
      pen(g, white, "M12 53 Q37 37 43 20 Q191 39 347 20 Q354 40 376 52", 4);
      word(g, "Myung GA", 194, 70, 59, 313, white, "bold italic @ Georgia");
      word(g, "K O R E A N   R E S T A U R A N T", 195, 108, 16, 272);
    },
  );
  sign(
    -29.524,
    1.128,
    1.269,
    1.321,
    1.965,
    0,
    180,
    264,
    (g: CanvasRenderingContext2D) => {
      tile(g, 180, 264, "#e4dac1");
      word(g, "명가", 90, 26, 33, 142, dark);
      meal(g, 91, 101, 79, 1);
      meal(g, 92, 209, 54, 0);
    },
    192,
  );
  sign(
    -14.969,
    2.747,
    1.308,
    2.671,
    0.688,
    0,
    442,
    115,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "The UPS Store", 178, 58, 47, 348);
      pen(
        g,
        gold,
        "M363 19 Q395 2 431 19 L427 73 Q414 93 395 104 Q371 93 366 72 Z",
      );
      pen(
        g,
        "#523113",
        "M369 29 Q392 16 425 23 L423 72 Q414 85 395 96 Q378 86 370 70 Z",
      );
      word(g, "ups", 397, 55, 29, 52, gold);
    },
  );
  sign(
    -19.467,
    1.357,
    1.228,
    1.229,
    1.628,
    0,
    200,
    268,
    (g: CanvasRenderingContext2D) => {
      tile(g, 200, 268, "#f0efdf");
      g.fillStyle = "#406882";
      g.fillRect(0, 0, 200, 103);
      word(g, "Pack it.", 99, 33, 31, 177);
      word(g, "Ship it.", 99, 73, 31, 177);
      for (const [x, y, w] of [
        [17, 157, 79],
        [87, 199, 96],
        [92, 115, 58],
      ]) {
        g.fillStyle = "#ba8c54";
        g.fillRect(x, y, w, 53);
        g.fillStyle = "#886740";
        g.fillRect(x + w / 2 - 5, y, 10, 24);
      }
    },
    192,
  );
  sign(
    -1.845,
    2.703,
    1.335,
    1.036,
    1.036,
    0,
    200,
    200,
    (g: CanvasRenderingContext2D) => {
      circle(g, 100, 100, 99, "#565554");
      circle(g, 100, 100, 94, "#16161a");
      word(g, "KEN", 100, 87, 48, 148, white, "@ Georgia");
      word(g, "SUSHI HOUSE", 100, 129, 15, 151);
    },
    192,
  );
  for (const u of [-7.914, -4.792, -0.331, 4.182]) {
    sign(
      u,
      1.381,
      1.226,
      1.38,
      1.503,
      0,
      147,
      160,
      (g: CanvasRenderingContext2D) => {
        tile(g, 147, 160, "#d8d1c35a");
        word(g, "寿", 73, 71, 82, 89, "#98231e", "bold @ serif");
        word(g, "K E N   S U S H I", 74, 136, 12, 141, dark);
      },
      128,
    );
  }
}
