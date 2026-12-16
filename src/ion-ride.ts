import type { SceneMesh } from "./types.ts";
import type { Walls } from "./motion.ts";
import type { Car } from "./types.ts";
import type { PerspectiveCamera } from "three";
import type { Player } from "./motion.ts";
import { Vector3 } from "three";
import { boardingCentre, location, point } from "./island.ts";
import { hospital } from "./hospital-platform.ts";
import { allen } from "./ion-allen-route.ts";
import { square, willis, uptownPlatform } from "./ion-uptown.ts";
import { parkCentre, parkLocation, parkPoint } from "./ion-park.ts";
import { research, northfield, conestoga } from "./ion-north-route.ts";
import {
  clampIon,
  throughDoor,
  ionCenters,
  ionLengths,
  ionSeats,
  ionCushion,
  ionJointHalf,
  ionFloor,
} from "./ion-model.ts";
import { delta } from "./motion.ts";
import { cabin } from "./cabin.ts";
import { pushOut, shell, shove } from "./hull.ts";

export interface Park {
  name: string;
  centre: number;
  point: (s: number, r?: number) => [number, number];
  location: (x: number, z: number) => [number, number];
  length?: any;
  direction?: any;
  width?: any;
}

export interface Uw {
  name: string;
  centre: number;
  point: (s: number, r?: number) => [number, number];
  location: (x: number, z: number) => [number, number];
  length?: any;
  direction?: any;
  width?: any;
}

const stops = {
  research,
  northfield,
  conestoga,
  allen,
  hospital,
  willis,
  square,
  uw: {
    name: "University of Waterloo",
    centre: boardingCentre,
    point,
    location,
  } as Uw,
  park: {
    name: "Laurier–Waterloo Park",
    centre: parkCentre,
    point: parkPoint,
    location: parkLocation,
  } as Park,
};
const limit = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(x, hi));
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const yawAt = (trip: any, z: number) => trip.model.cars[section(z)].rotation.y;
const depthAt = (site: any, side: number, r: number) =>
  site === conestoga ? -side * r - site.edge : (site.edge ?? 2.3) + side * r;
const body = 1.335;
// Where feet cross between the car and the platform strip.
const sill = 1.63;
const nose = 15.4;
const roof = 3.9;
const seatList = ionSeats.map((seat) => ({
  ...seat,
  z: seat.z + ionCenters[seat.car],
  approach: [seat.approach[0], seat.approach[1] + ionCenters[seat.car]],
}));

function platform(p: Player, extended: boolean) {
  let stop: string;
  if (p.x > 307 && p.x < 327 && p.z > -160 && p.z < -79) stop = "uw";
  else if (p.x > 568 && p.x < 609 && p.z > 522 && p.z < 599) stop = "park";
  else if (extended && p.x > 1276 && p.x < 1325 && p.z > 1994 && p.z < 2078)
    stop = "allen";
  else if (extended && p.x > 1596 && p.x < 1662 && p.z > 2478 && p.z < 2556)
    stop = "hospital";
  else if (extended && p.z < -1000) {
    if (p.x > 419 && p.x < 470 && p.z > -1146 && p.z < -1051) stop = "research";
    else if (p.x > 1343 && p.x < 1374 && p.z > -2640 && p.z < -2520)
      stop = "northfield";
    else if (p.x > 2387 && p.x < 2416 && p.z > -2211 && p.z < -2124)
      stop = "conestoga";
    else return;
  } else {
    const site = uptownPlatform(p.x, p.z);
    if (!site) return;
    stop = site === square ? "square" : "willis";
  }
  const site = stops[stop as keyof typeof stops];
  const [s, r] = site.location(p.x, p.z);
  if (s < 0 || s > (site.length ?? 79.06)) return;
  const side = site.direction ?? (r < 0 ? 1 : -1);
  const depth = depthAt(site, side, r);
  if (depth < 0 || depth > (site.width ?? 4.6)) return;
  return { stop, side, r };
}

function section(z: number) {
  if (z > 7.75) return 0;
  if (z > 2.5) return 1;
  if (z >= -2.5) return 2;
  return z >= -7.75 ? 3 : 4;
}
const joints = [7.75, 2.5, -2.5, -7.75];
const pos = new Vector3(),
  next = new Vector3();

