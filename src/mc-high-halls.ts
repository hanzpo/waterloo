// Floors 05 and 06 have two banks of offices each side of a much
// shorter cross hall. Keep each surveyed face separate, so alcoves,
// closed office doors and wall ends agree with the collision lines.
import { Vector3 } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { mcGrid } from "./mc-grid.ts";
import { corridorTile, officeCeiling, officeFronts } from "./mc-office-fronts.ts";
import { classroomLintels } from "./mc-room-heads.ts";

export const H = 3.104;
const paint = 0xe9e6df,
  boot = 0x333231;
export const left = -PI / 2,
  right = PI / 2;
export const rectangle = (l, r, n, s) => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];

export function highHall(world, level, heads, slab, holes, ceilingHoles) {
  const b = new Build(Infinity);
  b.walls = floorWalls(
    world.walls.between(level - 0.396, level + 1.816),
    mcGrid,
  );
  const tile = corridorTile().clone();
  tile.color.setRGB(1.293, 1.458, 1.658);
  tile.roughness = 0.239;
  b.floor(slab, 0, tile, holes);
  b.floor(slab, H, officeCeiling(), ceilingHoles, true);
  classroomLintels(b, heads, level, H, paint);
  const faces = [];
  function block(l, r, n, s, c = paint) {
    const x = (l + r) * 0.5,
      z = (n + s) * 0.5,
      w = r - l,
      d = s - n;
    if (w < 0.001 || d < 0.001) return;
    b.box(x, H / 2 + 0.056, z, w, H - 0.112, d, c);
    b.box(x, 0.056, z, w + 0.009, 0.113, d + 0.008, boot);
    b.walls.rect(x, z, w, d);
  }
  // One-sided sections are solid to the ceiling. Only the visible
  // side is drawn, with the rubber toe strip and a jamb for each leaf.
  function strip(u, v, a, lo, hi, openings = []) {
    faces.push([u, v, a, lo, hi, openings]);
    if (u == null) b.walls.add([lo, v], [hi, v], 0.009);
    else b.walls.add([u, lo], [u, hi], 0.009);
  }
  const xFace = (x, n, s, a, openings) => strip(x, null, a, n, s, openings);
  const zFace = (z, l, r, a, openings) => strip(null, z, a, l, r, openings);

  // Public rooms have real wall returns on both sides of the sill.
  function partition(axis, pos, start, end, thick) {
    const side = axis === "x" ? "z" : "x";
    const span = (l, r) =>
      axis === "x"
        ? block(pos - thick / 2, pos + thick / 2, l, r)
        : block(l, r, pos - thick / 2, pos + thick / 2);
    for (const d of heads
      .filter((d) => d[axis] === pos && d[side] > start && d[side] < end)
      .sort((a, b) => a[side] - b[side])) {
      span(start, d[side] - d.width / 2);
      start = d[side] + d.width / 2;
    }
    span(start, end);
  }
  const alongX = (z, l, r, d = 0.115) => partition("z", z, l, r, d);
  const alongZ = (x, n, s, d = 0.115) => partition("x", x, n, s, d);
  function tubes(u, v, angle = 0) {
    b.box(u, H - 0.053, v, 1.206, 0.105, 0.628, 0xacaaa5, angle);
    b.box(u, H - 0.108, v, 1.163, 0.018, 0.587, 0xffffff, angle, 0, 0, t.lit);
    b.box(u, H - 0.124, v, 0.019, 0.015, 0.586, 0xe9e4d7, angle);
  }
  function lift(u, v, angle, label) {
    const dir = Math.cos(angle),
      a = (u) => v + dir * u;
    b.box(u, 1.096, a(0.061), 1.973, 2.192, 0.139, 0x646462);
    b.box(u, 1.083, a(0.134), 1.804, 2.166, 0.015, 0x151515);
    for (const side of [-1, 1])
      b.box(
        u + side * 0.446,
        1.074,
        a(0.151),
        0.881,
        2.147,
        0.026,
        0xc9c8c2,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(u, 2.379, a(0.039), 0.618, 0.231, 0.094, 0x262628);
    b.sign(u, 2.379, a(0.09), 0.565, 0.191, angle, label, "#252526", "#f0ae7b");
  }
  function bank(us, v, a) {
    for (const u of us) lift(u, v, a, heads[0].storey);
    const call = (us[0] + us[1]) / 2,
      dir = Math.cos(a);
    b.box(call, 1.168, v + 0.036 * dir, 0.156, 0.445, 0.067, 0x90908f);
    for (const y of [1.066, 1.237])
      b.box(call, y, v + 0.077 * dir, 0.049, 0.049, 0.019, 0xd5cfbb);
  }
  function finish() {
    officeFronts(b, faces, 0, H, {
      single: 0.911,
      paint: 0x313137,
      frame: 0x67686a,
    });
    const group = b.finish();
    const y = level + (world.datum ?? 0);
    group.name = "MC 0" + heads[0].storey;
    group.rotation.y = mcGrid.angle;
    group.position.set(60.38, level, -101.58);
    group.userData.center = new Vector3(60.38, y + 1.36, -101.58);
    group.userData.range = 76;
    group.userData.eyeMin = y - 0.77;
    group.userData.eyeMax = y + 3.57;
    for (const m of group.children) m.castShadow = false;
    world.group.add(group);
  }
  return { b, block, alongX, alongZ, xFace, zFace, tubes, bank, finish };
}
