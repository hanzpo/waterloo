import type { Car } from "./types.ts";
import type { Group } from "three";
import type { World } from "./world.ts";
import type { Player } from "./motion.ts";
import { Build, textures } from "./build.ts";
import { nrbFrame } from "./nrb-frame.ts";
import { nrbLevels } from "./nrb-floor.ts";
import { lectureLevels } from "./lecture-floor.ts";
import { hageyLevels } from "./hagey-floor.ts";
import { cphLevels } from "./cph-floor.ts";
import { dweLevels } from "./dwe-floor.ts";
import { tcLevels } from "./tatham-floor.ts";
import { schLevels } from "./sch-floor.ts";
import { followRiders, trip, walkPassenger } from "./lift-trip.ts";

const steel = 0xb1b0a7,
  black = 0x282525;
const codes = ["B1", "1", "2", "3"];
function doors(group: Group, offset: number, y: number) {
  const panels = [-1, 1].map((s) => {
    const b = new Build(Infinity);
    b.box(0, 1.101, 0, 0.035, 2.198, 0.496, steel, 0, 0, 0, textures.zinc);
    b.box(0, 1.092, -0.244, 0.039, 2.181, 0.012, black);
    b.box(0, 0.066, 0.004, 0.039, 0.132, 0.484, 0x827f75);
    const part = b.finish();
    part.position.set(offset - s * 0.031, y, 0);
    group.add(part);
    return part;
  });
  return (open: number) => {
    panels[0].position.z = -0.246 + 0.989 * open;
    panels[1].position.z = 0.246 + 0.497 * open;
  };
}

function cabin(levels: number[] | (number | number[][])[], through: number) {
  const b = new Build(Infinity);
  // A second entrance replaces the back wall in Hagey Hall. Keep the
  // same jamb, panel and car clearances at either end of the shaft.
  const depth = through ? through - 0.32 : 1.697;
  const centre = through ? -through / 2 : -1.011;
  b.box(centre, -0.056, 0.226, depth, 0.11, 1.734, 0x7c7469);
  b.box(centre, 2.364, 0.226, depth - 0.006, 0.074, 1.72, 0xe3e3db);
  b.box(
    centre - 0.063,
    2.316,
    0.225,
    1.318,
    0.044,
    1.34,
    0xfff6db,
    0,
    0,
    0,
    textures.lit,
  );
  if (!through) {
    b.box(-1.827, 1.182, 0.219, 0.049, 2.368, 1.736, 0xae8258);
    b.box(-1.716, 0.912, 0.216, 0.069, 0.062, 1.445, steel);
  }
  for (const side of [-1, 1]) {
    const u = 0.225 + 0.825 * side;
    b.box(centre - 0.029, 1.18, u, depth - 0.118, 2.362, 0.059, 0xc39e71);
    b.box(
      centre - 0.029,
      0.075,
      u - 0.035 * side,
      depth - 0.122,
      0.15,
      0.028,
      black,
    );
    b.box(
      centre - 0.043,
      0.912,
      u - 0.105 * side,
      depth - 0.449,
      0.062,
      0.073,
      steel,
    );
    for (const i of [centre - depth / 2 + 0.2965, -0.484])
      b.box(i, 0.91, u - 0.075 * side, 0.049, 0.048, 0.096, steel);
    for (const i of [centre - 0.349, centre + 0.222])
      b.box(i, 1.216, u - 0.03 * side, 0.021, 2.225, 0.018, 0x694932);
  }
  function jamb(u: number, header: number) {
    b.box(u, 1.186, -0.552, 0.084, 2.377, 0.133, steel);
    b.box(u, 1.186, 0.784, 0.084, 2.377, 0.584, steel);
    b.box(header, 2.291, 0, 0.088, 0.196, 1.054, steel);
  }
  jamb(-0.26, -0.263);
  if (through) jamb(0.26 - through, 0.263 - through);
  b.box(-0.321, 1.214, 0.822, 0.044, 0.895, 0.304, 0x52514c);
  for (let i = 0; i < levels.length; i++) {
    const y = 0.994 + i * 0.187;
    b.pole(-0.35, y, 0.82, 0.063, 0.053, steel, 0, 0, Math.PI / 2);
  }
  const mesh = b.finish(),
    slide = doors(mesh, -0.161, 0),
    rear = through ? doors(mesh, 0.161 - through, 0) : null;
  mesh.visible = false;
  mesh.traverse((o) => {
    o.castShadow = false;
  });
  return { mesh, slide, rear };
}

export function installSouthLift(world: World) {
  return installLift(world, {
    title: "South Campus Hall",
    label: "SCH lift · 7A, 122, 249",
    x: 160.649,
    z: 307.507,
    levels: schLevels,
    names: ["B1 · Arts tunnel", "1 · W Store", "2 · South Side Marketplace"],
  });
}

