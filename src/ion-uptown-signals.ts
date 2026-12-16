import type { Run } from "./ion.ts";
import type { SceneMesh } from "./types.ts";
import { Vector3 } from "three";
import { gateTime } from "./ion.ts";

// Each row selects the two motor and two pedestrian faces in the atlas.
// The main approaches use the green and walk cells in the source meshes.
const closed = [0, 0, 0, 0],
  main = [2, 0, 1, 0],
  clearMain = [2, 0, 0, 0],
  amberMain = [1, 0, 0, 0],
  side = [0, 2, 0, 1],
  clearSide = [0, 2, 0, 0],
  amberSide = [0, 1, 0, 0];

function junction(t: number) {
  if (t < -37) return side;
  if (t < -29) return clearSide;
  if (t < -25) return amberSide;
  if (t < -22) return closed;
  if (t < 17) return main;
  if (t < 25) return clearMain;
  if (t < 29) return amberMain;
  return t < 32 ? closed : side;
}

// A turn across the street requires all traffic to stop. Erb has two
// train movements each cycle, separated by 53 seconds.
function reservedTurn(t: number, lead = 0) {
  if (t < -41 || t >= 41 || (t >= -12 - lead && t < 12)) return closed;
  if (t < -24 - lead) return side;
  if (t < -16 - lead) return clearSide;
  if (t < -12 - lead) return amberSide;
  if (t < 29) return main;
  return t < 37 ? clearMain : amberMain;
}

// Only a northbound turn interrupts King at the square.
function crossing(t: number) {
  if (t < -24) return main;
  if (t < -16) return clearMain;
  if (t < -12) return amberMain;
  return t < 12 ? closed : main;
}

// At Allen the northbound lane crosses the through train first.
// Southbound traffic can continue until the turn from Caroline.
function allen(t: number, north: boolean) {
  if (t < -42) return closed;
  if (t < -29) return side;
  if (t < -21) return clearSide;
  if (t < -17) return amberSide;
  if (t < -14) return closed;
  if (t < 7) return main;
  const amber = north ? 15 : 38;
  if (t < amber) return clearMain;
  return t < amber + 4 ? amberMain : closed;
}

function approach(x: number, z: number) {
  if (z > 1900) {
    if (x < 1220) return "carolineAllen";
    return z < 1966.6 ? "kingAllenNorth" : "kingAllen";
  }
  if (z > 1700) return x < 1120 ? "carolineWilliam" : "kingWilliam";
  if (x < 1110) return "erbCaroline";
  if (z < 1410) return x < 1240 ? "erbBauer" : "erbKing";
  return z < 1490 ? "kingSpur" : "kingWillis";
}

const aspects: Record<string, number[]> = {};
const signs: Record<string, number> = { square: -1, willis: -1 };
let last: number;
export function streetSignals(clock: number, trips: Run[]) {
  const tick = Math.floor(clock * 10);
  if (last === tick) return aspects;
  last = tick;
  // Centres are measured from UW along the two simulated runs, modulo
  // one headway. Through King, the green follows the northbound train.
  aspects.erbCaroline = reservedTurn(gateTime(clock - 10), 4);
  aspects.erbBauer = junction(gateTime(clock - 29));
  aspects.erbKing = junction(gateTime(clock - 7));
  aspects.kingSpur = crossing(gateTime(clock + 12));
  aspects.kingWillis = junction(gateTime(clock + 29));
  aspects.kingWilliam = junction(gateTime(clock + 48));
  aspects.carolineWilliam = junction(gateTime(clock - 9));
  aspects.carolineAllen = reservedTurn(gateTime(clock - 32));
  aspects.kingAllen = allen(gateTime(clock), false);
  aspects.kingAllenNorth = allen(gateTime(clock), true);
  signs.square = signs.willis = -1;
  for (const trip of trips) {
    const stop = trip.terminal;
    if (trip.stop === stop)
      signs[stop] = trip.seconds < 3.86 ? 2 : trip.accepting ? 1 : 0;
    else if (trip.until(stop) < 13) signs[stop] = 0;
  }
  return aspects;
}

// The digital boards, three lamp colours and two walk signals are
// adjacent cells on the 2048 × 1024 wayfinding sheet. Index only their
// corners once at load. Move UVs on phase changes without extra geometry,
// canvas redraws or a material per signal.
// The texture corners that one signal phase moves.
interface Sign {
  corners: {
    i: number;
    v?: number;
    y?: number;
    column?: number;
    x?: number;
    stride?: number;
  }[];
  state?: number | readonly number[];
}

export function animatedSigns(mesh: SceneMesh) {
  const { uv, position } = mesh.geometry.attributes;
  const groups = new Map<string, Sign>();
  function group(key: string) {
    if (!groups.has(key)) groups.set(key, { corners: [] });
    return groups.get(key)!.corners;
  }
  const p = new Vector3();
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i) * 2048,
      v = uv.getY(i) * 1024;
    if (u > 512 && u < 1024 && v > 512 && v < 712) {
      const stop = v < 612 ? "willis" : "square";
      const row = stop === "willis" ? 514 : 614;
      const y = v - row > 48 ? 816 : 722;
      group(stop).push({ i, v, y });
      continue;
    }
    const walk = u > 1152 && u < 1408 && v > 744 && v < 876;
    const lamp = u > 1796 && v > 516 && v < 736 && (u < 1880 || u > 1964);
    if (!walk && !lamp) continue;
    p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    const key = approach(p.x, p.z);
    const priority = walk ? u > 1280 : u > 1964;
    const column = (walk ? 2 : 0) + (priority ? 0 : 1);
    const stride = walk ? 128 : 84;
    const x = u - (priority ? stride * (walk ? 1 : 2) : 0);
    group(key).push({ i, column, x, stride });
  }
  if (!groups.size) return;
  let seen: number;
  mesh.material.onBeforeRender = () => {
    if (seen === last || last === undefined) return;
    seen = last;
    let changed = false;
    for (const [key, group] of groups) {
      const state: number | number[] = aspects[key] ?? signs[key];
      if (group.state === state) continue;
      group.state = state;
      changed = true;
      if (key in signs) {
        for (const { i, v, y } of group.corners)
          uv.setY(
            i,
            ((state as unknown as number) < 0
              ? v!
              : y! + (state as unknown as number) * 98) / 1024,
          );
      } else {
        for (const { i, column, x, stride } of group.corners)
          uv.setX(i, (x! + stride! * (state as number[])[column!]) / 2048);
      }
    }
    if (changed) uv.needsUpdate = true;
  };
}
