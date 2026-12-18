import type { Group, MeshStandardMaterial } from "three";
import type { DoorLeaf } from "./door-motion.ts";
import type { DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import { Build, textures as t } from "./build.ts";
import { accountingLeaf } from "./hagey.ts";
import {
  engineeringStairDoor,
  glazedLeaf,
  lectureLeaf,
  linkLeaf,
} from "./doors-leaves.ts";
import { ercServiceLeaf } from "./erc.ts";
import { churchLeaf } from "./king-door.ts";
import { isLaurier } from "./laurier.ts";
import {
  bhimasMark,
  laurierDecal,
  laurierLeaf,
  libraryWordmark,
  macdonaldNotice,
  macdonaldRoom,
  mortysHours,
  mortysLeaf,
  osmowsMark,
  philsEntry,
  wellnessDecals,
} from "./laurier-door.ts";
import { interviewLeaf } from "./tatham.ts";
import { workshopLeaf } from "./workshop-leaf.ts";

export interface Glass {
  shop: MeshStandardMaterial;
  smoked: MeshStandardMaterial;
}

interface Leaf {
  leaf: Build;
  d: DoorWith<"building">;
  w: number;
  side: number;
  hardware: number;
  glass: Glass;
}
type LeafMaker = (o: Leaf) => void;
type Decals = (
  group: Group,
  x: number,
  side: number,
  d: DoorWith<"building">,
  last: boolean,
) => void;

const satin = new Set("AHS BMH PSE E5 E3 E6 RCH E2 DWE HH CPH TC".split(" "));
const clearLaurier = new Set(
  "WLL FNCC PHIL K232 K247 K248 WSC WBA K192 WPE WSB WDH WTA DAWB".split(" "),
);

const restaurant: LeafMaker = ({ leaf, d, w, side, glass }) =>
  laurierLeaf(leaf, w, side, glass.shop, d.hardware);
const leavesOf: Record<string, LeafMaker> = {
  K210: restaurant,
  K262: restaurant,
  K272: ({ leaf, w, side, glass }) => mortysLeaf(leaf, w, side, glass.shop),
  WSS: ({ leaf, d, w, side, glass }) =>
    laurierLeaf(leaf, w, side, glass.shop, d.hardware, d.wellness),
  WMD: ({ leaf, d, w, side, glass }) =>
    d.single
      ? macdonaldRoom(leaf, w)
      : laurierLeaf(leaf, w, side, glass.shop, d.hardware, !d.internal),
};
const leafKinds: Record<string, LeafMaker> = {
  tatham: ({ leaf, d, w, side }) =>
    interviewLeaf(leaf, need(d, "room"), w, side, t.insideGlass),
  split: ({ leaf, d, w }) => engineeringStairDoor(leaf, need(d, "name"), w),
  workshop: ({ leaf, d, w, side }) =>
    workshopLeaf(leaf, d, w, side, t.insideGlass),
  church: ({ leaf, w, side }) => churchLeaf(leaf, w, side),
  "erc-service": ({ leaf, w, side }) => ercServiceLeaf(leaf, w, side),
  "saf-room": ({ leaf, w, side }) =>
    accountingLeaf(leaf, w, side, t.insideGlass, false),
  "hh-theatre": ({ leaf, w, side }) =>
    accountingLeaf(leaf, w, side, t.insideGlass, true),
  link: ({ leaf, w, side }) => linkLeaf(leaf, w, side),
  lecture: ({ leaf, d, w, side, hardware }) =>
    lectureLeaf(leaf, d, w, side, hardware),
};

function makeLeaf(o: Leaf) {
  const { leaf, d, w, side, hardware, glass } = o;
  const own = leavesOf[d.building];
  if (own) return own(o);
  if (isLaurier(d.building)) {
    const pane = clearLaurier.has(d.building) ? glass.shop : t.atrium;
    return laurierLeaf(leaf, w, side, pane);
  }
  const kind = d.kind && leafKinds[d.kind];
  if (kind) return kind(o);
  const pane = d.internal
    ? t.insideGlass
    : d.smokedGlass || d.name?.startsWith("Taxi stand")
      ? glass.smoked
      : t.atrium;
  glazedLeaf(leaf, d, w, side, hardware, pane);
}

const campusMark: Decals = (group, x, side, d, last) => {
  if (d.wellness) wellnessDecals(group, x, side);
  else if (side === 1 && last && isLaurier(d.building)) laurierDecal(group, x);
};
const decalsOf: Record<string, Decals> = {
  K210: (group, x, side, d) => {
    if (!d.single) osmowsMark(group, x, side);
  },
  K262: (group, x, side, d) => {
    if (d.restaurant && side === 1) bhimasMark(group, x);
  },
  K272: (group, x, side) => {
    if (side === 1) mortysHours(group, x);
  },
  WMD: (group, x, side, d, last) => {
    if (d.internal) campusMark(group, x, side, d, last);
    else if (side === 1) macdonaldNotice(group, x);
  },
  PHIL: (group, x, side, d) => {
    if (d.wellness) wellnessDecals(group, x, side);
    else philsEntry(group, x);
  },
  WLL: (group, x, side, d, last) => {
    campusMark(group, x, side, d, last);
    libraryWordmark(group, x);
  },
};

// Swinging leaves in a plain metal frame, one pair for each bank.
export function framedDoors(
  pivot: Group,
  d: DoorWith<"building">,
  glass: Glass,
) {
  const hardware =
    d.hardware ??
    (d.kind === "workshop"
      ? 0x322b29
      : satin.has(d.building)
        ? 0xaab1aa
        : 0x383935);
  const posts = new Build(Infinity);
  const count = d.banks ?? 1;
  const width = d.width / count;
  const leaves: DoorLeaf[] = [];
  const decals = decalsOf[d.building] ?? campusMark;
  for (let bank = 0; bank < count; bank++) {
    const centre = width * (bank + 0.5 - count / 2);
    for (const side of [-1, 1]) {
      posts.box(
        centre + side * (width / 2 - 0.048),
        1.261,
        0,
        0.093,
        2.532,
        0.16,
        hardware,
      );
      if (d.single && side === 1) continue;
      const leaf = new Build(),
        w = d.single ? width - 0.14 : width * 0.5 - 0.06;
      makeLeaf({ leaf, d, w, side, hardware, glass });
      const group = leaf.finish();
      decals(group, -side * w * 0.5, side, d, bank === count - 1);
      group.position.set(centre + side * (d.single ? w * 0.5 : w), 0, 0);
      pivot.add(group);
      leaves.push([group, side, { bank, width: w, depth: 0 }]);
    }
  }
  posts.box(0, 2.509, 0, d.width, 0.144, d.headerDepth ?? 0.185, hardware);
  pivot.add(posts.finish());
  return leaves;
}
