// Run after scripts/city.ts. The zoomed-out atlas uses one background
// instead of fetching over a thousand street tiles when the map opens.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { cityExtent } from "../src/city-extent.ts";
import { tileSize, roadWidths } from "../src/city-plan.ts";

const read = (file: string) =>
  JSON.parse(readFileSync("public/city/" + file + ".json", "utf8"));
interface OverviewTile {
  x: number;
  z: number;
  a: number[][];
  b: number[][];
  r: number[][];
}
const tiles: OverviewTile[] = read("index").tiles.map((key: string) => {
  const [x, z] = key.split("_").map((n) => +n * tileSize);
  return { x, z, ...read("t/" + key) };
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const bytes = await page.evaluate(
    ({
      tiles,
      bounds,
      widths,
    }: {
      tiles: OverviewTile[];
      bounds: number[];
      widths: number[];
    }) => {
      const [left, top, right, bottom] = bounds;
      const canvas = document.createElement("canvas");
      canvas.width = 2304;
      canvas.height = Math.round(
        (canvas.width * (bottom - top)) / (right - left),
      );
      const g = canvas.getContext("2d")!;
      const scale = canvas.width / (right - left);
      g.scale(scale, scale);
      g.translate(-left, -top);
      g.fillStyle = "#182729";
      g.fillRect(left, top, right - left, bottom - top);
      g.lineCap = g.lineJoin = "round";
      const trace = (x: number, z: number, row: number[]) => {
        g.beginPath();
        for (let i = 1; i < row.length; i += 2)
          g.lineTo(x + row[i] / 10, z + row[i + 1] / 10);
      };
      for (const { x, z, a } of tiles)
        for (const row of a) {
          trace(x, z, row);
          g.fillStyle = ["#243e35", "#20362f", "#2a4437", "#384647", "#366778"][
            row[0]
          ];
          g.fill();
        }
      g.fillStyle = "#465452";
      for (const { x, z, b } of tiles)
        for (const row of b) {
          trace(x, z, row);
          g.fill();
        }
      for (let cls = 8; cls >= 0; cls--) {
        g.lineWidth = Math.max(widths[cls], (cls < 4 ? 1.32 : 0.86) / scale);
        g.strokeStyle = cls < 3 ? "#84908a" : cls < 6 ? "#586865" : "#354941";
        for (const { x, z, r } of tiles)
          for (const row of r)
            if (row[0] === cls) {
              trace(x, z, row);
              g.stroke();
            }
      }
      return canvas.toDataURL("image/webp", 0.88).split(",")[1];
    },
    { tiles, bounds: cityExtent, widths: roadWidths },
  );
  writeFileSync("public/city/overview.webp", Buffer.from(bytes, "base64"));
} finally {
  await browser.close();
}
