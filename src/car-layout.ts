// Poses and mesh contacts are expressed in the glTF source frame. +X is
// the driver's side. Each vehicle applies its own world scale once.
export const maxSteer = 0.58;
const layouts: Record<
  string,
  {
    offset?: [number, string | number, string | number];
    cushion: number[];
    wheel: number[];
    axis: number[];
    grip: number;
    pedal: number[];
    floor: number;
  }
> = {};
for (const [name, y, z, floor] of [
  ["sedan", 0, 0.277, 0.3],
  ["suv", 0.15, 0.361, 0.36],
] satisfies [string, number, number, number][]) {
  layouts[name] = {
    offset: [0, y, z] satisfies [number, string | number, string | number],
    cushion: [0.37, 0.425 + y, -0.44 + z],
    wheel: [0.37, 0.92 + y, -0.015 + z],
    axis: [0, 0.3420201433, -0.9396926208],
    grip: 0.175,
    pedal: [0.27, 0.387 + y, 0.356 + z],
    floor,
  };
}
layouts.electric = {
  cushion: [0.378, 0.398, -0.135],
  wheel: [0.378, 0.89, 0.29],
  axis: layouts.sedan.axis,
  grip: 0.175,
  pedal: [0.269, 0.352, 0.638],
  floor: 0.257,
};
layouts.sport = {
  cushion: [0.38, 0.399, -0.217],
  wheel: [0.38, 0.889, 0.208],
  axis: layouts.sedan.axis,
  grip: 0.175,
  pedal: [0.271, 0.352, 0.556],
  floor: 0.257,
};
layouts.supercar = {
  cushion: [0.395, 0.203, -0.176],
  wheel: [0.395, 0.68, 0.202],
  axis: layouts.sedan.axis,
  grip: 0.175,
  pedal: [0.286, 0.207, 0.578],
  floor: 0.112,
};
// LFS cab mouldings use body metres. The column is much more upright
// than a passenger car's. Its origin is the centre of the steering rim.
layouts.lfs = {
  cushion: [0.624, 1.091, 4.602],
  wheel: [0.624, 1.449, 5.078],
  axis: [0, Math.cos(0.37), -Math.sin(0.37)],
  grip: 0.217,
  pedal: [0.523, 0.706, 5.324],
  floor: 0.619,
};
export function seatLayout(layout: string) {
  return layouts[layout];
}
// Limit the visible wheel turn to the arc two planted hands can follow.
export function steeringRotation(steer: number) {
  return Math.max(-1, Math.min(1, steer / maxSteer)) * 1.0123;
}
