import type { Build } from "./build.ts";
import { clubPoster, posterColours } from "./club-poster-art.ts";
import { clubs, northClubs, southClubs } from "./stc-clubs.ts";

export function clubPanels(b: Build, level: number) {
  b.panel(30.11, level + 1.549, 73.315, 2.979, 1.324, Math.PI, directory, 960);
  for (const {
    number,
    art: [x, z, angle],
  } of clubs) {
    const mesh = b.panel(
      x + 0.042 * Math.sin(angle),
      level + 1.716,
      z + 0.042 * Math.cos(angle),
      0.763,
      1.081,
      angle,
      (ctx, w, h) => clubPoster(ctx, w, h, number),
      288,
    );
    mesh.userData.range = 16;
    mesh.userData.eyeMin = level - 0.54;
    mesh.userData.eyeMax = level + 4.98;
  }
}

// Viewed facing south, with the gallery to the left and the café to the right.
function directory(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.save();
  ctx.scale(width / 960, height / 427);
  ctx.fillStyle = "#132b43";
  ctx.fillRect(0, 0, 960, 427);
  ctx.fillStyle = "#fbca49";
  ctx.fillRect(37, 27, 82, 6);
  ctx.font = "bold 32px Arial";
  ctx.fillStyle = "#f4efe4";
  ctx.fillText("Science Society   /   Club rooms", 37, 71);
  ctx.font = "bold 21px Arial";
  ctx.fillText("STC    1819", 810, 69);
  for (const row of [southClubs, northClubs])
    for (const [
      column,
      {
        name,
        number,
        x,
        edge: [a, b],
      },
    ] of row.entries()) {
      const south = row === southClubs;
      const i = row.length - 1 - column,
        w = (886 - 16 * (row.length - 1)) / row.length;
      const left = 37 + i * (w + 16),
        top = south ? 95 : 269;
      ctx.fillStyle = posterColours(number)[0];
      ctx.fillRect(left, top, w, 109);
      ctx.fillStyle = posterColours(number)[2];
      ctx.fillRect(left, top, w, 6);
      ctx.fillStyle = "#f4efe4";
      ctx.font = "bold 23px Arial";
      ctx.fillText(number, left + 16, top + 42);
      ctx.font = "bold 38px Arial";
      ctx.fillText(name, left + 16, top + 88, w - 24);
      ctx.fillRect(
        left + (w * (b - x)) / (b - a) - 16.5,
        south ? top + 109 : top - 6,
        33,
        6,
      );
    }
  ctx.font = "bold 22px Arial";
  ctx.fillStyle = "#fbca49";
  ctx.fillText("←   East gallery", 39, 245);
  ctx.fillText("Café   →", 828, 245);
  ctx.restore();
}
