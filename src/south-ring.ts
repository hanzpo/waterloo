import type { Build } from "./build.ts";
import { streetPlates, medianPlates } from "./seagram-heads.ts";
import { platformPoint } from "./south-benches.ts";
import { southGateway } from "./south-gateway.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./south-ring-walls.ts";
import { hAngle, hPoint } from "./h-grade.ts";
import { southGrade } from "./south-grade.ts";

function panelH(
  b: Build,
  u: number,
  v: number,
  y: number,
  width: number,
  h: number,
  a: number,
  draw: (g: CanvasRenderingContext2D) => void,
  px = 256,
  offset = 0.044,
) {
  const [x, z] = hPoint(u, v);
  const angle = hAngle + a;
  b.panel(
    x + offset * Math.sin(angle),
    southGrade(x, z)! + y,
    z + offset * Math.cos(angle),
    width,
    h,
    angle,
    (g, w, t) => {
      g.scale(w / width, t / h);
      draw(g);
    },
    px,
  );
}

function letters(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  width: number,
  color = "#191c20",
) {
  g.save();
  g.translate(x, y);
  g.fillStyle = color;
  g.font = "bold 100px Arial";
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.scale(width / g.measureText(text).width, size * 0.01);
  g.fillText(text, 0, 0);
  g.restore();
}

function gateSign(g: CanvasRenderingContext2D, exit = true) {
  g.fillStyle = "#e0e4dc";
  g.fillRect(0, 0, 0.532, 0.83);
  g.strokeStyle = "#253125";
  g.lineWidth = 0.009;
  g.strokeRect(0.015, 0.018, 0.503, 0.793);
  letters(g, exit ? "EXIT" : "ENTRY", 0.266, 0.162, 0.154, 0.369);
  letters(g, "ONLY", 0.266, 0.303, 0.143, 0.404);
  letters(g, exit ? "NO ENTRY" : "LOT H", 0.266, 0.57, 0.061, 0.378, "#8b241d");
  letters(
    g,
    exit ? "Visitor entrance" : "Visitor parking",
    0.266,
    0.676,
    0.033,
    0.37,
  );
  letters(g, exit ? "←   Ring Road" : "Pay at exit", 0.266, 0.736, 0.033, 0.3);
}
function visitor(g: CanvasRenderingContext2D) {
  g.fillStyle = "#14171a";
  g.fillRect(0, 0, 0.941, 2.267);
  g.fillStyle = "#107b56";
  g.beginPath();
  g.arc(0.47, 0.403, 0.312, 0, 2 * Math.PI);
  g.fill();
  letters(g, "P", 0.47, 0.429, 0.466, 0.301, "#eff1ed");
  letters(g, "H Lot", 0.47, 0.817, 0.152, 0.542, "#f6c951");
  letters(g, "Visitor", 0.47, 1.031, 0.104, 0.513, "#ecebe5");
  letters(g, "Parking", 0.47, 1.147, 0.103, 0.572, "#ecebe5");
  letters(g, "after 6 pm", 0.47, 1.268, 0.087, 0.659, "#ecebe5");
  letters(g, "←", 0.47, 1.525, 0.164, 0.26, "#ecebe5");
  g.fillStyle = "#eba917";
  g.beginPath();
  g.moveTo(0, 1.828);
  g.lineTo(0.941, 1.708);
  g.lineTo(0.941, 2.267);
  g.lineTo(0, 2.267);
  g.fill();
}

