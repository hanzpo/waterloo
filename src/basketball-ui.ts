import type {
  GameFrame,
  HoopsMessage,
  Invitation,
  LobbyNews,
} from "./basketball-protocol.ts";
import { censor } from "./moderation.ts";
import { courtById } from "./basketball-courts.ts";
import "./basketball.css";

const teams = ["Gold", "Blue"];

export interface Self {
  id: number;
  team: number;
  number: number;
  x: number;
  z: number;
  angle: number;
}
interface Menu {
  panel: HTMLDialogElement;
  open: (title?: string) => void;
  close: () => void;
  send: (...message: HoopsMessage) => void;
  me: number;
}

function el<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  cls?: string | null,
  text?: string | number,
) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = String(text);
  return node;
}
function button(text: string, fn: (() => void) | null, cls?: string) {
  const node = el("button", cls, text);
  node.type = "button";
  node.onclick = fn;
  return node;
}
function icon(label: string, fn: () => void, accept = false) {
  const node = button("", fn, accept ? "bb-yes" : "bb-no");
  node.setAttribute("aria-label", label);
  node.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    (accept ? "M3 10l5 5 9-10" : "M4 4l12 12M16 4L4 16") +
    '"/></svg>';
  return node;
}

export function invitation(
  { name, court, token }: Invitation,
  reply: (accept: boolean, token: number) => void,
) {
  const card = el("aside", "bb-invite");
  card.setAttribute("role", "status");
  const by = el("div");
  by.append(
    el("strong", null, censor(name) + " invited you to play basketball"),
    el("span", null, courtById.get(court)!.name),
  );
  const yes = icon("Accept basketball invite", () => reply(true, token), true);
  const no = icon("Decline basketball invite", () => reply(false, token));
  yes.setAttribute("aria-keyshortcuts", "Y");
  no.setAttribute("aria-keyshortcuts", "N");
  yes.append(el("kbd", null, "Y"));
  no.append(el("kbd", null, "N"));
  card.append(by, yes, no);
  document.getElementById("hud")!.append(card);
  return card;
}

