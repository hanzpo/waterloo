// Aligned table runs serve both the furnishings and the seat interaction.
// A place at the end of a close-packed row returns the player to the aisle.
export function ev1Layout([one, two, three]: number[]) {
  const { PI } = Math,
    N = PI,
    E = PI / 2,
    W = -E,
    S = 0;
  const ev1Chairs: {
      room: number | string;
      id: string;
      x: number;
      z: number;
      y: number;
      floor: number;
      angle: number;
      type: string;
    }[] = [],
    ev1Tables: {
      room: number | string;
      floor: number;
      x: number;
      z: number;
      w: number;
      d: number;
      finish: string;
    }[] = [],
    ev1Seats: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    }[] = [];
  function chair(
    room: number | string,
    floor: number,
    x: number,
    z: number,
    angle: number,
    type: string,
    exit: number[] | 0 | null,
  ) {
    const id = "EV1/" + room + "/" + ev1Chairs.length;
    const y = floor + (type === "lab" ? 0.581 : 0.457);
    const item = { room, id, x, z, y, floor, angle, type };
    ev1Chairs.push(item);
    if (exit)
      ev1Seats.push({
        id,
        x,
        z,
        y,
        angle,
        approach: [...exit, floor],
      });
  }
  function table(
    room: number | string,
    floor: number,
    x: number,
    z: number,
    w: number,
    d: number,
    finish: string,
  ) {
    ev1Tables.push({ room, floor, x, z, w, d, finish });
  }
  function row(
    room: number | string,
    floor: number,
    u: number,
    first: number,
    n: number,
    pitch: number,
    type: string,
    ends: string,
  ) {
    const north = type === "computer";
    const last = first + pitch * (n - 1),
      m = (first + last) / 2;
    const width = n * pitch - 0.045;
    if (north) table(room, floor, m, u - 0.568, width, 0.747, type);
    else table(room, floor, u + 0.491, m, 0.554, width, type);
    for (let i = 0; i < n; i++) {
      const v = first + pitch * i;
      const side =
        i === 0 && ends.includes("-")
          ? -1
          : i === n - 1 && ends.includes("+")
            ? 1
            : 0;
      const exit =
        side && (north ? [v + side * 0.738, u] : [u, v + side * 0.72]);
      chair(
        room,
        floor,
        north ? v : u,
        north ? u : v,
        north ? N : E,
        type,
        exit,
      );
    }
  }
  // 132 retains the pivot chairs at the fixed writing surfaces. The
  // east entry has its own passage between the front and the south wall.
  for (let i = 0; i < 7; i++) {
    const x = -46.314 + 1.039 * i;
    row(132, one, x, 316.417, 4, 0.727, "fixed", "+");
    row(132, one, x, 320.428, 3, 0.746, "fixed", "-+");
  }
  for (let i = 0; i < 5; i++) {
    const x = -45.774 + 1.306 * i;
    row(350, three, x, 316.248, 5, 0.713, "loose", "+");
    row(350, three, x, 320.975, 5, 0.713, "loose", "-");
  }
  // Leave the front corner open alongside the lectern in 221.
  for (let i = 0; i < 5; i++) {
    const x = -2.483 + 1.309 * i;
    row(221, two, x, 317.468, 4, 0.578, "defence", "+");
    row(221, two, x, 320.903, i < 2 ? 4 : 3, 0.578, "defence", "-");
  }
  // The GEOG/PLAN 281 outline lists 29 Galileo workstations.
  for (let i = 0; i < 3; i++) {
    const z = 330.812 + i * 1.54;
    row(
      240,
      two,
      z,
      -40.772 + (i === 0 ? 1.104 : 0),
      i ? 5 : 4,
      1.104,
      "computer",
      "-+",
    );
    row(240, two, z, -33.873, 5, 1.104, "computer", "-+");
  }
  function group(
    room: number | string,
    floor: number,
    x: number,
    z: number,
    w: number,
    d: number,
    n: number,
    finish: string,
    ends = 0,
    rotated = false,
  ) {
    table(room, floor, x, z, w, d, finish);
    const height = rotated ? w : d,
      width = rotated ? d : w;
    const point = (u: number, v: number): [number, number] =>
      rotated ? [x + v, z + u] : [x + u, z + v];
    const compact = room === 317 || room === "324A";
    for (const k of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const u = ((i - (n - 1) / 2) * (width - 0.029)) / n,
          v = k * (height / 2 + 0.244);
        const exit = compact
          ? i === n - 1
            ? point(u + 0.739, v)
            : null
          : point(u, v + k * 0.683);
        chair(
          room,
          floor,
          ...point(u, v),
          rotated ? (k > 0 ? W : E) : k > 0 ? N : S,
          finish,
          exit,
        );
      }
      for (let i = 0; i < ends; i++) {
        const u = k * (width / 2 + 0.264),
          v = (i - (ends - 1) / 2) * 0.638;
        chair(
          room,
          floor,
          ...point(u, v),
          k > 0 ? W : E,
          finish,
          point(u + k * 0.697, v),
        );
      }
    }
  }
  group(210, two, -3.263, 313.941, 1.213, 2.717, 4, "meeting", 0, true);
  group(225, two, 3.383, 326.488, 4.391, 1.317, 8, "seminar");
  group(317, three, -1.783, 312.568, 2.498, 0.956, 4, "meeting");
  group("324A", three, -1.694, 316.016, 2.627, 0.966, 4, "meeting");
  for (const [id, z] of [
    [353, 322.132],
    [354, 315.831],
  ])
    group(id, three, -55.858, z, 4.493, 2.03, 7, "board", 3);
  // The ecology benches flank a folding track between 131 and 134.
  for (const x of [-49.606, -45.267, -40.115, -36.754, -33.385])
    group(x < -42.8 ? 134 : 131, one, x, 331.219, 2.554, 1.261, 3, "lab");
  group(136, one, -55.942, 322.471, 4.121, 1.347, 5, "lab");
  group(130, one, -28.403, 331.022, 1.914, 0.874, 1, "lab");
  for (const [x, z] of [
    [-49.313, 308.479],
    [-42.141, 308.159],
    [-38.267, 308.159],
    [-42.141, 311.012],
    [-38.267, 311.012],
  ])
    group(139, one, x, z, 2.456, 0.849, 3, "coffee");
  for (const x of [-14.263, -10.466]) {
    const z = 320.152;
    table(250, two, x, z, 1.632, 1.632, "round");
    for (const angle of [S, E, N, W]) {
      const pt = (k: number): [number, number] => [
        x - k * Math.sin(angle),
        z - k * Math.cos(angle),
      ];
      chair(250, two, ...pt(1.037), angle, "round", pt(1.714));
    }
  }
  for (const k of [-1, 1]) {
    const z = 320.152 + k * 4.904,
      x = -12.335;
    table(250, two, x, z, 5.185, 0.919, "garden");
    for (let i = -2.5; i < 3; i++)
      chair(250, two, x + i * 0.834, z - k * 0.696, k > 0 ? S : N, "garden", [
        x + i * 0.834,
        z - k * 1.385,
      ]);
  }
  group(325, three, -0.291, 319.926, 3.037, 1.19, 4, "graduate");
  group(325, three, 1.949, 323.443, 2.17, 0.904, 3, "graduate");
  const ev1Sofas = [
    { room: 139, x: -47.218, y: one, z: 308.313, a: E, width: 2.461 },
    { room: 139, x: -44.962, y: one, z: 308.313, a: W, width: 2.461 },
    { room: 325, x: 5.232, y: three, z: 324.096, a: N, width: 2.197 },
  ];
  for (const { room, x, y, z, a, width } of ev1Sofas) {
    const k = a === E ? -1 : 1;
    const point = (u: number): [number, number] => [
      x + Math.cos(a) * u + 0.106 * Math.sin(a),
      z - Math.sin(a) * u + 0.106 * Math.cos(a),
    ];
    const [X, Z] = point((k * (width - 0.316)) / 4);
    ev1Seats.push({
      id: "EV1/" + room + "/sofa/" + x,
      x: X,
      z: Z,
      y: y + 0.451,
      angle: a,
      approach: [...point(k * (width / 2 + 0.39)), y],
    });
  }
  function ev1SeatNear(x: number, z: number, y: number) {
    if (x < -61 || x > 8 || z < 305 || z > 336) return;
    let best!: {
        id: string;
        x: number;
        z: number;
        y: number;
        angle: number;
        approach: number[];
      },
      dist = 0.623 ** 2;
    for (const item of ev1Seats) {
      const [u, v, h] = item.approach;
      if (Math.abs(y - h) > 0.3) continue;
      const q = (x - u) ** 2 + (z - v) ** 2;
      if (q < dist) {
        dist = q;
        best = item;
      }
    }
    return best;
  }
  return { ev1Chairs, ev1Tables, ev1Seats, ev1SeatNear, ev1Sofas };
}