// Coordinates are relative to each rigid body, including its pitch. Only the
// flexible gangway interpolates two frames. Motion of the whole train must
// never contribute to the passenger's stride or steering.
function blend(z: number): [number, number, number] {
  const car = section(z);
  const other = z > ionCenters[car] ? car - 1 : car + 1;
  const distance = Math.abs(z - joints[Math.min(car, other)]);
  const w =
    distance < ionJointHalf
      ? (ionJointHalf - distance) / (2 * ionJointHalf)
      : 0;
  return [car, other, w];
}
function put({ trip }: { trip: any }, x: number, y: number, z: number) {
  const [car, other, w] = blend(z);
  const { cars } = trip.model;
  pos.set(x, y, z - ionCenters[car]).applyMatrix4(cars[car].matrix);
  if (w) {
    next.set(x, y, z - ionCenters[other]).applyMatrix4(cars[other].matrix);
    pos.lerp(next, w);
  }
  return pos;
}
function heading({ trip }: { trip: any }, z: number) {
  const [car, other, w] = blend(z);
  const { cars } = trip.model;
  const yaw = cars[car].rotation.y;
  return w ? yaw + ease(w) * delta(yaw, cars[other].rotation.y) : yaw;
}
// The section beside a world point, and the point in its frame.
function locate(trip: any, x: number, z: number) {
  let best!: { car: any; yaw: any; x: number; z: number },
    least = Infinity;
  trip.model.cars.forEach((car: SceneMesh, i: number) => {
    const s = Math.sin(car.rotation.y),
      c = Math.cos(car.rotation.y);
    const dx = x - car.position.x,
      dz = z - car.position.z;
    const along = dx * s + dz * c;
    const past = Math.abs(along) - ionLengths[i] / 2;
    if (past >= least) return;
    least = past;
    best = {
      car,
      yaw: car.rotation.y,
      x: dx * c - dz * s,
      z: along + ionCenters[i],
    };
  });
  return best;
}

const rider = cabin({
  key: "ion",
  seats: seatList,
  body,
  sill,
  yaw: heading,
  put,
  code: (r: any) => r.trip.code,
  floor: () => ionFloor,
  side: (r: any) => r.trip.side,
  passable: (r: any, z: number) => throughDoor(z, r.trip.open),
  lost: () => false,
  clamp(r: any, x: number, z: number) {
    const { side, open } = r.trip;
    // Resolve against the jamb instead of snapping sideways through a seat
    // if the stick turns down the length of the train while in the doorway.
    if (side * x > 0.947 && throughDoor(r.z, open) && !throughDoor(z, open))
      z = r.z;
    return clampIon(x, z, side > 0 ? open : 0, side < 0 ? open : 0);
  },
});
const { place } = rider;

// The camera is clipped to the cabin along the requested orbit ray. Through
// the sill, and when backed against a pane, use the passenger's own eyeline.
function camera(
  p: Player,
  camera: PerspectiveCamera,
  yaw: number,
  pitch: number,
) {
  const r = p.ion;
  const rel = yaw - yawAt(r.trip, r.z);
  const sin = Math.sin(rel),
    cos = Math.cos(rel);
  const seat = p.seatBlend || 0;
  let distance = Math.min(
    2.16,
    (1.022 - Math.sign(sin) * r.x) / Math.max(0.001, Math.abs(sin)),
    (12.89 - Math.sign(cos) * r.z) / Math.max(0.001, Math.abs(cos)),
  );
  if (Math.abs(r.x) > 0.98) distance = 0;
  distance *= ease((distance - 0.64) / 0.41);
  const visible = distance > 0.73;
  const floor = p.y - seat * ionCushion;
  const height = (visible ? 1.358 : 1.608) - seat * 0.485;
  const h = limit(height + Math.sin(pitch) * distance, 0.658, 1.965);
  const d = distance * Math.cos(pitch);
  camera.position.set(
    p.x + Math.sin(yaw) * d,
    floor + h,
    p.z + Math.cos(yaw) * d,
  );
  camera.rotation.set(
    d < 0.01 ? -pitch : -Math.atan2(h - height, d),
    yaw,
    0,
    "YXZ",
  );
  return visible;
}

