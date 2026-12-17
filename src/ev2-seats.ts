// A station carries its own orientation, seat and room. The black shell looks
// along positive Z, so chairs on the west side of a lab face east. Only an
// aisle chair with room to return to standing is offered for interaction.
export function ev2Layout([one, two]: number[]) {
  const N = Math.PI,
    E = N / 2,
    W = -E,
    S = 0;
  const ev2Seats: {
      x: number;
      y: number;
      z: number;
      angle: number;
      id: string;
      room: number;
      approach: number[];
    }[] = [],
    ev2Tables: {
      room: number;
      floor: number;
      x: number;
      z: number;
      w: number;
      d: number;
      style: string;
    }[] = [],
    ev2Chairs: {
      floor: number;
      id: string;
      room: number;
      x: number;
      y: number;
      z: number;
      angle: number;
      style: string;
    }[] = [];
  function seat(
    room: number,
    x: number,
    z: number,
    angle: number,
    style: string,
    standing: number[],
  ) {
    const floor =
      room < 2000 || (room as number | string) === "1002A" ? one : two;
    const id = "EV2/" + room + "/" + ev2Chairs.length,
      y = floor + (style === "bar" ? 0.611 : 0.457);
    ev2Chairs.push({ floor, id, room, x, y, z, angle, style });
    if (standing)
      ev2Seats.push({
        x,
        y,
        z,
        angle,
        id,
        room,
        approach: [...standing, floor],
      });
  }
  function desk(
    room: number,
    x: number,
    z: number,
    w: number,
    d: number,
    style: string,
  ) {
    const floor =
      room < 2000 || (room as number | string) === "1002A" ? one : two;
    ev2Tables.push({ room, floor, x, z, w, d, style });
  }
  // Offset along the teaching wall followed by a row perpendicular to it.
  function bank(
    room: number | string,
    x: number,
    z: number,
    angle: number,
    n: number,
    pitch: number,
    style: string,
    ends = "-+",
  ) {
    const right = angle === E || angle === W;
    const span = pitch * n - 0.041;
    const lab = style === "workstation" || style === "drafting";
    const depth = lab ? 0.763 : 0.517;
    const point = (p: number, d: number): [number, number] =>
      right
        ? [x + d * Math.sin(angle), z + p]
        : [x + p, z + d * Math.cos(angle)];
    // Loose seats are paired at individual tables in the two large rooms.
    const parts = style === "loose" ? n / 2 : 1;
    for (let j = 0; j < parts; j++) {
      const [u, v] = point(
        ((j + 0.5) / parts - 0.5) * span,
        lab ? 0.583 : 0.47,
      );
      const piece = span / parts - 0.012;
      desk(
        room as number,
        u,
        v,
        right ? depth : piece,
        right ? piece : depth,
        style,
      );
    }
    for (let i = 0; i < n; i++) {
      const p = (i - (n - 1) / 2) * pitch;
      const side =
        i === 0 && ends.includes("-")
          ? -1
          : i === n - 1 && ends.includes("+")
            ? 1
            : 0;
      const [u, v] = point(p, 0);
      seat(
        room as number,
        u,
        v,
        angle,
        style,
        (side ? point(side * (span / 2 + 0.432), 0) : null)!,
      );
    }
  }
  // 84 loose places in seven banks. Both doors open to the full-width
  // space behind the desks. The two centre aisles meet at the lectern.
  for (let j = 0; j < 7; j++) {
    const x = -87.675 + 1.165 * j;
    bank(2002, x, 326.697, W, 6, 0.753, "loose");
    bank(2002, x, 333.352, W, 6, 0.753, "loose");
  }
  // 36 and 18 in the smaller bookable rooms, with room at both entrances.
  for (let j = 0; j < 6; j++) {
    const x = -86.936 + j * 1.231;
    bank(2006, x, 340.704, W, 3, 0.653, "seminar", "+");
    bank(2006, x, 343.589, W, 3, 0.653, "seminar", "-");
  }
  for (let j = 0; j < 3; j++) {
    const z = 341.819 + j * 1.126;
    bank(2022, -94.869, z, S, 3, 0.636, "seminar", "+");
    bank(2022, -91.923, z, S, 3, 0.636, "seminar", "-");
  }
  const group = (
    room: number | string,
    x: number,
    z: number,
    w: number,
    d: number,
    count: number,
    pitch: number,
    style: string,
    ends = "-+",
  ) => {
    desk(room as number, x, z, w, d, style);
    for (let j = 0; j < count; j++)
      for (const side of [-1, 1]) {
        const xx = x + pitch * (j - (count - 1) / 2),
          zz = z + side * (d / 2 + 0.224);
        const free =
          j === 0 && ends.includes("-")
            ? -1
            : j === count - 1 && ends.includes("+")
              ? 1
              : 0;
        seat(
          room as number,
          xx,
          zz,
          side === 1 ? N : S,
          style,
          (free ? [x + free * (w / 2 + 0.376), zz] : null)!,
        );
      }
  };
  group("2003C", -72.258, 350.359, 4.068, 1.121, 5, 0.806, "conference");
  // The Knowledge Integration Studio uses movable tables. Staggering the
  // front pair leaves room by the east double door and the display boards.
  for (const [x, z] of [
    [-87.639, 310.807],
    [-83.874, 310.649],
    [-80.783, 310.872],
    [-87.421, 314.471],
    [-83.867, 313.712],
    [-87.742, 317.729],
    [-84.013, 317.678],
    [-80.877, 317.814],
  ]) {
    group(2069, x, z, 1.97, 0.922, 2, 0.87, "studio");
  }
  // 02 shows nine high seats at the north windows and two short charging
  // tables in 2001. 2802 has two rows of three on each of its two islands.
  desk(2001, -72.139, 322.832, 6.766, 0.533, "bar");
  for (let j = 0; j < 9; j++) {
    const x = -75.214 + j * 0.768;
    seat(2001, x, 323.409, N, "bar", (j < 6 ? [x, 324.087] : null)!);
  }
  for (const z of [325.549, 328.343]) {
    desk(2001, -69.677, z, 2.028, 1.21, "charge");
    for (const s of [-1, 1])
      for (const x of [-69.673, -68.973]) {
        seat(
          2001,
          x,
          z + 0.844 * s,
          s === 1 ? N : S,
          "charge",
          (x === -69.673 ? [-70.971, z + 0.844 * s] : null)!,
        );
      }
  }
  for (const x of [-74.573, -70.946])
    group(2802, x, 333.126, 2.127, 1.218, 3, 0.777, "charge");
  // Computer rooms. Geddes has a clear front aisle linking both entrances.
  for (let i = 0; i < 6; i++) {
    const z = 341.31 + i * 1.769;
    bank("1002A", -111.061, z, N, 3, 0.975, "workstation", "+");
    bank("1002A", -106.888, z, N, 3, 0.975, "workstation", "-");
  }
  for (const x of [-119.848, -117.865, -115.848]) {
    bank(1001, x + 0.827, 325.826, W, 5, 1.009, "workstation", "+");
  }
  // Angled help-desk opening and printers occupy the west side of 1011.
  for (const z of [342.786, 345.083, 347.513, 350.021])
    bank(1011, -71.472, z, N, 4, 1.075, "workstation", "-");
  bank(1011, -76.217, 350.773, N, 3, 0.942, "workstation", "+");
  for (const z of [324.837, 326.734, 328.644])
    bank(1014, -72.996, z, N, 4, 1.091, "workstation", "+");
  for (let j = 0; j < 6; j++) {
    const z = 325.338 + j * 1.874;
    bank(2052, -103.85, z, N, 2, 0.951, "drafting", "+");
    bank(2052, -100.201, z, N, 3, 0.928, "drafting", "-");
  }
  // Small shared worktables opposite the pair of doors at 1801.
  group(1036, -110.697, 334.718, 2.209, 0.984, 3, 0.719, "commons");
  group(1036, -107.089, 334.743, 2.188, 0.966, 3, 0.723, "commons");
  function ev2SeatNear(x: number, z: number, y: number) {
    if (x < -121 || x > -68 || z < 307 || z > 352.7) return;
    let seat!: {
        x: number;
        y: number;
        z: number;
        angle: number;
        id: string;
        room: number;
        approach: number[];
      },
      nearest = 0.628 ** 2;
    for (const d of ev2Seats) {
      const [u, v, h] = d.approach;
      if (Math.abs(h - y) > 0.291) continue;
      const delta = (u - x) ** 2 + (v - z) ** 2;
      if (delta < nearest) {
        nearest = delta;
        seat = d;
      }
    }
    return seat;
  }
  return { ev2Seats, ev2Tables, ev2Chairs, ev2SeatNear };
}
