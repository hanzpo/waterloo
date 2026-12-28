import type { Board, Car } from "./types.ts";
import type { LoopVehicle } from "./road-types.ts";
import type { TownCar } from "./town-traffic.ts";
import type { SummonRequest } from "./protocol.ts";
import { boards, game, p } from "./game.ts";
import { censor } from "./moderation.ts";
import { isSpare, kindOf } from "./spare-cars.ts";
import { cancelCar } from "./chauffeur.ts";
import { ownCars } from "./own-cars.ts";
import { releasePads } from "./pads.ts";
import { followVehicle } from "./player-camera.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

function whenReady(act: () => void) {
  if (game.network.ready()) act();
  else notify("Connecting to the server");
}

// The last bike this player rode comes when they call it from the phone.
export const mine = { bike: Number(localStorage.getItem("myBike") ?? -1) };

function takeWheel() {
  releasePads();
  followVehicle();
  game.network.flush();
  tone(154, 0.2, 0.032, "triangle");
}

export const drive = (car: Car) =>
  whenReady(() => {
    if (game.world.fleet.enter(p, car)) takeWheel();
  });

export const ride = (board: Board) =>
  whenReady(() => {
    p.mount(board, game.world.walls);
    if (p.board !== board) return;
    if (board.kind === "bike") {
      mine.bike = board.code!;
      localStorage.setItem("myBike", String(mine.bike));
    }
    game.network.flush();
    tone(760, 0.22);
    if (board.kind === "bike" && !board.moved) {
      board.moved = true;
      board.batch!.userData.setParked?.(board.index, false);
    }
  });

// Turns a car in the traffic into a car that a player can drive.
function claimTraffic(
  car: LoopVehicle,
  claim: (others: ReturnType<typeof everyoneOutside>) => Car | null | undefined,
) {
  const { network, traffic } = game;
  if (car.gone || car.kind !== "car") return;
  const mine = claim(everyoneOutside());
  if (mine) {
    traffic.take(car);
    network.stealTraffic(traffic.plan.vehicles.indexOf(car), mine);
  }
  return mine;
}
const everyoneOutside = () => [...game.network.everyone.values()];

export const stealTraffic = (car: LoopVehicle) =>
  whenReady(() => {
    if (claimTraffic(car, (others) => game.world.fleet.hijack(p, car, others)))
      takeWheel();
  });
// The player's own car hit this one, so it becomes a car in the fleet.
export const knockTraffic = (car: LoopVehicle) =>
  claimTraffic(car, (others) => game.world.fleet.swap(p, car, others));

// A car of the town streets becomes a car of the fleet when the player
// hits it or takes it.
export function knockTown(car: TownCar) {
  const pick = game.world.fleet.swap(p, car, everyoneOutside());
  if (!pick) return pick;
  game.early("town")?.retire(car);
  game.network.stealTraffic(-1, pick);
  return pick;
}
export const stealTown = (car: TownCar) =>
  whenReady(() => {
    if (!car.on) return;
    const pick = game.world.fleet.hijack(p, car, everyoneOutside());
    if (!pick) return;
    game.early("town")?.retire(car);
    game.network.stealTraffic(-1, pick);
    takeWheel();
  });

// The server decides who has a vehicle. This is the one that the player
// asked for and has no answer about yet.
let asked = -1;
let grab:
  | (Pick<Car, "id" | "x" | "y" | "z" | "angle" | "velocity"> & { at: number })
  | undefined;
export const steal = (car: Car) =>
  whenReady(() => {
    const at = performance.now();
    if (grab && at - grab.at < 1000) return;
    const { id, x, y, z, angle, velocity } = car;
    grab = { id, x, y, z, angle, velocity, at };
    game.network.steal(id);
  });

// Moves this player's car or bike to a spot beside them. The server answers
// everyone with the new place, or this player with a refusal.
export const call = (spot: SummonRequest[1], home: SummonRequest[2]) =>
  whenReady(() => {
    if (game.network.online()) {
      asked = spot[0];
      game.network.summon(spot, home);
    } else if (isSpare(spot[0])) game.world.fleet.parkAt(spot);
    else boards.parkAt(spot);
  });

// The server says which owned cars are this player's. The others are locked.
export const myCars = new Map<string, number>();
export function styled(id: number, style: number[], yours: boolean) {
  const { fleet } = game.world,
    car = fleet.cars[id];
  fleet.dress(id, style);
  if (car) car.locked = !yours;
  if (yours) myCars.set(kindOf(id), id);
  if (car && yours) ownCars.add(car);
  else if (car) ownCars.delete(car);
}

// True if this player had to get off.
export function refused(id: number) {
  cancelCar(id);
  const riding = p.car?.id === id || p.board?.code === id;
  if (riding || asked === id || grab?.id === id) notify("Someone else has it");
  if (grab?.id === id) grab = undefined;
  if (asked === id) asked = -1;
  if (!riding) return false;
  if (p.car) game.world.fleet.leave(p, true);
  else p.place(p.x, p.z, p.angle, p.y);
  releasePads();
  return true;
}
export function yours(id: number) {
  const { fleet } = game.world;
  if (grab?.id !== id) return false;
  const door = grab;
  grab = undefined;
  if (
    performance.now() - door.at > 1500 ||
    !fleet.snatch(p, fleet.cars[id], door)
  )
    return false;
  takeWheel();
  return true;
}
export function stolen(name: string, id: number) {
  if (p.car?.id !== id) return;
  game.world.fleet.leave(p, true);
  releasePads();
  notify(censor(name) + " stole your car");
}

// Like GTA, asking to get out while moving brakes first and then gets out.
// The brake stays on until the vehicle stands still.
let exit: "none" | "braking" | "stopping" = "none";

const slowEnough = () => p.speed < (p.car ? 0.45 : p.slowToLeave);

function leave() {
  if (!p.car) return p.park();
  game.network.flush();
  if (!game.world.fleet.leave(p))
    return notify("The door is blocked. Park somewhere open.");
  releasePads();
  tone(117, 0.12, 0.049, "triangle");
}
export function getOut() {
  if (slowEnough()) leave();
  else exit = "braking";
}
// Returns true while the vehicle must brake for the player.
export function brakeToLeave() {
  if (exit === "braking") {
    if (!p.car && !p.board) exit = "none";
    else if (slowEnough()) {
      exit = "stopping";
      leave();
    }
  }
  if (p.speed < 0.1 && exit === "stopping") exit = "none";
  return exit !== "none";
}

export function horn() {
  if (!p.car || p.car.entry) return;
  tone(392, 0.32, 0.05, "sawtooth");
  tone(466, 0.32, 0.04, "sawtooth");
}