export function southRing(b: Build) {
  planWalls(b.walls, layers);
  southGateway(b);
  junctionSigns(b);
  tathamSigns(b);
  for (const [u, v, a] of [
    [-8.672, -7.994, Math.PI + 0.095],
    [-145.516, -9.443, Math.PI - 0.012],
    [96.937, 19.941, -0.215],
    [108.267, 22.867, -0.222],
    [71.706, 7.383, Math.PI / 2 - 0.051],
  ])
    panelH(
      b,
      u,
      v,
      2.412,
      0.758,
      0.758,
      a,
      (g: CanvasRenderingContext2D) => {
        g.fillStyle = "#ae2018";
        g.strokeStyle = "#fbf6df";
        g.lineWidth = 0.021;
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI * (i + 0.5) * 0.25;
          g.lineTo(0.379 + 0.389 * Math.cos(a), 0.379 + 0.389 * Math.sin(a));
        }
        g.closePath();
        g.fill();
        g.stroke();
        letters(g, "STOP", 0.379, 0.387, 0.24, 0.56, "#faf6e8");
      },
      192,
      0.083,
    );
  panelH(
    b,
    108.267,
    22.867,
    1.586,
    0.779,
    0.354,
    -0.222,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#e9e4d8";
      g.fillRect(0, 0, 0.779, 0.354);
      letters(g, "CROSS TRAFFIC", 0.39, 0.116, 0.079, 0.654);
      letters(g, "DOES NOT STOP", 0.39, 0.237, 0.086, 0.659);
    },
    160,
    0.078,
  );
  panelH(
    b,
    108.267,
    22.867,
    1.084,
    0.719,
    0.201,
    -0.222,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#246342";
      g.fillRect(0, 0, 0.719, 0.201);
      letters(g, "Ring Road", 0.351, 0.11, 0.131, 0.543, "#eeeede");
    },
    164,
    0.078,
  );
  avenueStop(b);
  avenueStop(b, true);
  stopFlag(
    b,
    [46.814, -9.739],
    Math.PI / 2,
    "2515",
    "30",
    "Ring Rd. / SCH",
    2.61,
  );
  restrictionPlate(b, [40.986, -9.197], -0.084, 2.217);
  for (const [u, v] of [
    [-3.101, 14.172],
    [0.995, 14.369],
  ])
    panelH(b, u, v, 1.906, 0.532, 0.83, Math.PI, gateSign, 192);
  panelH(
    b,
    -155.976,
    16.688,
    1.906,
    0.532,
    0.83,
    Math.PI,
    (g: CanvasRenderingContext2D) => gateSign(g, false),
    192,
  );
  panelH(b, -161.369, 8.076, 1.294, 0.941, 2.267, Math.PI, visitor, 288, 0.073);
}

