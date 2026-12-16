// Use the local build to inspect residency and deliberately interrupt a
// single download. The public site exposes no scene handles.
import { startGame } from "./start-game.ts";
import { chromium, devices } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    ...devices["iPhone 15 Pro"],
    viewport: { width: 874, height: 402 },
  });
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("crash", () => errors.push("Page crashed"));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => requests.push(new URL(r.url()).pathname));
  // A failed worker fetch immediately falls back to a second fetch on
  // the main thread. Interrupt the entire first load, including fallback.
  let offline = true,
    attempts = 0;
  await page.route("**/art/Plaza.glb*", (r) => {
    attempts++;
    return offline ? r.abort("failed") : r.continue();
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await startGame(page);
  await page.waitForFunction(() => !!window.debugGame);
  const travel = (id: string) =>
    page.evaluate((id: any) => debugGame.travel(debugGame.byId[id]), id);
  const visible = async (code: string, near = true) =>
    page.waitForFunction(
      ({ code, near }: { code: string; near: any }) => {
        const host = debugGame.world.group.getObjectByName(code);
        const detailed = host?.children.find((o: any) => o.name === code);
        return (
          host?.visible &&
          (near ? detailed?.visible : host.children[0].visible && !detailed)
        );
      },
      { code, near },
      { timeout: 14000 },
    );
  const buffers = () =>
    page.evaluate(() => {
      const used = new Set<any>();
      const { renderer, scene } = debugGame;
      if (renderer.getContext().isContextLost())
        throw Error("Lost the WebGL context");
      scene.traverse((o: any) => {
        if (!o.isMesh) return;
        for (const attr of [
          ...Object.values(o.geometry.attributes),
          o.geometry.index,
          o.instanceMatrix,
          o.instanceColor,
        ])
          if (attr?.array) used.add(attr.array.buffer);
      });
      return Math.round(
        [...used].reduce((n, b) => n + b.byteLength, 0) / 1048576,
      );
    });
  await visible("DC");
  await page.waitForTimeout(750);
  assert(!requests.includes("/art/West.glb"));
  assert(!requests.includes("/art/Plaza.glb"));
  const initial = await buffers();
  assert(initial < 80, "unexpected resident geometry at Davis Centre");
  const retry = page.waitForEvent("console", (m: any) =>
    m.text().includes("Showing distant mesh pending retry for Plaza"),
  );
  await travel("LZ");
  await retry;
  await visible("West");
  await visible("Plaza", false);
  const failed = attempts;
  assert.ok(failed > 0);
  offline = false;
  console.log("Plaza visible through an interrupted full-detail download");
  await visible("Plaza");
  assert.equal(attempts, failed + 1);
  console.log("Full detail returned on retry");
  assert(
    !requests.includes("/art/PSE.glb"),
    "Loaded Engineering 7 across the lot",
  );
  assert(
    !requests.includes("/art/E6.glb"),
    "Loaded Engineering 6 across the lot",
  );
  for (const id of ["SD", "DC", "LZ", "CC", "XI", "QS", "SD", "PSE", "DC"]) {
    await travel(id);
    await visible(
      { SD: "West", CC: "Court", XI: "Court", QS: "Court", LZ: "Plaza" }[id] ??
        id,
    );
    await page.waitForTimeout(721);
    const mib = await buffers();
    if (id === "LZ") assert(mib < 91, "Unexpected resident geometry at Lazeez");
    if (id === "QS") await visible("West", false);
    if (id === "DC") {
      await visible("West", false);
      assert(mib < initial + 8, "Geometry not released when returning to DC");
    }
    console.log(id, mib + " MiB");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
