import { Box3, MathUtils, Vector3 } from "three";
import { loadBasketball } from "../../src/basketball-motion.ts";
import { courtStage } from "./scene.ts";
import type { Recording, Script } from "./record.ts";

const $ = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector(selector) as T;
const canvas = $<HTMLCanvasElement>("canvas"),
  film = $<HTMLVideoElement>("video"),
  scrub = $<HTMLInputElement>("#position");
const select = $<HTMLSelectElement>("#play"),
  status = $("#loading");

async function data<T>(name: string): Promise<T> {
  const res = await fetch("./.replays/" + name + ".json", {
    cache: "no-store",
  });
  if (!res.ok || !res.headers.get("content-type")?.includes("application/json"))
    throw Error("Run npm run basketball:record to generate the plays.");
  return res.json();
}

async function review() {
  const { fps, plays } = await data<{ fps: number; plays: Script[] }>("index");
  for (const [i, p] of plays.entries())
    select.add(new Option(p.name, String(i)));
  const lib = await loadBasketball();
  const { renderer, camera, floor, team, ball, draw } = await courtStage(
    canvas,
    lib,
    4,
  );
  const pose = lib.makePose(),
    bounds = new Box3(),
    target = new Vector3(),
    focus = new Vector3();
  const undo = floor.quaternion.clone().invert();
  const labels = [$("#old"), $("#new")];
  let pair: (Recording & { order: number[] })[] | null = null,
    play: Script | undefined,
    total = 0,
    time = 0,
    running = true,
    angle = 0,
    tilt = 0.17,
    zoom = 1,
    showing = false,
    local: string | null = null;

  function reference(enabled: boolean) {
    showing = enabled;
    const show = enabled && !!film.getAttribute("src");
    $("figure").hidden = !show;
    $<HTMLButtonElement>("#film").disabled = !film.getAttribute("src");
    $("#film").textContent = show ? "Hide reference" : "Show reference";
    $("#film").setAttribute("aria-pressed", String(show));
    if (!show) film.pause();
  }
  function sync() {
    if ($("figure").hidden || !Number.isFinite(film.duration)) return;
    const t = time + Number($<HTMLInputElement>("#offset").value);
    const live = running && t >= 0 && t < film.duration;
    const goal = MathUtils.clamp(t, 0, film.duration);
    if (
      Math.abs(film.currentTime - goal) > (live ? 0.078 : 0.001) &&
      !film.seeking
    )
      film.currentTime = goal;
    if (live && film.paused) film.play().catch(() => {});
    else if (!live && !film.paused) film.pause();
  }
  let wide = false;
  function framing(on: boolean) {
    wide = on;
    $("#wide").textContent = on ? "Isolate player" : "Show play";
    $("#wide").setAttribute("aria-pressed", String(on));
    for (const a of team.slice(1)) a.actor.scene.visible = on;
    camera.fov = on ? 53 : 39;
    camera.updateProjectionMatrix();
    angleForPlay();
  }
  function angleForPlay() {
    angle =
      $<HTMLSelectElement>("#angle").value === ""
        ? (play?.angle ?? 0)
        : Number($<HTMLSelectElement>("#angle").value);
    zoom = 1;
    tilt = wide ? 0.53 : 0.17;
  }
  async function load() {
    const id = select.value;
    pair = null;
    status.hidden = false;
    status.textContent = "Loading play";
    film.pause();
    const recordings = await Promise.all([
      data<Recording>(id + "-before"),
      data<Recording>(id + "-after"),
    ]);
    if (select.value !== id) return;
    play = plays[Number(id)];
    pair = recordings.map((recording) => ({
      ...recording,
      order: lib.bones.map((b) => recording.bones.indexOf(b)),
    }));
    time = 0;
    total = Math.min(...pair.map((r) => r.frames.length));
    scrub.max = String(total - 1);
    if (local) URL.revokeObjectURL(local);
    local = null;
    if (play.ref) film.src = "./.replays/" + play.ref + ".mp4";
    else film.removeAttribute("src");
    film.load();
    film.playbackRate = Number($<HTMLSelectElement>("#rate").value);
    $<HTMLInputElement>("#offset").value = String(play.offset ?? 0);
    reference(showing);
    framing(!!play.wide);
    status.hidden = true;
    history.replaceState(null, "", "#" + id);
  }
  function toggle(on = !running) {
    running = on;
    $("#toggle").textContent = on ? "Pause" : "Play";
  }
  function seek(n: number) {
    if (!pair) return;
    toggle(false);
    time = MathUtils.clamp(n, 0, total - 1) / fps;
  }
  const step = (d: number) => seek(Math.floor(time * fps + 0.00001) + d);
  $("#toggle").onclick = () => toggle();
  $("#prev").onclick = () => step(-1);
  $("#next").onclick = () => step(1);
  $("#film").onclick = () => reference(!showing);
  $("#rate").onchange = () => {
    film.playbackRate = Number($<HTMLSelectElement>("#rate").value);
  };
  $("#angle").onchange = angleForPlay;
  $("#wide").onclick = () => framing(!wide);
  scrub.oninput = () => seek(Number(scrub.value));
  $<HTMLInputElement>("input[type=file]").onchange = ({ target: node }) => {
    const target = node as HTMLInputElement;
    if (!target.files!.length) return;
    if (local) URL.revokeObjectURL(local);
    film.src = local = URL.createObjectURL(target.files![0]);
    $<HTMLInputElement>("#offset").value = "0";
    reference(true);
    target.value = "";
  };
  window.onkeydown = (e) => {
    if (
      (e.target as Element).matches("select, input[type=number]") ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    if (e.code === "Space") toggle();
    else if (e.code === "ArrowLeft") step(-1);
    else if (e.code === "ArrowRight") step(1);
    else return;
    e.preventDefault();
  };
  canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    angle -= e.movementX * 0.011;
    tilt = MathUtils.clamp(tilt + e.movementY * 0.008, -0.08, 1.34);
  };
  canvas.onwheel = (e) => {
    zoom = MathUtils.clamp(zoom * Math.exp(e.deltaY * 0.001), 0.38, 2);
    e.preventDefault();
  };
  select.onchange = () => load().catch(report);
  const requested = Number(location.hash.slice(1));
  if (plays[requested]) select.value = String(requested);
  await load();
  let last = performance.now(),
    width: number | undefined,
    height: number | undefined;
  renderer.setScissorTest(true);
  renderer.setAnimationLoop((now) => {
    const dt = MathUtils.clamp((now - last) / 1000, 0, 0.08);
    last = now;
    if (!pair) return;
    const w = Math.floor(canvas.clientWidth / 2),
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w * 2, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (running)
      time =
        (time + dt * Number($<HTMLSelectElement>("#rate").value)) %
        (total / fps);
    const index = Math.floor(time * fps + 0.00001) % total;
    scrub.value = String(index);
    $<HTMLOutputElement>("output").value =
      (index / fps).toFixed(2) + " / " + (total / fps).toFixed(2) + " s";
    sync();
    for (const [
      side,
      { frames, changes, order, team: peers },
    ] of pair.entries()) {
      const row = frames[index];
      bounds.makeEmpty();
      for (let k = 0; k < (wide ? team.length : 1); k++) {
        const data = k ? peers[index][k - 1] : row;
        pose.root.fromArray(data, 3).add(target.fromArray(data));
        bounds.expandByPoint(target);
        for (let j = 0; j < pose.joints.length; j++)
          pose.joints[j].fromArray(data, 6 + order[j] * 4).normalize();
        team[k].update(pose);
      }
      ball.position.fromArray(row, row.length - 9);
      ball.quaternion.fromArray(row, row.length - 6).premultiply(undo);
      ball.visible = !!row.at(-2);
      const [, id, title] = changes.findLast(([start]) => start <= index)!;
      labels[side].textContent =
        (title ?? id) + "  " + row.at(-1)!.toFixed(1) + " m/s";
      if (wide && ball.visible) bounds.expandByPoint(ball.position);
      bounds.getCenter(target);
      target.y = 1.12;
      const radius =
        zoom *
        (wide
          ? Math.max(12, 10.6 / camera.aspect)
          : Math.max(4.1, 2.9 / camera.aspect));
      camera.position
        .setFromSphericalCoords(radius, Math.PI / 2 - tilt, angle)
        .add(target);
      floor.localToWorld(camera.position);
      camera.lookAt(floor.localToWorld(focus.copy(target)));
      renderer.setViewport(w * side, 0, w, h);
      renderer.setScissor(w * side, 0, w, h);
      draw(target);
    }
  });
}

function report(error: Error) {
  status.hidden = false;
  status.textContent = error.message;
}
review().catch(report);
