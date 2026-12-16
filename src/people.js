import { level } from "./graphics.js";
import { scooterGrid } from "./vehicle-grid.js";
import { stepY } from "./stair-steps.js";
import { byVehicle, open, pushedBy, stand, wayRound } from "./footing.js";
import { tapPhase, tapWeight } from "./ion-fare.js";
import { Player, clamp, damp, delta, groundY } from "./motion.js";
import { davisCrowd } from "./davis-crowd.js";
import { crowdLooks } from "./appearance.js";
import { gestureTiming } from "./gesture-timing.js";
import { inReach, startGesture, tickGesture } from "./gestures.js";
import { studentPose } from "./pose";
import * as T from "three";
import { PI, canvas, rand } from "./build";
import { scooters } from "./places";
import { limeRigs } from "./lime-rider.js";
import { commuters } from "./commuters.js";
import { chainsaw } from "./chainsaw.js";
import { danger, giveWay, rounds } from "./strider.js";
import { holding } from "./session.js";

let shadowTemplate;
function shadow() {
  if (shadowTemplate) return shadowTemplate.clone();
  const map = canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 9, 64, 64, 64);
    r.addColorStop(0, "#19140790");
    r.addColorStop(1, "#19140700");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.85),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.043;
  shadowTemplate = mesh;
  return mesh;
}
export function human(scene, gltf, p, parked = scooters, camera) {
  const body = gltf.scene,
    root = new T.Group(),
    contact = shadow(),
    bikes = limeRigs(scene, root, gltf, parked === scooters ? scooterGrid : parked, camera);
  root.add(body, contact);
  scene.add(root);
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  let card, pack, saw;
  const animate = studentPose(gltf, p);
  const update = (dt) => {
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1);
    const riding = animate(dt);
    const paying = p.tap && !p.tap.reader.collect;
    if (paying && !card) {
      card = new T.Mesh(
        new T.BoxGeometry(0.0017, 0.0856, 0.054),
        new T.MeshStandardMaterial({ color: 0xf5f2e7, roughness: 0.316 }),
      );
      card.name = "WatCard";
      card.position.set(-0.038, 0.146, 0);
      const band = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.014, 0.054),
        new T.MeshStandardMaterial({ color: 0xeec32c }),
      );
      band.position.y = 0.022;
      const strip = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.009, 0.054),
        new T.MeshStandardMaterial({ color: 0x1b1d20 }),
      );
      strip.position.y = 0.0335;
      card.add(band, strip);
      body.getObjectByName("hand_R")?.add(card);
    }
    if (card) card.visible = !!paying && tapWeight(tapPhase(p.tap)) > 0.066;
    if (p.jet && !pack) pack = jetpack();
    if (pack) {
      const chest = p.jet && body.getObjectByName("chest");
      if (chest && pack.parent !== chest) chest.add(pack);
      pack.visible = !!chest && !p.car && !p.seated;
      for (const flame of pack.flames) {
        flame.visible = pack.visible && !!p.thrust;
        flame.scale.y = 0.8 + Math.random() * 0.4;
      }
    }
    contact.visible = !p.seated;
    const sawing = holding(p);
    if (sawing && !saw) {
      saw = chainsaw();
      root.add(saw);
    }
    if (saw) saw.visible = sawing;
    if (sawing) {
      saw.position.copy(p.saw.position);
      saw.quaternion.copy(p.saw.quaternion);
    }
    if (p.seatFrame) {
      p.seatFrame.decompose(root.position, root.quaternion, root.scale);
    } else {
      root.position.set(p.x, p.indoor ? 0 : (p.y ?? groundY(p.x, p.z)), p.z);
      root.rotation.set(0, p.angle, p.lean, "YXZ");
    }
    bikes(p, riding);
  };
  update(0);
  update.root = root;
  update.avatar = body;
  return update;
}

