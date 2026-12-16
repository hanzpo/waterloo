import { davisLine } from "./davis-line.js";
import { teaLine } from "./tea-line.js";
import { quadLane, quadWalks } from "./laurier-quad-walks.js";
import { uptownWalks } from "./uptown-walks.js";
const rand = Math.random;
import { byId } from "./places.js";
import { damp, delta } from "./motion.js";
import { location, length as islandLength } from "./island.js";
import { footwayGraph } from "./footway-routes.js";
import { crowdLevel } from "./class-change.js";
import { citizens } from "./citizens.js";
import { strider } from "./strider.js";
import {
  alightAt,
  boardAt,
  canBoard,
  carFloor,
  doorStations,
  gatherLast,
  gatherLead,
  inside,
  keepOnDeck,
  nextService,
  platformEnds,
  platformPoint,
  trackFacing,
  walkLane,
  waitingSpots,
} from "./ion-riders.js";

const doorIds = [
  "DC",
  "MC",
  "C2",
  "M3",
  "SLC",
  "PAC",
  "QNC",
  "LIB",
  "B2",
  "STC",
  "ESC",
  "EIT",
  "E5",
  "E6",
  "FED",
  "AHS",
  "BMH",
  "SCH",
  "ML",
  "EV3",
  "B1",
  "CPH",
  "HH",
  "V1",
];

const pick = (list) => list[Math.floor(rand() * list.length)];
const far = (a, b) => Math.hypot(a[0] - b.x, a[1] - b.z);

// Walk a polyline at a steady pace, keeping to one side of the path and
// looking a little ahead through each bend.
export function journey(points, pace, options = {}) {
  const {
    offset = 0,
    from = 0,
    rest = false,
    stop = false,
    floor,
    keep,
  } = options;
  const marks = [0];
  for (let i = 1; i < points.length; i++)
    marks.push(
      marks[i - 1] +
        Math.hypot(
          points[i][0] - points[i - 1][0],
          points[i][1] - points[i - 1][1],
        ),
    );
  const total = marks.at(-1);
  let d = Math.min(from, total),
    time = rest ? 0 : 1,
    segment = 0;
  const sample = (s, out) => {
    s = Math.max(0, Math.min(total, s));
    while (segment > 0 && marks[segment] > s) segment--;
    while (segment < points.length - 2 && marks[segment + 1] < s) segment++;
    const a = points[segment],
      b = points[segment + 1] ?? a;
    const f =
      marks[segment + 1] > marks[segment]
        ? (s - marks[segment]) / (marks[segment + 1] - marks[segment])
        : 0;
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    return out;
  };
  const back = [0, 0],
    ahead = [0, 0],
    here = [0, 0];
  const speed = () => {
    if (d >= total) return 0;
    const start = Math.min(1, 0.25 + time / 0.7);
    const end = stop ? Math.min(1, 0.15 + Math.sqrt((total - d) / 1.4)) : 1;
    return pace * Math.min(start, end);
  };
  const heading = () => {
    sample(d - 0.8, back);
    sample(d + 1.4, ahead);
    return Math.atan2(ahead[0] - back[0], ahead[1] - back[1]);
  };
  const state = { x: 0, z: 0, angle: heading(), speed: 0, y: undefined };
  return {
    h: 0,
    pace,
    keep,
    length: total,
    get done() {
      return d >= total;
    },
    get left() {
      return total - d;
    },
    step(dt) {
      time += dt;
      d = Math.min(total, d + speed() * dt);
      if (total - d > 0.3)
        state.angle += delta(state.angle, heading()) * Math.min(1, dt * 7);
    },
    at() {
      sample(d, here);
      const side = offset * Math.min(1, d / 2, (total - d) / 2);
      state.x = here[0] + Math.cos(state.angle) * side;
      state.z = here[1] - Math.sin(state.angle) * side;
      state.speed = speed();
      state.y = floor?.(state.x, state.z);
      return state;
    },
  };
}

export function stand(x, z, angle, face) {
  const state = { x, z, angle, speed: 0, y: undefined };
  return {
    h: 0,
    pace: 1.2,
    keep: keepOnDeck,
    done: false,
    step(dt) {
      state.angle += delta(state.angle, face) * Math.min(1, dt * 2.5);
    },
    at: () => state,
  };
}

