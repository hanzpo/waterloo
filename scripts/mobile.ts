import { startGame, openDoors, scooterSpeed } from "./start-game.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
type TouchType = "touchStart" | "touchMove" | "touchEnd" | "touchCancel";

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const client = await page.context().newCDPSession(page);
  const touch = (
    type: TouchType,
    ...points: { id: number; x: number; y: number }[]
  ) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points,
    });
  const wait = (n: number) => page.waitForTimeout(n);
  const shot = async (name: string) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + name + ".png",
        scale: "css",
      });
  };
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await startGame(page);
  await openDoors(page);
  await shot("portrait");
  const rotate = async (width: number, height: number) => {
    await page.setViewportSize({ width, height });
    await wait(400);
  };
  const centre = async (id: string, index = 1) => {
    const r = await page.locator(id).boundingBox();
    return { id: index, x: r!.x + r!.width / 2, y: r!.y + r!.height / 2 };
  };
  const push = async (dx: number, dy: number, far = 45) => {
    const from = await centre("#stick");
    await touch("touchStart", from);
    const to = { ...from, x: from.x + dx * far, y: from.y + dy * far };
    await touch("touchMove", to);
    return to;
  };
  await rotate(844, 390);
  await shot("landscape");
  await push(0, -1);
  await page
    .locator("#use.available")
    .filter({ hasText: "Ride" })
    .waitFor({ timeout: 8500 });
  await touch("touchEnd");
  await page.locator("#use").tap();
  await push(0, -1);
  await scooterSpeed(page, true);
  await shot("mobile-scooter");
  await touch("touchEnd");
  await touch("touchStart", await centre("#brake"));
  await scooterSpeed(page, false);
  await touch("touchEnd");
  await page.locator("#use").filter({ hasText: "Off" }).tap();
  await page.locator("#speed").waitFor({ state: "hidden", timeout: 5000 });
  assert.ok(await page.locator("#brake").isHidden());
  console.log("Scooter ride, braking and parking passed");
  const pose = () =>
    page.evaluate(() => {
      if (!window.debugGame) return;
      const { p, camera } = debugGame;
      const m = camera.matrixWorld.elements;
      return { x: p.x, z: p.z, yaw: Math.atan2(m[8], m[10]) };
    });
  const before = (await pose())!;
  const thumb = await push(0, -1),
    look = { id: 2, x: 560, y: 150 };
  await touch("touchStart", thumb, look);
  await touch("touchMove", thumb, { ...look, x: 620 });
  await wait(430);
  assert.equal(await page.locator("#stick.active").count(), 1);
  await shot("multitouch");
  await touch("touchEnd");
  await wait(180);
  assert.equal(await page.locator("#stick.active").count(), 0);
  if (before) {
    // After the camera follows the scooter, forward depends on its heading.
    const { x, z, yaw } = (await pose())!;
    assert.ok(Math.hypot(x - before.x, z - before.z) > 0.2);
    assert.ok(Math.cos(yaw - before.yaw) < 0.99);
    console.log("Moved and rotated camera", x, z, yaw);
  }
  await page.locator("#mini").tap();
  await shot("landscape-map");
  await page.locator("#list button").filter({ hasText: "Lazeez" }).tap();
  await page.locator("#travel").tap();
  // The storefront is part of the outdoor scene. Walk through the moving
  // leaves and up to the counter in one gesture.
  await push(0, -1, 90);
  assert.equal(await page.locator("#stick .run").count(), 1);
  await page
    .locator("#use.available")
    .filter({ hasText: "Order" })
    .waitFor({ timeout: 12000 });
  await touch("touchEnd");
  await wait(240);
  assert.equal(
    await page.locator("#location").textContent(),
    "Lazeez Shawarma",
  );
  await shot("mobile-action");
  await page.locator("#use").tap();
  await page.locator("dialog button").filter({ hasText: "Chicken wrap" }).tap();
  await page.getByText("2 lines", { exact: true }).tap();
  assert.equal(await page.locator("#cash").innerText(), "$15.50");
  await page.locator("#pause").tap();
  await page.getByText("Back to Davis Centre", { exact: true }).tap();
  await rotate(667, 320);
  await shot("small");
  await push(1, 0);
  await rotate(320, 667);
  await touch("touchCancel");
  await wait(100);
  assert.equal(await page.locator("#stick.active").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Landscape, simultaneous touch, sprint, map, ordering, pause and rotation passed",
  );
} finally {
  await browser.close();
}
