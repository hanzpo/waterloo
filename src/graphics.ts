// The quality level is fixed when the page loads, because it selects the
// texture set, the canvas and the sky. A new level needs a reload.
const key = "graphics",
  retest = 14 * 864e5,
  levels = ["low", "medium", "high"],
  browser = typeof window !== "undefined";

export const handheld =
  browser &&
  (matchMedia("(pointer: coarse)").matches ||
    (navigator.maxTouchPoints > 1 &&
      /iPhone|iPad|Macintosh/.test(navigator.userAgent)));

// The high texture set does not fit in the memory a phone gives a tab.
export const choices = ["auto", ...levels.slice(0, handheld ? 2 : 3)];
const cap = (level: string) =>
  handheld && level === "high" ? "medium" : level;

export const graphics = {
  choice: "auto",
  scale: 1,
  ownScale: false,
  fps: false,
  measured: null as string | null,
  at: 0,
};

export function saveGraphics(change: {
  measured?: string;
  at?: number;
  scale?: number;
  choice?: string;
  ownScale?: boolean;
  fps?: boolean;
}) {
  Object.assign(graphics, change);
  try {
    localStorage.setItem(key, JSON.stringify(graphics));
  } catch {}
}

function load() {
  try {
    const saved: typeof graphics = JSON.parse(localStorage.getItem(key)!) ?? {};
    if (choices.includes(saved.choice)) graphics.choice = saved.choice;
    if (saved.scale >= 0.5 && saved.scale <= 1) graphics.scale = saved.scale;
    graphics.ownScale = saved.ownScale === true;
    graphics.fps = saved.fps === true;
    if (levels.includes(saved.measured!) && Date.now() - saved.at < retest) {
      graphics.measured = saved.measured;
      graphics.at = saved.at;
    }
  } catch {}
}

const shader = `#version 300 es
precision highp float;
uniform float seed;
out vec4 colour;
void main(){
 vec4 v=fract(gl_FragCoord.xyxy*vec4(.013,.017,.019,.023)+seed);
 for(int i=0;i<256;i++)v=v*v.yzwx*.7+v.wxyz*.3+.01;
 colour=v*1e-3;
}`;
const corners = `#version 300 es
void main(){
 gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);
}`;

// Shaded passes per millisecond. The passes add up, so that a GPU which
// drops hidden surfaces still shades every one of them.
function gpuSpeed() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return 0;
  try {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, corners],
      [gl.FRAGMENT_SHADER, shader],
    ] satisfies [number, string][]) {
      const part = gl.createShader(type)!;
      gl.shaderSource(part, source);
      gl.compileShader(part);
      gl.attachShader(program, part);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    const seed = gl.getUniformLocation(program, "seed"),
      pixel = new Uint8Array(4);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const run = (passes: number) => {
      const start = performance.now();
      for (let i = 0; i < passes; i++) {
        gl.uniform1f(seed, i * 0.01);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return performance.now() - start;
    };
    run(1);
    let passes = 4,
      time = run(passes);
    while (time < 16 && passes < 4096) time = run((passes *= 2));
    for (let i = 0; i < 2 && time < 60; i++) time = Math.min(time, run(passes));
    return passes / Math.max(time, 1);
  } finally {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

// Matrix products per microsecond, the work that each frame has most of.
function cpuSpeed() {
  const a = Array.from({ length: 16 }, (_, i) => Math.sin(i + 1) / 2),
    b = a.slice().reverse(),
    out = new Array(16).fill(0);
  let best = 0;
  for (let turn = 0; turn < 6; turn++) {
    const start = performance.now();
    let count = 0,
      time = 0;
    while (time < 5) {
      for (let n = 0; n < 2000; n++) {
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 16; j += 4)
            out[i + j] =
              a[i] * b[j] +
              a[i + 4] * b[j + 1] +
              a[i + 8] * b[j + 2] +
              a[i + 12] * b[j + 3];
        a[n & 15] = out[(n + 5) & 15] * 0.5 + 0.1;
      }
      count += 2000;
      time = performance.now() - start;
    }
    best = Math.max(best, count / time / 1000);
  }
  return best;
}

function speedTest() {
  return { gpu: gpuSpeed(), cpu: cpuSpeed() };
}

function measure() {
  let level = "medium";
  try {
    const { gpu, cpu } = speedTest();
    // An Apple M5 scores about 7 and 54.
    if (gpu < 0.9 || cpu < 11) level = "low";
    else if (gpu > 2.5 && cpu > 19) level = "high";
  } catch {}
  return cap(level);
}

interface Change {
  measured: string;
  at: number;
  scale?: number;
}

if (browser) {
  load();
  if (graphics.choice === "auto" && !graphics.measured) {
    const change: Change = { measured: measure(), at: Date.now() };
    if (!graphics.ownScale) change.scale = 1;
    saveGraphics(change);
  }
}

// The level that the next load will use, and the one this page runs at.
export const nextLevel = () =>
  graphics.choice === "auto"
    ? cap(graphics.measured ?? "medium")
    : graphics.choice;
export const level = browser ? nextLevel() : "high";
// The same texel size as the phone shadow map, over a smaller area.
export const smallShadows =
  level === "low" ? { span: 20, resolution: 640 } : null;
export const viewDistance = level === "low" ? 260 : 420;
// Allow for the camera boom and a fast car between visibility checks.
export const sceneryRange = viewDistance + 24;

// Watches the frames of a game in progress for a device that the test
// rated too high. Two slow spells in a row count. Fewer pixels help only
// when the frame waits for the GPU, so a slow CPU gets a lower level.
export function pacer({
  rescale,
  relevel,
}: {
  rescale: () => void;
  relevel: () => void;
}) {
  const gaps: number[] = [],
    works: number[] = [];
  let time = 0,
    slow = 0,
    told = false;
  const middle = (list: number[]) =>
    list.sort((a, b) => a - b)[list.length >> 1];
  return (gap: number, work: number) => {
    if (graphics.choice !== "auto" || told || !gap || gap > 400) return;
    gaps.push(gap);
    works.push(work);
    time += gap;
    if (time < 6000) return;
    const pace = middle(gaps),
      busy = middle(works);
    time = gaps.length = works.length = 0;
    if (pace < 36) return (slow = 0);
    if (++slow < 2) return;
    slow = 0;
    if (busy < pace * 0.6 && graphics.scale > 0.6 && !graphics.ownScale) {
      saveGraphics({
        scale: Math.max(0.6, Math.round(graphics.scale * 16) / 20),
      });
      return rescale();
    }
    told = true;
    const lower = levels[levels.indexOf(level) - 1];
    if (!lower) return;
    saveGraphics({ measured: lower, at: Date.now() });
    relevel();
  };
}
