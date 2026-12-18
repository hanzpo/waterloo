import type { StationKit, StationMesh } from "./ion-island-finish.ts";
import type { Detail } from "./types.ts";

const trim = 0x45474a;

export function finishStation(
  { frame: f, glass: g, detail: d }: StationKit,
  details: Detail[],
  [x, z]: [number, number],
  names: { frame: string; glass: string; fittings: string },
) {
  const frame = f.finish(names.frame)!;
  const glass = g.finish(names.glass)!;
  const fittings = d.finish(names.fittings)!;
  glass.castShadow = fittings.castShadow = false;
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    frame.visible = d < (phone ? 185 : 310) ** 2;
    glass.visible = d < (phone ? 131 : 234) ** 2;
    fittings.visible = d < (phone ? 83 : 124) ** 2;
  });
}

export function mastCamera(
  d: StationMesh,
  s: number,
  r: number,
  y: number,
  arm: number,
) {
  d.box(
    s - 0.032,
    s + 0.032,
    Math.min(r, 0),
    Math.max(r, 0),
    y,
    y + 0.048,
    arm,
  );
  d.post(s, r, y - 0.101, y + 0.021, 0.097, 0xdbdacf);
  d.post(s, r, y - 0.17, y - 0.099, 0.077, 0x3c4245);
}

export function canopyCameras(d: StationMesh, s: number, stem: number) {
  for (const r of [-0.816, 0.816]) {
    d.post(s, r, 2.638, 3.004, 0.034, stem);
    d.post(s, r, 2.507, 2.647, 0.108, 0xe2e0d8);
    d.post(s, r, 2.423, 2.514, 0.084, trim);
  }
}
