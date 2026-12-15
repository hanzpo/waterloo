import { suites, suiteOf } from "./housing.js";
import { iconTowers } from "./places.js";
import { lobbyAt, galleryHeight } from "./icon-floor.js";
import { amenitiesAt, amenityLift, amenityLevel } from "./icon-amenity-floor.js";
import { iconFloor } from "./icon-grade.js";
import { takeSeat } from "./campus-seat.js";

const towerByName = (tower) => iconTowers.find((t) => t.tower === tower);
const dollars = (amount) => "$" + amount.toFixed(2);

export function residence({
  p,
  funds,
  signedIn,
  panel,
  open,
  close,
  button,
  enter,
  lobbies,
  study,
  notify,
  offer,
}) {
  let build;
  function note(text) {
    const el = document.createElement("p");
    el.textContent = text;
    panel.append(el);
    return el;
  }
  async function visit(tower, key, home) {
    if (key === "amenities") {
      const [x, z, walkAngle] = amenityLift(tower.tower);
      close();
      enter({ ...tower, walkIn: [x, z], walkHeight: amenityLevel, walkAngle });
      return true;
    }
    if (key === "lobby" || key === "gallery") {
      close();
      enter({
        ...tower,
        walkIn: tower.frame.point(-3.29 * tower.side, -6.725),
        walkHeight: key === "gallery" ? galleryHeight : iconFloor,
        walkAngle: tower.angle + Math.PI,
      });
      return true;
    }
    const suite = suites.find((s) => s.id === key);
    if (!suite) return false;
    const name = "ICON " + suite.name + (home ? "" : " model suite");
    if (!build) {
      open(tower.name);
      const pending = note("Opening " + name + "…");
      try {
        build = (await import("./icon-suites.js")).suite;
      } catch {
        if (pending.isConnected && panel.open) {
          close();
          notify("Could not load ICON. Try again.");
        }
        return false;
      }
      if (!panel.open || !pending.isConnected) return false;
    }
    close();
    enter({
      ...tower,
      id: tower.id + "-" + key,
      interior: name,
      cacheKey: "ICON-" + key,
      makeRoom: () => build(key),
      key,
      home,
    });
    return true;
  }
  function visitHome(home) {
    return visit(towerByName(home.tower), home.suite, home);
  }
  function offerHome(tower) {
    const home = funds.home;
    if (home?.tower === tower.tower)
      button("Go home to " + suiteOf(home).name, () => visitHome(home), true);
  }
  function details(tower, suite, touring) {
    const previous = funds.home;
    const current = suiteOf(previous);
    const cost = suite.price - (current?.price ?? 0);
    const owned = previous?.tower === tower.tower && current === suite;
    open(suite.name);
    note(
      tower.name +
        ". Room for " +
        suite.occupants +
        " with " +
        suite.baths +
        (suite.baths === 1 ? " bathroom." : " bathrooms."),
    );
    if (!touring)
      button("Tour model suite", () => visit(tower, suite.id), !owned);
    if (owned) {
      offerHome(tower);
    } else {
      note(
        "Price " +
          dollars(suite.price) +
          ". You have " +
          dollars(funds.money) +
          ".",
      );
      if (current)
        note(
          "Moving replaces your " +
            current.name +
            " suite in " +
            towerByName(previous.tower).name +
            ". You receive " +
            dollars(current.price) +
            " in credit.",
        );
      if (cost > funds.money) {
        note(
          "You need " +
            dollars(cost - funds.money) +
            " more. Study to earn $5.",
        );
      } else {
        if (!signedIn)
          note(
            "You are a guest, so this suite is saved on this device only. Sign in to keep it on your account.",
          );
        const label = !current
          ? "Buy suite"
          : cost < 0
            ? "Move and receive"
            : "Move here";
        button(
          label + (cost === 0 ? "" : " " + dollars(Math.abs(cost))),
          async () => {
            open(tower.name);
            const pending = note("Saving your purchase…");
            const error = await funds.buy(
              tower.tower,
              suite.id,
              previous?.room ?? null,
            );
            if (panel.open && pending.isConnected) {
              if (error) {
                pending.textContent = error;
                button("Review suites", () => desk(tower));
                return;
              }
              await visitHome(funds.home);
            }
            notify(
              error || "You own the " + suite.name + " suite in " + tower.name,
            );
          },
          touring,
        );
      }
    }
    button("All suites", () => desk(tower));
    button("Cancel", close);
  }
  function desk(tower) {
    open(tower.name);
    offerHome(tower);
    note("Tour a furnished suite or buy a home.");
    for (const suite of suites)
      button(suite.name + " <b>" + dollars(suite.price) + "</b>", () =>
        details(tower, suite, false),
      );
  }
  function lift(place) {
    const tower = towerByName(place.tower);
    open(tower.name);
    if (!place.home || place.home.room !== funds.home?.room) offerHome(tower);
    if (place.key !== "lobby")
      button("Lobby <b>G</b>", () => visit(tower, "lobby"));
    if (place.key !== "gallery")
      button("Study lounge <b>2</b>", () => visit(tower, "gallery"));
    if (place.key !== "amenities")
      button("Amenities <b>8</b>", () => visit(tower, "amenities"));
    const suite = suites.find((s) => s.id === place.key);
    if (suite && !place.home)
      button("View " + suite.name + " price", () =>
        details(tower, suite, true),
      );
    button("Model suites <b>15</b>", () => desk(tower));
  }
  function nearby(place, active) {
    if (p.air || p.down || p.action || p.vault || p.car || p.board) return;
    if (!place && amenitiesAt(p.x, p.z, p.y)) {
      place = { key: "amenities" };
      active = lobbies.amenities;
    } else if (!place) {
      const entry = lobbyAt(p.x, p.z, p.y);
      if (!entry) return;
      const key = p.y > galleryHeight - 0.5 ? "gallery" : "lobby";
      place = { tower: entry.tower, key };
      active = lobbies[entry.tower];
    } else if (
      Math.hypot(p.x - active.entrance[0], p.z - active.entrance[1]) < 1.35
    ) {
      offer("Use elevator", () => lift(place));
      return true;
    }
    let nearest,
      best = Infinity;
    for (const point of active.actions) {
      if (Math.abs((point.y ?? 0) - p.y) > 0.61) continue;
      const d = Math.hypot(p.x - point.x, p.z - point.z);
      if (d < point.reach && d < best) {
        nearest = point;
        best = d;
      }
    }
    if (p.speed <= 2.8) {
      let seat;
      best = Math.min(best, 0.87);
      for (const chair of active.seats) {
        if (Math.abs(chair.approach[2] - p.y) > 0.24) continue;
        const d = Math.hypot(p.x - chair.approach[0], p.z - chair.approach[1]);
        if (d < best) {
          best = d;
          seat = chair;
        }
      }
      if (seat) return offer("Sit down", () => takeSeat(p, seat));
    }
    if (nearest) {
      const point = nearest;
      offer(point.name, () => {
        if (point.kind === "lift")
          lift(point.tower ? { ...place, tower: point.tower } : place);
        else if (point.kind === "desk") desk(towerByName(place.tower));
        else if (point.kind === "study") study("ICON");
      });
    }
  }
  return { visitHome, nearby };
}