// Two tanks on a frame, hung from the chest bone. The bone's rest axes
// match the body's, so the pack sits behind the shoulder blades.
function jetpack() {
  const pack = new T.Group();
  pack.name = "Jetpack";
  pack.position.set(0, -0.05, -0.2);
  const metal = new T.MeshStandardMaterial({
    color: 0xb9bcc0,
    metalness: 0.6,
    roughness: 0.4,
  });
  const dark = new T.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6 });
  const paint = new T.MeshStandardMaterial({ color: 0xc8322c, roughness: 0.5 });
  const frame = new T.Mesh(new T.BoxGeometry(0.3, 0.38, 0.05), dark);
  frame.position.z = 0.03;
  pack.add(frame);
  const strap = new T.Mesh(new T.BoxGeometry(0.34, 0.05, 0.07), dark);
  strap.position.set(0, 0.12, 0.03);
  pack.add(strap);
  pack.flames = [];
  for (const side of [-1, 1]) {
    const tank = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.4, 10), paint);
    tank.position.set(side * 0.085, 0.01, -0.05);
    const cap = new T.Mesh(new T.SphereGeometry(0.068, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), metal);
    cap.position.y = 0.2;
    tank.add(cap);
    const nozzle = new T.Mesh(new T.CylinderGeometry(0.035, 0.055, 0.08, 10), metal);
    nozzle.position.y = -0.24;
    tank.add(nozzle);
    const flame = new T.Mesh(
      new T.ConeGeometry(0.045, 0.26, 8).rotateX(Math.PI).translate(0, -0.13, 0),
      new T.MeshBasicMaterial({ color: 0xffa630 }),
    );
    flame.position.y = -0.28;
    flame.visible = false;
    tank.add(flame);
    pack.add(tank);
    pack.flames.push(flame);
  }
  pack.traverse((o) => {
    if (o.isMesh) o.castShadow = !pack.flames.includes(o);
  });
  return pack;
}

let phoneTemplate;
function phoneMesh() {
  phoneTemplate ??= new T.Mesh(
    new T.BoxGeometry(0.009, 0.148, 0.072),
    new T.MeshStandardMaterial({ color: 0x1c1d21, roughness: 0.35 }),
  );
  const mesh = phoneTemplate.clone();
  mesh.name = "Phone";
  mesh.position.set(-0.034, 0.125, 0.012);
  return mesh;
}