export function installNrbLift(world: World) {
  const [x, z] = nrbFrame.point(58.105, -3.184);
  return installLift(world, {
    title: "New Residence Building",
    label: "NRB lift 3 · Lobby",
    x,
    z,
    angle: nrbFrame.angle,
    levels: nrbLevels,
    names: ["1 · Reception and games room", "2 · CPH bridge and study lounges"],
    indicators: ["1", "2"],
  });
}

export function installLectureLift(world: World) {
  return installLift(world, {
    title: "Arts Lecture Hall",
    label: "AL lift · Lobby",
    x: 45.137,
    z: 292.792,
    levels: lectureLevels,
    names: [
      "B1 · Lower lecture rows and tunnels",
      "1 · ASU Tuck Shop",
      "2 · AL 208–211",
    ],
  });
}

export function installHageyLift(world: World) {
  return installLift(world, {
    title: "Hagey Hall",
    label: "HH lift · Hub",
    x: 18.55,
    z: 382.298,
    through: 2.586,
    levels: hageyLevels,
    names: [
      "1 · Founders Hall",
      "2 · Project Cube and balcony",
      "3 · Study Deck",
    ],
    indicators: ["1", "2", "3"],
  });
}

export function installTheatreLift(world: World) {
  return installLift(world, {
    title: "Hagey Hall",
    label: "HH lift · Humanities Theatre",
    x: 40.1715,
    z: 389.691,
    south: true,
    levels: hageyLevels,
    names: [
      "1 · Theatre lobby and Studio 180",
      "2 · Balcony and Finance Lab",
      "3 · Faculty offices",
    ],
    indicators: ["1", "2", "3"],
  });
}

export function installPollockLift(world: World) {
  return installLift(world, {
    title: "Carl A. Pollock Hall",
    label: "CPH lift · Central corridor",
    x: 338.92,
    z: 165.203,
    levels: cphLevels,
    south: true,
    names: [
      "1 · Multimedia and CnD",
      "2 · Engineering offices",
      "3 · Civil classrooms and DWE",
      "4 · Management Sciences",
    ],
    indicators: ["1", "2", "3", "4"],
  });
}

export function installWrightLift(world: World) {
  return installLift(world, {
    title: "Douglas Wright Engineering",
    label: "DWE lift · West corridor",
    x: 237.467,
    z: 246.865,
    levels: dweLevels,
    north: true,
    names: ["1 · Coutts passage", "2 · Main entrance", "3 · E2 bridge"],
    indicators: ["1", "2", "3"],
  });
}

export function installTathamLift(world: World) {
  return installLift(world, {
    title: "William M. Tatham Centre",
    label: "TC lift · 0802, 1809, 2802, 3802",
    x: 99.598,
    z: 317.797,
    levels: tcLevels,
    north: true,
    names: [
      "B1 · Arts tunnel",
      "1 · Visitors Centre",
      "2 · Workshops",
      "3 · Interviews",
    ],
  });
}

// SCH opens east with a deep jamb to the south. The TC doors open
// north and telescope to the west. Reflect the cabin and landing
// leaves together and keep the floor indicator legible on both.
export interface Options {
  title: string;
  label: string;
  x: number;
  z: number;
  levels: number[] | (number | number[][])[];
  names: string[];
  north?: boolean;
  south?: boolean;
  through?: number;
  angle?: number;
  indicators?: string[];
}