export function rosterPanel(
  { panel, open, close, send, me }: Menu,
  lobby: LobbyNews,
  summary: string,
) {
  const { roster, size, host, online } = lobby;
  const self = roster.find((p) => p.id === me)!;
  const owner = host === me;
  const court = courtById.get(lobby.court)!;
  const showing = panel.open && panel.classList.contains("bb-lobby");
  const scroll = panel.querySelector(".bb-players")?.scrollTop ?? 0;
  const focus =
    showing && (document.activeElement as HTMLElement | null)?.dataset.focus;
  if (!showing) open();
  panel.className = "bb-lobby";
  panel.setAttribute("aria-label", "Basketball at " + court.name);
  panel.querySelector(".bb-sheet")?.remove();
  const sheet = el("section", "bb-sheet");
  const header = el("header", "bb-heading");
  header.append(el("h2", null, "Basketball"), el("span", null, court.name));
  sheet.append(header);
  if (summary) sheet.append(el("div", "bb-result", summary));
  const body = el("div", "bb-columns");
  const left = el("section", "bb-roster");
  const sizes = el("div", "bb-size");
  for (let n = 1; n <= 5; n++) {
    const choose = button(n + "v" + n, () => send("size", n));
    choose.dataset.focus = "size" + n;
    choose.disabled =
      !owner ||
      [0, 1].some((team) => roster.filter((p) => p.team === team).length > n);
    choose.setAttribute("aria-pressed", String(n === size));
    sizes.append(choose);
  }
  const area = el("div", "bb-area");
  for (const half of [true, false]) {
    const text = half ? "Half court" : "Full court";
    const choose = button(text, () => send("half", half));
    choose.dataset.focus = text;
    choose.disabled = !owner;
    choose.setAttribute("aria-pressed", String(half === lobby.half));
    area.append(choose);
  }
  area.hidden = !!court.single;
  const sides = el("div", "bb-sides");
  for (let team = 0; team < 2; team++) {
    const side = el("section", "bb-team bb-team-" + team);
    const players = roster.filter((p) => p.team === team);
    const heading = el("h3", null, teams[team]);
    if (owner && self.team !== team && players.length < size)
      heading.append(button("Join", () => send("team", team)));
    side.append(heading);
    for (let i = 0; i < size; i++) {
      const p = players[i];
      if (p) {
        const name = p.id < 0 ? "CPU " + (i + 1) : censor(p.name!);
        const row = el("div", "bb-slot");
        const who = el("div");
        who.append(
          el("strong", null, name),
          el(
            "small",
            p.ready ? "bb-ready" : "",
            p.ready
              ? "Ready"
              : p.id === me
                ? "You"
                : p.id === host
                  ? "Host"
                  : "Waiting",
          ),
        );
        row.append(who);
        if (owner && p.id !== me)
          row.append(
            icon("Remove " + name + " from " + teams[team], () =>
              send("remove", p.id),
            ),
          );
        side.append(row);
      } else {
        const slot = button(
          owner
            ? "Add CPU"
            : self.team === team
              ? "Open"
              : "Join " + teams[team],
          () => send(owner ? "cpu" : "team", team),
          "bb-slot bb-open",
        );
        slot.disabled = !owner && self.team === team;
        if (owner) slot.setAttribute("aria-label", "Add CPU to " + teams[team]);
        side.append(slot);
      }
    }
    sides.append(side);
  }
  left.append(sizes, area, sides);
  const right = el("section", "bb-side");
  right.append(el("h3", null, "Players online"));
  const list = el("div", "bb-players");
  for (const [id, name, status] of online) {
    const row = el("div", "bb-person");
    const invite = button(status || "Invite to play basketball", () =>
      send("invite", id),
    );
    invite.dataset.focus = "invite" + id;
    invite.disabled = !!status || roster.length === size * 2;
    row.append(el("span", null, censor(name)), invite);
    list.append(row);
  }
  if (!online.length)
    list.append(el("p", null, "No other players in this room."));
  right.append(list);
  if (owner && size > 1 && roster.length < size * 2 - 1)
    right.append(button("Fill with CPUs", () => send("cpu", "fill")));
  body.append(left, right);
  const footer = el("div", "bb-foot");
  const leave = button("Leave", close);
  const controls = el("div", "bb-buttons");
  if (roster.length === 1 && owner)
    controls.append(button("Practice solo", () => send("practice")));
  const ready = button(
    self.ready ? "Unready" : "Ready up",
    () => send("ready", !self.ready),
    "gold",
  );
  ready.dataset.focus = "ready";
  controls.append(ready);
  const count = roster.filter((p) => p.ready).length;
  footer.append(
    leave,
    el("span", null, count + " of " + 2 * size + " ready"),
    controls,
  );
  sheet.append(body, footer);
  panel.append(sheet);
  list.scrollTop = scroll;
  if (focus)
    sheet
      .querySelector<HTMLElement>('[data-focus="' + focus + '"]')
      ?.focus({ preventScroll: true });
}

export function gameMenu(
  { panel, open, close, send }: Menu,
  practice: boolean,
) {
  open("Basketball");
  panel.classList.add("bb-menu");
  const list = el("dl", "bb-actions");
  for (const [label, key] of [
    ["Move", "W A S D"],
    ["Sprint", "Shift"],
    ["Shoot, release at gold", "Space"],
    ["Bank shot", "G"],
    ["Drive for a layup", "Space near rim"],
    ["Dunk", "Sprint + Space"],
    ["Check up", "F"],
    ["Pass toward a teammate", "F"],
    ["Hesitate or spin on the move", "Q"],
    ["Steal", "E"],
    ["Block or rebound", "Space"],
    ["Pass to a number", "1–5"],
    ["Bounce pass", "B"],
    ["Overhead pass", "O"],
    ["Cross, through legs, behind back", "C X V"],
  ])
    list.append(el("dt", null, label), el("dd", null, key));
  panel.append(
    list,
    button("Resume", close, "gold"),
    button(practice ? "End practice" : "Leave game", () => send("leave")),
  );
}

