import type { Material } from "three";
import type { Build } from "./build.ts";
import type { Frame } from "./plan.ts";
import type { lowerRegisters } from "./corner-floor.ts";
import type { eloraRegisters } from "./elora-floor.ts";
import type { iconRegisters } from "./icon-floor.ts";
import type { courtRegisters } from "./court-floor.ts";
import type { westRegisters } from "./west-plaza-floor.ts";
import { byId } from "./places.ts";
import { PI } from "./build.ts";
const white = "#efebe4";
export function pen(
  g: CanvasRenderingContext2D,
  colour: string | CanvasGradient,
  path: string,
  width?: number,
) {
  const p = new Path2D(path);
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.stroke(p);
  } else {
    g.fillStyle = colour;
    g.fill(p);
  }
}
export function word(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  w: number,
  colour = white,
  font = "bold @ Arial",
) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = font.replace("@", size + "px");
  g.fillStyle = colour;
  g.fillText(s, x, y, w);
}
export function tile(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  c: CanvasGradient | string,
) {
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
}
export function relief(g: CanvasRenderingContext2D) {
  g.shadowColor = "#000b";
  g.shadowBlur = 4;
  g.shadowOffsetY = 4;
  g.shadowOffsetX = 2;
}
export function circle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string | CanvasGradient,
) {
  g.beginPath();
  g.arc(x, y, r, 0, PI * 2);
  g.fillStyle = c;
  g.fill();
}
export function meal(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  course = 0,
) {
  g.save();
  g.translate(x, y);
  g.scale(r * 0.01, r * 0.0071);
  const broth = course === 1,
    bowl = broth ? "#2c1c12" : "#e9dfcd";
  g.shadowColor = "#1d150faa";
  g.shadowBlur = 12;
  g.shadowOffsetY = 6;
  circle(g, 0, 3, 99, bowl);
  g.shadowColor = "transparent";
  const shine = g.createRadialGradient(-35, -69, 1, 0, 0, 96);
  for (const [k, c] of [
    [0, "#fff7dc"],
    [0.79, "#f6e7d2"],
    [0.91, "#817163"],
    [1, "#dad5cd"],
  ] as [number, string][])
    shine.addColorStop(k, c);
  circle(g, 0, 0, 95, broth ? "#40332b" : shine);
  circle(g, 0, 0, 85, broth ? "#612312" : "#9b7655");
  circle(g, 0, 0, 80, broth ? "#b64219" : "#f9e8bb");
  if (broth) {
    pen(
      g,
      "#e6af74",
      "M-48 -40Q-89 11 -45 31L14 6L-14 -36Z M-3 -43 Q42 -39 31 -4 L12 4Z M32 26L50 -12L72 -4L57 44Z",
    );
    pen(
      g,
      "#eac593",
      "M-65 -22Q14 -56 51 36 M-52 -21 Q16 -52 47 44 M-18 -37 Q21 -59 66 -4",
      5,
    );
  } else {
    pen(g, "#5d7428", "M-21 64 Q-93 47 -69 -29L-36 -67Q-86 -37 -21 64Z");
    pen(g, "#ab4e1c", "M-31 -69 L9 -74 Q-25 -6 -28 43Z");
    pen(g, "#bc331e", "M32 -61 Q81 -28 64 16 L20 -1Z");
    pen(g, "#ef933b", "M46 55 Q17 82 -19 71L-17 12Z");
  }
  for (let i = 0; i < 96; i++) {
    const a = i * 2.379,
      r = Math.sqrt(i) * 7.476;
    g.save();
    g.translate(r * Math.sin(a), r * Math.cos(a));
    g.rotate(i);
    g.fillStyle = (
      broth
        ? ["#dd7948", "#577421", "#722817", "#9c491c", "#e3b380"]
        : ["#62852b", "#606612", "#cd5d26", "#7c391a", "#f4ddb0", "#d1b785"]
    )[i % (broth ? 5 : 6)];
    g.beginPath();
    g.ellipse(0, 0, 5.5 + 3 * Math.sin(i * 1.3), 2.73, 0, 0, 2 * PI);
    g.fill();
    g.restore();
  }
  if (!broth) {
    circle(g, -7, -2, 24, "#ffecd1");
    circle(g, -5, -5, 16, "#ef981a");
    circle(g, -11, -10, 5, "#ffe3b2");
  }
  g.restore();
}
export function shopPanels(b: Build, f: Frame, registers: any, y0: number) {
  for (const id of Object.keys(registers)) {
    const [u, v, dir, y = y0] = registers[id];
    const [x, z] = f.point(u, v);
    const { store, name } = byId[id];
    b.actions.push({
      building: id,
      x,
      z,
      y,
      shop: true,
      name:
        id === "LZ"
          ? "Order at Lazeez"
          : store.kind === "desk"
            ? name
            : (store.kind === "retail" ? "Shop at " : "Order at ") + name,
      store,
      face: f.angle + dir,
    });
  }
  b = b.raised(y0);
  return (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    a: number,
    dw: number,
    dh: number,
    draw: (g: any) => void,
    res = 512,
  ) => {
    const [x, z] = f.point(u, v);
    const p = b.panel(
      x,
      y,
      z,
      w,
      h,
      f.angle + a,
      (g, W, H) => {
        g.scale(W / dw, H / dh);
        draw(g);
      },
      res,
    );
    (p.material as any).side = 0;
    (p.material as any).depthWrite = false;
    p.renderOrder = 3;
    return p;
  };
}
