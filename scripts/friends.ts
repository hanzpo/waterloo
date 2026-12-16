import type { SceneMesh } from "../src/types.ts";
import { startGame, openDoors } from "./start-game.ts";
import { customLook } from "../src/appearance.ts";
import { initial } from "../src/traits.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: [
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
  ],
});
try {
  const errors: string[] = [];
  const url = process.env.URL || "http://127.0.0.1:5173/";
  async function load(url: string, touch: boolean) {
    const page = await browser.newPage({
      viewport: touch
        ? { width: 844, height: 390 }
        : { width: 1190, height: 714 },
      hasTouch: touch,
      isMobile: touch,
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    if (!touch) {
      const choose = (name: string) =>
        page.getByRole("button", { name, exact: true }).click();
      const tab = (name: string) =>
        page.getByRole("tab", { name, exact: true }).click();
      await choose("Female");
      await page.locator("#face").selectOption({ label: "05" });
      await choose("Skin tone 14");
      await choose("Adjust build");
      await page.locator("#shoulders").selectOption({ label: "Wide" });
      await tab("Hair");
      await page.locator("#hair").selectOption({ label: "Braid" });
      await page.locator("#brow").selectOption({ label: "02" });
      await choose("Honey");
      await tab("Gear");
      await page.locator("#glasses").selectOption({ label: "Round" });
      await page.locator("#hat").selectOption({ label: "Beanie" });
      await page.locator("#earrings").selectOption({ label: "Large hoops" });
      await tab("Outfit");
      await page.locator("#outfit").selectOption({ label: "Button-down" });
      await choose("Olive");
      await page.locator("#pattern").selectOption({ label: "Plaid" });
    }
    await startGame(page, touch ? "Sam" : "Alex");
    return page;
  }
  const a = await load(url, false);
  await a.locator("#pause").click();
  await a.getByText("Create private room", { exact: true }).click();
  await a.locator("#pause").click();
  const invite = await a.getByLabel("Room invite").inputValue();
  assert.match(invite, /#room=[a-f0-9]{32}$/);
  await a.locator("#close").click();
  const b = await load(invite, true);
  const count = (page: any, n: number) =>
    page
      .locator("#party")
      .filter({ hasText: new RegExp(n + " (?:of|/) 8") })
      .waitFor({ timeout: 8000 });
  await Promise.all([count(a, 2), count(b, 2)]);
  const move = async (page: any, name: string) => {
    await page.locator("#mini").click();
    await page.locator("#searchMap").fill(name);
    await page.locator("#travel").click();
  };
  await Promise.all([
    move(a, "Mathematics & Computer"),
    move(b, "Mathematics & Computer"),
  ]);
  await openDoors(a);
  await a.bringToFront();
  await a.keyboard.down("Shift");
  await a.keyboard.down("w");
  await a
    .locator("#location")
    .filter({ hasText: "MC second floor" })
    .waitFor({ timeout: 15000 });
  await a.keyboard.up("w");
  await a.keyboard.up("Shift");
  await b.bringToFront();
  const debug = await b.evaluate(() => !!window.debugGame);
  if (debug) {
    await b.waitForFunction(
      (look: any) => {
        const peer = Array.from(debugGame.network.peers.values())[0];
        if (
          (peer as any)?.name !== "Alex" ||
          (peer as any).samples.at(-1)?.data[10] !== look ||
          !(peer as any).pose?.root.visible ||
          (peer as any).z >= -58.5
        )
          return false;
        let parts = 0,
          custom = false;
        (peer as any).pose.avatar.traverse((o: SceneMesh) => {
          if (o.isSkinnedMesh) {
            parts++;
            const regions = o.geometry.getAttribute("_region")?.array;
            if (regions)
              custom = [3, 5, 7].every((region) => regions.includes(region));
          }
        });
        return parts === 3 && custom;
      },
      customLook({
        ...initial,
        sex: 1,
        face: 4,
        skin: 13,
        shoulders: 3,
        hair: 9,
        brow: 1,
        glasses: 1,
        hat: 3,
        earrings: 3,
        shade: 4,
        outfit: 2,
        fabric: 5,
        pattern: 3,
      }),
      { timeout: 7000 },
    );
  }
  await b.waitForTimeout(600);
  if (process.env.SHOTS)
    await b.screenshot({ path: process.env.SHOTS + "/party.jpg" });
  await move(a, "Math C&D");
  if (debug)
    await b.waitForFunction(
      () => {
        const [peer] = debugGame.network.peers.values();
        return (
          peer.zone === "world" && peer.y > 6.21 && peer.pose?.root.visible
        );
      },
      null,
      { timeout: 7000 },
    );
  await move(b, "Math C&D");
  await a.keyboard.down("s");
  await a.waitForTimeout(930);
  await a.keyboard.up("s");
  if (debug)
    await b.waitForFunction(
      () => {
        const [peer] = debugGame.network.peers.values();
        return (
          peer.zone === "world" &&
          Math.abs(peer.y - 6.34) < 0.04 &&
          peer.pose?.root.visible
        );
      },
      null,
      { timeout: 7000 },
    );
  await b.locator("#party").tap();
  await b.getByText("Leave private room", { exact: true }).tap();
  await count(a, 1);
  assert.equal(new URL(b.url()).hash, "");
  assert.deepEqual(errors, []);
  console.log(
    "Group invite, membership, MC walk-through, indoor travel and clean disconnect passed",
    debug ? "with rig visibility checks" : "on production",
  );
} finally {
  await browser.close();
}