export function pedestrian(look, height = 0.939 + rand() * 0.111) {
  let lane,
    wait = 0,
    dodge = 0,
    greet = 0,
    facing = 0,
    bumped = 0,
    mode = null,
    modeTime = 0,
    loose = false,
    closest = Infinity,
    blocked = 0,
    cooldown = 0,
    glance = rand() * 0.12,
    halted = 0,
    veer = 0,
    hand = 1,
    swerve = { turn: 0, slow: 1 },
    halt = false;
  const hold = { side: -1, point: new T.Vector3(-0.11, 1.08, 0.3), w: 0 };
  const brave = rand() < 0.35;
  const p = new Player();
  p.appearance = look;
  p.brave = brave;
  p.stature = height;
  p.phoneOut = false;
  p.reset = (next) => {
    lane = next;
    p.inLine = !!next.coffee;
    p.stance = 0;
    hold.prop = null;
    hold.point.set(-0.11, 1.08, 0.3);
    wait = dodge = greet = facing = bumped = modeTime = cooldown = 0;
    mode = null;
    loose = false;
    closest = Infinity;
    blocked = halted = veer = 0;
    p.air = false;
    p.turned = 0;
    p.down = 0;
    p.limp = null;
    p.health = 100;
    p.action = null;
    p.speed = p.pushX = p.pushZ = 0;
    p.provoked = p.fighting = p.phoneOut = false;
    hold.w = 0;
    p.reach = null;
    swerve = { turn: 0, slow: 1 };
    halt = false;
    p.move(0);
    loose = !!lane.agent;
    return p;
  };
  p.react = (side = 1, damage = 0, from, force = 0) => {
    if (p.action === "react" || p.down) return false;
    if (damage) p.provoked = true;
    if (from) p.knock(from.x, from.z, damage ? 1.7 : 1);
    if (damage && p.hurt(damage)) {
      p.down += clamp((force - 7) * 0.5, 0, 6);
      mode = "flee";
      modeTime = 7;
      loose = true;
      return true;
    }
    if (damage) p.provoke();
    p.action = "react";
    p.actionSide = side;
    p.actionTime = 0;
    wait = gestureTiming.react.duration + (damage ? 1.6 : 0.907);
    return true;
  };
  p.provoke = () => {
    if (p.down) return;
    if (mode !== "fight") {
      mode = brave ? "fight" : "flee";
      modeTime = brave ? 12 : 6 + rand() * 3;
    } else modeTime = 12;
    loose = true;
  };
  p.alarm = () => {
    if (p.down || mode) return;
    mode = "flee";
    modeTime = 4 + rand() * 4;
    loose = true;
    greet = 0;
  };
  p.greet = () => {
    if (p.down || p.action || greet) return false;
    greet = 2.6;
    wait = Math.max(wait, 2.9);
    return true;
  };
  p.free = () => (lane.agent ? !mode && !p.down : !loose);
  // A shove or a shoulder sends a pedestrian back a step. A deliberate
  // shove can start a fight; a runner brushing past only gets a look.
  p.stumble = (side, from, strength, deliberate) => {
    if (bumped > 0 || p.down || p.action === "react") return false;
    bumped = 1.2;
    p.action = "stagger";
    p.actionSide = side;
    p.actionTime = 0;
    p.knock(from.x, from.z, strength);
    if (deliberate) p.provoke();
    else loose = true;
    greet = 0;
    return true;
  };
  p.move = (dt, player, walls, hit, people = [], cars = []) => {
    p.recover(dt);
    bumped = Math.max(0, bumped - dt);
    if (p.down) {
      p.time += dt;
      p.speed = 0;
      loose = true;
      if (walls) drift(dt, player, walls, 0);
      return;
    }
    const contact = tickGesture(p, dt);
    if (loose) {
      roam(dt, player, walls, hit, contact, people, cars);
      return;
    }
    wait = Math.max(0, wait - dt);
    greet = Math.max(0, greet - dt);
    if (wait === 0) lane.step(dt);
    const at = lane.at();
    p.angle = at.angle;
    const px = at.x,
      pz = at.z;
    const fx = Math.sin(p.angle),
      fz = Math.cos(p.angle);
    const near = walls && !lane.keep && !p.inLine && p.object?.visible;
    if (near && pushedBy(player.car, p)) {
      loose = true;
      return;
    }
    glance -= dt;
    if (near && glance <= 0 && at.y === undefined) {
      glance = 0.12;
      const ahead = at.speed > 0 && byVehicle(walls, player.car, p.x + fx * 0.85, p.z + fz * 0.85, p.y);
      halted = ahead ? halted + 0.12 : 0;
      if (ahead) wait = Math.max(wait, 0.2);
      // A car that stays on the path is walked around.
      if (halted > 0.7) {
        halted = 0;
        p.x += fz * 0.01;
        p.z -= fx * 0.01;
        for (let i = 0; i < 12; i++) {
          lane.step(0.5);
          const next = lane.at();
          if (
            Math.hypot(next.x - p.x, next.z - p.z) > 1.5 &&
            !byVehicle(walls, player.car, next.x, next.z, p.y, 0.4)
          )
            break;
        }
        loose = true;
        return;
      }
    }
    let aside = 0;
    if (player && Math.abs(player.y - p.y) < 0.9) {
      const rx = player.x - px,
        rz = player.z - pz;
      const ahead = rx * fx + rz * fz,
        lateral = rx * fz - rz * fx;
      const close = Math.hypot(rx, rz) < 1.2 && player.speed < 0.5;
      if (close || wait > 0 || player.speed > 3) aside = dodge;
      else if (ahead > -0.4 && ahead < 2.4 && Math.abs(lateral - dodge) < 0.8) {
        aside = lateral > 0 ? -0.8 : 0.8;
      }
      if (
        ahead > -0.2 &&
        ahead < 0.9 &&
        Math.abs(lateral - dodge) < 0.5 &&
        (!p.inLine || rx * rx + rz * rz < 0.43)
      )
        wait = Math.max(wait, 0.35);
      facing = damp(facing, greet ? 1 : 0, 5, dt);
      if (facing > 0.001)
        p.angle += delta(p.angle, Math.atan2(rx, rz)) * facing;
      if (greet && facing > 0.6) p.waving = Math.max(p.waving, 0.3);
    }
    const free = (side) =>
      open(p, px + fz * side, pz - fx * side, walls, null) &&
      open(p, px + fz * side + fx * 0.6, pz - fx * side + fz * 0.6, walls, null);
    if (walls && !p.inLine && (aside || Math.abs(dodge) > 0.05)) {
      if (aside && !free(aside)) aside = free(-aside) ? -aside : 0;
      const next = damp(dodge, aside, 2.6, dt);
      dodge = free(next) ? next : damp(dodge, 0, 9, dt);
    } else dodge = damp(dodge, aside, 2.6, dt);
    p.x = px + fz * dodge;
    p.z = pz - fx * dodge;
    lane.keep?.(p, px, pz);
    if (at.y === undefined) stand(p, stepY(p.x, p.z, lane.h), dt);
    else {
      p.y = at.y;
      p.air = false;
    }
    p.speed = wait > 0 ? 0 : at.speed;
    const carrying = lane.cup && !p.action;
    if (p.inLine) {
      p.stance = at.stance;
      hold.prop = carrying ? "cup" : "screen";
      if (carrying) hold.point.set(-0.212, 1.052, 0.282);
      else hold.point.set(-0.122, 1.234, 0.262);
    }
    hold.w = damp(
      hold.w,
      carrying || (p.phoneOut && p.speed < 0.05 && !p.action) ? 1 : 0,
      4,
      dt,
    );
    p.reach = hold.w > 0.01 ? hold : null;
    p.change(p.air ? "jump" : p.speed < 0.05 ? "idle" : "walk");
    p.time += dt;
    p.stride += (dt * p.speed) / height / Player.strideLength(p.speed / height);
  };
  const pace = () => lane.pace;
  // Move by the walker's own speed and any push, and stop at what a person
  // cannot walk through, climb or step off. A push can send them off a ledge.
  const drift = (dt, player, walls, goal) => {
    const x = p.x,
      z = p.z,
      pushed = Math.hypot(p.pushX, p.pushZ) > 0.6;
    p.x += (Math.sin(p.angle) * p.speed + p.pushX) * dt;
    p.z += (Math.cos(p.angle) * p.speed + p.pushZ) * dt;
    p.pushX = damp(p.pushX, 0, 7, dt);
    p.pushZ = damp(p.pushZ, 0, 7, dt);
    pushedBy(player.car, p);
    walls.resolve(p, 0.3);
    let floor = groundY(p.x, p.z, p.y);
    const rise = floor - p.y;
    if (!p.air && (rise > Player.leg.up || (rise < -0.9 && !pushed))) {
      p.x = x;
      p.z = z;
      floor = groundY(x, z, p.y);
    }
    stand(p, stepY(p.x, p.z, floor + 0.1), dt);
    if (dt && goal) p.speed = Math.min(p.speed, Math.hypot(p.x - x, p.z - z) / dt);
  };
  const roam = (dt, player, walls, hit, contact, people, cars) => {
    if (!lane.agent) hold.w = 0;
    p.reach = null;
    modeTime -= dt;
    cooldown = Math.max(0, cooldown - dt);
    const rx = player.x - p.x,
      rz = player.z - p.z,
      range = Math.hypot(rx, rz);
    if (
      mode === "fight" &&
      (player.down || range > 15 || player.car || player.bus || player.ion)
    )
      modeTime = 0;
    if (mode && modeTime <= 0) mode = null;
    if (mode) {
      closest = Infinity;
      blocked = 0;
    }
    let goal = 0,
      heading = p.angle;
    if (mode === "flee") {
      heading = Math.atan2(-rx, -rz);
      goal = range < 22 ? 4.6 * height : 0;
    } else if (mode === "fight") {
      heading = Math.atan2(rx, rz);
      goal = range > 0.82 ? (range > 3 ? 4.2 : 2) * height : 0;
      if (contact && walls && inReach(p, player, walls))
        hit?.(-p.actionSide, p);
      if (
        range < 1.05 &&
        cooldown === 0 &&
        Math.abs(delta(p.angle, heading)) < 0.4 &&
        startGesture(p, "punch", hand)
      ) {
        hand *= -1;
        cooldown = 0.75 + rand() * 0.5;
      }
    } else if (lane.agent) {
      wait = Math.max(0, wait - dt);
      greet = Math.max(0, greet - dt);
      ({ heading, goal } = lane.aim(p, dt, halt || wait > 0));
      if (greet) {
        heading = Math.atan2(rx, rz);
        goal = 0;
        if (Math.abs(delta(p.angle, heading)) < 0.5) p.waving = Math.max(p.waving, 0.3);
      } else if (wait > 0 || halt) goal = 0;
    } else {
      const { x: px, z: pz } = lane.at();
      const dx = px - p.x,
        dz = pz - p.z,
        d = Math.hypot(dx, dz);
      // Something stands in the way back. Walk on along the path until it
      // can be reached, or rejoin it once nobody is looking.
      if (d < closest - 0.05) {
        closest = d;
        blocked = 0;
      } else blocked += dt;
      if (blocked > 2) lane.step(dt);
      if (d < 0.12 || (blocked > 2 && !p.object?.visible) || blocked > 25) {
        loose = false;
        closest = Infinity;
        blocked = 0;
        dodge = 0;
        p.x = px;
        p.z = pz;
        if (Math.abs(groundY(px, pz, lane.h) - p.y) > 1) stand(p, stepY(px, pz, lane.h), 0);
        wait = 0.6;
      } else {
        heading = Math.atan2(dx, dz);
        goal = Math.min(lane.pace, d * 3);
      }
    }
    glance -= dt;
    if (lane.agent && !mode && walls && glance <= 0) {
      const way = goal ? heading : lane.aim(p, 0, true).heading;
      halt = cars.length > 0 && danger(p, way, pace(), cars);
      swerve = goal ? giveWay(p, heading, player, people) : swerve;
      if (!goal) glance = 0.15;
    }
    if (goal && lane.agent && !mode) {
      heading += swerve.turn;
      goal *= halt ? 0 : swerve.slow;
    }
    if (goal && walls && glance <= 0) {
      glance = lane.agent ? 0.13 : 0.1;
      const way = wayRound(p, heading, walls, player.car, Math.min(0.9, Math.max(0.3, mode === "fight" ? range - 0.5 : 0.9)));
      veer = way === null ? null : way - heading;
    } else if (!goal) veer = 0;
    if (veer === null) goal = 0;
    else heading += veer;
    p.angle += delta(p.angle, heading) * Math.min(1, dt * 9);
    if (p.action === "react" || p.action === "stagger") goal = 0;
    p.fighting = mode === "fight";
    if (lane.agent) {
      hold.w = damp(hold.w, p.phoneOut && p.speed < 0.05 && !p.action && !mode ? 1 : 0, 4, dt);
      p.reach = hold.w > 0.01 ? hold : null;
    }
    p.speed = damp(p.speed, goal, 6, dt);
    if (walls) drift(dt, player, walls, goal);
    if (p.air) p.change("jump");
    else p.change(p.speed < 0.05 ? "idle" : p.speed > 3 ? "run" : "walk");
    p.time += dt;
    p.stride += (dt * p.speed) / height / Player.strideLength(p.speed / height);
  };
  let outfit,
    animate,
    handset,
    contact,
    elapsed = 0;
  p.render = (world, library, dt, range, close, batch, seen = true) => {
    const visible = range < 83 && (seen || !p.object);
    elapsed += dt;
    if (!visible) {
      if (p.object) p.object.visible = false;
      return;
    }
    if (!outfit) {
      if (!library.available(look)) return;
      outfit = library.make(look, close);
      animate = studentPose(outfit, p);
      p.object = new T.Group();
      contact = shadow();
      p.object.add(outfit.scene, contact);
      world.add(p.object);
      elapsed = 0.26;
      p.object.visible = false;
    }
    if (p.reach && !lane.cup && !handset) {
      handset = phoneMesh();
      outfit.scene.getObjectByName("hand_R")?.add(handset);
    }
    if (handset) handset.visible = hold.w > 0.6 && !lane.cup;
    const o = p.object;
    const first = !o.visible;
    o.visible = true;
    const dressed = outfit.detail(close ? range : 100);
    const animateNow =
      first ||
      p.action ||
      p.down ||
      close ||
      elapsed > (range > 39 || (p.inLine && p.speed < 0.05) ? 1 / 10 : 1 / 24);
    if (animateNow) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      animate(Math.min(0.31, elapsed));
      // Spread the stationary group's pose updates across frames.
      elapsed = first && p.inLine ? Math.random() * 0.097 : 0;
      o.scale.setScalar(height);
    }
    o.position.set(p.x, p.y, p.z);
    o.rotation.y = p.angle;
    outfit.hold(
      !animateNow && !dressed && !p.inLine && !handset?.visible,
    );
    const batched =
      p.inLine &&
      batch.add(p, outfit, contact, handset, lane, close, animateNow);
    // Keep batched rigs out of Three's second matrix traversal. Their
    // visible root is still the pedestrian contact used by the simulation.
    if (batched) o.removeFromParent();
    else if (!o.parent) world.add(o);
  };
  return p;
}

