import type { Run } from "./ion.ts";
import { ease } from "./scalar.ts";
import type { Aboard, Carried, Car, TrainRide } from "./types.ts";
import type { Shell, ShellSection } from "./hull.ts";
import type { Walls, Player } from "./motion.ts";
import type { Bone, PerspectiveCamera } from "three";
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
import { cabinCamera } from "./cabin-camera.ts";
import { pushOut, shell, shove } from "./hull.ts";

interface Platform {
  name: string;
  centre: number;
  point: (s: number, r?: number) => [number, number];
  location: (x: number, z: number) => [number, number];
  length?: number;
  direction?: number;
  width?: number;
  edge?: number;
}

const stops: Record<string, Platform> = {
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
  },
  park: {
    name: "Laurier–Waterloo Park",
    centre: parkCentre,
    point: parkPoint,
    location: parkLocation,
  },
};
const yawAt = (trip: Run, z: number) => trip.model!.cars[section(z)].rotation.y;
const depthAt = (site: Platform, side: number, r: number) =>
  site === conestoga ? -side * r - site.edge! : (site.edge ?? 2.3) + side * r;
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

// The ground that each platform takes up: west, east, north and south edge.
// The short line ends at the two stops on campus and the two uptown.
const grounds: {
  stop: string;
  edges: [number, number, number, number];
  extended?: boolean;
}[] = [
  { stop: "uw", edges: [307, 327, -160, -79] },
  { stop: "park", edges: [568, 609, 522, 599] },
  { stop: "allen", edges: [1276, 1325, 1994, 2078], extended: true },
  { stop: "hospital", edges: [1596, 1662, 2478, 2556], extended: true },
  { stop: "research", edges: [419, 470, -1146, -1051], extended: true },
  { stop: "northfield", edges: [1343, 1374, -2640, -2520], extended: true },
  { stop: "conestoga", edges: [2387, 2416, -2211, -2124], extended: true },
];
function stopAt({ x, z }: Player, extended: boolean) {
  for (const {
    stop,
    edges: [west, east, north, south],
    extended: far,
  } of grounds)
    if (x > west && x < east && z > north && z < south && (extended || !far))
      return stop;
  const site = uptownPlatform(x, z);
  return site && (site === square ? "square" : "willis");
}
function platform(p: Player, extended: boolean) {
  const stop = stopAt(p, extended);
  if (!stop) return;
  const site = stops[stop];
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
function put({ trip }: { trip: Run }, x: number, y: number, z: number) {
  const [car, other, w] = blend(z);
  const { cars } = trip.model!;
  pos.set(x, y, z - ionCenters[car]).applyMatrix4(cars[car].matrix);
  if (w) {
    next.set(x, y, z - ionCenters[other]).applyMatrix4(cars[other].matrix);
    pos.lerp(next, w);
  }
  return pos;
}
function heading({ trip }: { trip: Run }, z: number) {
  const [car, other, w] = blend(z);
  const { cars } = trip.model!;
  const yaw = cars[car].rotation.y;
  return w ? yaw + ease(w) * delta(yaw, cars[other].rotation.y) : yaw;
}
// The section beside a world point, and the point in its frame.
function locate(trip: Run, x: number, z: number) {
  let best!: { car: Bone; yaw: number; x: number; z: number },
    least = Infinity;
  trip.model!.cars.forEach((car, i) => {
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

const rider = cabin<TrainRide>({
  key: "ion",
  seats: seatList,
  body,
  sill,
  yaw: heading,
  put,
  code: (r) => r.trip.code,
  floor: () => ionFloor,
  side: (r) => r.trip.side,
  passable: (r, z) => throughDoor(z, r.trip.open),
  lost: () => false,
  clamp(r, x, z) {
    const { side, open } = r.trip;
    // Resolve against the jamb instead of snapping sideways through a seat
    // if the stick turns down the length of the train while in the doorway.
    if (side * x > 0.947 && throughDoor(r.z, open) && !throughDoor(z, open))
      z = r.z;
    return clampIon(x, z, side > 0 ? open : 0, side < 0 ? open : 0);
  },
});
const { place } = rider;

const room = {
  wall: 1.022,
  doorway: 0.98,
  front: 12.89,
  rear: -12.89,
  cushion: ionCushion,
  top: 1.965,
};
function camera(
  p: Player,
  camera: PerspectiveCamera,
  yaw: number,
  pitch: number,
) {
  const r = p.ion!;
  const rel = yaw - yawAt(r.trip, r.z);
  return cabinCamera(p, r, camera, yaw, pitch, rel, room);
}

export function passengerActions(trips: Run[], walls: Walls) {
  const shells = new Map<NonNullable<Run["model"]>, Shell>();
  const extended = trips[0]?.line.conestoga != null;
  // Walls, doors and the blow of a moving train, after each step.
  function cross(
    p: Player,
    fromX: number,
    fromZ: number,
    notify?: (msg: string, time?: number) => void,
    hit?: (from: { x: number; z: number }, speed: number, side: number) => void,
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
  const box = (trip: Run, at: Pick<Car, "x" | "z" | "yaw">) => ({
    x: at.x,
    z: at.z,
    half: sill,
    end: nose + 0.3,
    angle: at.yaw,
    speed: trip.speed ?? 0,
  });
  // Rounded edges for everyone else: cars, other walkers and the camera.
  function solid(
    p: Vector3 | Player | { x: number; z: number },
    walkers?: Iterable<Player>,
  ) {
    for (const trip of trips) {
      let hull = shells.get(trip.model!);
      if (!trip.model || !trip.visible) continue;
      if (!hull) shells.set(trip.model, (hull = shell(walls)));
      const { cars } = trip.model!;
      const ends = (i: number, z: number): [number, number] => {
        pos.set(0, 0, z).applyMatrix4(cars[i].matrix);
        return [pos.x, pos.z];
      };
      const low = Math.min(...cars.map((car) => car.position.y));
      const high = Math.max(...cars.map((car) => car.position.y));
      hull.set(
        cars.map((_, i): ShellSection => {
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
        pushOut(n, box(trip, at), 0, (from, closing, side) =>
          closing > 4.5
            ? n.react?.(side, 100, from, closing)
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
          shells.get(trip.model!)?.edges ?? [],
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
      if (t.stop) return t.warning ? "Doors closing" : stops[t.stop].name;
      const next = t.nextStop();
      if (next) return "Next stop " + stops[next].name;
      if (t.direction < 0) return "Returning to campus";
      return extended
        ? "Turning back toward Conestoga"
        : "Returning via Waterloo Public Square";
    }
    const at = platform(p, extended);
    if (!at) return;
    if (Math.abs(at.r) < 0.6) return stops[at.stop].name;
    let wait = Infinity,
      name!: string;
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
    if (!Number.isFinite(wait)) return stops[at.stop].name;
    return "Train to " + name + " in " + Math.ceil(wait) + " s";
  }
  function carry(o: Carried, ride: Aboard) {
    const trip = trips.find((t) => t.visible && t.code === ride.code);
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