export function installLift(
  world: World,
  {
    title,
    label,
    x,
    z,
    levels,
    names,
    north,
    south,
    through = 0,
    angle = 0,
    indicators = codes,
  }: Options,
) {
  const b = new Build(Infinity);
  // Only the Hub lift opens through the back on its lowest landing.
  const back = (i: number) => through > 0 && i === 0;
  const slides = levels.map((y, i) => {
    b.panel(
      back(i) ? -through - 0.149 : 0.149,
      (y as number) + 2.516,
      0,
      0.275,
      0.153,
      ((back(i) ? -1 : 1) * Math.PI) / 2,
      (g, W, H) => {
        g.fillStyle = "#17181a";
        g.fillRect(0, 0, W, H);
        g.font = "bold " + H * 0.832 + "px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#ffbe62";
        if (north) {
          g.translate(W, 0);
          g.scale(-1, 1);
        }
        g.fillText(indicators[i], W * 0.5, H * 0.565);
      },
      96,
    );
    const slide = doors(
      b.group,
      back(i) ? 0.028 - through : -0.028,
      y as number,
    );
    slide(0);
    return slide;
  });
  const assembly = b.finish(),
    car = cabin(levels, through);
  assembly.name = label;
  if (north) {
    assembly.rotation.y = Math.PI / 2;
    assembly.scale.z = -1;
  } else if (south) assembly.rotation.y = -Math.PI / 2;
  assembly.rotation.y += angle;
  assembly.add(car.mesh);
  assembly.position.set(x, 0, z);
  assembly.userData.range = 44;
  assembly.userData.center = assembly.position;
  world.group.add(assembly);
  let ride:
    | {
        from: number;
        to: number;
        path: {
          duration: number;
          stop: number;
          at: (time: any) => {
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
        time: number;
        tone: any;
        camera?: any;
      }
    | undefined;
  function floor(p: Player) {
    return levels.findIndex((h) => Math.abs(p.y - (h as number)) < 0.095);
  }
  // The Lot A shaft follows University Avenue. Keep the passenger,
  // camera and call-button bounds in the same frame as the car.
  const c = Math.cos(assembly.rotation.y),
    sine = Math.sin(assembly.rotation.y);
  const mirror = north ? -1 : 1;
  const along = (p: Pick<Car, "x" | "z">) => (p.x - x) * c - (p.z - z) * sine;
  const across = (p: Pick<Car, "x" | "z">) =>
    mirror * ((p.x - x) * sine + (p.z - z) * c);
  function distance(p: Player | Car, i: number) {
    return back(i) ? -through - along(p) : along(p);
  }
  function at(p: Player) {
    const i = floor(p);
    return (
      !ride &&
      !p.board &&
      !p.car &&
      !p.seated &&
      !p.air &&
      i >= 0 &&
      distance(p, i) > 0 &&
      distance(p, i) < 1.57 &&
      across(p) > -0.68 &&
      across(p) < 0.93
    );
  }
  function call(
    p: Player,
    open: () => void,
    button: (label: any, press: any) => void,
    close: () => void,
    tone: () => void,
  ) {
    if (!at(p)) return;
    const from = floor(p);
    (open as any)(title + " · Elevator");
    for (let to = levels.length - 1; to >= 0; to--) {
      if (to === from) continue;
      button(names[to], () => {
        close();
        if (!at(p) || floor(p) !== from) return;
        // The upper corridor is only 1.52 m wide.
        const path = trip(
          distance(p, from),
          across(p),
          levels[from] as number,
          levels[to] as number,
          0.866,
        );
        ride = { from, to, path, time: 0, tone };
        p.speed = p.vx = p.vz = p.lean = p.waving = 0;
        p.change("idle");
        (tone as any)(695, 0.139);
      });
    }
    button("Cancel", close);
  }
  function cancel() {
    if (!ride) return;
    slides[ride.from](0);
    slides[ride.to](0);
    car.slide(0);
    car.rear?.(0);
    car.mesh.visible = false;
    ride = undefined;
  }
  function advance(p: Player, dt: number) {
    const s = ride;
    const time = (s!.time += dt);
    const a = s!.path.at(time);
    if (time - dt < s!.path.stop && time >= s!.path.stop) s!.tone(868, 0.241);
    slides[s!.from](a.origin);
    slides[s!.to](a.destination);
    car.mesh.visible = true;
    car.mesh.position.y = a.y;
    if (car.rear && back(s!.from) !== back(s!.to)) {
      // Align and board from the chosen landing. Shift to the opposite
      // doorway while the car is moving and both sets of leaves are shut.
      const fraction =
        (a.y - (levels[s!.from] as number)) /
        ((levels[s!.to] as number) - (levels[s!.from] as number));
      const rear = back(s!.from) ? 1 - fraction : fraction;
      a.u -= rear * (through + 2 * a.u);
      a.heading = ((back(s!.from) ? 1 : -1) * Math.PI) / 2;
      car.rear(back(s!.from) ? a.origin : a.destination);
      car.slide(back(s!.to) ? a.origin : a.destination);
    } else {
      car.rear?.(0);
      car.slide(a.door);
    }
    a.heading = north
      ? -Math.PI / 2 - a.heading
      : assembly.rotation.y + a.heading;
    walkPassenger(
      p,
      dt,
      x + a.u * c + mirror * a.v * sine,
      z - a.u * sine + mirror * a.v * c,
      a,
    );
    s!.camera = a;
    if (time >= s!.path.duration) cancel();
  }
  const watch = followRiders(
    levels,
    (p: Car, i: number): [number, number] => [
      i < 0 ? Math.max(along(p), -1) : distance(p, i),
      across(p),
    ],
    (i, amount) => slides[i](amount),
    (y: number, amount, i) => {
      car.mesh.visible = y !== null;
      if (y !== null) car.mesh.position.y = y;
      car.slide(back(i) ? 0 : amount);
      car.rear?.(back(i) ? amount : 0);
    },
  );
  return {
    at,
    call,
    cancel,
    advance,
    watch,
    get moving() {
      return !!ride;
    },
    get camera() {
      return ride?.camera;
    },
    get destination() {
      return names[ride?.to!];
    },
  };
}