export function passengerActions(trips: any[], walls: Walls) {
  const shells = new Map<
    any,
    {
      edges: {
        x: number;
        z: number;
        dx: number;
        dz: number;
        r: number;
        high: boolean;
        lowY: number;
        highY: number;
      }[];
      set: (
        sections: number[][],
        low: number,
        high: number,
        person: any,
      ) => void;
      clear: () => void;
    }
  >();
  const extended = trips[0]?.line.conestoga != null;
  // Walls, doors and the blow of a moving train, after each step.
  function cross(
    p: Player,
    fromX: number,
    fromZ: number,
    notify?: (msg: any, time?: number) => void,
    hit?: (from: any, speed: any, side: any) => void,
    dt = 1 / 60,
  ) {
    if (p.ion || p.bus || p.indoor || p.car || p.seated || p.tap) return;
    for (const trip of trips) {
      if (!trip.visible) continue;
      const { position } = trip;
      if ((p.x - position.x) ** 2 + (p.z - position.z) ** 2 > 400) continue;
      const at = locate(trip, p.x, p.z);
      const base = at.car.position.y;
      const height = p.y - base;
      if (
        Math.abs(at.x) >= sill ||
        Math.abs(at.z) >= nose + 0.3 ||
        height > roof ||
        height < -1
      )
        continue;
      const { side, open, stop } = trip;
      const from = locate(trip, fromX, fromZ);
      if (
        rider.ready(p) &&
        rider.level(height - ionFloor) &&
        side * at.x > 0 &&
        side * from.x > side * at.x &&
        throughDoor(at.z, open)
      ) {
        const ride = {
          trip,
          validated: !!p.ionPass,
          side,
          x: at.x,
          y: Math.max(0, height),
          z: at.z,
        };
        rider.enter(p, ride);
        p.ionPass = false;
        if (stop === "hospital" && trip.direction > 0)
          notify?.("Stay aboard to return toward Conestoga");
        else if (!extended && stop === "willis")
          notify?.("Stay aboard to return via Waterloo Public Square");
        else if (!extended && trip.direction < 0 && stop === "uw")
          notify?.("This train returns on the opposite track");
        return;
      }
      pushOut(p, box(trip, at), dt, hit);
      return;
    }
  }
  const box = (trip: any, at: Pick<Car, "x" | "z" | "yaw">) => ({
    x: at.x,
    z: at.z,
    half: sill,
    end: nose + 0.3,
    angle: at.yaw,
    speed: trip.speed ?? 0,
  });
  // Rounded edges for everyone else: cars, other walkers and the camera.
  function solid(p: Vector3 | Player | { x: number; z: number }, walkers: any) {
    for (const trip of trips) {
      let hull = shells.get(trip.model);
      if (!trip.model || !trip.visible) continue;
      if (!hull) shells.set(trip.model, (hull = shell(walls)));
      const { cars } = trip.model;
      const ends = (i: number, z: number): [number, number] => {
        pos.set(0, 0, z).applyMatrix4(cars[i].matrix);
        return [pos.x, pos.z];
      };
      const low = Math.min(...cars.map((car: any) => car.position.y));
      const high = Math.max(...cars.map((car: any) => car.position.y));
      hull.set(
        cars.map((_: number, i: number): [number[], number[], number] => {
          const half = ionLengths[i] / 2;
          return [
            ends(i, half - (i === 0 ? 1.3 : 0)),
            ends(i, (i === 4 ? 1.3 : 0) - half),
            1.3,
          ];
        }),
        low - 1,
        high + roof,
        p,
      );
      if (Math.abs(trip.speed) < 1.3) continue;
      for (const n of walkers ?? []) {
        if (n.down) continue;
        const { position } = trip;
        if ((n.x - position.x) ** 2 + (n.z - position.z) ** 2 > 400) continue;
        const at = locate(trip, n.x, n.z);
        if (Math.abs(n.y - at.car.position.y) > 1.6) continue;
        pushOut(
          n,
          box(trip, at),
          0,
          (from: any, closing: number, side: number) =>
            closing > 4.5
              ? n.react?.(side, 100, from)
              : n.stumble?.(side, from, 2 + closing * 0.4, false),
        );
      }
    }
    for (const [model, hull] of shells) if (!model.group.visible) hull.clear();
  }
  // A train does not stop for a car on the rails.
  function ram(car: Car) {
    let force = 0;
    for (const trip of trips) {
      if (!trip.visible) continue;
      const { position } = trip;
      if ((car.x - position.x) ** 2 + (car.z - position.z) ** 2 > 480) continue;
      const { yaw } = locate(trip, car.x, car.z);
      const v = trip.speed ?? 0;
      force = Math.max(
        force,
        shove(
          car,
          shells.get(trip.model)?.edges ?? [],
          walls,
          v * Math.sin(yaw),
          v * Math.cos(yaw),
        ),
      );
    }
    return force;
  }
  function label(p: Player) {
    if (p.ion) {
      const { trip: t } = p.ion;
      if (t.stop)
        return t.warning
          ? "Doors closing"
          : stops[t.stop as keyof typeof stops].name;
      const next = t.nextStop();
      if (next) return "Next stop " + stops[next as keyof typeof stops].name;
      if (t.direction < 0) return "Returning to campus";
      return extended
        ? "Turning back toward Conestoga"
        : "Returning via Waterloo Public Square";
    }
    const at = platform(p, extended);
    if (!at) return;
    if (Math.abs(at.r) < 0.6) return stops[at.stop as keyof typeof stops].name;
    let wait = Infinity,
      name: any;
    for (const t of trips) {
      const terminal = at.stop === "conestoga";
      if (!terminal && t.direction !== at.side) continue;
      name = extended
        ? (terminal || t.direction > 0) && at.stop !== "hospital"
          ? hospital.name
          : conestoga.name
        : t.destination;
      if (t.stop === at.stop && t.side === at.side) {
        if (t.accepting) return "Board now to " + name;
        if (t.seconds < 5) return "Doors closing";
        return "Train to " + name + " arriving";
      }
      wait = Math.min(wait, t.until(at.stop, at.side));
    }
    if (!Number.isFinite(wait))
      return stops[at.stop as keyof typeof stops].name;
    return "Train to " + name + " in " + Math.ceil(wait) + " s";
  }
  function carry(o: Player, ride: any) {
    const trip = trips.find((t: any) => t.visible && t.code === ride.code);
    if (!trip) return false;
    place(o, { ...ride, trip });
    return true;
  }
  return {
    prompt: rider.prompt,
    cross,
    solid,
    ram,
    carry,
    step: rider.step,
    label,
    camera,
    leave: rider.leave,
    sync: (p: Player) => p.ion && place(p),
    fade: (p: Player) => p.ion?.trip.fade || 0,
  };
}
