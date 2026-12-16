import type { FrameStats } from "./debug-game.ts";
import { game, p } from "./game.ts";
import { graphics } from "./graphics.ts";
import { $ } from "./page.ts";
import { surface } from "./surface.ts";

// Counts frames over a span of time, then starts again.
function counter(span: number, done: (fps: number) => void) {
  let frames = 0,
    since = 0;
  return (now: number, restart = false) => {
    if (restart) {
      frames = 0;
      since = now;
      return;
    }
    frames++;
    if (now - since < span) return;
    done((frames * 1000) / (now - since));
    frames = 0;
    since = now;
  };
}

const show = counter(500, (fps) => {
  $("fps").textContent = Math.round(fps) + " FPS";
});
// A frame without a gap is the first one after a pause.
export function countFrame(now: number, gap: number) {
  if (graphics.fps) show(now, !gap);
}

export const reportStats = counter(2000, (fps) => {
  const { calls, triangles: tris } = game.renderer.info.render;
  const { state, x, y, z } = p;
  const stats: FrameStats = {
    fps,
    px: surface.scale,
    calls,
    tris,
    state,
    x,
    y,
    z,
  };
  window.stats = stats;
});
