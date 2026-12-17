import type { Door } from "./types.ts";

type With<D extends Door, K extends keyof Door> = D & Required<Pick<Door, K>>;

function has<D extends Door, K extends keyof Door>(
  d: D,
  keys: K[],
): d is With<D, K> {
  return keys.every((k) => d[k] !== undefined);
}

// Doors are built once, at load. A maker checks there for the fields it reads.
export function need<D extends Door, K extends keyof Door>(
  d: D,
  ...keys: K[]
): With<D, K> {
  if (has(d, keys)) return d;
  const missing = keys.filter((k) => d[k] === undefined).join(", ");
  throw new Error(
    `Door ${d.name ?? ""} in ${d.building ?? "MC"} at ${d.x}, ${d.z} has no ${missing}`,
  );
}
