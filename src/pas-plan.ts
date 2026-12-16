// Facilities 030 PAS, a separate registration for each sheet. The
// newer north wing joins the concrete blocks at the C and D stairs.
export const pasLevels = [-1.816, 2.4, 6.261, 10.108];
export const [ground, bridge, court, upper] = pasLevels;
export const crown = 14.052;
export const rect = (
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
export const oct = (x: number, z: number, r: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * (i + 0.5)) / 4;
    return [
      x + (Math.cos(a) * r) / Math.cos(Math.PI / 8),
      z + (Math.sin(a) * r) / Math.cos(Math.PI / 8),
    ];
  });
export const A = Math.PI / 2,
  N = Math.PI,
  W = -A,
  S = 0;
const southeast = [
  [-40.915, 413.697],
  [-33.085, 413.697],
  [-33.085, 419.835],
  [-38.179, 424.929],
];
// Stair B is square to the diagonal face. The first sheet gives two
// 1.57 m open stairs, with the lobby doors in the recess between cheeks.
export const atB = (u: number, v: number): [number, number] => [
  -91.1875 + (u - v) * Math.SQRT1_2,
  469.7525 + (u + v) * Math.SQRT1_2,
];
const forecourt = [
  [-38.179, 464.817],
  [-34.35, 464.817],
  [-34.35, 468.588],
  [-35.01, 468.588],
  [-35.01, 471.224],
  [-29.028, 471.224],
  [-29.028, 482.098],
  [-78.842, 482.098],
  atB(4.739, 0),
  atB(4.739, 1.134),
  atB(2.918, 1.134),
  atB(2.918, 3.807),
  atB(2.303, 4.41),
  atB(0.827, 4.41),
  atB(0.213, 3.807),
  atB(0.213, 1.134),
  atB(-1.608, 1.134),
  atB(-1.608, 0),
  [-101.501, 459.439],
];
export const firstPlate = [
  [-78.154, 365.29],
  [-54.532, 365.29],
  [-54.532, 387.236],
  [-38.179, 387.236],
  [-38.179, 403.402],
  [-35.924, 403.402],
  [-35.924, 398.961],
  [-33.085, 398.961],
  [-33.085, 419.835],
  [-38.179, 424.929],
  ...forecourt,
  [-101.501, 448.996],
  [-106.224, 448.996],
  [-106.224, 437.07],
  [-107.536, 437.07],
  [-107.536, 398.803],
  [-103.208, 398.803],
  [-103.208, 404.795],
  [-101.501, 404.795],
  [-101.501, 393.972],
  [-89.277, 393.972],
  [-89.277, 404.785],
  [-87.87, 404.785],
  [-87.87, 397.032],
  [-84.128, 397.032],
  [-84.128, 414.184],
  [-81.362, 414.184],
  [-81.362, 404.857],
  [-78.154, 404.857],
];
const deckTip = [
  [-38.179, 459.321],
  [-40.21, 461.453],
  [-45.128, 461.453],
  [-45.128, 467.679],
  [-44.082, 468.73],
  [-44.082, 473.829],
  [-47.918, 473.829],
  [-47.918, 476.793],
  [-49.883, 476.793],
  [-49.883, 480.596],
];
const oldNorth = [
  [-81.323, 422.109],
  [-78.154, 418.965],
  [-43.818, 418.965],
  [-43.818, 416.603],
  ...southeast,
];
// Each successive floor steps farther back. All four sets of angled
// jambs are aligned on the same axis in the Facilities drawings.
function stairB(
  start: number[],
  tip: number,
): [number[], number[], number[], number[], number[], number[]] {
  const back = (start[1] - start[0] - 560.94) * Math.SQRT1_2;
  return [
    atB(2.918, back),
    atB(2.918, tip - 0.603),
    atB(2.303, tip),
    atB(0.827, tip),
    atB(0.213, tip - 0.603),
    atB(0.213, back),
  ];
}
const block = (tip: number) => [
  [-38.179, 459.321],
  [-40.21, 461.453],
  [-45.128, 461.453],
  [-45.128, 467.679],
  [-44.082, 468.73],
  [-44.082, 473.307],
  [-47.918, 473.307],
  [-47.918, 475.871],
  [-49.883, 475.871],
  [-49.883, 478.36],
  [-78.654, 478.36],
  ...stairB([-78.654, 478.36], tip),
  [-98.438, 458.576],
];

