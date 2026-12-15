import { suiteOf } from "./housing.js";
import { roomKey, cleanName, playerName } from "./session.js";
import { censor } from "./moderation.js";

export const suiteHash = ({ room, tower, suite }) =>
  "#room=" + room + "&home=" + tower + "-" + suite;

function button(parent, label, action, gold = false) {
  const el = document.createElement("button");
  el.textContent = label;
  el.onclick = action;
  if (gold) el.className = "gold";
  parent.append(el);
  return el;
}

export function inviteLink(section, home) {
  const hint = document.createElement("p");
  hint.textContent = home
    ? "Anyone with this link can join your suite."
    : "Anyone with this link can join your room and see your in-game location.";
  const input = document.createElement("input");
  input.readOnly = true;
  input.value = home
    ? location.origin + location.pathname + suiteHash(home)
    : location.href;
  input.setAttribute("aria-label", home ? "Suite invite" : "Room invite");
  input.onclick = () => input.select();
  hint.hidden = input.hidden = !!home;
  section.append(hint, input);
  button(
    section,
    home ? "Copy suite invite" : "Copy invite link",
    async () => {
      hint.hidden = false;
      try {
        await navigator.clipboard.writeText(input.value);
        hint.textContent = "Invite link copied.";
      } catch {
        input.hidden = false;
        input.select();
        hint.textContent = "Copy the selected invite link.";
      }
    },
    !home,
  );
}

const results = {
  sent: "Invitation sent. Your friend has one minute to accept.",
  gone: "That player left the room.",
  wait: "Wait a few seconds before inviting another player.",
  busy: "That player has another invitation. Try again later.",
  changed: "Your saved home has changed. Reload to invite friends.",
  expired: "That invitation expired.",
  full: "That suite is full.",
  offline: "Could not reach the server. Try again.",
};

export function homeInvitations({ send, visit, notify, refresh, now }) {
  const members = new Map();
  let offer, timer, picker, submit, incoming, status;

  function showPlayers() {
    if (!picker?.isConnected || !picker.closest("dialog")?.open) return;
    const selected = picker.value;
    picker.replaceChildren(
      new Option(
        members.size ? "Choose a player" : "No other players here",
        "",
      ),
    );
    const list = [...members.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const [i, { name, token, id }] of list.entries()) {
      const duplicate =
        list[i - 1]?.name === name || list[i + 1]?.name === name;
      picker.add(new Option(duplicate ? name + " #" + id : name, token));
    }
    picker.value = selected;
    if (!picker.value) picker.selectedIndex = 0;
    picker.disabled = !list.length;
    submit.disabled = !picker.value;
  }
  function roster(rows, leaving = false) {
    for (const [id, name, token] of rows) {
      if (leaving) members.delete(id);
      else if (typeof token === "string")
        members.set(id, {
          id,
          name: censor(cleanName(name) || playerName(id)),
          token,
        });
    }
    showPlayers();
  }
  function showOffer() {
    if (!incoming?.isConnected) return;
    incoming.replaceChildren();
    if (!offer) return;
    const current = offer;
    const note = document.createElement("p");
    const tower = offer.tower === "north" ? "North" : "South";
    note.textContent =
      offer.name +
      " invited you to their " +
      suiteOf(offer).name +
      " suite in ICON " +
      tower +
      ".";
    incoming.append(note);
    const answer = (accept) => {
      if (offer !== current || offer.accepting) return;
      if (now() >= offer.until) return clear(results.expired);
      if (!send(["answer", offer.id, accept])) {
        note.textContent = results.offline;
        return;
      }
      if (!accept) return clear();
      offer.accepting = incoming;
      note.textContent = "Checking for space…";
      yes.disabled = no.disabled = true;
    };
    const yes = button(incoming, "Accept invitation", () => answer(true), true);
    const no = button(incoming, "Decline", () => answer(false));
    yes.disabled = no.disabled = !!offer.accepting;
  }
  function clear(message = "") {
    clearTimeout(timer);
    offer = null;
    showOffer();
    if (message && incoming?.isConnected) {
      const note = document.createElement("p");
      note.textContent = message;
      incoming.append(note);
    }
    refresh();
  }
  function receive(kind, data) {
    if (kind === "invited") {
      const message = results[data];
      if (!message) return;
      if (status?.isConnected && status.closest("dialog")?.open)
        status.textContent = message;
      else notify(message);
    } else if (kind === "offer") {
      const [id, name, tower, suite, until] = data;
      if (
        !suiteOf({ tower, suite }) ||
        !Number.isFinite(until) ||
        until <= now()
      )
        return;
      clearTimeout(timer);
      offer = { id, name: censor(name), tower, suite, until };
      timer = setTimeout(() => clear(results.expired), until - now());
      showOffer();
      refresh();
      notify(offer.name + " sent you a suite invitation");
    } else if (kind === "visit") {
      const [id, room] = data;
      if (!offer?.accepting || offer.id !== id) return;
      const { accepting, tower, suite, until } = offer;
      if (!accepting.isConnected || !accepting.closest("dialog")?.open)
        return clear();
      if (now() >= until) return clear(results.expired);
      if (typeof room !== "string" || !roomKey.test(room))
        return clear(results[room] || results.offline);
      clear();
      visit({ tower, suite, room });
    }
  }
  function menu(section, home, room) {
    incoming = document.createElement("div");
    section.prepend(incoming);
    showOffer();
    if (!suiteOf(home) || !roomKey.test(home.room)) return;
    if (home.room !== room) {
      picker = document.createElement("select");
      picker.setAttribute("aria-label", "Invite to my suite");
      picker.onkeydown = (event) => event.stopPropagation();
      picker.style.cssText =
        "font:inherit;color:inherit;color-scheme:dark;background:var(--dark);width:100%;padding:10px;margin-top:12px;border:1px solid #ffffff20;border-radius:6px";
      picker.onchange = () => {
        submit.disabled = !picker.value;
      };
      section.append(picker);
      submit = button(section, "Invite to my suite", () => {
        if (!picker.value) return;
        const { tower, suite, room } = home;
        status.textContent = send(["invite", picker.value, tower, suite, room])
          ? "Sending invitation…"
          : results.offline;
      });
      status = document.createElement("p");
      status.setAttribute("aria-live", "polite");
      section.append(status);
      showPlayers();
    }
    inviteLink(section, home);
  }
  return {
    get pending() {
      return !!offer;
    },
    menu,
    roster,
    receive,
    reset() {
      members.clear();
      if (status) status.textContent = "";
      showPlayers();
      clear();
    },
  };
}