function stopFlag(
  b: Build,
  flag: [number, number],
  side: number,
  id: string,
  routes: string,
  street: string,
  height: number,
) {
  panelH(
    b,
    ...flag,
    height,
    0.485,
    0.916,
    side,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#e4e2d8";
      g.fillRect(0, 0, 0.485, 0.916);
      g.fillStyle = "#195680";
      g.fillRect(0, 0, 0.485, 0.281);
      letters(g, "GRT", 0.239, 0.13, 0.16, 0.319, "#ecf0f1");
      letters(g, id, 0.243, 0.429, 0.149, 0.34);
      letters(
        g,
        routes,
        0.242,
        0.609,
        0.077,
        routes.length < 3 ? 0.102 : 0.389,
      );
      letters(g, street, 0.242, 0.77, 0.047, 0.353);
      g.fillStyle = "#3e7c91";
      g.fillRect(0, 0.825, 0.485, 0.093);
    },
    192,
    0.048,
  );
}
function restrictionPlate(
  b: Build,
  restriction: [number, number],
  side: number,
  height: number,
) {
  panelH(
    b,
    ...restriction,
    height,
    0.368,
    0.679,
    side,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#e4e4da";
      g.fillRect(0, 0, 0.369, 0.681);
      letters(g, "P", 0.185, 0.189, 0.221, 0.116);
      g.strokeStyle = "#a1342f";
      g.lineWidth = 0.027;
      g.beginPath();
      g.arc(0.186, 0.19, 0.142, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(0.072, 0.078);
      g.lineTo(0.287, 0.289);
      g.stroke();
      letters(g, "BUS", 0.186, 0.399, 0.089, 0.176);
      letters(g, "STOP", 0.186, 0.512, 0.092, 0.245);
      letters(g, "↗", 0.193, 0.608, 0.071, 0.129);
    },
    164,
    0.048,
  );
}
function avenueStop(b: Build, east = false) {
  const side = (east ? -1 : 1) * Math.PI * 0.5;
  const flag: [number, number] = east ? [149.792, 89.148] : [42.914, 61.467];
  const restriction: [number, number] = east
    ? [117.452, 88.529]
    : [44.211, 61.768];
  stopFlag(
    b,
    flag,
    side,
    east ? "1090" : "2676",
    "12   29   202",
    "University Ave.",
    2.622,
  );
  restrictionPlate(b, restriction, side, 2.521);
  for (const [i, [t, w]] of [
    [-2.814, 0.763],
    [2.38, 0.804],
    [4.386, 1.069],
  ].entries()) {
    if (east && i !== 2) continue;
    const [x, z] = platformPoint(east ? -4.102 : t, -0.598, east);
    b.panel(
      x,
      east ? -3.402 : -3.741,
      z,
      w - 0.04,
      1.017,
      east ? hAngle + Math.PI - 0.024 : hAngle - 0.023,
      (g, W, H) => {
        g.scale(W / 300, H / 384);
        if (i === 2) {
          g.fillStyle = "#e0e2dd";
          g.fillRect(0, 0, 300, 384);
          g.fillStyle = "#235b7e";
          g.fillRect(0, 0, 300, 42);
          letters(
            g,
            "University Ave. / University of Waterloo",
            149,
            23,
            15,
            269,
            "#f0f0ee",
          );
          for (const [j, id] of ["12", "29", "202"].entries()) {
            const y = 67 + j * 102;
            letters(g, id, 34, y + 23, 21, 32);
            g.strokeStyle = ["#2a5d7c", "#40744e", "#b45830"][j];
            g.lineWidth = 4;
            g.stroke(new Path2D("M72 " + (y + 8) + "h92l16 15h96"));
            for (let k = 0; k < 8; k++) {
              g.fillStyle = "#757e83";
              g.fillRect(69 + k * 28, y + (k < 4 ? 4 : 19), 5, 9);
            }
            for (let k = 0; k < 4; k++) {
              g.fillStyle = "#b5bab8";
              g.fillRect(66, y + 31 + k * 10, 216, 6);
            }
          }
        } else {
          g.fillStyle = i ? "#142925" : "#142231";
          g.fillRect(0, 0, 300, 384);
          letters(g, "G R T", 55, 44, 25, 76, "#d6d5cc");
          letters(g, i ? "Share" : "Plan", 150, 125, 63, 222, "#e4e7e6");
          letters(
            g,
            i ? "the ride" : "your trip",
            150,
            187,
            55,
            224,
            "#c5d59b",
          );
          g.strokeStyle = "#ededdd";
          g.lineWidth = 6;
          g.stroke(new Path2D("M27 276h62l24-34h156M44 298h172l29-35h32"));
          letters(g, "Grand River Transit", 150, 349, 20, 227, "#d0d2c8");
        }
      },
      236,
    );
  }
}

function junctionSigns(b: Build) {
  for (const [u, v, h, d, name] of streetPlates) {
    panelH(
      b,
      u,
      v,
      h - southGrade(...hPoint(u, v))!,
      1.896,
      0.45,
      (d * Math.PI) / 2,
      (g: CanvasRenderingContext2D) => {
        g.fillStyle = "#22624d";
        g.fillRect(0, 0, 1.896, 0.45);
        g.strokeStyle = "#d7e4d5";
        g.lineWidth = 0.012;
        g.strokeRect(0.019, 0.019, 1.858, 0.412);
        letters(
          g,
          name,
          0.942,
          0.237,
          0.289,
          name.startsWith("U") ? 1.72 : 1.495,
          "#f1f1de",
        );
      },
      352,
    );
  }
  for (const [u, v, y, d] of medianPlates) {
    const dy = y - southGrade(...hPoint(u, v))!;
    panelH(
      b,
      u,
      v,
      dy + 1.997,
      0.681,
      0.91,
      (d * Math.PI) / 2,
      (g: CanvasRenderingContext2D) => {
        g.fillStyle = "#e3e3db";
        g.fillRect(0, 0, 0.681, 0.91);
        g.fillStyle = "#171714";
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0.296, 0);
        g.lineTo(0, 0.399);
        g.fill();
        g.fill(
          new Path2D(
            "M.139 .859V.584L.411 .258L.325 .189L.565 .068L.579 .344L.503 .325L.266 .63V.859Z",
          ),
        );
      },
      160,
    );
    panelH(
      b,
      u,
      v,
      dy + 0.923,
      0.371,
      1.176,
      (d * Math.PI) / 2,
      (g: CanvasRenderingContext2D) => {
        g.fillStyle = "#d99932";
        g.fillRect(0, 0, 0.371, 1.176);
        g.fillStyle = "#1c1a18";
        for (let i = -1; i < 3; i++) {
          const y = i * 0.396;
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(0.371, y + 0.282);
          g.lineTo(0.371, y + 0.459);
          g.lineTo(0, y + 0.181);
          g.fill();
        }
      },
      96,
    );
  }
}

