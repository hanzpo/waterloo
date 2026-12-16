// Place built-in geometry and the matching collision edges in drawing metres.
export function site(b, frame, roof = Infinity) {
  const { point, angle } = frame;
  const points = (list) => list.map((q) => point(...q));
  const barrier = (a, c, r = 0, high = true, top = roof) =>
    b.walls.below(top).add(point(...a), point(...c), r, high);
  const path = (...ps) => b.walls.below(roof).poly(points(ps));
  const floor = (outline, y, material) => b.floor(points(outline), y, material);
  const quad = (l, r, n, s) => [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
  function slope(q, h, m) {
    b.face(
      points(q).map(([x, z], i) => [x, h[i], z]),
      m,
      q,
      [0, 2, 1, 0, 3, 2],
    );
  }
  const box = (u, y, v, w, h, d, color, rotation = 0, m) => {
    const [x, z] = point(u, v);
    b.box(x, y, z, w, h, d, color, angle + rotation, 0, 0, m);
  };
  const pole = (u, y, v, d, h, color) => {
    const [x, z] = point(u, v);
    b.pole(x, y, z, d, h, color);
  };
  const sign = (u, y, v, w, h, rot, ...args) => {
    const [x, z] = point(u, v);
    b.sign(x, y, z, w, h, angle + rot, ...args);
  };
  return { point, points, path, barrier, floor, quad, slope, box, pole, sign };
}
