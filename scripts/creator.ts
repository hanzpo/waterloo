// The profile form also runs for a returning player and for a private invite.
// Watch the real session requests so this check works against built assets.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { appearance, customLook } from "../src/appearance.ts";
import { choices, initial, standardFit, swatches } from "../src/traits.ts";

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
  const sessions = [] as URLSearchParams[],
    errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (/Shader Error|GL_INVALID|CONTEXT_LOST_WEBGL/.test(message.text()))
      errors.push(message.text());
  });
  page.on("websocket", (s) => {
    const target = new URL(s.url());
    if (target.pathname === "/session") sessions.push(target.searchParams);
  });
  const url = new URL(process.env.URL || "http://127.0.0.1:5173/");
  const room = crypto.randomUUID().replaceAll("-", "");
  url.hash = "room=" + room;
  // Hold both resolutions of the second body until the user switches back.
  const model = /\/(?:walker|player)-2\.glb(?:\?.*)?$/;
  let release!: (value?: unknown) => void;
  const delayed = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(model, async (route) => {
    await delayed;
    await route.continue();
  });
  await page.goto(url.href);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const name = page.getByLabel("Display name");
  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  const select = (key: string) => page.locator("#start select#" + key);
  const option = (key: string, index: number) =>
    select(key).selectOption({ label: choices[key][index] });
  const swatch = (key: string, index: number) =>
    page.locator('[data-trait="' + key + '"][data-index="' + index + '"]');
  const readProfile = () =>
    page
      .locator("#start")
      .evaluate((form) =>
        Object.fromEntries([
          ...[...form.querySelectorAll("select")].map((s) => [
            s.id,
            s.selectedIndex,
          ]),
          ...[
            ...form.querySelectorAll('[data-trait][aria-pressed="true"]'),
          ].map((b) => [
            (b as HTMLElement).dataset.trait,
            Number((b as HTMLElement).dataset.index),
          ]),
        ]),
      );
  const play = button("Play");
  const compare = button("Hold to compare with original");
  await name.waitFor({ timeout: 55000 });
  assert.ok(await play.isDisabled());
  await name.fill("<bad>");
  assert.ok(await play.isDisabled());
  await name.fill("  Zoë  Park ");
  // Sample the actual WebGL frame. A hidden player leaves just the grey
  // background, whereas the skin and garment differ in both hue and value.
  const frame = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => {
            const game = document.querySelector<HTMLCanvasElement>("#game")!;
            const stage = document
              .querySelector("#start .stage")!
              .getBoundingClientRect();
            const c = document.createElement("canvas");
            c.width = c.height = 48;
            const ctx = c.getContext("2d")!,
              scale = game.width / innerWidth;
            ctx.drawImage(
              game,
              (stage.left + 0.3 * stage.width) * scale,
              (stage.top + 0.15 * stage.height) * scale,
              stage.width * 0.4 * scale,
              stage.height * 0.65 * scale,
              0,
              0,
              48,
              48,
            );
            const pixels = ctx.getImageData(0, 0, 48, 48).data;
            let colour = 0;
            for (let i = 0; i < pixels.length; i += 4)
              if (Math.abs(pixels[i] - pixels[i + 2]) > 27) colour++;
            resolve(colour);
          }),
        ),
    );
  assert.deepEqual(await readProfile(), initial);
  assert.ok(await compare.isDisabled());
  assert.ok(((await frame()) as number) > 70, "empty preview");
  await button("Female").tap();
  assert.equal((await readProfile()).sex, 1);
  await page.locator(".stage [role=status]").waitFor();
  assert.ok(await play.isDisabled());
  assert.equal(
    await frame(),
    0,
    "the previous body is still being rendered while loading",
  );
  await button("Male").tap();
  assert.ok(
    ((await frame()) as number) > 70,
    "returning to the loaded body failed",
  );
  const arrived = page.waitForResponse(model);
  release();
  await arrived;
  await page.unroute(model);
  assert.deepEqual(await readProfile(), initial);
  await button("Female").tap();
  await page.locator("#start button[type=submit]:enabled").waitFor();
  await button("Randomize character").tap();
  const random = await readProfile();
  assert.equal(random.sex, 1);
  assert.notEqual(random.face, initial.face);
  await button("Reset appearance").tap();
  assert.deepEqual(await readProfile(), initial);
  await button("Zoom in").tap();
  assert.ok(await button("Zoom in").isDisabled());
  await button("Rotate left").tap();
  await button("Rotate right").tap();
  await button("Zoom out").tap();
  // Use a real swipe, since locator actions can otherwise scroll an
  // unreachable field into view even when the browser blocks touch.
  const client = await page.context().newCDPSession(page);
  for (const [width, height] of [
    [375, 667],
    [320, 568],
    [667, 320],
    [844, 390],
    [1240, 760],
  ]) {
    await page.setViewportSize({ width, height });
    const r = await play.boundingBox();
    assert.ok(r!.y + r!.height <= height + 1, "Play is clipped at " + width);
    if (width === 375) {
      for (const name of [
        "Face",
        "Hair",
        "Details",
        "Gear",
        "Outfit",
        "Body",
      ]) {
        await tab(name).tap();
        assert.ok(
          await page
            .locator("#start .fields")
            .evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
          name + " options should fit at " + width,
        );
      }
      await button("Adjust build").tap();
      assert.ok(await button("Reset build").isDisabled());
      assert.ok(
        await page
          .locator("#start .fields")
          .evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
      );
      await option("waist", 0);
      await option("arms", 4);
      await button("Reset build").tap();
      assert.deepEqual(await readProfile(), initial);
      await option("shoulders", 4);
      await option("hips", 3);
      await button("Back to body").tap();
      await button("Next build").tap();
      assert.deepEqual(await readProfile(), { ...initial, build: 1 });
      await button("Previous build").tap();
      assert.deepEqual(await readProfile(), initial);
    }
    if (width === 320) {
      await tab("Body").tap();
      const pane = page.locator("#start .fields");
      const { x, y, height: h } = (await pane.boundingBox())!;
      const swipe = (type: TouchType, dy?: number) =>
        client.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            dy === undefined ? [] : [{ x: x + 40, y: y + h - 25 - dy }],
        });
      await swipe("touchStart", 0);
      for (let i = 1; i <= 7; i++) await swipe("touchMove", i * 20);
      await swipe("touchEnd");
      await page.waitForFunction(() => {
        const el = document.querySelector("#start .fields")!;
        return (
          el.scrollTop > 0 &&
          el.scrollTop + el.clientHeight >= el.scrollHeight - 1
        );
      });
      await tab("Body").tap();
    }
  }
  const expected: Record<string, number> = {
    ...initial,
    sex: 1,
    face: 4,
    build: 5,
    shoulders: 3,
    chest: 1,
    arms: 3,
    waist: 1,
    hips: 3,
    legs: 4,
    shape: 2,
    skin: 15,
    complexion: 3,
    eyes: 3,
    iris: 4,
    otherEye: 2,
    nose: 2,
    jaw: 3,
    lips: 2,
    lipColour: 7,
    hair: 16,
    shade: 15,
    dye: 2,
    tips: 8,
    brow: 4,
    beard: 0,
    liner: 1,
    shadow: 2,
    blush: 3,
    ink: 1,
    scar: 1,
    hat: 3,
    hatColour: 6,
    glasses: 6,
    earrings: 3,
    piercing: 2,
    metal: 1,
    outfit: 0,
    fabric: 14,
    pattern: 3,
    accent: 0,
    pants: 3,
    shoes: 8,
  };
  const panels = {
    Body: ["face", "build", "shape", "skin", "complexion"],
    Build: Object.keys(standardFit),
    Face: ["eyes", "iris", "otherEye", "nose", "jaw", "lips"],
    Hair: ["hair", "shade", "dye", "tips", "brow", "beard"],
    Details: ["liner", "shadow", "blush", "lipColour", "ink", "scar"],
    Gear: ["hat", "hatColour", "glasses", "earrings", "piercing", "metal"],
    Outfit: ["outfit", "fabric", "pattern", "accent", "pants", "shoes"],
  };
  assert.deepEqual(
    ["sex", ...Object.values(panels).flat()].sort(),
    Object.keys(choices).sort(),
  );
  for (const [label, keys] of Object.entries(panels)) {
    if (label === "Build") await button("Adjust build").tap();
    else await tab(label).tap();
    for (const key of keys) {
      if (swatches[key]) {
        for (const i of swatches[key].keys()) {
          await swatch(key, i).tap();
          assert.equal(
            await swatch(key, i).getAttribute("aria-pressed"),
            "true",
          );
          if (key === "skin") {
            const group = page.getByRole("group", { name: "Skin tone" });
            assert.equal((await group.innerText()).trim(), "Skin tone");
            assert.equal(await swatch(key, i).getAttribute("title"), null);
            assert.equal(
              await swatch(key, i).getAttribute("aria-label"),
              `Skin tone ${i + 1}`,
            );
          } else {
            assert.equal(
              await page.locator("#" + key + "-name").textContent(),
              choices[key][i],
            );
          }
        }
        await swatch(key, expected[key]).tap();
      } else {
        await option(key, choices[key].length - 1);
        await option(key, expected[key]);
        assert.equal(await select(key).inputValue(), String(expected[key]));
      }
    }
  }
  assert.ok(await button("Zoom out").isDisabled());
  await button("Previous outfit").tap();
  assert.equal(await select("outfit").inputValue(), "3");
  await button("Next outfit").tap();
  assert.equal(await select("outfit").inputValue(), "0");
  await tab("Outfit").press("Home");
  await button("Female").tap();
  assert.deepEqual(await readProfile(), expected);
  await button("Male").tap();
  assert.deepEqual(await readProfile(), { ...expected, sex: 0 });
  await button("Female").tap();
  await page.locator("#start button[type=submit]:enabled").waitFor();
  assert.ok(((await frame()) as number) > 70, "missing custom preview");
  await compare.focus();
  await page.keyboard.down("Space");
  assert.equal(await compare.getAttribute("aria-pressed"), "true");
  assert.ok(await play.isDisabled());
  assert.ok(
    ((await frame()) as number) > 70,
    "missing original while comparing",
  );
  await page.keyboard.up("Space");
  assert.equal(await compare.getAttribute("aria-pressed"), "false");
  const position = await compare.boundingBox();
  await page.mouse.move(
    position!.x + position!.width / 2,
    position!.y + position!.height / 2,
  );
  await page.mouse.down();
  assert.equal(await compare.getAttribute("aria-pressed"), "true");
  await page.mouse.move(2, 2);
  await page.mouse.up();
  assert.equal(await compare.getAttribute("aria-pressed"), "false");
  assert.deepEqual(await readProfile(), expected);
  assert.ok(await play.isEnabled());
  assert.deepEqual(sessions, []);
  await play.tap();
  await page
    .locator("#party")
    .filter({ hasText: /1 (?:of|\/) 8/ })
    .waitFor({ timeout: 12000 });
  assert.equal(sessions.length, 1);
  assert.equal((sessions[0] as URLSearchParams).get("name"), "Zoë Park");
  assert.equal((sessions[0] as URLSearchParams).get("room"), room);
  const look = customLook(expected);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("playerLook")),
    String(look),
  );
  if (await page.evaluate(() => !!window.debugGame)) {
    assert.equal(await page.evaluate(() => debugGame.p.appearance), look);
    await page.waitForFunction(
      () =>
        debugGame.pose.root.parent === debugGame.scene &&
        debugGame.pose.avatar.visible,
    );
  }
  // The saved head can still use its distant mesh and another full
  // character's animation clips when its full download is unavailable.
  let blocked = 0;
  await page.route("**/player-2.glb*", (route) => {
    blocked++;
    return route.abort("failed");
  });
  await page.reload();
  await name.waitFor({ timeout: 55000 });
  assert.ok(blocked > 0, "Missing model fallback was not exercised");
  await page.locator("#start button[type=submit]:enabled").waitFor();
  assert.equal(await name.inputValue(), "Zoë Park");
  assert.deepEqual(await readProfile(), expected);
  await button("Adjust build").tap();
  await button("Reset build").tap();
  assert.deepEqual(await readProfile(), { ...expected, ...standardFit });
  await button("Reset appearance").tap();
  assert.deepEqual(await readProfile(), expected);
  await select("hips").press("Escape");
  assert.ok(await button("Adjust build").isVisible());
  assert.equal(sessions.length, 1);
  // Failure to fetch the extra parts should still leave a usable creator.
  await page.route("**/portrait.glb*", (route) => route.abort("failed"), {
    times: 1,
  });
  await page.reload();
  await button("Retry").waitFor({ timeout: 55000 });
  assert.ok(await tab("Hair").isHidden());
  assert.ok(await button("Female").isVisible());
  await tab("Body").press("ArrowRight");
  assert.ok(await select("outfit").isVisible());
  await page.locator("#start button[type=submit]:enabled").waitFor();
  await button("Retry").tap();
  await page.locator("#start .pack").waitFor({ state: "hidden" });
  assert.ok(await tab("Hair").isVisible());
  assert.deepEqual(await readProfile(), expected);
  assert.equal(sessions.length, 1);
  // A returning player can edit an original actor, mixed outfit and dye.
  // Merely opening the creator must leave the old save in place.
  const legacy = appearance(2, 3, 5, 2);
  await page.evaluate(
    (id) => localStorage.setItem("playerLook", String(id)),
    legacy,
  );
  await page.reload();
  await name.waitFor({ timeout: 55000 });
  const migrated = {
    ...initial,
    face: 2,
    hair: 4,
    skin: 8,
    brow: 7,
    shade: 3,
    outfit: 3,
    fabric: 5,
  };
  assert.deepEqual(await readProfile(), migrated);
  assert.equal(
    await page.evaluate(() => Number(localStorage.getItem("playerLook"))),
    legacy,
  );
  assert.equal(sessions.length, 1);
  await play.tap();
  await page.locator("#start").waitFor({ state: "detached" });
  assert.equal(
    await page.evaluate(() => Number(localStorage.getItem("playerLook"))),
    customLook(migrated),
  );
  assert.deepEqual(errors, []);
  console.log(
    `${Object.keys(choices).length} appearance controls, delayed body changes, build reset, compare, rotation, zoom, name validation, private join, save, model fallback and retry passed`,
  );
} finally {
  await browser.close();
}
