// The joints on the two curved curtain walls are staggered. Coordinates
// are in the original SLC frame. The 02 facade has 36 framed panes, the
// upper study lounge starts at the shorter return alongside 3803.
const lower = [
  15.964, 16.819, 17.732, 18.621, 19.512, 20.4, 21.305, 22.184, 23.066, 23.947,
  24.83, 25.698, 26.598, 27.49, 28.383, 29.273, 30.162, 31.051, 31.947, 32.844,
  33.726, 34.621, 35.505, 36.4, 37.292, 38.18, 39.1, 39.946, 40.793, 41.71,
  42.603, 43.494, 44.389, 45.273, 46.168, 47.074, 47.936,
];
const higher = [
  29.971, 30.626, 31.286, 31.956, 32.62, 33.283, 33.946, 35.258, 35.935, 36.598,
  37.26, 37.922, 38.586, 39.249, 39.911, 40.574, 41.237, 41.903, 42.565, 43.23,
  43.894, 44.556, 45.215, 45.837, 48.046,
];

export function galleryStation(
  index: number,
  radius: number,
  tall = true,
): [number, number, number] {
  const centre = tall ? [17.1868, -46.5254] : [17.1209, -46.509];
  const angle = (Math.PI * index) / 32 - 0.754;
  return [
    centre[0] + radius * Math.cos(angle),
    centre[1] + radius * Math.sin(angle),
    -angle - Math.PI / 2,
  ];
}
export const lowerGlass = lower.map((i) =>
  galleryStation(i, 16.2677, false).slice(0, 2),
);
export const higherGlass = higher.map((i) =>
  galleryStation(i, 20.99562).slice(0, 2),
);
