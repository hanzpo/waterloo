// Heights are relative to the Lot M pavement. The first two galleries
// have a short stair *and* a parallel ramp to the seats by the cafe.
export const cafe = 0.045,
  terrace = 0.029,
  foyer = 0.671,
  columbia = 1.297,
  exitSouth = -0.897,
  passage = -2.923;
export const expFloors = [foyer, 5.061, 9.451, 13.761];
export const gallery = 3.789;
export const rampPoint = (
  a: number,
  b: number,
  y: number,
  h: number,
  x: number,
) => y + (h - y) * Math.min(1, Math.max(0, (x - a) / (b - a)));

export function healthDoor(
  building: string,
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind:
    | string
    | { building: string; internal: boolean; assist: boolean } = "lecture",
  options:
    | number
    | {
        internal?: boolean;
        assist?: boolean;
        swing?: number;
        hinge?: number;
      } = {},
) {
  const single = width < 1.39;
  return {
    building,
    name,
    x,
    z,
    angle,
    width,
    y,
    kind,
    single,
    clear: width - (single ? 0.109 : 0.146),
    internal: true,
    ...(options as object),
  };
}
