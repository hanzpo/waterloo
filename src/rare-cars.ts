// The gear limits and road speeds are in metres per second. The supercar
// matches a Huracan EVO: 0 to 100 km/h in 2.9 s, 0 to 200 in 9 s, 325 top.
export const rareCars = [
  {
    layout: "electric",
    label: "electric sedan",
    length: 4.724,
    paints: [0xe7e8e9, 0x3e4852, 0x9e1723, 0xf2f3f5],
    gears: [0, 42],
    launch: 8.85,
    power: 195,
    drag: 0.00135,
    shift: 0,
    limit: 41,
    grip: 11.9,
    brake: 11.7,
    steering: 9.2,
    rear: 0.5,
    drive: 0.54,
    lean: 0.77,
  },
  {
    layout: "sport",
    label: "sport sedan",
    length: 4.72,
    paints: [0x154794, 0xb9bcc0, 0x932325, 0x272d36],
    gears: [0, 9.7, 15.8, 22, 27.9, 33.4, 38, 42, 49],
    launch: 5.9,
    power: 129,
    drag: 0.00135,
    shift: 0.16,
    limit: 39,
    grip: 11.7,
    brake: 11.5,
    steering: 8.7,
    rear: 0.47,
    drive: 1,
    lean: 0.89,
  },
  {
    layout: "supercar",
    label: "supercar",
    length: 4.459,
    paints: [0xf5ac0a, 0xee5416, 0xe9b312, 0xf6ae12],
    gears: [0, 22, 35, 47, 60, 72, 83, 93],
    launch: 10.2,
    power: 220,
    drag: 0.00029,
    shift: 0.075,
    limit: 90.3,
    grip: 13.2,
    brake: 13.4,
    steering: 11.5,
    rear: 0.57,
    drive: 0.64,
    lean: 0.52,
  },
] as const;

export type RareCar = (typeof rareCars)[number];

// A bay has the same roll on every client, even when other lots are edited.
export function rareCarAt(x: number, z: number) {
  const key =
    Math.imul(Math.round(x * 100), 73856093) ^
    Math.imul(Math.round(z * 100), 19349663);
  let h = Math.imul(key ^ 25099, 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  const roll = (h ^ (h >>> 16)) >>> 0;
  const slot = roll & 4095;
  if (slot >= 10) return;
  const spec = rareCars[slot === 0 ? 2 : slot < 4 ? 1 : 0];
  return { spec, paint: spec.paints[(roll >>> 12) % spec.paints.length] };
}