// How many people have a round inside the campus buildings.
const indoors = 90;

export function crowd(world, library, player, phone, walls, hit, campus) {
  const pool = campus ? (phone ? (level === "low" ? 8 : 16) : 40) : 0;
  const looks = crowdLooks(indoors + pool, player.appearance);
  const residents = [];
  const extras =
    pool &&
    commuters({
      ...campus,
      phone,
      people: looks.slice(indoors).map((look) => pedestrian(look)),
    });
  campus?.town?.then((town) => {
    for (const [i, row] of town?.rounds.entries() ?? []) {
      const n = pedestrian(looks[i]);
      n.round = rounds(row, campus.clock, i, n.stature);
      residents.push(n.reset(n.round));
    }
  });
  const people = [];
  const cars = [];
  let watch = 0;
  const nearby = [];
  let batch;
  world.pedestrians = people;
  const view = new T.Frustum(),
    matrix = new T.Matrix4(),
    reach = new T.Sphere(new T.Vector3(), 5.6),
    camera = campus?.camera;
  // Someone behind the camera needs no pose. The radius also covers the
  // longest shadow a person casts, which can reach into the picture.
  function look() {
    if (!camera) return;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
  }
  function inView(n) {
    if (!camera) return true;
    reach.center.set(n.x, n.y + 0.9, n.z);
    return view.intersectsSphere(reach);
  }
  const alarm = (x, z, radius = 14, source) => {
    for (const n of people)
      if (n !== source && Math.hypot(n.x - x, n.z - z) < radius) n.alarm();
  };
  const update = (dt, p) => {
    people.length = 0;
    for (const n of residents) {
      // Nobody is near. The plan says where they are.
      const away = Math.hypot(n.x - p.x, n.z - p.z) > 88;
      if (away && n.free()) {
        n.asleep = (n.asleep ?? Math.random() * 2) + dt;
        if (n.asleep > 2) {
          n.asleep = 0;
          n.round.sync();
          n.reset(n.round);
        }
        if (n.object) n.object.visible = false;
      } else people.push(n);
    }
    if (extras) {
      extras(dt, p);
      people.push(...extras.active);
    }
    watch -= dt;
    if (watch <= 0 && campus?.cars) {
      watch = 0.1;
      cars.length = 0;
      for (const car of campus.cars())
        if (Math.abs(car.velocity ?? car.v ?? 0) > 0.9) cars.push(car);
    }
    nearby.length = 0;
    look();
    let drawing;
    for (const n of people) {
      n.move(dt, p, walls, hit, people, cars);
      if (n.provoked) {
        n.provoked = false;
        alarm(n.x, n.z, 14, n);
      }
      const d = Math.hypot(n.x - p.x, n.z - p.z, n.y - p.y);
      if (n.inLine) {
        if (!drawing) {
          drawing = batch ??= davisCrowd(world, campus, phone);
          drawing.reset();
        }
        if (!n.action && d > 2.4 && !drawing.inView(n)) {
          n.range = Infinity;
          continue;
        }
      }
      n.range = d;
      n.seen = n.inLine || inView(n);
      if (!n.seen) continue;
      if (n.inLine && d > (phone ? 2.8 : 3.75)) continue;
      if (d < (phone ? 10 : 17)) nearby.push(n);
    }
    // Bound the cost of close-up figures even if a group converges in one
    // lane. The smaller mesh uses the same actor, clothing and live rig.
    const limit = phone ? 4 : 8;
    if (nearby.length > limit) {
      nearby.sort((a, b) => a.range - b.range);
      nearby.length = limit;
    }
    for (const n of people)
      n.render(world, library, dt, n.range, nearby.includes(n), batch, n.seen);
    if (drawing) drawing.finish();
    else batch?.hide();
  };
  update.alarm = alarm;
  update.extras = extras;
  return update;
}
