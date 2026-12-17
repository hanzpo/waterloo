// The southbound track follows Caroline. Northbound turns off King and
// shares the Waterloo Spur corridor. Both open on the left, like the two
// islands. s increases toward Fairway even for a northbound passenger.
// Fit the stop centres to the black strips, not the bus-stop map pins.
export const streetTrack = -0.118;
const deck = streetTrack + 0.48;

function platform(
  name: string,
  direction: number,
  x: number,
  z: number,
  azimuth: number,
  centre: number,
  length: number,
  width: number,
  toe: number,
) {
  const dx = Math.sin(azimuth);
  const dz = Math.cos(azimuth);
  // Keep the island convention for boarding. r is relative to a line
  // 2.30 m inside the tactile edge. The track is 1.51 m past that edge.
  const point = (s: number, r = 0): [number, number] => [
    x + (s - centre) * dx + (r + direction * 3.81) * dz,
    z + (s - centre) * dz - (r + direction * 3.81) * dx,
  ];
  const location = (u: number, v: number): [number, number] => [
    centre + (u - x) * dx + (v - z) * dz,
    (u - x) * dz - (v - z) * dx - direction * 3.81,
  ];
  const rise = (s: number) =>
    toe +
    (deck - toe) * Math.max(0, Math.min(1, s / 6.52, (length - s) / 6.52));
  return {
    name,
    direction,
    x,
    z,
    dx,
    dz,
    centre,
    length,
    width,
    deck,
    point,
    location,
    rise,
  };
}

export const willis = platform(
  "Willis Way",
  1,
  1048.7704,
  1610.5783,
  (4.3 * Math.PI) / 180 - Math.atan(0.0045),
  22.61,
  80.41,
  4.08,
  0.025,
);
export const square = platform(
  "Waterloo Public Square",
  -1,
  1196.4819,
  1442.3428,
  (75 * Math.PI) / 180 - Math.atan(0.015),
  54.62,
  76,
  4.17,
  0.16,
);

export function uptownPlatform(x: number, z: number) {
  if (x > 1045 && x < 1060 && z > 1586 && z < 1671) return willis;
  if (x > 1140 && x < 1221 && z > 1426 && z < 1457) return square;
  return undefined;
}

// The rear edge slopes into the square. Keep the same survey breaks and
// diagonal as the apron triangles, so a walker can enter along its length.
const rear = [
  [-21.38, 5.571],
  [-15.487, 5.514],
  [-14.86, 5.514],
  [46.521, 5.454],
  [48.1, 5.452],
  [54.522, 5.444],
  [54.62, 5.411],
];
export function platformHeight(x: number, z: number) {
  const site = uptownPlatform(x, z);
  if (!site) return;
  const [s, r] = site.location(x, z);
  if (s < 0 || s > site.length) return;
  const depth = 2.3 + r * site.direction;
  if (depth < 0) return;
  if (depth <= site.width) return site.rise(s);
  if (site !== square || depth > 5.58) return;
  const u = site.centre - s;
  for (let i = 1; i < rear.length; i++) {
    const [l, a] = rear[i - 1],
      [h, b] = rear[i];
    if (u > h) continue;
    const t = (u - l) / (h - l);
    if (depth > a + (b - a) * t) return;
    const v = (depth - site.width) / (b - site.width);
    const p = site.rise(site.centre - l),
      q = site.rise(site.centre - h);
    return v <= t
      ? p * (1 - t) + q * (t - v) + 0.16 * v
      : 0.16 +
          (p - 0.16) *
            (1 -
              t -
              (depth - site.width - t * (b - site.width)) / (a - site.width));
  }
  return undefined;
}

// Each enclosure has a validator at each approach and an inward-facing
// ticket machine. Distances are relative to the train centre, along the
// direction of travel, then back from the tactile edge.
export const uptownReaders = [willis, square].flatMap((site) => {
  const dir = site.direction;
  const start = dir > 0 ? -site.centre : site.centre - site.length;
  return [
    [start + 4.81, 2.299, -1],
    [start + site.length - 7.782, 2.282, 1],
    [5.783, 2.683, 0],
  ].map(([u, depth, side]) => {
    const s = site.centre + dir * u;
    const [x, z] = site.point(s, dir * (depth - 2.3));
    return {
      machine: side === 0,
      x,
      z,
      y: site.rise(s) + (side ? 1.078 : 1.069),
      nx: dir * (side ? site.dx * side : -site.dz),
      nz: dir * (side ? site.dz * side : site.dx),
    };
  });
});
