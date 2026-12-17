import type { Player } from "./motion.ts";
import type { Person } from "./types.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { delta, damp } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { gestureTiming } from "./gesture-timing.ts";
import { rand } from "./build.ts";

// Dimensions are in metres. Bake the feather patches into shared, vertex-coloured meshes.
function pieces(parts: number[][]) {
  const shapes = parts.map(([color, x, y, z, w, h, d, tilt = 0]) => {
    const g = new T.SphereGeometry(1, 12, 9);
    g.scale(w, h, d);
    g.rotateX(tilt);
    g.translate(x, y, z);
    const tint = new T.Color(color),
      colors = new T.BufferAttribute(
        new Float32Array(3 * g.attributes.position.count),
        3,
      );
    for (let i = 0; i < colors.count; i++)
      colors.setXYZ(i, tint.r, tint.g, tint.b);
    g.setAttribute("color", colors);
    return g;
  });
  const mesh = new T.Mesh(
    mergeGeometries(shapes),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.91 }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function goose() {
  const bird = new T.Group(),
    black = 0x1d1c1c,
    ivory = 0xebe6d6;
  const body = pieces([
    [ivory, 0, 0, -0.02, 0.158, 0.141, 0.306],
    [0x866f56, 0, 0.042, 0.02, 0.159, 0.124, 0.296],
    [0xb29e82, 0, 0.051, 0.176, 0.126, 0.133, 0.154],
    [0x332d2a, 0, 0.045, -0.283, 0.098, 0.047, 0.16, 0.2],
    ...[-1, 1].flatMap((s) => [
      [0x544b41, s * 0.1, 0.058, -0.077, 0.078, 0.104, 0.267, -0.12],
      [0x6b5948, s * 0.116, 0.08, -0.047, 0.07, 0.09, 0.202, -0.08],
    ]),
  ]);
  body.position.y = 0.297;
  const neck = pieces([
    [black, 0, 0.123, 0.024, 0.054, 0.181, 0.051, 0.22],
    [black, 0, 0.308, 0.06, 0.045, 0.138, 0.046, 0.1],
    [black, 0, 0.418, 0.089, 0.073, 0.072, 0.093],
    [black, 0, 0.407, 0.19, 0.039, 0.022, 0.083, 0.095],
    ...[-1, 1].flatMap((s) => [
      [ivory, s * 0.059, 0.394, 0.088, 0.019, 0.033, 0.051, 0.14],
      [0x090909, s * 0.061, 0.437, 0.121, 0.011, 0.011, 0.013],
    ]),
  ]);
  neck.position.set(0, 0.12, 0.2);
  body.add(neck);
  bird.add(body);
  for (let side of [1, -1]) {
    const foot = pieces([
      [black, 0, -0.104, 0, 0.016, 0.11, 0.015],
      [black, 0, -0.2, 0.028, 0.043, 0.015, 0.078],
    ]);
    foot.position.set(side * 0.066, 0.215, 0);
    bird.add(foot);
  }
  return bird;
}
function loaf() {
  return pieces([
    [0xc98d4c, 0, 0.022, 0, 0.05, 0.024, 0.042],
    [0xf1dcb0, 0.012, 0.034, 0.004, 0.036, 0.016, 0.03],
  ]);
}
interface Crumb {
  o: T.Object3D;
  x: number;
  z: number;
  from: number[];
  to: number[];
  time: number;
  life: number;
  gone?: boolean;
  taken?: Bird;
}
interface Bird {
  x: number;
  z: number;
  o: T.Object3D;
  phase: number;
  step: number;
  wait: number;
  fed: number;
  eat: number;
  crumb?: Crumb | null;
}

const move = {
  facing: 0,
  speed: 0,
  neck: undefined as number | undefined,
  ease: 6,
};

export function geese(
  world: World,
  sound: (f: number, d: number, g?: number, wave?: string) => void,
) {
  const template = goose(),
    bread = loaf(),
    crumbs: Crumb[] = [],
    birds: Bird[] = [];
  for (const [x, z] of [
    [261, -111.7],
    [264, -113],
    [266, -112],
    [108, -185],
    [109, -184],
    [10, -99],
    [11, -98],
    [71, 228],
    [73, 229],
    [-48, 153],
    [-47, 151],
    [-51, 155],
    [300, -141],
    [302, -140],
  ]) {
    const o = template.clone();
    o.position.set(x, 0, z);
    o.rotation.y = rand() * 6.28;
    o.scale.setScalar(0.82 + rand() * 0.21);
    world.group.add(o);
    birds.push({
      x,
      z,
      o,
      phase: rand() * 12,
      step: 0,
      wait: 0,
      fed: 0,
      eat: 0,
    });
  }
  const drop = (crumb: Crumb) => {
    crumb.gone = true;
    world.group.remove(crumb.o);
    crumbs.splice(crumbs.indexOf(crumb), 1);
  };
  const away = (bird: Bird, x: number, z: number) =>
    Math.hypot(x - bird.o.position.x, z - bird.o.position.z);
  const towards = (bird: Bird, x: number, z: number) =>
    Math.atan2(x - bird.o.position.x, z - bird.o.position.z);

  function throwCrumb(c: Crumb, dt: number) {
    const { o, from, to } = c;
    c.time += dt;
    o.visible = c.time > 0;
    if (c.time > 0.5) {
      o.position.set(to[0], to[1], to[2]);
      if ((c.life -= dt) <= 0 && !c.taken) drop(c);
    } else if (c.time > 0) {
      const u = c.time / 0.5;
      o.position.set(
        from[0] + (to[0] - from[0]) * u,
        from[1] + (to[1] - from[1]) * u + Math.sin(u * Math.PI) * 0.45,
        from[2] + (to[2] - from[2]) * u,
      );
      o.rotation.set(u * 7, u * 3, 0);
    }
  }
  function findCrumb(bird: Bird) {
    const { crumb } = bird;
    if (crumb?.gone || (crumb?.taken && crumb.taken !== bird))
      bird.crumb = null;
    if (bird.crumb || bird.eat) return;
    let best = 16;
    for (const c of crumbs) {
      const r = away(bird, c.x, c.z);
      if (c.time > 0.5 && !c.taken && r < best) {
        best = r;
        bird.crumb = c;
      }
    }
  }

  // What each goose does. Each one sets where the goose turns and how fast
  // it walks, and the neck if it does not only swing with the steps.
  function eat(bird: Bird, dt: number) {
    move.facing = bird.o.rotation.y;
    move.speed = 0;
    move.neck = 1.85 + Math.sin(bird.phase * 17) * 0.3;
    move.ease = 12;
    if ((bird.eat -= dt) > 0) return;
    bird.eat = 0;
    if (bird.crumb) drop(bird.crumb);
    bird.crumb = null;
    bird.fed = 30;
    sound(300 + rand() * 30, 0.16, 0.03, "square");
  }
  function fetch(bird: Bird, crumb: Crumb) {
    const r = away(bird, crumb.x, crumb.z);
    move.facing = towards(bird, crumb.x, crumb.z);
    move.speed = r > 4 ? 1.5 : Math.min(1.1, r * 2);
    move.neck = 0.45;
    move.ease = 12;
    if (r >= 0.3) return;
    crumb.taken = bird;
    bird.eat = 1.3;
  }
  function follow(bird: Bird, p: Player, d: number) {
    move.facing = towards(bird, p.x, p.z);
    move.speed = d > 1.8 ? Math.min(1.6, (d - 1.4) * 1.2) : 0;
    if (bird.wait > 0 || d >= 8) return;
    bird.wait = 6 + rand() * 5;
    sound(320 + rand() * 30, 0.12, 0.02, "square");
  }
  function flee(bird: Bird, p: Player) {
    move.facing = towards(bird, p.x, p.z) + Math.PI;
    move.speed = 1.39;
    move.neck = -0.21;
    if (bird.wait > 0) return;
    bird.wait = 4 + rand() * 2;
    sound(285 + rand() * 40, 0.24, 0.025, "sawtooth");
  }
  function graze(bird: Bird) {
    const pace = Math.sin(bird.phase * 0.83);
    move.facing =
      away(bird, bird.x, bird.z) > 1.7
        ? towards(bird, bird.x, bird.z)
        : bird.phase * 0.58;
    move.speed = pace > 0.14 ? 0.37 : 0;
    if (pace < -0.43) move.neck = 1.98;
  }

  function walk(bird: Bird, dt: number) {
    const { o } = bird,
      { facing, speed, neck, ease } = move,
      [body, left, right] = o.children,
      throat = body.children[0].rotation;
    o.rotation.y += delta(o.rotation.y, facing) * (1 - Math.exp(-dt * 4));
    o.position.x += Math.sin(o.rotation.y) * speed * dt;
    o.position.z += Math.cos(o.rotation.y) * speed * dt;
    world.walls.resolve(o.position, 0.2);
    o.position.y = groundY(o.position.x, o.position.z, o.position.y + 0.3);
    bird.step += speed * dt * 13;
    left.rotation.x = Math.sin(bird.step) * Math.min(0.69, speed);
    right.rotation.x = -left.rotation.x;
    body.rotation.z = left.rotation.x * 0.14;
    throat.x = damp(
      throat.x,
      neck ?? 0.2 + Math.cos(bird.step) * 0.08,
      ease,
      dt,
    );
  }
  const update = (dt: number, p: Player) => {
    for (let i = crumbs.length - 1; i >= 0; i--) throwCrumb(crumbs[i], dt);
    for (const bird of birds) {
      const d = away(bird, p.x, p.z);
      bird.o.visible = d < 58;
      if (!bird.o.visible) continue;
      bird.phase += dt;
      bird.wait -= dt;
      bird.fed = Math.max(0, bird.fed - dt);
      findCrumb(bird);
      move.neck = undefined;
      move.ease = 6;
      if (bird.eat > 0) eat(bird, dt);
      else if (bird.crumb) fetch(bird, bird.crumb);
      else if (bird.fed) follow(bird, p, d);
      else if (d < 2.6 || (p.waving > 0 && d < 6)) flee(bird, p);
      else graze(bird);
      walk(bird, dt);
    }
  };
  update.near = (p: Person) =>
    birds.some(
      (b) => Math.hypot(b.o.position.x - p.x, b.o.position.z - p.z) < 8,
    );
  update.toss = (p: Person) => {
    const o = bread.clone(),
      a = p.angle + (rand() - 0.5) * 0.3,
      reach = 2 + rand() * 0.8,
      tx = p.x + Math.sin(a) * reach,
      tz = p.z + Math.cos(a) * reach;
    o.visible = false;
    world.group.add(o);
    crumbs.push({
      o,
      x: tx,
      z: tz,
      from: [
        p.x + Math.sin(p.angle) * 0.4,
        p.y + 1.15,
        p.z + Math.cos(p.angle) * 0.4,
      ],
      to: [tx, groundY(tx, tz, p.y + 0.3) + 0.01, tz],
      time: -gestureTiming.toss.contact!,
      life: 30,
    });
  };
  update.fed = () => birds.filter((b) => b.fed > 0).length;
  return update;
}
