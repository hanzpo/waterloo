// Run against the local dev server. Report submissions, not an FPS claim.
// The counts include the directional shadow map and fullscreen passes.
import { startGame } from "./start-game.ts";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  for (const phone of [false, true]) {
    const page = await browser.newPage(
      phone
        ? {
            isMobile: true,
            hasTouch: true,
            viewport: { width: 844, height: 390 },
          }
        : { viewport: { width: 1334, height: 806 } },
    );
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("console", (m) => {
      if (m.type() === "error" || m.text().includes("Keeping full geometry"))
        errors.push(m.text());
    });
    await page.goto(process.env.URL || "http://127.0.0.1:5173/");
    await startGame(page);
    await page.waitForFunction(
      () => window.debugGame?.world.group.getObjectByName("DC").userData.detail,
    );
    const results = await page.evaluate(async () => {
      const { renderer, travel, enter, byId } = debugGame;
      const results: { calls: any; triangles: any; spot: string }[] = [];
      const tick = () => new Promise(requestAnimationFrame);
      for (const spot of [
        "DC",
        "DCin",
        "QNC",
        "SLC",
        "SLCin",
        "MC",
        "MCin",
        "LIB",
        "LIBin",
        "STC",
        "E5",
        "PSE",
        "ION",
        "LZ",
      ]) {
        if (spot.endsWith("in")) enter(byId[spot.slice(0, -2)]);
        else travel(byId[spot]);
        for (let f = 0; f < 24; f++) await tick();
        const samples: any[] = [];
        for (let f = 0; f < 9; f++) {
          await tick();
          const { calls, triangles } = renderer.info.render;
          samples.push({ calls, triangles });
        }
        samples.sort((a: any, b: any) => a.triangles - b.triangles);
        results.push({ spot, ...samples[4] });
      }
      return results;
    });
    console.log(phone ? "Landscape touch viewport" : "Desktop");
    console.table(results);
    await page.close();
    if (errors.length) throw Error(errors.join("\n"));
  }
} finally {
  await browser.close();
}
