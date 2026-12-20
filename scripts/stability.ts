// Run against Vite. A stationary view should survive a change in depth
// quantization.
// Capture within a frame so students, doors, sun and traffic cannot move.
import type { Destination, SceneMesh } from "../src/types.ts";
import { startGame } from "./start-game.ts";
import { chromium } from "playwright";
import { DynamicDrawUsage } from "three";
import { openings } from "../src/openings.ts";

type View = [
  id: string,
  x?: number,
  y?: number,
  z?: number,
  u?: number,
  v?: number,
  w?: number,
];

const views: View[] = [
  ["Plaza drive", 435.7, 5.33, 104.2, 486, 5, 108],
  ["parking", 418, 5.24, 79, 457, 5, 66],
  ["arcade", 482, 6.02, 109.98, 542, 6, 102],
];
for (const [code, d, l = 0] of [
  ["CP", -2],
  ["CP", 3],
  ["KS", 3],
  ["CC", 12],
  ["DS", 3],
  ["SUB", 3],
  ["HG", -1.4, 1.4],
  ["AD", -1.4, 1.4],
  ["IP", 3],
  ["RC", 1.8, 4.8],
  ["WF", -4.3, 0.14],
  ["LZ", 12],
  ["SD", 3],
  ["PH", 3],
] satisfies [string, number, number?][]) {
  const { x, y, z, nx, nz } = openings.find((a) => a.building === code)!;
  views.push([
    code + " " + d,
    x + nx * d + nz * l,
    y + 1.62,
    z + nz * d - nx * l,
    x - (l ? nx * (d < 0 ? 5 : 0) : nz * 1.1),
    y + (l ? (d < 0 ? 1.23 : 2.019) : 1.379),
    z - (l ? nz * (d < 0 ? 5 : 0) : -nx * 1.1),
  ]);
}
for (const code of [
  "DC",
  "MC",
  "M3",
  "QNC",
  "STC",
  "AHS",
  "BMH",
  "LIB",
  "E5",
  "PSE",
  "E6",
])
  views.push([code]);

async function check({
  view: [id, x, y, z, u, v, w],
  DynamicDrawUsage,
}: {
  view: View;
  DynamicDrawUsage: number;
}) {
  const { p, byId, travel, scene, camera, renderFrame, renderer, pose, world } =
    debugGame;
  if (x === undefined) travel(byId[id]);
  else {
    travel({
      x,
      z,
      angle: Math.atan2(x - u!, z! - w!),
    } as Destination);
    p.place(x, z!, 0, y! - 1.66);
  }
  for (let i = 0; i < 14; i++) await new Promise(requestAnimationFrame);
  if (x !== undefined) {
    camera.position.set(x, y!, z);
    camera.fov = 66;
    camera.lookAt(u!, v!, w!);
  }
  pose.root.visible = false;
  const { width, height } = renderer.domElement;
  const paper = new OffscreenCanvas(width, height).getContext("2d", {
    willReadFrequently: true,
  })!;
  const previous = camera.near;
  renderer.look.grain = 0;
  function draw(near: number) {
    camera.near = near;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderFrame(scene);
    paper.drawImage(renderer.domElement, 0, 0);
    return paper.getImageData(0, 0, width, height).data;
  }
  // Exclude occlusion queries from these extra draws.
  const probes: SceneMesh[] = [],
    clipped: SceneMesh[] = [],
    layouts: SceneMesh[] = [];
  world.group.traverseVisible((object) => {
    const o = object as SceneMesh;
    if (o.name === "Sightline") probes.push(o);
    if (o.userData.fixedLayout && o.layers.mask === 0) layouts.push(o);
    if (
      o.isMesh &&
      o.frustumCulled &&
      o.geometry.index?.usage === DynamicDrawUsage
    )
      clipped.push(o);
  });
  function reference(full: boolean) {
    for (const o of clipped) o.frustumCulled = !full;
    for (const o of layouts) {
      if (full) o.layers.set(0);
      else o.layers.disableAll();
      for (const c of o.children) c.visible = !full;
    }
  }
  for (const o of probes) o.visible = false;
  try {
    draw(previous);
    const a = draw(previous);
    // A turn which changes the selected runs must produce the same pixels
    // as submitting every face, including during the light pass.
    reference(true);
    const full = draw(previous);
    reference(false);
    const b = draw(previous * 1.07);
    let unstable = 0,
      peak = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (
        a[i] !== full[i] ||
        a[i + 1] !== full[i + 1] ||
        a[i + 2] !== full[i + 2]
      )
        throw Error("Off-screen culling changed a pixel at " + id);
      let d = 0;
      for (let j = i; j < i + 3; j++) d = Math.max(d, Math.abs(a[j] - b[j]));
      if (d > 20) unstable++;
      peak = Math.max(peak, d);
    }
    if (!a.some((v, i) => i % 4 !== 3 && v))
      throw Error("Invalid frame at " + id);
    return { id, unstable, peak, pixels: width * height };
  } finally {
    reference(false);
    for (const o of probes) o.visible = true;
    renderer.look.grain = 0.02;
    camera.near = previous;
    camera.updateProjectionMatrix();
    pose.root.visible = true;
  }
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-gpu", "--use-angle=metal"],
});
try {
  for (const phone of [false, true]) {
    const page = await browser.newPage({
      isMobile: phone,
      hasTouch: phone,
      viewport: { width: 894, height: 434 },
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 300));
    });
    await page.goto(process.env.URL || "http://127.0.0.1:5173/");
    await startGame(page);
    await page.waitForFunction(() => window.debugGame);
    const results: {
      id: string;
      unstable: number;
      peak: number;
      pixels: number;
    }[] = [];
    for (const view of views)
      results.push(
        await page.evaluate(check, {
          view,
          DynamicDrawUsage,
        }),
      );
    console.log(phone ? "Touch" : "Desktop");
    console.table(results);
    // A few multisampled edges and the distant clip plane can change.
    // Flag broad, visible overlaps. Review individual views for small seams.
    for (const r of results)
      if (r.unstable > r.pixels * 0.0006)
        errors.push(r.id + " changed at " + r.unstable + " pixels");
    await page.close();
    if (errors.length) throw Error(errors.join("\n"));
  }
} finally {
  await browser.close();
}
