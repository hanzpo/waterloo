import { startGame, openDoors, scooterSpeed } from "./start-game.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { places } from "../src/places.ts";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const errors: string[] = [];
const url = process.env.URL || "http://127.0.0.1:5173/";
async function session(mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1240, height: 780 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.on("crash", () => console.error("Chrome renderer crashed"));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  await page.goto(url);
  await startGame(page);
  return page;
}
try {
  const page = await session();
  const key = (k: string) => page.keyboard.press(k);
  const at = (label: string) =>
    page.waitForFunction(
      (label: string) =>
        document.querySelector<HTMLElement>("#location")!.dataset.current ===
        label,
      label,
      { timeout: 16000 },
    );
  await openDoors(page);
  // The touch action has the full name even when the on-screen button
  // only shows the verb. Check each frame to catch counters at a sprint.
  const actionInReach = (label: string, timeout: number) =>
    page.waitForFunction(
      (label: string) =>
        document
          .querySelector("#use.available")
          ?.getAttribute("aria-label")!
          .includes(label),
      label,
      { timeout, polling: "raf" },
    );
  const walkTo = async (label: string) => {
    if (label === "Enter") await page.keyboard.down("Shift");
    await page.keyboard.down("w");
    try {
      await actionInReach(label, 11000);
    } finally {
      await page.keyboard.up("w");
      if (label === "Enter") await page.keyboard.up("Shift");
    }
    await page.waitForTimeout(125);
    await key("f");
  };
  await walkTo("Ride Lime");
  await page.keyboard.down("w");
  await scooterSpeed(page, true);
  await page.keyboard.up("w");
  await page.keyboard.down("Space");
  await scooterSpeed(page, false);
  await page.keyboard.up("Space");
  await key("f");
  await page.locator("#speed").waitFor({ state: "hidden", timeout: 5000 });
  assert.ok(await page.locator("#brake").isHidden());
  console.log("Ride, brake and park passed");
  for (const place of places.filter(
    (p) =>
      p.interior &&
      (!process.env.ONLY || process.env.ONLY.split(",").includes(p.id)),
  )) {
    await key("m");
    await page
      .locator("#list button")
      .filter({
        hasText: place.name,
        has: page.getByText(place.store ? "Plaza" : place.id, { exact: true }),
      })
      .click();
    await page.locator("#travel").click();
    if (place.id === "LIB") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "DP · 2 · Main floor" })
          .waitFor({ timeout: 14000 });
        await page.waitForTimeout(1750);
      } finally {
        await page.keyboard.up("w");
        await page.keyboard.up("Shift");
      }
      assert.match(
        await page.locator("#location").innerText(),
        /DP · 2 · MAIN FLOOR/i,
      );
      await key("m");
      await page.locator("#searchMap").fill("Browsers Café");
      await page.locator("#travel").click();
      await actionInReach("Order at Browsers Café", 3700);
      const balance = async () =>
        Number((await page.locator("#cash").innerText()).slice(1));
      const before = await balance();
      await key("f");
      await page
        .locator("dialog button")
        .filter({ hasText: "Cappuccino" })
        .click();
      assert.equal(await balance(), before - 3.5);
      console.log(
        "Walked through the DP vestibule and bought a cappuccino at Browsers",
      );
      continue;
    }
    if (place.id === "SLC") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "SLC · Brubakers" })
          .waitFor({ timeout: 13000 });
        await page.waitForTimeout(485);
      } finally {
        await page.keyboard.up("w");
        await page.keyboard.up("Shift");
      }
      for (const [query, floor, action] of [
        ["Quesada SLC", "Brubakers", "Order at Quesada"],
        ["WUSA Thrift", "Lower level", "Order at WUSA Thrift"],
        ["W Print", "Great Hall", "Visit W Print"],
      ]) {
        await key("m");
        await page.locator("#searchMap").fill(query);
        await page.locator("#travel").click();
        await page
          .locator("#location")
          .filter({ hasText: floor })
          .waitFor({ timeout: 3000 });
        await actionInReach(action, 3000);
      }
      console.log(
        "Walked into Brubakers, checked the lower level and Great Hall",
      );
      continue;
    }
    if (place.id === "PAC") {
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "PAC expansion" })
          .waitFor({ timeout: 15000 });
      } finally {
        await page.keyboard.up("w");
      }
      await key("m");
      await page.locator("#searchMap").fill("Jugo Juice");
      await page.locator("#travel").click();
      await actionInReach("Order at Jugo Juice", 4000);
      console.log("Walked into the PAC expansion and reached Jugo Juice");
      continue;
    }
    if (place.id === "QNC") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "Quantum Nano Centre · First floor" })
          .waitFor({ timeout: 14500 });
        await page.waitForTimeout(1370);
      } finally {
        await page.keyboard.up("w");
        await page.keyboard.up("Shift");
      }
      assert.match(
        await page.locator("#location").innerText(),
        /Quantum Nano Centre/i,
      );
      console.log("Entered QNC from Ring Road");
      continue;
    }
    if (place.id === "B2") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await page
        .locator("#location")
        .filter({ hasText: "Biology 2 · first floor" })
        .waitFor({ timeout: 15000 });
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      console.log("Walked into the B2 lab corridor");
      continue;
    }
    if (place.id === "STC") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await page
        .locator("#location")
        .filter({ hasText: "STC · B2 Atrium" })
        .waitFor({ timeout: 15000 });
      await page.waitForTimeout(1480);
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      console.log("Entered STC from Ring Road");
      await key("m");
      await page
        .locator("#list button")
        .filter({ hasText: "Starbucks" })
        .filter({ hasText: "STC" })
        .click();
      await page.locator("#travel").click();
      await actionInReach("Order at Starbucks", 3500);
      const wallet = async () =>
        Number((await page.locator("#cash").innerText()).slice(1));
      const before = await wallet();
      await key("f");
      await page
        .locator("dialog button")
        .filter({ hasText: "Caffè latte" })
        .click();
      assert.equal(await wallet(), before - 3.5);
      console.log("Bought a latte beside the south door");
      continue;
    }
    if (place.id === "FED") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      // Detect the threshold in the frame it changes. Locator polling can
      // carry a sprint past the inner door before the left turn.
      await page.waitForFunction(
        () =>
          document.querySelector("#location")!.textContent ===
          "Federation Hall · Entrance",
        null,
        { timeout: 16000, polling: "raf" },
      );
      await page.waitForTimeout(530);
      await page.keyboard.up("w");
      // From the first glass vestibule turn left to the sloping lobby.
      await page.waitForTimeout(260);
      await page.keyboard.down("a");
      await page
        .locator("#location")
        .filter({ hasText: "Federation Hall · Foyer" })
        .waitFor({ timeout: 5600 });
      await page.keyboard.up("a");
      await page.keyboard.up("Shift");
      console.log("Entered Fed Hall via the Ring Road ramp and vestibule");
      continue;
    }
    if (place.id === "AHS") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await page
        .locator("#location")
        .filter({ hasText: "Health Expansion · Promenade" })
        .waitFor({ timeout: 16000 });
      await page
        .locator("#location")
        .filter({ hasText: "Health Expansion · Foyer" })
        .waitFor({ timeout: 24000 });
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      console.log("Walked EXP from Ring Road to the foyer");
      continue;
    }
    if (place.id === "E6") {
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "E6 · Woodbridge Group Atrium" })
          .waitFor({ timeout: 21000 });
      } finally {
        await page.keyboard.up("w");
      }
      console.log(
        "Walked through E6 vestibule 1801 into the Woodbridge atrium",
      );
      continue;
    }
    if (place.id === "RCH" || place.id === "E2") {
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter(place.interior ? { hasText: place.interior } : {})
          .waitFor({ timeout: 18000 });
      } finally {
        await page.keyboard.up("w");
      }
      console.log("Walked inside", place.interior);
      continue;
    }
    if (place.id === "E3") {
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "E3 · Ring Road lobby" })
          .waitFor({ timeout: 18000 });
      } finally {
        await page.keyboard.up("w");
      }
      console.log("Walked into the E3 tower vestibule from Ring Road");
      continue;
    }
    if (place.id === "E5") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "E5 · Design Centre overlook" })
          .waitFor({ timeout: 16000 });
      } finally {
        await page.keyboard.up("w");
        await page.keyboard.up("Shift");
      }
      console.log("Climbed the west steps and crossed both E5 door banks");
      continue;
    }
    if (place.id === "PSE") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: "Pearl Sullivan Engineering · Atrium" })
          .waitFor({ timeout: 16000 });
      } finally {
        await page.keyboard.up("w");
        await page.keyboard.up("Shift");
      }
      await key("m");
      await page
        .locator("#list button")
        .filter({ hasText: "Engineering C&D" })
        .filter({ hasText: "PSE" })
        .click();
      await page.locator("#travel").click();
      await actionInReach("Order at Engineering C&D", 4000);
      await page
        .locator("#location")
        .filter({ hasText: "1416" })
        .waitFor({ timeout: 3300 });
      const wallet = async () =>
        Number((await page.locator("#cash").innerText()).slice(1));
      const before = await wallet();
      await key("f");
      await page.locator("dialog button").filter({ hasText: "Coffee" }).click();
      assert.equal(await wallet(), before - 2);
      console.log(
        "Crossed both north door banks at E7 and bought coffee in 1416",
      );
      continue;
    }
    if (place.id === "EIT") {
      // The museum and café are on campus, with no separate Enter prompt.
      await key("m");
      await page.locator("#searchMap").fill("CEIT Café");
      await page.locator("#travel").click();
      await page
        .locator("#location")
        .filter({ hasText: "EIT · CEIT Café" })
        .waitFor({ timeout: 5000 });
      await actionInReach("Order at CEIT Café", 5000);
      await key("f");
      await page
        .locator("dialog button")
        .filter({ hasText: "Mocha" })
        .waitFor();
      await page.getByText("Leave", { exact: true }).click();
      console.log("Reached the café counter above the museum");
      continue;
    }
    if (place.id === "C2" || place.id === "ESC") {
      const firstFloor =
        place.id === "C2"
          ? "Chemistry 2 · First floor"
          : "Earth Sciences & Chemistry · Floor 1";
      await page.keyboard.down("w");
      try {
        await page
          .locator("#location")
          .filter({ hasText: firstFloor })
          .waitFor({ timeout: 15000 });
      } finally {
        await page.keyboard.up("w");
      }
      console.log("Walked into", firstFloor);
      continue;
    }
    if (place.id === "DC") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      await page
        .locator("#location")
        .filter({ hasText: "Davis Centre · Main hall" })
        .waitFor({ timeout: 15000 });
      await page.waitForFunction(
        () =>
          !document
            .querySelector("#location")!
            .textContent.includes("Main hall"),
        null,
        { timeout: 23000 },
      );
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      console.log("Crossed both exterior DC doors on foot");
      continue;
    }
    if (place.id === "MC") {
      await page.keyboard.down("Shift");
      await page.keyboard.down("w");
      const reach = async (id: string, text: string) =>
        page.locator(id).filter({ hasText: text }).waitFor({ timeout: 16000 });
      await reach("#location", "MC second floor");
      await page.waitForTimeout(3320);
      await page.keyboard.up("w");
      await page.keyboard.up("Shift");
      await reach("#location", "MC second floor");
      assert.doesNotMatch(
        (await page.locator("#use").getAttribute("aria-label"))!,
        /Up to MC/,
      );
      await page.keyboard.down("s");
      await page.keyboard.down("Shift");
      await at(place.name);
      await page.keyboard.up("s");
      await page.keyboard.up("Shift");
      await key("m");
      await page.locator("#searchMap").fill("Math C&D");
      await page.locator("#travel").click();
      await reach("#location", "MC third floor");
      await actionInReach("Order at Math C&D", 16000);
      console.log(
        "MC Rock Garden entrance, second-floor return and third-floor C&D passed",
      );
      continue;
    }
    if (place.walkIn && place.store) {
      if (["KH", "SW", "NV"].includes(place.id)) {
        // Follow the aisle toward the offset counter, clear of the first
        // row of chairs even with a meal boost. Walk in before turning left.
        await page.keyboard.down("w");
        await at(place.name);
        await page.waitForTimeout(1760);
        await page.mouse.move(620, 400);
        await page.mouse.down();
        await page.mouse.move(580, 400);
        await page.mouse.up();
      }
      await page.keyboard.down("Shift");
      try {
        await walkTo(
          place.store.kind === "arcade"
            ? "Play UniClaw"
            : place.store.kind === "desk"
              ? place.store.subtitle
              : place.store.kind === "retail"
                ? "Shop at"
                : "Order",
        );
      } finally {
        await page.keyboard.up("Shift");
      }
      await at(place.name);
      await page.getByText("Leave", { exact: true }).click();
      console.log("Walk-in service at", place.name);
      continue;
    }
    if (place.id === "LZ") {
      const expectedLazeez =
        "$" +
        (
          Number((await page.locator("#cash").innerText()).slice(1)) - 12.5
        ).toFixed(2);
      await walkTo("Order");
      await page
        .locator("dialog button")
        .filter({ hasText: "On the Rocks" })
        .click();
      await page.getByText("4 lines", { exact: true }).click();
      assert.equal(await page.locator("#cash").innerText(), expectedLazeez);
      console.log("Order and wallet passed");
      continue;
    }
    await walkTo("Enter");
    await at(place.interior!);
    console.log("Entered", place.interior);
    {
      await page.keyboard.down("s");
      await actionInReach("Go outside", 5000);
      await page.keyboard.up("s");
      await key("f");
      await at(place.name);
    }
  }
  await page.close();
  const touch = await session(true);
  await touch.locator("#mini").tap();
  await touch
    .locator("#list button")
    .filter({ hasText: "University of Waterloo Station" })
    .tap();
  await touch.locator("#travel").tap();
  // Travel lands on the Fairway side. The live platform announcement
  // cycles through the countdown, arrival and open-door states.
  await touch.waitForFunction(() =>
    document
      .querySelector<HTMLElement>("#location")!
      .dataset.current?.startsWith("To Fairway · "),
  );
  await touch.locator("#pause").tap();
  assert.ok(await touch.locator("dialog").isVisible());
  console.log("Touch controls passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