export function commuters({
  paths,
  buildings,
  town,
  trips = [],
  clock = () => Date.now() / 1000,
  phone,
  people,
  openDoor = () => {},
}) {
  const island = (x, z) => {
    const [s, r] = location(x, z);
    return s > -1 && s < islandLength + 1 && Math.abs(r) < 2.6;
  };
  const graph = footwayGraph(paths, buildings, island);
  const doors = doorIds
    .map((id) => byId[id])
    .filter(Boolean)
    .map((place) => {
      const sx = Math.sin(place.angle),
        sz = Math.cos(place.angle);
      const reach = place.id === "LIB" ? 7.05 : 4.6;
      const landing = [place.x + sx * reach, place.z + sz * reach];
      return {
        id: place.id,
        front: { x: place.x, z: place.z },
        sill: [place.x + sx * 0.5, place.z + sz * 0.5],
        landing,
        node: graph.nearest(...landing),
      };
    });
  const ends = platformEnds.map((end) => ({
    ...end,
    node: graph.nearest(...end.point),
  }));
  const middle = platformPoint(1, islandLength / 2, 0);
  const trees = new Map();
  const treeOf = (node) => {
    if (!trees.has(node)) trees.set(node, graph.tree(node));
    return trees.get(node);
  };
  const ridersMax = phone ? Math.min(6, people.length >> 1) : 14;
  const walkersMax = people.length - ridersMax;
  const slots = people.map((n) => ({ n, on: false, kind: null }));
  const active = [];
  const sides = new Map(
    [1, -1].map((direction) => [
      direction,
      {
        direction,
        spots: waitingSpots(direction),
        face: trackFacing(direction),
        key: null,
        alight: 0,
        alighted: 0,
        gather: 0,
      },
    ]),
  );
  let level = { base: 0, surge: 0, level: 0 },
    sampled = -Infinity,
    elapsed = 0,
    folk = null;
  town?.then((data) => {
    if (data) folk = citizens(data);
  });

  const free = () => slots.find((s) => !s.on);
  const count = (kind) => slots.filter((s) => s.on && s.kind === kind).length;
  function start(slot, kind, lane) {
    slot.opened = false;
    slot.on = true;
    slot.kind = kind;
    slot.lane = lane;
    slot.n.reset(lane);
    active.push(slot.n);
    return slot;
  }
  function release(slot) {
    if (slot.spot) slot.spot.taken = null;
    slot.on = false;
    slot.route = slot.leg = null;
    slot.kind = slot.spot = slot.side = slot.state = null;
    if (slot.n.object) slot.n.object.visible = false;
    const i = active.indexOf(slot.n);
    if (i >= 0) active.splice(i, 1);
  }
  // Give a body to each person of the town who walks near the player. They
  // come in from out of view, or out of the door where their walk starts.
  const met = new WeakSet();
  let here = null,
    seek = 0;
  function meet(dt, player, limit) {
    seek -= dt;
    const now = clock();
    if (!folk?.ready(now) || seek > 0) return;
    seek = 0.35;
    const jumped = !here || far([here.x, here.z], player) > 45;
    here = { x: player.x, z: player.z };
    const ahead = [Math.sin(player.angle), Math.cos(player.angle)];
    const near = folk.near(now, player, 88).sort((a, b) => a.d - b.d);
    let room = limit - count("walker");
    for (const { leg, line, s, d, x, z } of near) {
      if (room <= 0) break;
      if (met.has(leg)) continue;
      const behind = ((x - player.x) * ahead[0] + (z - player.z) * ahead[1]) / d < -0.2;
      if (!jumped && s > 3 && d < (behind ? 30 : 66)) continue;
      const slot = free();
      if (!slot) break;
      met.add(leg);
      start(
        slot,
        "walker",
        strider(line, {
          pace: leg.pace * (0.97 + 0.06 * rand()),
          s,
          due: () => folk.due(leg, clock()),
          bias: (leg.id % 7) / 10 - 0.25,
        }),
      );
      slot.leg = leg;
      slot.exit = line.points.at(-1);
      if (s <= 3) openDoor({ x: line.points[0][0], z: line.points[0][1], y: slot.n.y });
      room--;
    }
  }

  function spawnWaiter(slot, side, player, arriving) {
    const spots = side.spots.filter((s) => !s.taken);
    if (!spots.length) return false;
    const spot = pick(spots);
    const n = slot.n;
    const speed = (1.25 + rand() * 0.3) * n.stature;
    const end = spot.s < islandLength / 2 ? ends[0] : ends[1];
    const platform = [
      platformPoint(side.direction, end.lane, walkLane),
      platformPoint(side.direction, spot.s, walkLane),
      [spot.x, spot.z],
    ];
    const onDeck = Math.abs(end.lane - spot.s) + 2 + 5;
    const budget = (arriving - 14) * speed - onDeck;
    const tree = treeOf(end.node);
    const choices = [];
    for (const i of graph.nodes) {
      const d = tree.dist[i];
      if (d < 10 || d > Math.min(85, budget)) continue;
      const seen = Math.hypot(graph.x[i] - player.x, graph.z[i] - player.z);
      if (seen < 34 || seen > 85) continue;
      choices.push(i);
    }
    let route;
    if (choices.length) route = graph.toRoot(tree, pick(choices));
    else if (far(end.point, player) > 26) route = [end.point];
    else return false;
    spot.taken = slot;
    start(
      slot,
      "rider",
      journey([...route, ...platform], speed, {
        offset: 0,
        keep: keepOnDeck,
        rest: route.length === 1,
        stop: true,
      }),
    );
    slot.side = side;
    slot.spot = spot;
    slot.state = "coming";
    slot.phoneChance = rand() < 0.45;
    return true;
  }

  function spawnAlighter(slot, side) {
    const s = pick(doorStations);
    const end = s < islandLength / 2 ? ends[0] : ends[1];
    const homes = doors.filter((d) => {
      const dist = treeOf(end.node).dist[d.node];
      return dist > 30 && dist < 320;
    });
    const n = slot.n;
    const tail = homes.length
      ? (() => {
          const home = pick(homes);
          return [
            ...graph.toRoot(treeOf(home.node), end.node),
            home.landing,
            home.sill,
          ];
        })()
      : [end.point];
    const route = [
      platformPoint(side.direction, s + (rand() - 0.5) * 0.4, inside),
      platformPoint(side.direction, s, walkLane - 0.1 + rand() * 0.2),
      platformPoint(side.direction, end.lane, walkLane),
      ...tail,
    ];
    start(
      slot,
      "rider",
      journey(route, (1.3 + rand() * 0.35) * n.stature, {
        offset: 0,
        keep: keepOnDeck,
        rest: true,
        floor: carFloor,
      }),
    );
    slot.state = "leaving";
    return true;
  }

  function board(slot, side) {
    const n = slot.n;
    const s = slot.spot.door;
    const lane = journey(
      [
        [n.x, n.z],
        platformPoint(side.direction, s, 1.75),
        platformPoint(side.direction, s, inside + 0.25),
      ],
      1.3 * n.stature,
      { rest: true, floor: carFloor },
    );
    if (slot.spot) slot.spot.taken = null;
    slot.spot = null;
    slot.state = "boarding";
    slot.lane = lane;
    n.reset(lane);
  }

  function riders(dt, player) {
    const near = far(middle, player) < 135;
    for (const side of sides.values()) {
      const service = nextService(trips, side.direction);
      if (!service) continue;
      const { trip, arriving, dwell } = service;
      const mine = slots.filter((s) => s.on && s.side === side);
      if (
        near &&
        dwell === null &&
        arriving > gatherLast &&
        arriving < gatherLead
      ) {
        side.gather -= dt;
        const want = phone
          ? 2 + Math.round(level.level)
          : 3 + Math.round(4 * level.level);
        const waiting = mine.filter((s) => s.state !== "boarding").length;
        if (side.gather <= 0 && waiting < want && count("rider") < ridersMax) {
          const slot = free();
          if (slot && spawnWaiter(slot, side, player, arriving))
            side.gather =
              (arriving - gatherLast - 12) / Math.max(1, want - waiting);
          else side.gather = 1;
        }
      }
      if (dwell === null) continue;
      const key = trip.cycle * trips.length + trips.indexOf(trip);
      if (side.key !== key) {
        side.key = key;
        side.alighted = 0;
        side.alight =
          near && dwell < 2
            ? phone
              ? 1 + Math.round(level.level)
              : 1 + Math.round(rand() + 3 * level.level)
            : 0;
      }
      while (side.alighted < side.alight && dwell >= alightAt(side.alighted)) {
        side.alighted++;
        const slot = free();
        if (slot && count("rider") < ridersMax) spawnAlighter(slot, side);
      }
      if (!trip.accepting) continue;
      const ready = mine
        .filter((s) => s.state === "waiting")
        .sort(
          (a, b) =>
            Math.abs(a.spot.s - a.spot.door) - Math.abs(b.spot.s - b.spot.door),
        );
      let order = mine.filter((s) => s.state === "boarding").length;
      for (const slot of ready) {
        if (!slot.n.free() || slot.n.down) continue;
        if (dwell < boardAt(order)) break;
        const walk = 4 / (1.3 * slot.n.stature);
        if (!canBoard(dwell, walk)) break;
        board(slot, side);
        order++;
      }
    }
  }

  const tea = teaLine({ phone, free, start, release, openDoor });
  // Borrow from the same bounded pool as the outdoor foot traffic. A
  // distant walker hidden outside DC can yield its place at class change.
  function counterSlot(player) {
    const slot =
      free() ??
      slots.find(
        ({ kind, n }) =>
          kind === "walker" &&
          n.free() &&
          !n.down &&
          Math.hypot(n.x - player.x, n.z - player.z) > 45,
      );
    if (slot?.on) release(slot);
    return slot;
  }
  const counter = davisLine({ phone, free: counterSlot, start, release });
  // The city shares the same pedestrian pool, outfits and interactions.
  // Only query new routes after moving, including instant fast travel.
  let lastX = Infinity, lastZ = Infinity;
  function streets(player) {
    if (player.indoor) return;
    if (Math.hypot(player.x - lastX, player.z - lastZ) < 9) return;
    lastX = player.x;
    lastZ = player.z;
    let left = (phone ? 7 : 14) - count("city");
    let local =
      (phone ? 4 : 7) - slots.filter((s) => s.on && s.lane.quad).length;
    const nearby = player.z > 1000 ? uptownWalks(player) : quadWalks(player);
    for (const { route } of nearby) {
      if (!left || !local) break;
      if (slots.some((s) => s.route === route)) continue;
      const slot = free();
      if (!slot) break;
      const lane = quadLane(route, slot.n.stature, player, journey, openDoor);
      if (!lane) continue;
      start(slot, "city", lane);
      slot.route = route;
      left--;
      local--;
    }
  }
  function update(dt, player) {
    elapsed += dt;
    if (elapsed - sampled >= 1) {
      sampled = elapsed;
      level = crowdLevel(update.time ?? clock());
    }
    for (const slot of slots) {
      if (!slot.on || slot.kind === "tea" || slot.kind === "coffee") continue;
      const n = slot.n,
        range = Math.hypot(n.x - player.x, n.z - player.z);
      if (slot.state === "coming" && slot.lane.done && n.free() && !n.down) {
        slot.state = "waiting";
        const lane = stand(
          n.x,
          n.z,
          n.angle,
          slot.side.face + (rand() - 0.5) * 0.7,
        );
        slot.lane = lane;
        n.reset(lane);
        n.phoneOut = slot.phoneChance;
        continue;
      }
      if (!slot.opened && slot.kind === "walker" && slot.lane.left < 2.2) {
        slot.opened = true;
        openDoor({ x: slot.exit[0], z: slot.exit[1], y: n.y });
      }
      if (slot.lane.done || range > 92) {
        // Someone who walks out of range can be met again.
        if (slot.leg && !slot.lane.done) met.delete(slot.leg);
        release(slot);
      }
    }
    riders(dt, player);
    tea(dt, player);
    const reserved = counter(dt, player);
    streets(player);
    meet(dt, player, Math.min(people.length - reserved, walkersMax));
  }
  update.active = active;
  update.slots = slots;
  update.level = () => level;
  update.time = null;
  return update;
}
