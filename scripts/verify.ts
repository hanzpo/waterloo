import type { Texture } from "three";
import type { SceneMesh } from "../src/types.ts";
import { startGame } from "./start-game.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (
      msg.type() === "error" &&
      /THREE.WebGLProgram|WebGL:|GL_INVALID/.test(msg.text())
    )
      errors.push(msg.text().slice(0, 1600));
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await startGame(page);
  await page.waitForFunction(() => window.debugGame);
  const results = await page.evaluate(async () => {
    const g = window.debugGame,
      { p, pose } = g;
    // Force compilation of local materials. Stepping the player in a
    // single task can otherwise skip every intermediate render.
    g.travel(g.byId.E3);
    p.place(267.74, 27.96, 0, 6.045);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.E6);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.LZ);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.DS);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    // A sign may never face the camera on these walks. Exercise every
    // remaining lazy drawing once, releasing each backing store at once.
    const tested = new Set<Texture>();
    g.world.group.traverse((o: SceneMesh) => {
      const m = o.material,
        map = m?.map;
      if (
        !(map! as any)?.isCanvasTexture ||
        map!.image ||
        tested.has(map as any)
      )
        return;
      tested.add(map as any);
      (m.onBeforeRender as any)();
      if (!(map!.image as any)?.width || !(map!.image as any).height)
        throw Error("No sign image at " + o.position.toArray());
      map!.dispose();
    });
    if (!tested.size) throw Error("No lazy signs found");
    const { walks } = await import("/scripts/walk-routes.ts");
    function stepThroughDoors() {
      g.doors.use(p);
      g.doors.step(p, 1 / 90);
    }
    const { outlets } = await import("/src/directory.ts");
    // The walks run inside one frame, so a passing car would never move
    // out of the way. Take traffic off the road for them.
    for (const car of g.world.traffic.plan.vehicles)
      if (car.edge) {
        g.world.walls.remove(car.edge);
        car.edge = null;
      }
    const failures: (string | number)[][] = [];
    let visited = 0,
      counters = 0;
    for (const place of Object.values(g.byId).filter(
      (q) => (q as any).interior,
    )) {
      g.travel(place);
      let near = Infinity;
      for (let i = 0; i < 1620; i++) {
        const distance = Math.hypot(
          p.x - (place as any).x,
          p.z - (place as any).z,
        );
        near = Math.min(near, distance);
        if (distance < ((place as any).store ? 2.44 : 3.6)) break;
        stepThroughDoors();
        p.step(
          1 / 90,
          { x: 0, y: 1, run: true },
          Math.atan2(p.x - (place as any).x, p.z - (place as any).z),
          g.active.walls,
          false,
        );
      }
      if (near >= ((place as any).store ? 2.44 : 3.6))
        failures.push([(place as any).id, "door", near]);
      g.enter(place);
      visited++;
      const stores = g.active.actions.filter(
        (a: any) =>
          a.store &&
          (!(place as any).walkIn || a.building === (place as any).id),
      );
      if (
        stores.length !==
        ((place as any).store
          ? 1
          : (outlets as any)[(place as any).id]?.length || 0)
      )
        failures.push([(place as any).id, "missing"]);
      if ((place as any).store) {
        const goal = stores[0];
        for (
          let i = 0;
          i < 420 && Math.hypot(p.x - goal.x, p.z - goal.z) > 1.7;
          i++
        ) {
          if ((place as any).walkIn) stepThroughDoors();
          p.step(
            1 / 90,
            { x: 0, y: 1, run: true },
            Math.atan2(p.x - goal.x, p.z - goal.z),
            g.active.walls,
            !(place as any).walkIn,
          );
        }
        if (Math.hypot(p.x - goal.x, p.z - goal.z) > 2.19)
          failures.push([(place as any).id, "aisle"]);
      }
      stores.forEach((a: any, i: number) => {
        counters++;
        g.enter(place, i);
        if (
          !document
            .querySelector("#use")!
            .getAttribute("aria-label")!
            .includes(a.name)
        )
          failures.push([(place as any).id, a.name, "prompt"]);
        if (
          g.active.walls.resolve(p, 0.31) ||
          g.active.layout.some(
            ([x, z, w, d, bh]: number[]) =>
              (bh === undefined || Math.abs(p.y - bh) < 1.81) &&
              Math.abs(x - p.x) < w / 2 &&
              Math.abs(z - p.z) < d / 2,
          )
        )
          failures.push([(place as any).id, a.name, "obstruction"]);
      });
    }
    // Run the real steering and collision solver through each MC doorway,
    // around its turns to the 2084 junction and back out again.
    g.travel(g.byId.MC);
    const { indexRoutes } = await import("/scripts/route-geometry.ts");
    const intersection = indexRoutes(g.world.group);
    const studentMeshes = g.world.group.children.filter((o: any) =>
      o.name.startsWith("SLC"),
    );
    const libraryMeshes = g.world.group.children.filter(
      (o: any) => o.name.startsWith("LIB") && o.name !== "LIB Lift",
    );
    for (const [name, route] of walks) {
      const [a, b, startHeight = 0] = route[0];
      p.place(a, b, Math.atan2(route[1][0] - a, route[1][1] - b), startHeight);
      const models = new Set(
        (name as any).startsWith("Plaza ")
          ? ["Plaza", "PH", "West", "Court"]
          : (name as any).startsWith("PSE") ||
              (name as any).startsWith("E5 ") ||
              (name as any).startsWith("E6 ") ||
              (name as any).startsWith("E3 ") ||
              (name as any).startsWith("DC 2836B")
            ? ["PSE", "E5", "E6", "E3"]
            : (name as any).startsWith("C2")
              ? ["C2", "C2 passages", "DC", "MC", "MC 02", "ESC"]
              : (name as any).startsWith("MC")
                ? ["MC", "QNC", "MC bridge", "MC 02", "MC 03", "SLC"]
                : (name as any).startsWith("QNC")
                  ? ["QNC", "B2"]
                  : (name as any).startsWith("STC") ||
                      (name as any).startsWith("B2")
                    ? ["STC", "B2"]
                    : [],
      );
      const chunks = g.world.group.children.filter((q: any) =>
        models.has(q.name),
      );
      if ((name as any).startsWith("DC"))
        chunks.push(
          ...g.world.group.children.filter(
            (o: any) => o.name === "DC" || o.name === "DC 01",
          ),
        );
      if ((name as any).startsWith("SLC")) chunks.push(...studentMeshes);
      if ((name as any).startsWith("LIB")) chunks.push(...libraryMeshes);
      const studentCheck =
        (name as any).startsWith("PSE") ||
        (name as any).startsWith("E3 ") ||
        (name as any).startsWith("E5 ") ||
        (name as any).startsWith("E6 ") ||
        (name as any).startsWith("C2") ||
        (name as any).startsWith("DC") ||
        (name as any).startsWith("SLC") ||
        (name as any).startsWith("LIB");
      const ray = new g.Raycaster();
      let last: any;
      for (const [u, v, level] of [
        ...route.slice(1),
        ...(route.slice(0, -1) as any).reverse(),
      ]) {
        if (chunks.length) last = g.camera.position.clone().set(p.x, p.y, p.z);
        for (let i = 0; i < 2000 && Math.hypot(p.x - u, p.z - v) > 0.095; i++) {
          const height = p.y;
          stepThroughDoors();
          p.step(
            1 / 90,
            { x: 0, y: 1, run: true },
            Math.atan2(p.x - u, p.z - v),
            g.world.walls,
            false,
          );
          // Check the exported models too. A clear collision path can
          // still go through an uncut panel in the GLB.
          if (
            chunks.length &&
            ((((name as any).startsWith("MC") || studentCheck) &&
            (Math.abs(p.y - height) > 0.0005 || Math.abs(p.y - last.y) > 0.0005)
              ? i % 4 === 3
              : i % 31 === 30) ||
              Math.hypot(p.x - u, p.z - v) <= 0.095)
          ) {
            const delta = g.camera.position
              .clone()
              .set(p.x, p.y, p.z)
              .sub(last);
            ray.far = delta.length();
            if (ray.far > 0.0001) {
              delta.normalize();
              for (const dy of [0.24, 1.59]) {
                ray.set(last.clone().setY(last.y + dy), delta);
                const hit = intersection(chunks, ray);
                if (hit) {
                  failures.push([
                    name,
                    "mesh in passage",
                    hit.object.material.name,
                    hit.point.toArray(),
                  ]);
                  chunks.length = 0;
                  break;
                }
              }
            }
            last.set(p.x, p.y, p.z);
          }
          if (Math.abs(p.y - height) > 0.06) {
            failures.push([name, "step", p.x, p.z]);
            break;
          }
        }
        if (level !== undefined && Math.abs(level - p.y) > 0.064)
          failures.push([name, "wrong floor", p.y, level]);
        if (Math.hypot(p.x - u, p.z - v) > 0.1) {
          failures.push([name, "passage", u, v, p.x, p.z]);
          break;
        }
      }
    }
    g.travel(g.byId.BR);
    for (let i = 0; i < 810; i++)
      p.step(1 / 90, { x: 0, y: 1, run: true }, 0.34, g.world.walls, false);
    if (p.z >= 23) failures.push(["underpass", p.x, p.z]);
    const bones = ["upperarm_L", "upperarm_R", "forearm_L", "forearm_R"].map(
      (name) => g.student.scene.getObjectByName(name),
    );
    const prev = bones.map((o) => o.quaternion.clone());
    let max = 0,
      frame = 0;
    for (let i = 0; i < 1800; i++) {
      p.time = i / 60;
      p.state = i < 720 || i >= 1560 ? "idle" : i < 1200 ? "walk" : "run";
      p.speed = p.state === "idle" ? 0 : p.state === "run" ? 4.8 : 1.8;
      if (i === 130) p.waving = 3.5;
      if (i >= 720 && i < 1560)
        p.stride = Math.floor(i / 60) + Math.max(0, (i % 60) - 2) / 58;
      pose(1 / 60);
      bones.forEach(({ quaternion: q }, j) => {
        const a = prev[j].angleTo(q);
        if (i > 0 && a > max) {
          max = a;
          frame = i;
        }
        if (!Number.isFinite(a)) throw Error("nonfinite pose");
        prev[j].copy(q);
      });
    }
    if (max > 0.65) failures.push(["arm snap", frame, max]);
    return { visited, counters, signs: tested.size, max, frame, failures };
  });
  console.log(JSON.stringify(results));
  assert.deepEqual(results.failures, []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