export const secondPlate = [
  [-78.154, 365.29],
  [-54.532, 365.29],
  [-54.532, 403.193],
  [-40.672, 403.193],
  [-40.672, 405.944],
  [-54.532, 405.944],
  [-54.532, 414.278],
  [-56.814, 414.278],
  [-56.814, 418.965],
  ...oldNorth.slice(2),
  ...deckTip,
  [-78.691, 480.596],
  ...stairB([-78.691, 480.596], 2.992),
  [-99.928, 459.359],
  [-99.928, 419.038],
  [-96.155, 419.038],
  [-96.155, 416.38],
  [-92.899, 416.38],
  [-92.899, 419.038],
  [-86.622, 419.038],
  [-86.622, 423.135],
  [-84.219, 423.135],
  [-84.219, 418.98],
  [-78.154, 418.98],
  [-78.154, 413.969],
  [-81.362, 413.969],
  [-81.362, 404.857],
  [-78.154, 404.857],
];
export const thirdPlate = [
  ...oldNorth,
  ...block(1.531),
  [-98.438, 423.058],
  [-91.353, 423.058],
  [-91.353, 424.873],
  [-87.983, 424.873],
  [-87.983, 425.725],
  [-85.986, 425.725],
  [-85.986, 424.471],
  [-81.323, 424.471],
];
export const fourthPlate = [
  ...oldNorth,
  ...block(0.714),
  [-98.438, 424.534],
  [-96.039, 424.534],
  [-96.039, 422.561],
  [-91.518, 422.561],
  [-91.518, 424.53],
  [-81.323, 424.53],
];
export const patio2 = [
  ...deckTip.slice(2),
  [-31.839, 480.596],
  [-31.839, 482.279],
  [-29.778, 482.279],
  [-29.778, 471.221],
  [-34.328, 471.221],
  [-34.328, 464.817],
  [-38.179, 464.817],
  [-38.179, 459.321],
  [-40.21, 461.453],
].reverse();
export const patio3 = [
  [-98.438, 423.058],
  [-98.438, 418.99],
  [-96.155, 418.99],
  [-96.155, 416.38],
  [-92.899, 416.38],
  [-92.899, 419.038],
  [-86.622, 419.038],
  [-86.622, 423.135],
  [-84.219, 423.135],
  [-84.219, 424.471],
  [-85.986, 424.471],
  [-85.986, 425.725],
  [-87.983, 425.725],
  [-87.983, 424.873],
  [-91.353, 424.873],
  [-91.353, 423.058],
];
export const openCourt = [
  [-84.126, 439.708],
  [-64.988, 439.708],
  [-58.887, 445.809],
  [-58.887, 466.471],
  [-73.457, 466.471],
  [-84.126, 455.802],
];
export const lanterns = [
  oct(-77.323, 446.864, 4.751),
  oct(-66.294, 457.91, 4.747),
];
export const pasOutlines = [firstPlate, secondPlate, thirdPlate, fourthPlate];
export const pasHeights = [bridge, court, upper, crown];
export const twoRoom = [
  [-72.568, 444.811],
  [-74.084, 443.295],
  [-70.479, 439.693],
  [-65.089, 439.693],
  [-58.909, 445.873],
  [-58.909, 450.861],
  [-62.327, 454.279],
  [-63.94, 452.666],
  [-68.138, 452.666],
  [-69.92, 454.448],
  [-72.982, 451.386],
  [-72.568, 450.972],
];
export const colloquium = [
  [-86.944, 459.985],
  [-82.846, 455.887],
  [-76.514, 462.219],
  [-80.612, 466.317],
];
export const room4032 = [
  [-84.122, 461.187],
  [-80.932, 457.997],
  [-74.816, 464.113],
  [-78.006, 467.303],
];
export const labs = [1229, 1237, 1241];
export const rampJoin = 365.29;
const outside = { internal: false, swing: 1, assist: true };
export const pasDoors: any[] = [];
function door(
  name: string | number,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "lecture",
  opts: { internal?: boolean; swing?: number; assist: boolean } = {} as any,
) {
  const single = width < 1.408;
  pasDoors.push({
    building: "PAS",
    name: String(name),
    x,
    z,
    y,
    width,
    angle,
    single,
    kind,
    clear: width - (single ? 0.127 : 0.163),
    internal: true,
    swing: -1,
    ...opts,
  });
}
function edgeDoor(
  name: string,
  q: number[][],
  i: number,
  p: number,
  w: number,
  y: number,
  o?: { internal?: boolean; swing?: number; assist: boolean },
) {
  const [a, b] = q[i],
    [c, d] = q[(i + 1) % q.length];
  door(
    name,
    a + (c - a) * p,
    b + (d - b) * p,
    Math.atan2(b - d, c - a),
    w,
    y,
    "lecture",
    o,
  );
}
// Upper walkway, daycare side, van drop and the two roof terraces.
door(2801, -66.338, 365.29, N, 2.056, bridge, "glass", outside);
door(1603, -78.154, 375.321, W, 1.31, ground, "glass", outside);
door("Stair F", -78.154, 367.211, W, 1.293, ground, "passage", outside);
door("1120", -35.01, 469.922, A, 2.058, ground, "glass", outside);
door("1120 inner", -37.131, 469.922, A, 2.058, ground, "glass", {
  swing: 1,
  assist: true,
});
door("1121", -42.6, 468.622, S, 1.916, ground, "glass", {
  swing: 1,
  assist: true,
});
door("1802", -82.532, 414.184, N, 1.008, ground, "glass", outside);
door(2091, -45.128, 466.5, A, 1.916, bridge, "glass", outside);
door("Stair G", -78.154, 417.066, W, 1.122, bridge, "glass", outside);
door(3080, -94.87, 423.058, N, 1.904, court, "glass", outside);
door("3291", -79.233, 439.708, S, 1.853, court, "glass", outside);
door("3059", -58.887, 458.712, W, 1.879, court, "glass", outside);
door("203", -48.227, 403.193, N, 1.876, bridge, "glass", outside);
// Classroom entrances on opposite sides of the psychology ring.
door("1229 north", -43.245, 426.868, A, 1.842, ground);
door("1229 south", -43.245, 435.255, A, 1.882, ground);
door("1237 north", -43.245, 438.195, A, 1.043, ground);
door("1237 south", -43.245, 448.689, A, 1.043, ground);
door("1241 east", -43.245, 450.571, A, 1.037, ground);
door("1241 west", -54.476, 459.89, W, 1.048, ground);
door("1098", -63.584, 465.03, N, 1.017, ground);
door("1099", -75.603, 465.03, N, 1.062, ground);
door("1080", -82.453, 470.329, W, 1.061, ground);
door("1099A", -75.15, 462.27, A, 1.031, ground);
door("2438", -62.588, 369.667, W, 1.019, bridge);
door("2439", -65.082, 375.496, W, 1.131, bridge, "glass", { assist: true });
door("2464", -62.429, 412.882, W, 1.046, bridge);
edgeDoor("2083 west", twoRoom, 9, 0.528, 1.686, bridge);
edgeDoor("2083 east", twoRoom, 5, 0.467, 1.762, bridge);
edgeDoor("2083 north", twoRoom, 1, 0.359, 1.02, bridge);
door("2084", -82.074, 448.088, W, 1.021, bridge);
door("2085", -78.344, 451.615, S, 1.055, bridge);
door("2086 west", -71.041, 458.828, W, 1.019, bridge);
door("2086 east", -61.547, 458.826, A, 1.047, bridge);
door("2087", -66.46, 461.234, S, 1.01, bridge);
door("3012", -91.408, 448.651, A, 1.033, court);
edgeDoor("3026", colloquium, 3, 0.37, 1.046, court);
edgeDoor("4032", room4032, 3, 0.332, 1.037, upper);
