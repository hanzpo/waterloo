import type { Build } from "./build.ts";
import { avenueFittings } from "./avenue-fittings.ts";
import { avenueWalls } from "./avenue-walls.ts";
import { planWalls } from "./plan-walk.ts";

// Route plates from the Region's static GRT feed. Shelter and flag
// positions follow the photographs, as the stop pins are inside the lot.
const routes: Record<number, number[]> = {
  2674: [12, 19, 29],
  2675: [12, 19, 29, 202],
  3943: [12, 19, 29, 91, 202],
};
function lettering(
  g: CanvasRenderingContext2D,
  label: string | number,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold " + h + "px Arial";
  g.fillText(String(label), x, y, w);
}
function flag(id: number) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = "#edeee8";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#194378";
    g.fillRect(0, 0, w, h * 0.176);
    lettering(g, "GRT", w * 0.45, h * 0.089, w * 0.74, w * 0.257, "#f3f1e7");
    g.strokeStyle = "#71b561";
    g.lineWidth = w * 0.03;
    g.beginPath();
    g.moveTo(0, h * 0.16);
    g.bezierCurveTo(
      w * 0.52,
      h * 0.16,
      w * 0.84,
      h * 0.09,
      w * 0.97,
      h * 0.045,
    );
    g.stroke();
    lettering(g, id, w * 0.5, h * 0.252, w * 0.8, w * 0.176, "#1d3453");
    lettering(
      g,
      id === 2674 ? "SUNVIEW" : "PHILLIP",
      w * 0.5,
      h * 0.353,
      w * 0.89,
      w * 0.115,
      "#1d3453",
    );
    for (const [i, n] of routes[id].entries()) {
      const x = w * (0.099 + 0.422 * (i % 2)),
        y = h * (0.429 + 0.162 * Math.floor(i / 2));
      g.fillStyle = n === 202 ? "#17694a" : "#244e82";
      g.fillRect(x, y, w * 0.381, h * 0.134);
      lettering(
        g,
        n,
        x + w * 0.19,
        y + h * 0.073,
        w * 0.313,
        w * 0.174,
        "#f8f9ed",
      );
    }
    g.fillStyle = "#408658";
    g.fillRect(0, 0.945 * h, w, 0.055 * h);
  };
}

// Original art for the light boxes, in place of dated ad campaigns.
function boxPoster(trail: boolean) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = trail ? "#b1d8d4" : "#1f3848";
    g.fillRect(0, 0, w, h);
    g.fillStyle = trail ? "#f8ca8c" : "#eb9164";
    g.beginPath();
    g.arc(w * 0.72, h * 0.38, w * 0.23, 0, Math.PI * 2);
    g.fill();
    for (const [i, color] of ["#367974", "#225354", "#122f39"].entries()) {
      const y = h * (0.51 + i * 0.089);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(
        w * 0.34,
        y - 0.175 * h,
        w * 0.74,
        y + 0.12 * h,
        w,
        y - 0.104 * h,
      );
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.fill();
    }
    g.beginPath();
    g.moveTo(w * 0.127, h * 0.834);
    g.bezierCurveTo(
      w * 1.435,
      h * 0.688,
      w * 0.166,
      h * 0.613,
      w * 0.671,
      h * 0.561,
    );
    g.bezierCurveTo(
      w * 0.278,
      h * 0.637,
      w * 1.48,
      h * 0.687,
      w * 0.417,
      h * 0.834,
    );
    g.fillStyle = "#dfc387";
    g.fill();
    const ink = trail ? "#153749" : "#f2efe5";
    lettering(g, "EXPLORE", w * 0.5, h * 0.087, w * 0.794, w * 0.131, ink);
    lettering(
      g,
      trail ? "LAUREL TRAIL" : "WATERLOO",
      w * 0.5,
      h * 0.179,
      w * 0.836,
      w * 0.151,
      ink,
    );
    lettering(
      g,
      "GRAND RIVER TRANSIT",
      w * 0.5,
      h * 0.919,
      w * 0.847,
      w * 0.068,
      "#eaddc4",
    );
  };
}

export function avenueSigns(b: Build) {
  planWalls(b.walls, avenueWalls);
  for (const { plates, stations, adverts, stops } of avenueFittings) {
    for (const [x, z, y, d, name] of plates) {
      const a = d * Math.PI * 0.5;
      const sign = b.panel(
        x + 0.046 * Math.sin(a),
        y,
        z + 0.046 * Math.cos(a),
        2.414,
        0.493,
        a,
        (g, w, h) => {
          g.fillStyle = "#056553";
          g.fillRect(0, 0, w, h);
          g.strokeStyle = "#f1f1eb";
          g.lineWidth = h * 0.035;
          g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9);
          lettering(
            g,
            name,
            w * 0.5,
            h * 0.534,
            w * 0.89,
            h * 0.642,
            "#fffced",
          );
        },
        384,
      );
      sign.userData.range = 126;
    }
    for (const [x, z, y, a, id] of stations)
      b.panel(
        x + 0.104 * Math.sin(a),
        y,
        z + 0.104 * Math.cos(a),
        0.566,
        1.05,
        a,
        flag(id),
        192,
      );
    for (const [x, z, y, a] of adverts)
      b.panel(x, y, z, 1.08, 1.802, a, boxPoster(a > 0), 224);
    for (const [x, z, y, a] of stops)
      b.panel(
        x + 0.08 * Math.sin(a),
        y,
        z + 0.08 * Math.cos(a),
        0.703,
        0.703,
        a,
        (g, w, h) => {
          g.fillStyle = "#a21f1b";
          g.strokeStyle = "#fff6e7";
          g.lineWidth = 0.029 * w;
          g.beginPath();
          for (let i = 0; i < 8; i++) {
            const v = Math.PI * (0.125 + 0.25 * i);
            g.lineTo(
              w * (0.5 + 0.507 * Math.cos(v)),
              h * (0.5 + 0.507 * Math.sin(v)),
            );
          }
          g.closePath();
          g.fill();
          g.stroke();
          lettering(
            g,
            "STOP",
            w * 0.5,
            h * 0.506,
            w * 0.841,
            h * 0.35,
            "#fffcf0",
          );
        },
        160,
      );
  }
}