function courtMap(board: HTMLElement, frame: GameFrame, player: Self) {
  const court = courtById.get(frame.court)!;
  const { width: w, length: l, rim, single } = court;
  const { half } = frame;
  const map = el("div", "bb-court");
  map.setAttribute("aria-hidden", "true");
  const end = `<path d="M-2.45 ${-l}v5.8h4.9v-5.8 M${-court.arc} ${-rim}a${court.arc} ${court.arc} 0 0 0 ${2 * court.arc} 0"/>
    <circle cy="${-rim}" r=".35" stroke="white"/>`;
  map.innerHTML = `<svg viewBox="${-w - 1} ${-l - 1} ${w * 2 + 2} ${half ? l + 2 : l * 2 + 2}">
    <g stroke="#ffffff69" stroke-width=".14" fill="none">
      <rect x="${-w}" y="${-l}" width="${w * 2}" height="${half ? l : l * 2}"/>${end}
      ${single || half ? "" : `<path d="M${-w} 0H${w}"/><circle r="1.8"/><g transform="rotate(180)">${end}</g>`}
    </g>
    ${frame.players
      .map(
        ([id, team, n]) => `<g>
      <circle fill="var(--${team ? "blue" : "gold"})" r="${team === player.team ? 1 : 0.64}" stroke="${id === player.id ? "white" : "#10161b"}" stroke-width="${id === player.id ? 0.29 : 0.13}"/>
      ${team === player.team ? `<text y=".54" fill="#10161b" text-anchor="middle" font-size="1.58" font-weight="700">${n}</text>` : ""}
    </g>`,
      )
      .join("")}
    <circle r=".56" stroke="white" stroke-width=".15" fill="#ed692b"/>
  </svg>`;
  board.append(map);
  const dots = map.firstElementChild!.children;
  const ball = map.firstElementChild!.lastElementChild!;
  return ({ players, owner, ball: pos }: GameFrame, direction: number) => {
    const dir = -direction;
    let bx = 0,
      bz = 0;
    for (let i = 0; i < players.length; i++) {
      const [id, , , x, z] = players[i];
      dots[i + 1].setAttribute("transform", `translate(${dir * x} ${dir * z})`);
      if (id === owner) {
        bx = dir * x + 0.88;
        bz = dir * z - 0.88;
      }
    }
    ball.setAttribute("cx", String(pos ? dir * pos[0] : bx));
    ball.setAttribute("cy", String(pos ? dir * pos[2] : bz));
  };
}

function label(node: HTMLElement, value: string | number) {
  if (node.textContent !== String(value)) node.textContent = String(value);
}

