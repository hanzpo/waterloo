import type { Group } from "three";
import type { DoorFrame, DoorLeaf } from "./door-motion.ts";
import type { Glass } from "./doors-framed.ts";
import type { World } from "./world.ts";
import type { Door, DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import * as T from "three";
import { aluminiumEntrance } from "./aluminium-entrance.ts";
import { museumDoor } from "./brh-door.ts";
import { textures as t } from "./build.ts";
import { icefieldDoors } from "./cif-doors.ts";
import { lakeDoor } from "./clv-door.ts";
import { davisSliders } from "./davis-entrance.ts";
import { galleryDoors } from "./davis-gallery-doors.ts";
import { theatreDoors } from "./davis-lecture-doors.ts";
import { libraryDoors } from "./davis-library-doors.ts";
import { collectDoors } from "./door-batches.ts";
import { driveDoors } from "./door-motion.ts";
import { framedDoors } from "./doors-framed.ts";
import { earthEntrance } from "./earth-entrances.ts";
import { echDoor } from "./ech-door.ts";
import { engineeringRoomDoor } from "./engineering-room-doors.ts";
import { ev3Entrance } from "./environment-three-doors.ts";
import { ev1Vestibule } from "./ev1.ts";
import { grebelDoors } from "./grebel-doors.ts";
import { clinicSliders } from "./hs-entrance.ts";
import { windLobby } from "./icon-door.ts";
import { mathEntrance } from "./mathematics-entrance.ts";
import { tunnelPair } from "./mc-tunnel-door.ts";
import { openings } from "./openings.ts";
import { pacEntrance } from "./pac-doors.ts";
import { poolEntrance } from "./pac-pool-doors.ts";
import { squashEntrance } from "./pac-squash-doors.ts";
import { parkDoor } from "./park-doors.ts";
import { physicsDoor } from "./physics-doors.ts";
import { porterDoors } from "./porter-doors.ts";
import { renisonDoor } from "./ren-door.ts";
import { scienceEntrance } from "./science-entrances.ts";
import { shopEntrance } from "./shop-entrances.ts";
import { studentEntrance } from "./student-entrances.ts";

// Hangs the leaves of a doorway on its pivot.
type Maker = (pivot: Group, d: Door, glass: Glass) => DoorLeaf[];

// A maker that reads fields not every door has.
function needs<K extends keyof Door>(
  make: (pivot: Group, d: DoorWith<NoInfer<K>>, glass: Glass) => DoorLeaf[],
  ...keys: K[]
): Maker {
  return (pivot, d, glass) => make(pivot, need(d, ...keys), glass);
}

const science = needs(scienceEntrance, "clear");
const icefield = needs(icefieldDoors, "clear", "banks", "post");
const park = needs(parkDoor, "clear");
const earth = needs(earthEntrance, "clear");
const math = needs(mathEntrance, "name");
const aluminium = needs(aluminiumEntrance, "clear");
// Buildings with doors of one make, whatever the kind.
const buildings: Record<string, Maker> = {
  MC: math,
  CLV: needs(lakeDoor, "clear"),
  REN: needs(renisonDoor, "clear", "hardware"),
  CIF: icefield,
  OPT: icefield,
  BRH: needs(museumDoor, "clear"),
  SH: park,
  FARM: park,
  CGR: grebelDoors,
  HS: clinicSliders,
  PI: clinicSliders,
  ECH: needs(echDoor, "clear", "paint"),
  PHY: needs(physicsDoor, "clear"),
  ESC: earth,
  EIT: earth,
  EV3: needs(ev3Entrance, "clear"),
  EV1: needs(
    (pivot, d) => (d.vestibule ? ev1Vestibule : scienceEntrance)(pivot, d),
    "clear",
  ),
  PAC: (pivot, d) =>
    d.kind === "squash"
      ? squashEntrance(pivot, need(d, "clear", "swing"))
      : d.kind === "pool"
        ? poolEntrance(pivot, d)
        : pacEntrance(pivot, need(d, "clear")),
  SLC: needs(studentEntrance, "clear"),
};
for (const id of "PAS M3 ML NH EV2 STC B2 B1 QNC AHS LHI BMH".split(" "))
  buildings[id] = science;

// The other doorways. The first rule that fits gives the maker.
const rules: [fits: (d: Door, building: string) => unknown, make: Maker][] = [
  [(d) => d.kind === "tunnel", needs(tunnelPair, "clear")],
  [
    (d, building) => d.kind === "slide" && building.startsWith("ICON-"),
    windLobby,
  ],
  [
    (d) => d.kind === "shop",
    needs((pivot, d, { shop }) => shopEntrance(pivot, d, shop), "building"),
  ],
  [
    (d, building) => building === "DC" && d.kind === "theatre",
    needs(theatreDoors, "clear", "swing", "name"),
  ],
  [
    (d, building) => building === "DC" && (d.kind === "study" || d.library),
    needs(libraryDoors, "clear", "swing"),
  ],
  [(d) => d.kind === "slide" && d.vestibule, needs(davisSliders, "vestibule")],
  [(_, building) => building === "DC", needs(galleryDoors, "clear", "swing")],
  [(_, building) => building === "LIB", porterDoors],
  [
    (d) => d.kind === "engineering-room",
    needs(engineeringRoomDoor, "clear", "swing", "name"),
  ],
];
const framed = needs(framedDoors, "building");

function makerOf(d: Door): Maker {
  if (d.kind === "aluminium") return aluminium;
  const { building } = d;
  if (!building) return math;
  return (
    buildings[building] ??
    rules.find(([fits]) => fits(d, building))?.[1] ??
    framed
  );
}

export function installDoors(world: World) {
  const shop = t.atrium.clone();
  shop.opacity = 0.435;
  shop.depthWrite = false;
  shop.envMapIntensity = 0.89;
  shop.color.set(0x474240);
  shop.roughness = 0.123;
  const smoked = t.atrium.clone();
  smoked.opacity = 0.655;
  smoked.color.set(0x405064);
  smoked.envMapIntensity = 0.825;
  const glass = { shop, smoked };
  const frames: DoorFrame[] = openings.map((d) => {
    const pivot = new T.Group();
    pivot.position.set(d.x, d.y, d.z);
    pivot.rotation.y = d.angle;
    return { pivot, leaves: makerOf(d)(pivot, d, glass), d, opening: 0 };
  });
  return driveDoors(world.walls, frames, collectDoors(world, frames));
}
