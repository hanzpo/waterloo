import type { PerspectiveCamera, Scene } from "three";
import type { actorLibrary } from "./actor-library.ts";
import type {
  GameFrame,
  HoopsEvent,
  Invitation,
  LobbyNews,
} from "./basketball-protocol.ts";
import type { CourtRig, courtView } from "./basketball-view.ts";
import type { Player } from "./motion.ts";
import type { multiplayer } from "./multiplayer.ts";
import type { human } from "./people.ts";
import type { Offer } from "./types.ts";
import { Group, MathUtils, Vector3 } from "three";
import { appearance } from "./appearance.ts";
import { shadow } from "./people-shadow.ts";
import {
  courtAt,
  courtById,
  attackEnd,
  type Court,
} from "./basketball-courts.ts";
import {
  invitation,
  rosterPanel,
  gameMenu,
  scoreboard,
  type Self,
} from "./basketball-ui.ts";
import { atFence } from "./fence-work.ts";
import { censor } from "./moderation.ts";

const { clamp, smoothstep } = MathUtils;
const keys: Record<string, string> = {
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

interface Options {
  network: ReturnType<typeof multiplayer>;
  p: Player;
  scene: Scene;
  pose: ReturnType<typeof human>;
  cast: ReturnType<typeof actorLibrary>;
  camera: PerspectiveCamera;
  panel: HTMLDialogElement;
  open: (title?: string) => void;
  close: () => void;
  // Puts the player on the court with empty hands.
  arrive: (court: Court, team: number, z: number) => void;
  notify: (text: string) => void;
  audio: () => AudioContext | undefined;
}
type Pair = [number, number];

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
}: Options) {
  let lobby: LobbyNews | null = null,
    match: GameFrame | null = null,
    player: Self | null = null,
    board: ReturnType<typeof scoreboard> | null = null,
    request: Invitation | null = null,
    card: HTMLElement | null = null,
    summary = "",
    loading: Promise<void> | null = null,
    view: Awaited<ReturnType<typeof courtView>> | undefined,
    ownCourt: Court | null = null;
  let lastFrame = 0,
    lastInput = "",
    lastSent = 0,
    pressed = 0,
    held = "",
    direction = 1,
    side = 1,
    swing = 0,
    guarding = 0,
    // The camera and its target when a swing starts, from the player.
    orbit: Pair[] = [],
    bends: Pair = [0, 0],
    latch: { direction: number; x: number | null; y: number | null } | null =
      null;
  const trail = [0, 0];
  const focus = new Vector3(),
    eye = new Vector3(),
    look = new Vector3(),
    point = new Vector3();
  const pending = new Map<
      string,
      [frame: GameFrame, now: number, mine: boolean]
    >(),
    playing = new Map<string, number>();
  const send = network.hoops;
  const menu = () => ({ panel, open, close, send, me: network.id() });
  function cpuRig(team: number, number: number): CourtRig {
    const face = (number + team * 2) % 4;
    const look = appearance(face, number % 2 ? 3 : 1, 0, number === 5 ? 2 : 0);
    const actor = cast.make(look, false, team ? "#3166b5" : "#e6ac2a");
    const root = new Group();
    root.add(actor.scene, shadow());
    return {
      root,
      avatar: actor.scene,
      bounds: actor.updateBounds,
      detail: actor.detail,
    };
  }
  function preload() {
    if (view || loading) return;
    loading = import("./basketball-view.ts")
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
  function reply(accept: boolean, token: number) {
    send(accept ? "accept" : "decline", token);
    if (accept) preload();
    dismiss();
  }
  function release() {
    if (!held) return;
    send("release");
    held = "";
  }
  function action(key: string, number?: number) {
    if (!match || panel.open) return;
    const checking = match.check === network.id() && key === "pass";
    if (match.phase !== "live" && !checking) return;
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
    if (!match) return;
    release();
    gameMenu(menu(), match.clock === null);
  }
  function keydown(e: KeyboardEvent) {
    if (
      (e.target as HTMLElement).tagName === "INPUT" ||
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
    lobby = ownCourt = null;
    summary = "";
    if (panel.classList.contains("bb-lobby")) {
      panel.removeAttribute("aria-label");
      if (panel.open) panel.close();
    }
    network.flush();
  }
  function receive(data: HoopsEvent) {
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
          ownCourt = courtById.get(data.court)!;
          const self = data.roster.find((q) => q.id === me)!;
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
          const row = data.players.find((row) => row[0] === me)!;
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
            direction = data.half ? 1 : attackEnd(ownCourt!, data.side);
            swing = 0;
            guarding = +(data.side !== player.team);
            latch = null;
            board = scoreboard(me, action, release, pause);
          }
          const end = data.half ? 1 : attackEnd(ownCourt!, data.side);
          if (end !== direction) {
            latch = { direction, x: null, y: null };
            direction = end;
            swing = 1;
          }
          match = data;
          if (data.owner !== me && data.pass !== me) held = "";
          lastFrame = now;
          board!.update(data, player, direction);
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
  // Null means that a live court owns the interaction keys.
  function offer(): Offer | null | undefined {
    if (lobby || match) return null;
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
      atFence()
    )
      return;
    const court = courtAt(p.x, p.z, p.y);
    if (!court) return;
    if (performance.now() - (playing.get(court.id) ?? -Infinity) < 1000) return;
    return {
      name: "Start a game",
      run() {
        if (!network.online())
          return notify("Connect to a room to play basketball");
        network.flush();
        send("join", court.id);
        preload();
      },
    };
  }
  function tick(input: { x: number; y: number; run: boolean }, now: number) {
    if (!match || !player || !ownCourt) return;
    if (now - lastFrame > 6000) {
      send("leave");
      leave();
      notify("Lost the basketball game connection");
      return;
    }
    const quantize = (x: number) => Math.round(clamp(x, -1, 1) * 32) / 32;
    if (latch) {
      latch.x ??= input.x;
      latch.y ??= input.y;
      const { x, y } = latch;
      if (
        x * input.x + y * input.y <
          0.9 * Math.hypot(x, y) * Math.hypot(input.x, input.y) ||
        !Math.hypot(input.x, input.y)
      )
        latch = null;
    }
    const facing = latch?.direction ?? direction;
    const dx = panel.open ? 0 : quantize(-facing * input.x);
    const dz = panel.open ? 0 : quantize(facing * input.y);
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
    board!.timing(match, now, pressed);
  }
  function cameraView(dt: number) {
    if (!match || !player || !ownCourt || !board) return;
    const { owner, pass } = match;
    const court = ownCourt,
      { x: px, z: pz, team: mine, id: me } = player;
    const defending = match.clock !== null && match.side !== mine;
    guarding += (+defending - guarding) * (1 - Math.exp(-dt * 3.5));
    const carrier = match.players.find(([id]) => id === (owner ?? pass));
    const bx = carrier ? carrier[3] : (match.ball?.[0] ?? px);
    const bz = carrier ? carrier[4] : (match.ball?.[2] ?? pz);
    const drift = match.time < 0.3 ? 1 : 1 - Math.exp(-dt * 3.5);
    trail[0] += (bx - trail[0]) * drift;
    trail[1] += (bz - trail[1]) * drift;
    const own = pz * direction;
    const depth = own + guarding * clamp(trail[1] * direction - own, -4.6, 0);
    const middle = px + guarding * clamp((trail[0] - px) * 0.5, -2.2, 2.2);
    const end = court.length;
    const pos = Math.max(depth - 6.9, -end + 0.47);
    if (Math.abs(middle) > 0.7) side = Math.sign(middle);
    const lane = court.single ? 0 : smoothstep(-depth, 5.8, 9);
    const reach = Math.sqrt(Math.max(0, 9.6 - Math.max(0, own - pos) ** 2));
    const wide = Math.abs(px) + reach < court.width;
    const x =
      middle * 0.88 +
      ((wide ? side : -side) * reach + px - middle * 0.88) *
        smoothstep(reach, 0, 3.1);
    const aim: Pair[] = [
      [x - px, pos * direction - pz],
      [
        middle * 0.8 + (x - middle) * lane * 0.47 - px,
        (depth +
          Math.min(2.25, Math.max(1.35, (depth - pos) * 0.48)) +
          (own - depth) * 0.5) *
          direction -
          pz,
      ],
    ];
    if (swing === 1) {
      bends = [0, 0];
      orbit = [camera.position, focus].map((p): Pair => {
        const [u, v] = court.local(p.x, p.z);
        return [u - px, v - pz];
      });
    }
    swing = Math.max(0, swing - dt / 0.85);
    if (swing > 0) {
      const t = smoothstep(1 - swing, 0, 1);
      const from = Math.atan2(...orbit[0]);
      const unwrap = (angle: number, near: number) =>
        near + Math.atan2(Math.sin(angle - near), Math.cos(angle - near));
      const turn = unwrap(Math.atan2(...aim[0]) - from, bends[0]);
      const start = Math.atan2(...orbit[1]);
      const size = orbit.map((p, i) =>
        MathUtils.lerp(Math.hypot(...p), Math.hypot(...aim[i]), t),
      );
      const bend = unwrap(
        Math.atan2(...aim[1]) - start,
        swing > 0.97 ? turn : bends[1],
      );
      bends = [turn, bend];
      for (const [i, angle] of [from + turn * t, start + bend * t].entries())
        aim[i] = [Math.sin(angle) * size[i], Math.cos(angle) * size[i]];
    }
    const [[cx, cz], [tx, tz]] = aim.map(([ox, oz]) =>
      court.point(
        clamp(px + ox, -court.width, court.width),
        clamp(pz + oz, 0.47 - end, end - 0.47),
      ),
    );
    const h = court.y;
    const altitude = court.single ? 5.1 : 5.8;
    eye.set(cx, h + altitude, cz);
    look.set(tx, h + 1.39, tz);
    const snap =
      match.time < 0.3 || camera.position.distanceToSquared(eye) > 160;
    const w = snap ? 1 : 1 - Math.exp(-dt * 10);
    camera.position.lerp(eye, w);
    focus.lerp(look, w);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    for (const mark of board.numbers) mark.hidden = true;
    if (match.owner !== me) return;
    for (const [id, team, n, x, z] of match.players) {
      if (team !== mine || id === me) continue;
      const marker = board.numbers[n - 1];
      const [a, b] = court.point(x, z);
      point.set(a, court.y + 0.24, b).project(camera);
      if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || point.z > 1)
        continue;
      const sx = Math.round(innerWidth * (point.x + 1) * 0.5) - 12;
      const sy = Math.round(innerHeight * (1 - point.y) * 0.5);
      marker.style.transform = "translate(" + sx + "px," + sy + "px)";
      marker.style.color = team ? "var(--blue)" : "var(--gold)";
      marker.textContent = String(n);
      marker.hidden = false;
    }
  }
  return {
    receive,
    keydown,
    keyup(code: string) {
      if (keys[code] === held) release();
    },
    release,
    offer,
    tick,
    cameraView,
    pause,
    closing() {
      if (lobby && !match) {
        send("leave");
        leave();
      }
    },
    render(dt: number, now: number) {
      view?.update(dt, now, network.id(), pose, network.peers);
    },
    get active() {
      return !!match;
    },
    get busy() {
      return !!lobby;
    },
  };
}
