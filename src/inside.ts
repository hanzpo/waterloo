// The generated interior that is open now. Floor heights, room names and
// the camera ceiling read it, so it must stay free of game imports.
export interface Inside {
  name: string;
  floor(x: number, z: number, h: number): number | undefined;
  contains(x: number, z: number): boolean;
}

let open: Inside | null = null;
export const setInside = (next: Inside | null) => (open = next);

export const insideFloor = (x: number, z: number, h: number) =>
  open?.floor(x, z, h);

export const insideName = (x: number, z: number) =>
  open?.contains(x, z) ? open.name : undefined;
