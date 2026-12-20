import { clamp } from "./scalar.ts";
import type { Car, Knock } from "./types.ts";
import * as T from "three";
import { carPoint } from "./driving.ts";
import { stepY } from "./stair-steps.ts";

// Tyre marks, smoke, sparks and broken pieces. Each kind is one draw with a
// fixed number of parts, and the oldest part makes room for the next.
const axle = 1.39,
  track = 0.79,
  tread = 0.1;
const random = (a: number, b: number) => a + Math.random() * (b - a);

// One end of a tyre mark. `edge` has the two sides of the tyre.
interface Skid {
  x: number;
  y: number;
  z: number;
  dark: number;
  edge?: number[];
}
interface Moving {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  size: number;
}
interface Puff extends Moving {
  color: [number, number, number];
  alpha: number;
  grow?: number;
  drag?: number;
  fall?: number;
  spark?: boolean;
}
interface Piece extends Moving {
  floor: number;
  color: T.Color;
}

function skidMarks(group: T.Group, count: number) {
  const places = new Float32Array(count * 12),
    tint = new Float32Array(count * 16),
    index = new Uint16Array(count * 6);
  for (let i = 0; i < count; i++)
    index.set(
      [0, 2, 1, 1, 2, 3].map((k) => i * 4 + k),
      i * 6,
    );
  const geometry = new T.BufferGeometry();
  const position = new T.BufferAttribute(places, 3),
    color = new T.BufferAttribute(tint, 4);
  position.setUsage(T.DynamicDrawUsage);
  color.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("color", color);
  geometry.setIndex(new T.BufferAttribute(index, 1));
  const mesh = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  );
  mesh.name = "Tyre marks";
  mesh.frustumCulled = false;
  mesh.userData.drawOnly = true;
  mesh.raycast = () => {};
  mesh.visible = false;
  group.add(mesh);
  let next = 0,
    used = 0;
  return (a: Skid, b: Skid, dark: number) => {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      d = Math.hypot(dx, dz);
    const px = (-dz / d) * tread,
      pz = (dx / d) * tread;
    const i = next;
    next = (next + 1) % count;
    used = Math.min(count, used + 1);
    const from = a.edge ?? [a.x - px, a.z - pz, a.x + px, a.z + pz];
    const to = [b.x - px, b.z - pz, b.x + px, b.z + pz];
    places.set(
      [
        ...[from[0], a.y, from[1], from[2], a.y, from[3]],
        ...[to[0], b.y, to[1], to[2], b.y, to[3]],
      ],
      i * 12,
    );
    b.edge = to;
    for (let k = 0; k < 4; k++)
      tint.set([0.012, 0.012, 0.013, k < 2 ? a.dark : dark], i * 16 + k * 4);
    position.addUpdateRange(i * 12, 12);
    color.addUpdateRange(i * 16, 16);
    position.needsUpdate = color.needsUpdate = true;
    geometry.setDrawRange(0, used * 6);
    mesh.visible = true;
  };
}

