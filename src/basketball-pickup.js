import { Group, MathUtils, Vector3 } from "three";
import { appearance } from "./appearance.js";
import { personShadow } from "./people.js";
import { courtAt, courtById, attackEnd } from "./basketball-courts.js";
import {
  invitation,
  rosterPanel,
  gameMenu,
  scoreboard,
} from "./basketball-ui.js";
import { censor } from "./moderation.js";

const { clamp, smoothstep } = MathUtils;
const keys = {
  Space: "shoot",
  KeyG: "bank",
  KeyL: "layup",
  KeyK: "dunk",
  KeyI: "pullup",
  KeyF: "pass",
  KeyB: "bounce",
  KeyO: "overhead",
  KeyC: "quick",
  KeyX: "switch",
  KeyV: "wrap",
  KeyQ: "skill",
  KeyE: "reach",
  KeyH: "split",
};
const shootKeys = ["shoot", "bank", "layup", "dunk", "pullup"];
const cityKeys = ["KeyR", "KeyJ", "KeyM", "Tab"];

export function pickup({
  network,
  p,
  scene,
  pose,
  cast,
  camera,
  panel,
  open,
  close,
  arrive,
  notify,
  audio,
}) {
  let lobby,
    match,
    player,
    board,
    request,
    card,
    summary,
    loading,
    view,
    ownCourt;
  let lastFrame = 0,
    lastInput = "",
    lastSent = 0,
    pressed = 0,
    held = "",
    direction = 1,
    side = 1;
  const focus = new Vector3(),
    eye = new Vector3(),
    look = new Vector3(),
    point = new Vector3();
  const pending = new Map(),
    playing = new Map();
  const send = network.hoops;
  const menu = () => ({ panel, open, close, send, me: network.id() });
  function cpuRig(team, number) {
    const face = (number + team * 2) % 4;
    const look = appearance(face, number % 2 ? 3 : 1, 0, number === 5 ? 2 : 0);
    const actor = cast.make(look, false, team ? "#3166b5" : "#e6ac2a");
    const root = new Group();
    root.add(actor.scene, personShadow());
    return { root, avatar: actor.scene, bounds: actor.updateBounds, detail: actor.detail };
  }
  function preload() {
    if (view || loading) return;
    loading = import("./basketball-view.js")
      .then((module) => module.courtView(scene, audio, cpuRig))
      .then((result) => {
        view = result;
        for (const data of pending.values()) view.push(...data);
        pending.clear();
      })
      .catch((e) => {
        console.error(e);
        loading = null;
        if (lobby || match) {
          send("leave");
          notify("Couldn’t load the basketball animations");
        }
      });
  }
  function dismiss() {
    request = null;
    card?.remove();
    card = null;
  }
  function reply(accept, token) {
    send(accept ? "accept" : "decline", token);
    if (accept) preload();
    dismiss();
  }
  function release() {
    if (!held) return;
    send("release");
    held = "";
  }
  function action(key, number) {
    if (!match || panel.open || match.phase !== "live") return;
    if (
      shootKeys.includes(key) &&
      (match.owner === network.id() || match.pass === network.id())
    ) {
      if (held) return;
      pressed = performance.now();
      held = key;
    }
    send(key, number);
  }
  function pause() {
    release();
    gameMenu(menu(), match.clock === null);
  }
  function keydown(e) {
    if (
      e.target.tagName === "INPUT" ||
      panel.open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return false;
    const code = e.code;
    if (request && (code === "KeyY" || code === "KeyN")) {
      reply(code === "KeyY", request.token);
      return true;
    }
    if (!match) return false;
    const number = /^Digit[1-5]$/.test(code) ? Number(code.slice(5)) : 0;
    if (code === "Escape" || code === "Tab") {
      if (!e.repeat) pause();
    } else if (number) {
      if (!e.repeat) action("chest", number);
    } else if (keys[code]) {
      if (!e.repeat) action(keys[code]);
    } else if (!cityKeys.includes(code)) return false;
    e.preventDefault();
    return true;
  }
  function endGame() {
    if (ownCourt) {
      view?.clear(ownCourt.id);
      pending.delete(ownCourt.id);
      playing.delete(ownCourt.id);
    }
    board?.remove();
    board = match = player = null;
    held = lastInput = "";
    if (panel.open && panel.classList.contains("bb-menu")) panel.close();
  }
  function leave() {
    endGame();
    lobby = ownCourt = summary = null;
    if (panel.classList.contains("bb-lobby")) {
      panel.removeAttribute("aria-label");
      if (panel.open) panel.close();
    }
    network.flush();
  }
  function receive(data) {
    const me = network.id(),
      now = performance.now();
    switch (data.kind) {
      case "invite":
        dismiss();
        request = data;
        card = invitation(data, reply);
        break;
      case "cancel":
        dismiss();
        break;
      case "disconnect":
        dismiss();
        if (lobby || match) {
          leave();
          notify("Basketball disconnected");
        }
        pending.clear();
        playing.clear();
        view?.reset();
        break;
      case "exit":
        leave();
        if (data.reason) notify(data.reason);
        break;
      case "notice":
        notify(data.text);
        break;
      case "lobby": {
        dismiss();
        if (!lobby) {
          ownCourt = courtById.get(data.court);
          const self = data.roster.find((q) => q.id === me);
          const team = data.roster.filter((q) => q.team === self.team);
          const slot = team.findIndex((q) => q.id === me);
          arrive(ownCourt, self.team, (slot - 2) * 1.5);
          preload();
        }
        lobby = data;
        rosterPanel(menu(), lobby, summary);
        break;
      }
      case "finish":
        endGame();
        summary = censor(data.reason) + "   " + data.score.join(" – ");
        break;
      case "frame": {
        const mine =
          ownCourt?.id === data.court &&
          data.players.some((row) => row[0] === me);
        playing.set(data.court, now);
        if (mine) {
          const row = data.players.find((row) => row[0] === me);
          player = {
            id: me,
            team: row[1],
            number: row[2],
            x: row[3],
            z: row[4],
            angle: row[5],
          };
          if (!match) {
            if (panel.open) panel.close();
            panel.removeAttribute("aria-label");
            direction = attackEnd(ownCourt, player.team);
            board = scoreboard(me, action, release, pause);
          }
          match = data;
          if (data.owner !== me && data.pass !== me) held = "";
          lastFrame = now;
          board.update(data, player);
        }
        if (view) view.push(data, now, mine);
        else {
          pending.set(data.court, [data, now, mine]);
          preload();
        }
        break;
      }
    }
  }
  function offerGame(offer) {
    if (lobby || match) return true;
    if (
      p.down ||
      p.ion ||
      p.bus ||
      p.car ||
      p.board ||
      p.seated ||
      p.jet ||
      p.air ||
      p.tap ||
      p.sawing ||
      p.bending
    )
      return false;
    const court = courtAt(p.x, p.z, p.y);
    if (!court) return false;
    if (performance.now() - (playing.get(court.id) ?? -Infinity) < 1000)
      return false;
    offer("Start a game", () => {
      if (!network.online())
        return notify("Connect to a room to play basketball");
      network.flush();
      send("join", court.id);
      preload();
    });
    return true;
  }
  function tick(input, dt, now) {
    if (!match) return;
    if (now - lastFrame > 6000) {
      send("leave");
      leave();
      notify("Lost the basketball game connection");
      return;
    }
    const quantize = (x) => Math.round(clamp(x, -1, 1) * 32) / 32;
    const dx = panel.open ? 0 : quantize(-direction * input.x);
    const dz = panel.open ? 0 : quantize(direction * input.y);
    const next = [dx, dz, input.run].join();
    if ((next !== lastInput && now - lastSent >= 60) || now - lastSent >= 300) {
      send("move", dx, dz, input.run);
      lastInput = next;
      lastSent = now;
    }
    const [x, z] = ownCourt.point(player.x, player.z);
    p.x = x;
    p.z = z;
    p.y = ownCourt.y;
    p.angle = ownCourt.angle + player.angle;
    p.base = p.y;
    board.timing(match, now, pressed);
  }
  function cameraView(dt) {
    const court = ownCourt;
    const depth = player.z * direction;
    const end = court.length;
    const pos = Math.max(depth - 6.9, -end + 0.47);
    if (Math.abs(player.x) > 0.7) side = Math.sign(player.x);
    const lane = court.single ? 0 : smoothstep(-depth, 5.8, 9);
    const x =
      player.x * 0.88 +
      side * Math.max(0, 2.85 - Math.abs(player.x) * 0.52) * lane;
    const [cx, cz] = court.point(x, pos * direction);
    const [tx, tz] = court.point(
      player.x * 0.8 + (x - player.x) * lane * 0.47,
      (depth + Math.min(2.25, Math.max(1.35, (depth - pos) * 0.48))) *
        direction,
    );
    const h = court.y;
    const altitude = court.single ? 5.1 : 5.8;
    eye.set(cx, h + altitude, cz);
    look.set(tx, h + 1.39, tz);
    const snap =
      match.phase === "check" || camera.position.distanceToSquared(eye) > 160;
    const w = snap ? 1 : 1 - Math.exp(-dt * 10);
    camera.position.lerp(eye, w);
    focus.lerp(look, w);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    for (const mark of board.numbers) mark.hidden = true;
    if (match.owner !== network.id()) return;
    for (const [id, team, n, x, z] of match.players) {
      if (team !== player.team || id === player.id) continue;
      const marker = board.numbers[n - 1];
      const [a, b] = court.point(x, z);
      point.set(a, court.y + 0.24, b).project(camera);
      if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || point.z > 1)
        continue;
      const sx = Math.round(innerWidth * (point.x + 1) * 0.5) - 12;
      const sy = Math.round(innerHeight * (1 - point.y) * 0.5);
      marker.style.transform = "translate(" + sx + "px," + sy + "px)";
      marker.style.color = team ? "var(--blue)" : "var(--gold)";
      marker.textContent = n;
      marker.hidden = false;
    }
  }
  return {
    receive,
    keydown,
    keyup(code) {
      if (keys[code] === held) release();
    },
    release,
    offerGame,
    tick,
    cameraView,
    pause,
    closing() {
      if (lobby && !match) {
        send("leave");
        leave();
      }
    },
    render(dt, now, indoor) {
      view?.update(dt, now, network.id(), pose, network.peers, indoor);
    },
    get active() {
      return !!match;
    },
    get busy() {
      return !!lobby;
    },
  };
}
