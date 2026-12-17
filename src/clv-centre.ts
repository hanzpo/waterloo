import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { axes, onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { plan } from "./clv-plan.ts";
import { layers } from "./clv-walls.ts";
import { northTerraces, southTerraces } from "./clv-terraces.ts";
import { villageLines } from "./clv-power.ts";
import { lakeTrees } from "./clv-grounds.ts";

export const lakeFrame = axes(...(plan.datum as [number, number, number]));
const { point, door } = lakeFrame;
function xyz([u, y, v]: number[]) {
  const [x, z] = point(u, v);
  return [x, y, z];
}
const ramps = plan.climbs.map(([start, end, w]) =>
  flight(xyz(start as number[]), xyz(end as number[]), w as number, 0),
);

export const lakeDoors = plan.doors.map(([u, v, a, w, y]) => ({
  ...door("CLV", u, v, a, w, y),
  clear: w - 0.156,
}));

export function lakeLevel(
  x: number,
  z: number,
  label: true,
): string | undefined;
export function lakeLevel(
  x: number,
  z: number,
  label?: false,
): number | undefined;
export function lakeLevel(x: number, z: number, label = false) {
  if (!label && z < -689 && z > -977) return northTerraces.level(x, z);
  if (!label && z > -615 && z < -482) return southTerraces.level(x, z);
  if (x < -1377 || z < -663 || x > -1329 || z > -628) return;
  if (!label) {
    for (const ramp of ramps) {
      const y = ramp.tread(x, z);
      if (y !== undefined) return y;
    }
  }
  const [u, v] = lakeFrame.local(x, z);
  for (const [name, y, polygon] of plan.floors) {
    if (!onPlan(u, v, polygon)) continue;
    return label ? (name ? "CLV · " + name : undefined) : y;
  }
  return undefined;
}

function lettering(lines: string[], bg: string, fg: string | number) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const row = h / lines.length;
    const directions = lines[0].includes("North Village");
    const monument = lines.at(-1) === "CLV-South";
    if (bg !== "transparent") {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
    }
    g.textBaseline = "middle";
    g.textAlign = directions ? "left" : "center";
    for (const [i, text] of lines.entries()) {
      let font = bg === "transparent" ? 0.81 : 0.639;
      const y = row * (i + 0.5);
      if (directions) {
        font = 0.625;
        const glyph = text[0];
        if (glyph !== " ") {
          g.fillStyle = "#f1be37";
          g.font = "bold " + row * 0.72 + "px Arial";
          g.fillText(glyph, w * 0.039, y);
        }
      }
      if (monument && i === 1) font = 0.88;
      g.fillStyle = (monument && i === lines.length - 1 ? "#f2d032" : fg) as
        string | CanvasGradient | CanvasPattern;
      g.font = "bold " + font * row + "px Arial";
      g.fillText(
        directions ? text.slice(1).trim() : text,
        directions ? w * 0.19 : w * 0.5,
        y,
        w * (directions ? 0.779 : 0.943),
      );
    }
  };
}

export function lakeVillage(b: Build, data: Campus) {
  villageLines(b);
  northTerraces.build(b, data, lettering);
  southTerraces.build(b, data, lettering);
  data.trees.push(...lakeTrees);
  planWalls(b.walls, layers, point);
  for (const [u, y, v, w, h, a, text, bg, fg] of plan.signs) {
    const [x, z] = point(u, v);
    b.panel(
      x,
      y,
      z,
      w,
      h,
      a + lakeFrame.angle,
      lettering(text.split("|"), bg, fg),
      text === "STOP" || w < 0.6 ? 192 : 512,
    );
  }
}