function puffs(group: T.Group, count: number) {
  const geometry = new T.BufferGeometry();
  const place = new T.BufferAttribute(new Float32Array(count * 3), 3),
    tint = new T.BufferAttribute(new Float32Array(count * 4), 4),
    shape = new T.BufferAttribute(new Float32Array(count * 2), 2);
  for (const a of [place, tint, shape]) a.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position", place);
  geometry.setAttribute("tint", tint);
  geometry.setAttribute("shape", shape);
  const high = { value: 1 },
    view = new T.Vector4();
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: { high },
      transparent: true,
      depthWrite: false,
      vertexShader: `
attribute vec4 tint;
attribute vec2 shape;
uniform float high;
varying vec4 shade;
varying float seed;
void main(){
 shade=tint; seed=shape.y;
 vec4 at=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*at;
 gl_PointSize=min(shape.x*high*projectionMatrix[1][1]*.5/max(gl_Position.w,.1),high*.5);
}`,
      fragmentShader: `
varying vec4 shade;
varying float seed;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float turn=seed*6.283;
 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p;
 float r=length(p)+.13*sin(p.x*5.+seed*31.)*cos(p.y*6.-seed*17.);
 float a=shade.a*(seed<0.?step(r,1.):smoothstep(1.,.15,r));
 if(a<.004)discard;
 gl_FragColor=vec4(shade.rgb,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
    }),
  );
  points.name = "Car smoke";
  points.frustumCulled = false;
  points.userData.drawOnly = true;
  points.raycast = () => {};
  points.visible = false;
  points.onBeforeRender = (renderer) => {
    high.value = renderer.getCurrentViewport(view).w;
  };
  group.add(points);
  const live: (Puff & {
    t: number;
    seed: number;
    drag: number;
    fall: number;
  })[] = [];
  function add(puff: Puff) {
    if (live.length >= count) live.shift();
    live.push({ t: 0, seed: Math.random(), drag: 1.2, fall: 0, ...puff });
  }
  function step(dt: number) {
    if (!live.length) {
      points.visible = false;
      return;
    }
    let n = 0;
    for (const q of live) {
      q.t += dt;
      if (q.t >= q.life) continue;
      const slow = Math.exp(-q.drag * dt);
      q.vx *= slow;
      q.vz *= slow;
      q.vy = q.vy * slow - q.fall * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      const k = q.t / q.life;
      live[n] = q;
      place.setXYZ(n, q.x, q.y, q.z);
      tint.setXYZW(
        n,
        ...q.color,
        q.alpha * Math.min(1, k * 8) * (1 - k) * (2 - k) * 0.5,
      );
      shape.setXY(n, q.size + (q.grow ?? 0) * k, q.spark ? -1 : q.seed);
      n++;
    }
    live.length = n;
    geometry.setDrawRange(0, n);
    points.visible = n > 0;
    for (const a of [place, tint, shape]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
  }
  return { add, step };
}

function shards(group: T.Group, count: number) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [-0.5, 0, -0.35, 0.5, 0.06, -0.25, 0.05, 0, 0.6],
      3,
    ),
  );
  geometry.computeVertexNormals();
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshStandardMaterial({ roughness: 0.3, side: T.DoubleSide }),
    count,
  );
  mesh.name = "Broken car pieces";
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.setColorAt(0, new T.Color());
  mesh.frustumCulled = false;
  mesh.userData.drawOnly = true;
  mesh.raycast = () => {};
  mesh.count = 0;
  mesh.visible = false;
  group.add(mesh);
  const live: (Piece & {
      t: number;
      rx: number;
      ry: number;
      spin: number;
      down?: boolean;
    })[] = [],
    stamp = new T.Matrix4(),
    place = new T.Vector3(),
    size = new T.Vector3(),
    turn = new T.Quaternion(),
    angle = new T.Euler();
  let quiet = true;
  function add(piece: Piece) {
    if (live.length >= count) live.shift();
    live.push({
      t: 0,
      rx: random(0, 6),
      ry: random(0, 6),
      spin: random(-14, 14),
      ...piece,
    });
    quiet = false;
  }
  function step(dt: number) {
    if (quiet) return;
    let n = 0,
      busy = false;
    for (const q of live) {
      q.t += dt;
      if (q.t > q.life) continue;
      if (!q.down) {
        busy = true;
        q.vy -= 9.8 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        q.rx += q.spin * dt;
        q.ry += q.spin * 0.6 * dt;
        if (q.y < q.floor) {
          q.y = q.floor;
          q.vy *= -0.3;
          q.vx *= 0.55;
          q.vz *= 0.55;
          q.spin *= 0.5;
          if (Math.abs(q.vy) < 0.5) {
            q.down = true;
            q.rx = 0;
          }
        }
      }
      const left = Math.min(1, (q.life - q.t) * 1.5);
      if (left < 1) busy = true;
      live[n] = q;
      stamp.compose(
        place.set(q.x, q.y, q.z),
        turn.setFromEuler(angle.set(q.rx, q.ry, 0)),
        size.setScalar(q.size * left),
      );
      mesh.setMatrixAt(n, stamp);
      mesh.setColorAt(n, q.color);
      n++;
    }
    live.length = n;
    mesh.count = n;
    mesh.visible = n > 0;
    quiet = !n;
    if (busy || quiet) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
  }
  return { add, step };
}

export function carEffects(group: T.Scene, mobile = false) {
  const root = new T.Group();
  root.name = "Car effects";
  group.add(root);
  const mark = skidMarks(root, mobile ? 400 : 1200),
    smoke = puffs(root, mobile ? 70 : 220),
    pieces = shards(root, mobile ? 30 : 90);
  const trails = new WeakMap<Car, { wheels: (Skid | null)[]; puff: number }>();
  const glass = new T.Color(0xc9dad9),
    plastic = new T.Color(0x16181a),
    lamp = new T.Color(0xe9ecec);
  const motion = (car: Car): [number, number] => {
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle),
      u = car.velocity ?? 0,
      v = car.slide ?? 0;
    return [u * s + v * c, u * c - v * s];
  };

  function tyres(car: Car, dt: number) {
    const axles = car.mesh?.axles;
    let state = trails.get(car);
    if (!state) trails.set(car, (state = { wheels: [], puff: 0 }));
    const air = car.body?.air;
    const rear = air
      ? 0
      : clamp(((car.slip ?? 0) - 1.9) / 4, 0, 1) + 0.55 * (car.burn ?? 0);
    const front = air
      ? 0
      : car.loose
        ? rear
        : clamp((Math.abs(car.slide ?? 0) - 5) / 6, 0, 0.8);
    for (let i = 0; i < 4; i++) {
      const dark = Math.min(1, i < 2 ? rear : front);
      const last = state.wheels[i];
      if (dark < 0.06) {
        state.wheels[i] = null;
        continue;
      }
      const wheel = i < 2 ? axles?.rear : axles?.front;
      const at = carPoint(
        car,
        (i % 2 ? -1 : 1) * (wheel?.x ?? track),
        wheel?.z ?? (i < 2 ? -axle : axle),
      ) as Skid;
      const d = last! && Math.hypot(at.x - last.x, at.z - last.z);
      if (last && d < 0.22) continue;
      at.y = stepY(at.x, at.z, car.y) + 0.012;
      at.dark = last ? 0.62 * dark : 0;
      if (last && d < 4 && Math.abs(at.y - last.y) < 0.5)
        mark(last, at, at.dark);
      state.wheels[i] = at;
    }
    state.puff += dt * rear * 34;
    while (state.puff > 1) {
      state.puff--;
      const at = carPoint(
        car,
        (Math.random() < 0.5 ? 1 : -1) * (axles?.rear.x ?? track),
        axles?.rear.z ?? -axle,
      );
      const [vx, vz] = motion(car);
      smoke.add({
        x: at.x + random(-0.15, 0.15),
        y: car.y + 0.14,
        z: at.z + random(-0.15, 0.15),
        vx: vx * 0.22 + random(-0.5, 0.5),
        vy: random(0.3, 0.9),
        vz: vz * 0.22 + random(-0.5, 0.5),
        life: random(0.7, 1.5),
        size: 0.5,
        grow: 2.1,
        alpha: 0.26 * Math.min(1, rear),
        color: [0.5, 0.5, 0.51],
      });
    }
  }
  function engine(car: Car, dt: number) {
    const hurt = car.smoke ?? 0;
    if (hurt < 0.35) return;
    car.fume = (car.fume ?? 0) + dt * (3 + 11 * hurt);
    while (car.fume > 1) {
      car.fume--;
      const end = car.fumeEnd ?? 1;
      const at = carPoint(car, random(-0.4, 0.4), end * (1.45 - 0.3 * hurt));
      const [vx, vz] = motion(car);
      const grey = 0.5 - 0.42 * clamp((hurt - 0.4) / 0.6, 0, 1);
      smoke.add({
        x: at.x,
        y: car.y + 0.88,
        z: at.z,
        vx: vx * 0.5 + random(-0.2, 0.2) + 0.35,
        vy: random(0.9, 1.6),
        vz: vz * 0.5 + random(-0.2, 0.2),
        life: random(1.3, 2.6),
        size: 0.35,
        grow: 1.9,
        drag: 0.9,
        alpha: 0.2 + 0.25 * hurt,
        color: [grey, grey, grey * 1.02],
      });
    }
  }
  function update(
    dt: number,
    cars: Iterable<Car>,
    eye: { x: number; z: number },
  ) {
    for (const car of cars) {
      const d = Math.hypot(car.x - eye.x, car.z - eye.z);
      if (d > 90) continue;
      if (!car.soak) tyres(car, dt);
      engine(car, dt);
    }
    smoke.step(dt);
    pieces.step(dt);
  }
  // The pieces that come off in a crash fly on with part of the car's speed.
  const paint = new T.Color();
  function crash(
    car: Car,
    hit: Pick<Knock, "y" | "z" | "at" | "speed" | "along">,
    marks: boolean,
  ) {
    const [x, z, nx, nz] = hit.at;
    const [vx, vz] = motion(car);
    const y = car.y + hit.y;
    const floor = stepY(x, z, car.y) + 0.015;
    if (hit.along > 4 && Math.hypot(nx, nz) > 0.5)
      for (let i = 0; i < Math.min(14, 3 + hit.along * 0.5); i++)
        smoke.add({
          x,
          y: y + random(-0.15, 0.15),
          z,
          vx: vx * random(0.3, 0.8) + nx * random(0, 2.5),
          vy: random(0.5, 3),
          vz: vz * random(0.3, 0.8) + nz * random(0, 2.5),
          life: random(0.18, 0.5),
          size: 0.035,
          alpha: 1.6,
          fall: 9,
          drag: 0.6,
          spark: true,
          color: [3.2, 1.7, 0.6],
        });
    if (!marks || hit.speed < 3.5) return;
    paint.set(car.paint ?? 0x777777);
    const end = Math.abs(hit.z) > 1.4;
    const n = Math.min(26, Math.round(hit.speed * 1.4));
    for (let i = 0; i < n; i++) {
      const color =
        i % 4 === 0 ? paint : i % 4 === 1 ? plastic : end ? lamp : glass;
      pieces.add({
        x: x + random(-0.3, 0.3),
        y: y + random(-0.1, 0.35),
        z: z + random(-0.3, 0.3),
        vx: vx * random(0.2, 0.7) + nx * random(0, 3) + random(-1.6, 1.6),
        vy: random(0.8, 3.6),
        vz: vz * random(0.2, 0.7) + nz * random(0, 3) + random(-1.6, 1.6),
        floor,
        size: random(0.025, color === glass || color === lamp ? 0.06 : 0.13),
        life: random(7, 14),
        color: color.clone(),
      });
    }
    for (let i = 0; i < Math.min(7, hit.speed * 0.4); i++)
      smoke.add({
        x,
        y: y + random(-0.2, 0.2),
        z,
        vx: vx * 0.15 + random(-1.2, 1.2),
        vy: random(0.2, 0.9),
        vz: vz * 0.15 + random(-1.2, 1.2),
        life: random(0.6, 1.3),
        size: 0.4,
        grow: 1.5,
        alpha: 0.2,
        color: [0.4, 0.38, 0.35],
      });
  }
  // Drops thrown up from the water, and foam that stays on it.
  function spray({
    x,
    y,
    z,
    force,
    wide,
  }: {
    x: number;
    y: number;
    z: number;
    force: number;
    wide: number;
  }) {
    const n = Math.round((mobile ? 12 : 30) * force) + 2;
    for (let i = 0; i < n; i++) {
      const way = random(0, 6.283),
        out = random(0.2, 0.55) * wide;
      smoke.add({
        x: x + Math.cos(way) * out,
        y: y + 0.05,
        z: z + Math.sin(way) * out,
        vx: Math.cos(way) * random(0.4, 2.6) * (0.4 + force),
        vy: random(1.2, 3 + 4.5 * force),
        vz: Math.sin(way) * random(0.4, 2.6) * (0.4 + force),
        life: random(0.35, 0.6 + 0.5 * force),
        size: random(0.06, 0.12 + 0.3 * force),
        grow: 0.25 * wide * force,
        drag: 0.5,
        fall: 9.8,
        alpha: 0.5,
        color: [0.74, 0.8, 0.82],
      });
    }
  }
  return { update, crash, spray };
}