function tathamSigns(b: Build) {
  for (const [x, z, a, w, lines] of [
    [
      125.175,
      395.418,
      -1.746,
      2.816,
      [
        "WILLIAM M. TATHAM CENTRE",
        "FOR CO-OPERATIVE EDUCATION",
        "AND CAREER ACTION",
      ],
    ],
    [
      105.089,
      411.452,
      0.191,
      2.172,
      ["J.G. HAGEY HALL", "OF THE HUMANITIES", "HUMANITIES THEATRE"],
    ],
  ] satisfies [number, number, number, number, string[]][]) {
    for (const offset of [0, Math.PI]) {
      const rot = a + offset;
      b.panel(
        x + Math.sin(rot) * 0.156,
        southGrade(x, z)! + 1.345,
        z + Math.cos(rot) * 0.156,
        w - 0.044,
        0.941,
        rot,
        (g, W, H) => {
          g.fillStyle = "#e9e9e2";
          g.fillRect(0, 0, W, H);
          for (const [i, line] of lines.entries())
            letters(
              g,
              line,
              0.5 * W,
              (0.173 + 0.228 * i) * H,
              (i ? 0.127 : 0.163) * H,
              Math.min(0.888 * W, line.length * 0.0294 * W * (i ? 1 : 1.238)),
            );
          letters(g, "WATERLOO", 0.49 * W, 0.861 * H, 0.113 * H, 0.31 * W);
          g.fillStyle = "#ebae31";
          g.fillRect(W * 0.141, 0.804 * H, W * 0.163, 0.031 * H);
          g.fillRect(W * 0.141, 0.874 * H, W * 0.124, 0.032 * H);
        },
        320,
      );
    }
  }
  for (const [i, x] of [115.236, 120.788, 125.707].entries()) {
    b.panel(
      x,
      southGrade(x, 325.127)! + 1.841,
      325.172,
      0.45,
      0.61,
      0,
      (g, w, h) => {
        g.fillStyle = "#f3f1e8";
        g.fillRect(0, 0, w, h);
        g.fillStyle = i < 2 ? "#25618c" : "#346a45";
        g.fillRect(0.1 * w, 0.067 * h, 0.8 * w, 0.531 * h);
        letters(
          g,
          i < 2 ? "♿" : "P",
          0.5 * w,
          0.335 * h,
          0.372 * h,
          0.48 * w,
          "#f9f6e9",
        );
        letters(
          g,
          i < 2 ? "ACCESSIBLE" : "PARKING",
          0.5 * w,
          0.725 * h,
          0.099 * h,
          0.816 * w,
        );
        letters(g, "PERMIT ONLY", 0.5 * w, 0.863 * h, 0.082 * h, 0.813 * w);
      },
      144,
    );
  }
  for (const z of [396.09, 355.87, 370.38]) {
    const x = z === 396.09 ? 110.32 : z === 355.87 ? 110.37 : 110.27;
    b.panel(
      x + 0.131,
      southGrade(x, z)! + 1.631,
      z,
      0.368,
      0.552,
      Math.PI / 2,
      (g, w, h) => {
        g.fillStyle = "#eeeae2";
        g.fillRect(0, 0, w, h);
        letters(g, "P", w * 0.5, h * 0.289, 0.278 * h, 0.29 * w);
        g.strokeStyle = "#aa2224";
        g.lineWidth = 0.077 * w;
        g.beginPath();
        g.arc(0.5 * w, 0.28 * h, 0.333 * w, 0, 6.284);
        g.stroke();
        g.beginPath();
        g.moveTo(0.213 * w, 0.108 * h);
        g.lineTo(0.767 * w, 0.445 * h);
        g.stroke();
        letters(
          g,
          "FIRE ROUTE",
          w * 0.5,
          h * 0.71,
          0.1 * h,
          0.853 * w,
          "#ab2229",
        );
        letters(g, "↔", w * 0.5, h * 0.868, 0.126 * h, 0.628 * w);
      },
      144,
    );
  }
}