export function scoreboard(
  me: number,
  action: (key: string) => void,
  release: () => void,
  menu: () => void,
) {
  const hud = document.getElementById("hud")!;
  hud.classList.add("bb-active");
  const board = el("section", "bb-game");
  board.innerHTML = `
  <div class="bb-score">
    <div class="bb-team-0">${teams[0]} <b>0</b></div><strong>24</strong><div class="bb-team-1"><b>0</b> ${teams[1]}</div>
  </div>
  <div class="bb-banner" role="status" hidden></div>
  <div class="bb-meter" hidden><i></i><b></b></div>
  <div class="bb-keys"></div><div class="bb-touch"></div>`;
  hud.append(board);
  type Parts = HTMLCollectionOf<HTMLElement>;
  const [score, banner, meter, keys, touch] = board.children as Parts;
  const [gold, clock, blue] = score.children as Parts;
  const [goldScore] = gold.children as Parts,
    [blueScore] = blue.children as Parts,
    [gap, needle] = meter.children as Parts;
  const numbers = Array.from({ length: 5 }, () => {
    const mark = el("div", "bb-number");
    mark.hidden = true;
    board.append(mark);
    return mark;
  });
  let previous = "",
    map: ReturnType<typeof courtMap> | undefined;
  function actions(mode: string) {
    if (mode === previous) return;
    previous = mode;
    keys.replaceChildren();
    touch.replaceChildren();
    const offense = mode === "attack" || mode === "practice";
    const items =
      mode === "wait"
        ? []
        : mode === "check" || mode === "inbound"
          ? [["F", mode === "check" ? "Check up" : "Pass in", "pass"]]
          : offense
            ? [
                ["Space", "Shoot", "shoot"],
                ...(mode === "practice" ? [] : [["F", "Pass", "pass"]]),
                ["Q", "Skill", "skill"],
              ]
            : [
                [
                  "Space",
                  mode === "board"
                    ? "Rebound"
                    : mode === "cut"
                      ? "Jump"
                      : "Block",
                  "jump",
                ],
                ...(mode === "defend" ? [["E", "Steal", "reach"]] : []),
              ];
    for (const [code, name, key] of items) {
      const label = el("span");
      label.append(el("kbd", null, code), document.createTextNode(name));
      keys.append(label);
      const tap = button(name, null);
      tap.onpointerdown = (e) => {
        e.preventDefault();
        tap.setPointerCapture(e.pointerId);
        action(key);
      };
      if (key === "shoot" || key === "bank") tap.onlostpointercapture = release;
      touch.append(tap);
    }
    const options = button("Controls", menu);
    options.prepend(el("kbd", null, "Esc"));
    keys.append(options);
  }
  function update(frame: GameFrame, player: Self, direction: number) {
    const { clock: left } = frame,
      practice = left === null;
    const own = me === frame.owner;
    const loose = frame.owner === null && frame.pass === undefined;
    map ??= courtMap(board, frame, player);
    map(frame, direction);
    actions(
      frame.check === me
        ? "check"
        : frame.inbound === me
          ? "inbound"
          : frame.phase === "reset" || frame.phase === "check"
            ? "wait"
            : own
              ? practice
                ? "practice"
                : "attack"
              : loose
                ? "board"
                : player.team === frame.side
                  ? "cut"
                  : "defend",
    );
    score.classList.toggle("bb-solo", practice);
    gold.classList.toggle("bb-on", frame.side === 0);
    blue.classList.toggle("bb-on", frame.side === 1);
    label(goldScore, frame.score[0]);
    label(blueScore, frame.score[1]);
    label(clock, practice ? "Practice" : left);
    clock.classList.toggle("bb-short", !practice && left <= 5);
    let word = frame.note;
    if (frame.phase === "end") word = teams[frame.side] + " wins";
    else if (frame.phase === "check" && !word)
      word =
        frame.time < 3 && !practice
          ? "Starting in " + Math.ceil(frame.wait)
          : "Check up";
    else if (frame.inbound === me && !word) word = "Pass it in";
    else if (!word && frame.clear) word = "Clear the arc";
    label(banner, word);
    banner.hidden = !word;
  }
  function timing(frame: GameFrame, now: number, pressed: number) {
    meter.hidden = frame.owner !== me || !frame.meter;
    if (meter.hidden || !frame.meter) return;
    const [cue, half, locked] = frame.meter;
    const t = locked === null ? (now - pressed) * 0.001 : cue + locked;
    const width = (half * 84) / cue;
    gap.style.width = 2 * width + "%";
    needle.style.left = Math.min(100, Math.max(0, (t * 84) / cue)) + "%";
  }
  return {
    update,
    timing,
    numbers,
    remove() {
      board.remove();
      hud.classList.remove("bb-active");
    },
  };
}
