import type { Peer } from "./multiplayer.ts";
import type { CanvasTexture, Group, MeshBasicMaterial } from "three";
import type { Tone } from "./lift-trip.ts";
import { clamp } from "./scalar.ts";
import type { Player } from "./motion.ts";
import type { World } from "./world.ts";
import { Build, textures as t, PI } from "./build.ts";
import {
  levels,
  liftX,
  liftSlots,
  closestFloor,
  publicFloors,
  directory,
} from "./library-floor.ts";
import { canRide, followRiders, trip } from "./lift-trip.ts";
import { delta } from "./motion.ts";
const steel = 0xb1aca6,
  jamb = 0x756d64;
function car() {
  const b = new Build(Infinity);
  b.box(-1.075, -0.071, 0, 2.142, 0.146, 2.411, 0x665749);
  b.box(-2.138, 1.236, 0, 0.089, 2.491, 2.44, 0xc5a373);
  for (const s of [-1, 1]) {
    b.box(-1.075, 1.219, s * 1.188, 2.142, 2.438, 0.075, 0xb48b64);
    b.box(-0.157, 1.212, s * 0.91, 0.097, 2.424, 0.533, steel);
    b.box(-0.232, 1.208, s * 0.934, 0.056, 1.264, 0.354, 0x494541);
    for (let i = 0; i < 5; i++)
      for (let j of [-1, 1]) {
        b.pole(
          -0.284,
          0.937 + 0.108 * i,
          s * 0.946 + j * 0.073,
          0.064,
          0.027,
          steel,
          0,
          0,
          PI / 2,
        );
      }
    b.box(-1.112, 0.074, s * 1.149, 2.07, 0.148, 0.046, 0x393636);
    b.box(-1.12, 0.898, s * 1.058, 1.751, 0.053, 0.073, steel);
    for (let x of [-1.956, -0.295])
      b.box(x, 0.894, s * 1.106, 0.063, 0.051, 0.185, steel);
    for (const x of [-0.609, -1.155, -1.694])
      b.box(x, 1.263, s * 1.148, 0.018, 2.33, 0.023, jamb);
  }
  b.box(-2.018, 0.897, 0, 0.061, 0.066, 2.064, steel);
  b.box(-1.075, 2.46, 0, 2.131, 0.084, 2.413, jamb);
  b.box(-1.071, 2.411, 0, 1.671, 0.046, 1.827, 0xffffff, 0, 0, 0, t.lit);
  b.box(-0.183, 2.341, 0, 0.083, 0.249, 1.372, steel);
  b.box(-0.258, 2.307, 0, 0.042, 0.154, 0.473, 0x101011);
  const sign = b.panel(-0.286, 2.311, 0, 0.386, 0.11, -PI / 2, () => {}, 128);
  const slides: Group[] = [];
  for (const s of [-1, 1]) {
    const b = new Build();
    b.box(-0.142, 1.109, 0, 0.042, 2.219, 0.65, steel);
    b.box(-0.165, 1.109, -s * 0.315, 0.015, 2.214, 0.013, jamb);
    const obj = b.finish();
    slides.push(obj);
    b.group.name = "Car door";
  }
  const mesh = b.finish();
  mesh.name = "LIB Lift";
  mesh.add(...slides);
  mesh.visible = false;
  // A moving cabin must not obstruct a probe bake on a vacant storey.
  mesh.traverse((o) => {
    o.castShadow = false;
  });
  const map = (sign.material as MeshBasicMaterial)
    .map as CanvasTexture<HTMLCanvasElement>;
  let number: number;
  function move(y: number, z: number, gap: number, n: number) {
    mesh.position.set(liftX, y, z);
    mesh.visible = true;
    slides[0].position.z = -0.326 - 0.655 * gap;
    slides[1].position.z = 0.326 + 0.655 * gap;
    if (n === number) return;
    number = n;
    const g = map.image.getContext("2d")!;
    g.fillStyle = "#131621";
    g.fillRect(0, 0, 128, 48);
    g.fillStyle = "#ffb345";
    g.textAlign = "center";
    g.font = "bold 44px monospace";
    g.fillText(String(n).padStart(2, "0"), 64, 40);
    map.needsUpdate = true;
  }
  return { mesh, move };
}
export function libraryLift(world: World) {
  const cabin = car(),
    doors: ((d: number) => void)[][] = [];
  world.group.add(cabin.mesh);
  let tripState:
    | {
        slot: number;
        from: number;
        to: number;
        z: number;
        time: number;
        path: {
          duration: number;
          stop: number;
          at: (time: number) => {
            u: number;
            v: number;
            y: number;
            origin: number;
            destination: number;
            door: number;
            heading: number;
            inside: number;
          };
        };
        tone?: Tone;
        camera?: {
          u: number;
          v: number;
          y: number;
          origin: number;
          destination: number;
          door: number;
          heading: number;
          inside: number;
        };
      }
    | undefined;
  function landing(b: Build, n: number, height: number) {
    const faces: ((d: number) => void)[] = [];
    doors[n] = faces;
    b.walls.rect(55.003, 190.835, 2.69, 5.864);
    b.box(54.006, height / 2, 190.837, 0.178, height, 5.962, 0x77726c);
    for (const z of [187.929, 190.835, 193.744])
      b.box(55.14, height / 2, z, 2.167, height, 0.134, 0xc9c2b2);
    for (const z of liftSlots) {
      b.box(
        liftX,
        height * 0.5 + 1.128,
        z,
        0.196,
        height - 2.242,
        2.977,
        0xe4dfd3,
      );
      b.box(liftX + 0.036, 2.285, z, 0.217, 0.146, 1.657, jamb);
      b.box(liftX + 0.126, 2.547, z, 0.05, 0.177, 0.554, 0x252521);
      b.sign(
        liftX + 0.155,
        2.549,
        z,
        0.447,
        0.154,
        PI / 2,
        String(n).padStart(2, "0"),
        "#1b1a19",
        "#ffcf66",
      );
      b.box(liftX + 0.098, 0.013, z, 0.278, 0.026, 1.377, jamb);
      const pair: Group[] = [];
      for (const s of [-1, 1]) {
        b.box(
          liftX + 0.035,
          1.117,
          z + s * 1.103,
          0.119,
          2.234,
          0.779,
          0xe7dfcf,
        );
        b.box(liftX + 0.129, 1.112, z + s * 0.728, 0.136, 2.224, 0.153, jamb);
        const panel = new Build();
        panel.box(0, 1.108, 0, 0.045, 2.208, 0.652, steel, 0, 0, 0, t.painted);
        panel.box(0.025, 1.108, -s * 0.319, 0.008, 2.199, 0.016, 0x414043);
        const leaf = panel.finish();
        leaf.position.set(liftX + 0.019, 0, z + 0.326 * s);
        b.group.add(leaf);
        pair.push(leaf);
      }
      faces.push((d: number) => {
        pair[0].position.z = z - 0.326 - 0.643 * d;
        pair[1].position.z = z + 0.326 + 0.643 * d;
      });
    }
    b.box(56.431, 1.21, 190.837, 0.053, 0.59, 0.22, jamb);
    for (const y of [1.143, 1.275]) {
      b.pole(56.473, y, 190.837, 0.086, 0.042, steel, 0, 0, PI / 2);
      b.pole(56.495, y, 190.837, 0.047, 0.016, 0xffde81, 0, 0, PI / 2, t.lit);
    }
  }
  function call(
    p: Player,
    open: (a: string) => void,
    button?: (
      label: string,
      fn: (() => void) | undefined,
      gold?: boolean,
    ) => void,
    close?: () => void,
    tone?: Tone,
  ) {
    const from = closestFloor(p.y);
    open("Dana Porter elevator");
    for (const n of publicFloors.slice().reverse()) {
      if (n === from) continue;
      button!("<b>" + n + "</b> &nbsp; " + directory[n], () => {
        close!();
        if (!at(p) || closestFloor(p.y) !== from) return;
        const slot = p.z < 190.835 ? 0 : 1;
        const z = liftSlots[slot];
        tripState = {
          slot,
          from,
          to: n,
          z,
          time: 0,
          path: trip(p.x - liftX, p.z - z, levels[from]!, levels[n]!),
          tone,
        };
        p.speed = p.vx = p.vz = p.lean = p.waving = 0;
        p.change("idle");
        tone!(692, 0.13);
      });
    }
    button!("Cancel", close);
  }
  function cancel() {
    if (!tripState) return;
    const { slot, from, to } = tripState;
    doors[from][slot](0);
    doors[to][slot](0);
    tripState = undefined;
    cabin.mesh.visible = false;
  }
  function advance(p: Player, dt: number) {
    if (p.down) return cancel();
    const s = tripState;
    const before = s!.time;
    s!.time += dt;
    const { path, z, slot, from, to } = s!;
    const a = path.at(s!.time);
    if (before < path.stop && s!.time >= path.stop) s!.tone!(867, 0.246);
    doors[from][slot](a.origin);
    doors[to][slot](a.destination);
    cabin.move(a.y, z, a.door, closestFloor(a.y));
    const x = liftX + a.u;
    p.vx = (x - p.x) / dt;
    p.vz = (z + a.v - p.z) / dt;
    p.x = x;
    p.z = z + a.v;
    p.y = a.y;
    p.speed = Math.hypot(p.vx, p.vz);
    p.stride += (p.speed * dt) / 1.58;
    p.time += dt;
    p.boost = Math.max(0, p.boost - dt);
    p.angle +=
      delta(p.angle, p.speed > 0.24 ? Math.atan2(p.vx, p.vz) : a.heading) *
      clamp(dt * 12, 0, 1);
    p.change(p.speed > 0.08 ? "walk" : "idle");
    s!.camera = a;
    if (s!.time >= path.duration) cancel();
  }
  function at(p: Player) {
    return (
      !tripState &&
      canRide(p) &&
      p.x > 56.34 &&
      p.x < 58.493 &&
      p.z > 187.741 &&
      p.z < 193.951 &&
      publicFloors.some((n) => Math.abs(p.y - levels[n]!) < 0.08)
    );
  }
  const heights = publicFloors.map((n) => levels[n]);
  const shafts = liftSlots.map((z, slot) =>
    followRiders(
      heights,
      (p): [number, number] => [p.x - liftX, p.z - z],
      (i, amount) => doors[publicFloors[i]]?.[slot]?.(amount),
      (y, amount) => {
        if (y === null) cabin.mesh.visible = false;
        else cabin.move(y, z, amount, closestFloor(y));
      },
    ),
  );
  return {
    landing,
    call,
    cancel,
    at,
    advance,
    watch(peers: Peer[], dt: number) {
      for (const shaft of shafts) shaft(peers, dt);
    },
    get moving() {
      return !!tripState;
    },
    get camera() {
      return tripState?.camera;
    },
    get destination() {
      return tripState?.to;
    },
  };
}
