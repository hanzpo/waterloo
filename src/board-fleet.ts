import type { Parked } from "./protocol.ts";
import type { Aboard, Board, BusRide, Spot, TrainRide } from "./types.ts";
import type { vehicleGrid } from "./vehicle-grid.ts";
import type { Player } from "./motion.ts";
import { bikeCode, limeCode } from "./ride-code.ts";
import { localFrame } from "./cabin.ts";
import { groundY } from "./ground-height.ts";

// Every scooter and bike has one number in the whole room. A held one is
// with a rider, so it is neither drawn nor offered where it last stood.
export function boardFleet(
  scooters: Board[],
  grid: ReturnType<typeof vehicleGrid<Board>>,
) {
  const boards = new Map<number, Board>();
  const waiting = new Map<number, () => undefined>();
  const add = (board: Board, code: number) => {
    board.code = code;
    board.held = false;
    board.home = { x: board.x, z: board.z, angle: board.angle, y: board.y };
    boards.set(code, board);
  };
  scooters.forEach((board, i) => add(board, limeCode + i));
  function show(board: Board, at: Spot & { aboard?: Aboard | null }) {
    const home = at === board.home;
    board.held = board.away = false;
    board.aboard = at.aboard ?? null;
    Object.assign(board, at);
    if (board.kind !== "bike") return grid.add(board);
    board.moved = !home;
    board.batch!.userData.setParked?.(board.index, home);
  }
  function hold(code: number) {
    const board = boards.get(code);
    if (!board) return void waiting.set(code, () => hold(code));
    board.held = true;
    if (board.kind !== "bike") grid.remove(board);
    else board.batch!.userData.setParked?.(board.index, false);
  }
  function parkAt(packet: Parked) {
    const [code, x, z, angle, y, , inside] = packet;
    const board = boards.get(code);
    if (!board) return void waiting.set(code, () => parkAt(packet));
    let aboard: Aboard | null = null;
    if (inside) {
      const [ride, u, h, v, heading] = inside;
      aboard = { code: ride, x: u, y: h, z: v, heading };
    }
    show(board, { x, z, angle, y, aboard });
  }
  // Move everything parked on a train or bus along with it. One on a vehicle
  // that is out of range has no place to be drawn.
  function travel(carry: (board: Board, ride: Aboard) => unknown) {
    for (const board of boards.values()) {
      if (!board.aboard) continue;
      const seen = carry(board, board.aboard);
      board.away = !seen;
      if (board.kind === "bike") board.moved = true;
      else if (board.held || !seen) grid.remove(board);
      else grid.add(board);
    }
  }
  function goHome(code: number) {
    const board = boards.get(code);
    if (board) show(board, board.home!);
    else waiting.delete(code);
  }
  return {
    get: (code: number) => boards.get(code),
    hold,
    parkAt,
    travel,
    goHome,
    bikes(list: Board[]) {
      list.forEach((bike, i) => add(bike, bikeCode + i));
      for (const run of waiting.values()) run();
      waiting.clear();
    },
    nearest(p: Player, bikes: Board[] = []): Board | undefined {
      const inner = localFrame(p);
      const vehicle =
        inner &&
        ((inner as Partial<TrainRide>).trip ?? (inner as Partial<BusRide>).car)!
          .code;
      let found: Board | undefined,
        best = 2.5 ** 2;
      for (const list of [grid.near(p), bikes])
        for (const board of list) {
          if (board.held || board.away) continue;
          // Not through the side of a vehicle.
          if (board.aboard?.code !== vehicle) continue;
          const gap = (p.x - board.x) ** 2 + (p.z - board.z) ** 2;
          if (
            gap >= best ||
            Math.abs((board.y ?? groundY(board.x, board.z)) - p.y) >= 1.2
          )
            continue;
          found = board;
          best = gap;
        }
      return found;
    },
    reset(keep: Board | null) {
      waiting.clear();
      for (const board of boards.values())
        if (
          board !== keep &&
          (board.held || board.x !== board.home!.x || board.z !== board.home!.z)
        )
          show(board, board.home!);
    },
  };
}
