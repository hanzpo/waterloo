// Reproduce the eastward camera turn on WebKit. This is not a hardware RAM test.
import assert from "node:assert/strict";
import { startGame } from "./start-game.ts";
import { webkit, devices } from "playwright";
const browser = await webkit.launch();
try {
  const page = await browser.newPage({
    ...devices["iPhone 15 Pro"],
    viewport: { width: 402, height: 874 },
  });
  const errors: string[] = [],
    textures = new Set<string>(),
    models = new Set<string>();
  let navigations = 0;
  page.on("crash", () => errors.push("WebKit crashed"));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) navigations++;
  });
  page.on("response", (r) => {
    const path = new URL(r.url()).pathname;
    if (path.endsWith(".distant") || path.endsWith(".glb")) {
      if (!r.ok()) errors.push(path + " unavailable");
      else models.add(path);
    }
    if (path.endsWith(".webp")) {
      textures.add(path);
      if (!r.ok()) errors.push(path + " unavailable");
    }
  });
  page.on("console", (m) => {
    if (
      m.type() === "error" ||
      /no image data|shader error|context lost|out of memory|using original mesh|pending retry/i.test(
        m.text(),
      )
    )
      errors.push(m.text().slice(0, 210));
  });
  await page.addInitScript(() => {
    window.contextLosses = 0;
    addEventListener("webglcontextlost", () => window.contextLosses++, true);
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await startGame(page);
  const wait = (n: number) => page.waitForTimeout(n);
  await wait(660);
  await page.setViewportSize({ width: 874, height: 402 });
  await wait(980);
  // Use two drags, keeping the pointer inside the viewport for iOS.
  const heading = () =>
    page.evaluate(() => {
      const g = window.debugGame;
      return (
        g &&
        Math.atan2(g.camera.position.x - g.p.x, g.camera.position.z - g.p.z)
      );
    });
  async function turn(name: string, dx: number) {
    const from = await heading();
    const x = 437 - dx / 2;
    await page.mouse.move(x, 165);
    await page.mouse.down();
    await page.mouse.move(x + dx, 165, { steps: 14 });
    await page.mouse.up();
    await wait(510);
    const to = await heading();
    if (from !== undefined)
      assert(
        Math.abs(Math.sin((to - from) * 0.5)) > 0.46,
        "No camera turn at " + name,
      );
    const stats = await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
      const gl = canvas.getContext("webgl2");
      const g = window.debugGame;
      return {
        ready:
          !!gl &&
          !gl.isContextLost() &&
          !window.contextLosses &&
          !document.querySelector("#loading"),
        textures: g?.renderer.info.memory.textures,
        triangles: g?.renderer.info.render.triangles,
      };
    });
    assert(stats.ready, name);
    console.log(name, stats);
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + name + ".jpg",
        scale: "css",
      });
  }
  assert(models.has("/mobile/art/West.distant"));
  assert(models.has("/mobile/art/Court.distant"));
  assert(!models.has("/art/Court.glb"), "Full court loaded on startup");
  assert(models.has("/art/DC.glb"));
  assert(!models.has("/art/West.glb"), "Distant shops loaded in full at spawn");
  await turn("DC towards Plaza", -449);
  await turn("DC return", 449);
  async function travel(label: string) {
    await page.locator("#mini").tap();
    await page.locator("#list button").filter({ hasText: label }).first().tap();
    await page.locator("#travel").tap();
    await wait(750);
  }
  for (let i = 1; i <= 2; i++) {
    await travel("Lazeez");
    await turn("Plaza " + i, 620);
    await turn("Lazeez " + i, -620);
    await travel(i === 1 ? "D Spot Dessert" : "Qing Shu");
    await turn("Court " + i, -517);
    await turn("Return " + i, 517);
    await travel("Davis Centre");
    await turn("East " + i, -449);
  }
  assert(models.has("/art/West.glb") && models.has("/art/Plaza.glb"));
  assert(models.has("/art/Court.glb"));
  assert.equal(navigations, 1, "Unexpected Safari reload");
  assert(textures.size > 1);
  assert(
    [...textures].every((p) => p.startsWith("/mobile/")),
    JSON.stringify([...textures].filter((p) => !p.startsWith("/mobile/"))),
  );
  assert.deepEqual(errors, []);
  console.log(
    "WebKit kept one page and context through rotation, camera turns and map travel",
  );
} finally {
  await browser.close();
}
