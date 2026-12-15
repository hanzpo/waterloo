import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { delta, damp, groundY } from "./motion";
import { gestureTiming } from "./gesture-timing.js";
import { rand } from "./build";

// Dimensions are in metres. Bake the feather patches into shared, vertex-coloured meshes.
function pieces(parts) {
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
  // Each wing hinges at the shoulder so an angry goose can spread it.
  for (const s of [-1, 1]) {
    const wing = pieces([
      [0x544b41, s * 0.01, -0.022, -0.127, 0.078, 0.104, 0.267, -0.12],
      [0x6b5948, s * 0.026, 0, -0.097, 0.07, 0.09, 0.202, -0.08],
    ]);
    wing.position.set(s * 0.09, 0.08, 0.05);
    body.add(wing);
  }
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
// A small bar that floats over a goose once it is angry or hurt. Both
// sprites face the camera, and the fill keeps its left edge on the
// track by moving its centre as it shrinks.
const BAR = 0.46;
function healthBar() {
  const bar = new T.Group(),
    look = (color) =>
      new T.SpriteMaterial({
        color,
        depthTest: false,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    track = new T.Sprite(look(0x111111)),
    fill = new T.Sprite(look(0x5fd068));
  track.scale.set(BAR + 0.04, 0.085, 1);
  fill.scale.set(BAR, 0.05, 1);
  track.renderOrder = 10;
  fill.renderOrder = 11;
  bar.add(track, fill);
  bar.position.y = 0.95;
  bar.visible = false;
  bar.show = (health) => {
    fill.visible = health > 0;
    if (!fill.visible) return;
    fill.scale.x = BAR * health;
    fill.center.x = 0.5 / health;
    fill.material.color.setHex(
      health > 0.6 ? 0x5fd068 : health > 0.3 ? 0xf2b33d : 0xe0483e,
    );
  };
  return bar;
}

// How far from its patch a goose defends, and how fast it charges. A
// walking player gets caught; a running one can just about escape.
const TERRITORY = 9,
  CHARGE = 4.4;

export function geese(world, sound, options = {}) {
  const honk = () => {
    const f = 330 + rand() * 50;
    sound(f, 0.13, 0.045, "square");
    setTimeout(() => sound(f * 0.9, 0.16, 0.04, "square"), 150);
  };
  // Anger builds while someone lingers near the patch, faster when they
  // run past or wave, and fades once they leave. Past a threshold the
  // goose warns, then charges and brings its neighbours with it.
  const temper = (bird, p, d, dt, busy) => {
    bird.moodTime -= dt;
    bird.sinceHit += dt;
    if (bird.mood === "down" && bird.moodTime <= 0) {
      // Back on its feet, and off home to recover.
      bird.mood = "flee";
      bird.moodTime = 2.5;
    } else if (
      bird.moodTime <= 0 &&
      (bird.mood === "gloat" || bird.mood === "flee")
    )
      bird.mood = "calm";
    if (bird.mood === "calm" && bird.sinceHit > 8)
      bird.health = Math.min(1, bird.health + dt * 0.04);
    const exposed = !busy && options.exposed?.(p) !== false && !bird.cool,
      patch = Math.hypot(p.x - bird.x, p.z - bird.z);
    if (bird.mood === "charge") {
      if (!exposed || patch > TERRITORY + 7 || bird.moodTime <= 0) {
        bird.mood = "calm";
        bird.anger = 0.2;
        bird.cool = 4;
      }
      return;
    }
    if (bird.mood === "gloat" || bird.mood === "flee" || bird.mood === "down")
      return;
    if (exposed && patch < TERRITORY)
      bird.anger +=
        dt *
        ((d < 3 ? 0.55 : d < 6 ? 0.22 : 0.06) +
          (p.speed > 3 && d < 6 ? 0.45 : 0) +
          (p.waving > 0 && d < 8 ? 0.7 : 0));
    else bird.anger = Math.max(0, bird.anger - dt * 0.35);
    if (exposed && bird.anger > 1.2) {
      bird.mood = "charge";
      bird.moodTime = 5;
      bird.wait = 0;
      // The rest of the gaggle joins in.
      for (const other of birds)
        if (
          other !== bird &&
          !other.cool &&
          !other.fed &&
          other.mood !== "charge" &&
          Math.hypot(
            other.o.position.x - bird.o.position.x,
            other.o.position.z - bird.o.position.z,
          ) < 7
        )
          other.anger = Math.max(other.anger, 1.2 - rand() * 0.3);
    } else bird.mood = bird.anger > 0.4 ? "warn" : "calm";
  };
  const template = goose(),
    bread = loaf(),
    crumbs = [],
    birds = [];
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
      mood: "calm",
      moodTime: 0,
      anger: 0,
      cool: 0,
      spread: 0,
      health: 1,
      sinceHit: 99,
      bar: healthBar(),
    });
    o.add(birds.at(-1).bar);
  }
  const drop = (crumb) => {
    crumb.gone = true;
    world.group.remove(crumb.o);
    crumbs.splice(crumbs.indexOf(crumb), 1);
  };
  const update = (dt, p) => {
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const c = crumbs[i],
        { o, from, to } = c;
      c.time += dt;
      o.visible = c.time > 0;
      if (c.time > 0.5) {
        o.position.set(...to);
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
    for (const bird of birds) {
      const { o, x, z } = bird,
        dx = o.position.x - p.x,
        dz = o.position.z - p.z,
        d = Math.hypot(dx, dz);
      o.visible = d < 58;
      if (!o.visible) continue;
      const [body, left, right] = o.children,
        [neck, leftWing, rightWing] = body.children;
      const t = (bird.phase += dt);
      bird.wait -= dt;
      bird.cool = Math.max(0, bird.cool - dt);
      bird.fed = Math.max(0, bird.fed - dt);
      if (bird.crumb?.gone || (bird.crumb?.taken && bird.crumb.taken !== bird))
        bird.crumb = null;
      if (!bird.crumb && !bird.eat) {
        let best = 16;
        for (const c of crumbs) {
          const r = Math.hypot(c.x - o.position.x, c.z - o.position.z);
          if (c.time > 0.5 && !c.taken && r < best) {
            best = r;
            bird.crumb = c;
          }
        }
      }
      const busy = bird.fed || bird.crumb || bird.eat;
      temper(bird, p, d, dt, busy);
      const toHome = Math.hypot(o.position.x - x, o.position.z - z);
      const at = Math.atan2(dx, dz);
      let facing =
          toHome > 1.7
            ? Math.atan2(x - o.position.x, z - o.position.z)
            : t * 0.58,
        v = Math.sin(t * 0.83) > 0.14 ? 0.37 : 0,
        turn = 4,
        peck = null;
      if (bird.mood === "warn") {
        // Stand ground, head low, wings out, and edge closer.
        facing = at + Math.PI;
        v = d > 2.2 ? 0.45 : 0;
        if (bird.wait <= 0) {
          bird.wait = 1.1 + rand() * 0.6;
          sound(150 + rand() * 40, 0.55, 0.022, "sawtooth");
        }
      } else if (bird.mood === "charge") {
        facing = at + Math.PI;
        v = CHARGE;
        turn = 9;
        if (bird.wait <= 0) {
          bird.wait = 0.45 + rand() * 0.25;
          honk();
        }
        if (d < 0.65) {
          bird.mood = "gloat";
          bird.moodTime = 1.6;
          bird.anger = 0;
          bird.cool = 10 + rand() * 6;
          options.bite?.(
            Math.sign(dx * Math.cos(p.angle) - dz * Math.sin(p.angle)) || 1,
            o.position,
          );
          honk();
        }
      } else if (bird.mood === "gloat") {
        facing = at + Math.PI;
        v = 0;
      } else if (bird.mood === "down") {
        facing = o.rotation.y;
        v = 0;
      } else if (bird.mood === "flee") {
        facing = at;
        v = 3.4;
        turn = 9;
      } else if (bird.eat > 0) {
        facing = o.rotation.y;
        v = 0;
        peck = 1.85 + Math.sin(t * 17) * 0.3;
        if ((bird.eat -= dt) <= 0) {
          bird.eat = 0;
          if (bird.crumb) drop(bird.crumb);
          bird.crumb = null;
          bird.fed = 30;
          bird.anger = 0;
          sound(300 + rand() * 30, 0.16, 0.03, "square");
        }
      } else if (bird.crumb) {
        const cx = bird.crumb.x - o.position.x,
          cz = bird.crumb.z - o.position.z,
          r = Math.hypot(cx, cz);
        facing = Math.atan2(cx, cz);
        v = r > 4 ? 1.5 : Math.min(1.1, r * 2);
        peck = 0.45;
        if (r < 0.3) {
          bird.crumb.taken = bird;
          bird.eat = 1.3;
        }
      } else if (bird.fed) {
        facing = Math.atan2(-dx, -dz);
        v = d > 1.8 ? Math.min(1.6, (d - 1.4) * 1.2) : 0;
        if (bird.wait <= 0 && d < 8) {
          bird.wait = 6 + rand() * 5;
          sound(320 + rand() * 30, 0.12, 0.02, "square");
        }
      }
      o.rotation.y += delta(o.rotation.y, facing) * (1 - Math.exp(-dt * turn));
      o.position.x += Math.sin(o.rotation.y) * v * dt;
      o.position.z += Math.cos(o.rotation.y) * v * dt;
      world.walls.resolve(o.position, 0.2);
      o.position.y = groundY(o.position.x, o.position.z, o.position.y + 0.3);
      bird.step += Math.min(v, 2.2) * dt * 13;
      left.rotation.x = Math.sin(bird.step) * Math.min(0.69, v);
      right.rotation.x = -left.rotation.x;
      // A beaten goose tips onto its side until it recovers.
      body.rotation.z = damp(
        body.rotation.z,
        bird.mood === "down" ? 1.35 : left.rotation.x * 0.14,
        bird.mood === "down" ? 10 : 30,
        dt,
      );
      body.position.y = damp(
        body.position.y,
        bird.mood === "down" ? 0.16 : 0.297,
        10,
        dt,
      );
      const angry =
        bird.mood === "warn" || bird.mood === "charge" || bird.mood === "gloat";
      // Half open when warning, beating while charging, held high to gloat.
      const spread =
        bird.mood === "charge"
          ? 0.75 + Math.sin(t * 24) * 0.45
          : bird.mood === "gloat"
            ? 1.25
            : bird.mood === "warn"
              ? 0.85
              : bird.mood === "flee"
                ? 0.5 + Math.sin(t * 20) * 0.3
                : 0;
      bird.spread = damp(bird.spread, spread, 14, dt);
      leftWing.rotation.z = -bird.spread;
      rightWing.rotation.z = bird.spread;
      neck.rotation.x = damp(
        neck.rotation.x,
        peck ??
          (bird.mood === "gloat"
            ? -0.35
            : angry
              ? 0.9 + Math.sin(t * 9) * 0.06
              : !bird.fed && Math.sin(t * 0.83) < -0.43
                ? 1.98
                : 0.2 + Math.cos(bird.step) * 0.08),
        peck ? 12 : 6,
        dt,
      );
      const hurt = bird.health < 0.999;
      bird.bar.visible =
        d < 22 &&
        (hurt ||
          bird.mood === "warn" ||
          bird.mood === "charge" ||
          bird.mood === "gloat");
      if (bird.bar.visible) bird.bar.show(bird.health);
    }
  };
  update.near = (p) =>
    birds.some(
      (b) => Math.hypot(b.o.position.x - p.x, b.o.position.z - p.z) < 8,
    );
  update.toss = (p) => {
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
      time: -gestureTiming.toss.contact,
      life: 30,
    });
  };
  update.fed = () => birds.filter((b) => b.fed > 0).length;
  // A punch hurts the goose in front of you. A hurt goose staggers
  // back and comes straight at you again; a third hit knocks it over.
  update.hit = (p) => {
    let best = null,
      near = 2.4;
    for (const bird of birds) {
      if (bird.mood === "down") continue;
      const dx = bird.o.position.x - p.x,
        dz = bird.o.position.z - p.z,
        d = Math.hypot(dx, dz);
      if (
        d < near &&
        (dx * Math.sin(p.angle) + dz * Math.cos(p.angle)) / d > 0.3
      ) {
        near = d;
        best = bird;
      }
    }
    if (!best) return null;
    best.health = Math.max(0, best.health - 0.34);
    best.sinceHit = 0;
    if (best.health <= 0) {
      best.mood = "down";
      best.moodTime = 4;
      best.anger = 0;
      best.cool = 20;
      sound(180, 0.5, 0.05, "square");
      return "down";
    }
    best.mood = "flee";
    best.moodTime = 0.6;
    best.anger = 1.3;
    best.cool = 0;
    sound(420 + rand() * 40, 0.1, 0.04, "square");
    return "hit";
  };
  update.angry = () => birds.some((b) => b.mood === "charge");
  return update;
}
