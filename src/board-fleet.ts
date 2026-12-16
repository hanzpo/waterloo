import type { Car } from "./types.ts";
import type { vehicleGrid } from "./vehicle-grid.ts";
import type { Player } from "./motion.ts";
import { bikeCode, limeCode } from "./ride-code.ts";
import { localFrame } from "./cabin.ts";
import { groundY } from "./motion.ts";

// Every scooter and bike has one number in the whole room. A held one is
// with a rider, so it is neither drawn nor offered where it last stood.
export function boardFleet(
  scooters: { x: number; z: number; angle: number }[],
  grid: ReturnType<typeof vehicleGrid>,
) {
  const boards = new Map<
    number,
    {
      x: number;
      z: number;
      angle: number;
      code?: any;
      held?: any;
      home?: any;
      y?: any;
    }
  >();
  const waiting = new Map<number, () => undefined>();
  const add = (
    board: {
      x: number;
      z: number;
      angle: number;
      code?: any;
      held?: any;
      home?: any;
      y?: any;
    },
    code: number,
  ) => {
    board.code = code;
    board.held = false;
    board.home = { x: board.x, z: board.z, angle: board.angle, y: board.y };
    boards.set(code, board);
  };
  scooters.forEach((board, i) => add(board, limeCode + i));
  function show(
    board: any,
    at: {
      x: number | number[];
      z: number | number[];
      angle: number | number[];
      y: number | number[];
      aboard: any;
    },
  ) {
    const home = at === board.home;
    board.held = board.away = false;
    board.aboard = at.aboard ?? null;
    Object.assign(board, at);
    if (board.kind !== "bike") return grid.add(board);
    board.moved = !home;
    board.batch.userData.setParked?.(board.index, home);
  }
  function hold(code: any) {
    const board = boards.get(code);
    if (!board) return void waiting.set(code, () => hold(code));
    board.held = true;
    if ((board as any).kind !== "bike") grid.remove(board);
    else (board as any).batch.userData.setParked?.((board as any).index, false);
  }
  function parkAt(packet: number[] | number[][]) {
    const [code, x, z, angle, y, , inside] = packet;
    const board = boards.get(code as any);
    if (!board) return void waiting.set(code as any, () => parkAt(packet));
    let aboard: any = null;
    if (inside) {
      const [ride, u, h, v, heading] = inside as any;
      aboard = { code: ride, x: u, y: h, z: v, heading };
    }
    show(board, { x, z, angle, y, aboard });
  }
  // Move everything parked on a train or bus along with it. One on a vehicle
  // that is out of range has no place to be drawn.
  function travel(carry: (board: any, ride: any) => any) {
    for (const board of boards.values()) {
      if (!(board as any).aboard) continue;
      const seen = carry(board, (board as any).aboard);
      (board as any).away = !seen;
      if ((board as any).kind === "bike") (board as any).moved = true;
      else if (board.held || !seen) grid.remove(board);
      else grid.add(board);
    }
  }
  function goHome(code: any) {
    const board = boards.get(code);
    if (board) show(board, board.home);
    else waiting.delete(code);
  }
  return {
    get: (code: number) => boards.get(code),
    hold,
    parkAt,
    travel,
    goHome,
    bikes(list: any) {
      list.forEach(
        (
          bike: {
            x: number;
            z: number;
            angle: number;
            code?: any;
            held?: any;
            home?: any;
            y?: any;
          },
          i: number,
        ) => add(bike, bikeCode + i),
      );
      for (const run of waiting.values()) run();
      waiting.clear();
    },
    nearest(p: Player, bikes: any[] = []) {
      const inner = localFrame(p);
      const vehicle = inner && (inner.trip ?? inner.car).code;
      let found: any,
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
    reset(keep: any) {
      waiting.clear();
      for (const board of boards.values())
        if (
          board !== keep &&
          (board.held || board.x !== board.home.x || board.z !== board.home.z)
        )
          show(board, board.home);
    },
  };
}
