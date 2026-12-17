import type { Group } from "three";
import type { Walls } from "./motion.ts";
import type { StreetSign } from "./sign-list.ts";
import type { SceneMesh } from "./types.ts";
import { Matrix4, Vector3 } from "three";
import { groundY } from "./ground-height.ts";
import { clamp } from "./scalar.ts";

// Every client works out the same fall from its direction and speed.
export type Fall = ReturnType<typeof planFall>;

const turn = new Matrix4(),
  spin = new Matrix4(),
  back = new Matrix4(),
  axis = new Vector3();

// Cars and other signs are not the same for every player, so a fall only
// stops at what is fixed.
function wallAt(walls: Walls, x: number, y: number, z: number) {
  for (const s of walls.near(x, z)) {
    if (s.vehicle || s.snap || s.contact || y < s.lowY || y > s.highY) continue;
    const t = clamp(
      ((x - s.x) * s.dx + (z - s.z) * s.dz) / (s.dx * s.dx + s.dz * s.dz || 1),
      0,
      1,
    );
    if (Math.hypot(x - s.x - s.dx * t, z - s.z - s.dz * t) < 0.15 + s.r)
      return true;
  }
  return false;
}

// Where a knocked sign lies in the end, and the numbers of its flight.
export function planFall(
  sign: StreetSign,
  way: number,
  speed: number,
  walls: Walls,
) {
  const foot = (sign.x + sign.u) / 2,
    deep = (sign.z + sign.v) / 2;
  const ground = groundY(foot, deep, sign.box[1] + 0.6);
  const tall = sign.box[4] - ground;
  const dx = Math.sin(way),
    dz = Math.cos(way);
  const open = (d: number) => {
    const x = foot + dx * d,
      z = deep + dz * d,
      y = groundY(x, z, ground + 1);
    return (
      Math.abs(y - ground) < 1.2 + d * 0.2 && !wallAt(walls, x, y + 0.3, z)
    );
  };
  let far = 0;
  const most = speed * 0.43;
  while (far < most && open(Math.min(most, far + 0.4) + tall * 0.6)) far += 0.4;
  far = Math.min(far, most);
  const x = foot + dx * far,
    z = deep + dz * far;
  const a = groundY(x - (dx * tall) / 2, z - (dz * tall) / 2, ground + 1),
    b = groundY(x + (dx * tall) / 2, z + (dz * tall) / 2, ground + 1);
  const slope = clamp(Math.atan2(b - a, tall), -0.6, 0.6);
  const rise = Math.min(4.6, 0.13 * speed),
    air = (2 * rise) / 9.8;
  let face = way - sign.facing;
  face -= Math.PI * Math.round(face / Math.PI);
  return {
    foot,
    deep,
    ground,
    tall,
    dx,
    dz,
    far,
    speed,
    rise,
    face,
    slope,
    last: (a + b) / 2,
    tilt: Math.PI / 2 - slope + (speed > 15 ? Math.PI * 2 : 0),
    time: Math.max(air, 0.58 - 0.012 * speed),
    lift: 0,
  };
}

export function poseFall(fall: Fall, t: number, out: Matrix4) {
  const { foot, deep, ground, tall, dx, dz, far, speed, time } = fall;
  const u = clamp(t / time, 0, 1),
    slid = far ? 1 - Math.exp((-t * speed) / far) : 1;
  const tilt = fall.tilt * (1 - (1 - u) ** 1.5),
    s = far * slid;
  const arc = Math.max(0, fall.rise * t - 4.9 * t * t),
    stand = (tall / 2) * Math.abs(Math.cos(tilt)) * (1 - u ** 4);
  const y = ground + (fall.last - ground) * slid + Math.max(arc, stand);
  return out
    .makeTranslation(foot + dx * s, y + fall.lift * u ** 4, deep + dz * s)
    .multiply(turn.makeRotationAxis(axis.set(dz, 0, -dx), tilt))
    .multiply(spin.makeRotationY(fall.face * u))
    .multiply(back.makeTranslation(-foot, -ground - tall / 2, -deep));
}

// Rest the lowest corner of the copy on the ground it lies on.
export function settleFall(fall: Fall, pieces: Group[]) {
  fall.lift = 0;
  const m = poseFall(fall, 60, new Matrix4()),
    middle = new Vector3(
      fall.foot,
      fall.ground + fall.tall / 2,
      fall.deep,
    ).applyMatrix4(m);
  let least = Infinity;
  const point = new Vector3(),
    place = new Matrix4();
  const measure = (o: SceneMesh, world: Matrix4) => {
    const { position } = o.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(world);
      if (point.y < fall.ground) continue;
      point.applyMatrix4(m);
      const along =
        (point.x - middle.x) * fall.dx + (point.z - middle.z) * fall.dz;
      least = Math.min(
        least,
        point.y - middle.y - along * Math.tan(fall.slope),
      );
    }
  };
  for (const piece of pieces)
    for (const o of piece.children as SceneMesh[])
      if (!o.isInstancedMesh) measure(o, o.matrix);
      else
        for (let i = 0; i < o.count!; i++) {
          o.getMatrixAt!(i, place);
          measure(o, place.premultiply(o.matrix));
        }
  fall.lift = least === Infinity ? 0.05 : 0.012 - least;
}
