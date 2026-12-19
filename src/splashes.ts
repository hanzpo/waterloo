import type { Car } from "./types.ts";
import * as T from "three";
import { waterAt } from "./water.ts";

// Rings on the water, and the spray that car-effects draws, around everything
// that moves in it.
interface Body {
  x: number;
  y: number;
  z: number;
  speed: number;
  wide: number;
}
interface Spray {
  x: number;
  y: number;
  z: number;
  force: number;
  wide: number;
}
const random = (a: number, b: number) => a + Math.random() * (b - a);

export function rings(scene: T.Object3D, count: number) {
  const geometry = new T.InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3),
  );
  geometry.setIndex([0, 2, 1, 0, 3, 2]);
  const at = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4),
    look = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2);
  at.setUsage(T.DynamicDrawUsage);
  look.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("at", at);
  geometry.setAttribute("look", look);
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      vertexShader: `
attribute vec4 at;
attribute vec2 look;
varying vec2 place;
varying vec2 fade;
void main(){
 place=position.xz; fade=look;
 gl_Position=projectionMatrix*viewMatrix*vec4(at.x+position.x*at.w,at.y,at.z+position.z*at.w,1.);
}`,
      fragmentShader: `
varying vec2 place;
varying vec2 fade;
void main(){
 float r=length(place);
 float wide=mix(.34,.09,fade.y);
 float ring=smoothstep(wide,0.,abs(r-.86+wide*.3))*step(r,1.);
 float inner=.35*smoothstep(wide,0.,abs(r-.52))*(1.-fade.y);
 float a=(ring+inner)*fade.x;
 if(a<.004)discard;
 gl_FragColor=vec4(vec3(.62,.7,.72),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
    }),
  );
  mesh.name = "Water rings";
  mesh.frustumCulled = false;
  mesh.userData.drawOnly = true;
  mesh.raycast = () => {};
  mesh.visible = false;
  scene.add(mesh);
  interface Ring {
    x: number;
    y: number;
    z: number;
    from: number;
    to: number;
    life: number;
    alpha: number;
    t: number;
  }
  const live: Ring[] = [];
  return {
    add(ring: Omit<Ring, "t">) {
      if (live.length >= count) live.shift();
      live.push({ ...ring, t: 0 });
    },
    step(dt: number) {
      if (!live.length) {
        mesh.visible = false;
        return;
      }
      let n = 0;
      for (const q of live) {
        q.t += dt;
        if (q.t >= q.life) continue;
        const k = q.t / q.life,
          grown = 1 - (1 - k) ** 2;
        live[n] = q;
        at.setXYZW(n, q.x, q.y + 0.012, q.z, q.from + (q.to - q.from) * grown);
        look.setXY(n, q.alpha * (1 - k) * Math.min(1, k * 10), k);
        n++;
      }
      live.length = n;
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      at.needsUpdate = look.needsUpdate = true;
    },
  };
}

export function splashes(
  scene: T.Object3D,
  mobile: boolean,
  spray: (at: Spray) => void,
  sound: (force: number, at: { x: number; z: number }) => void,
) {
  const ring = rings(scene, mobile ? 24 : 64);
  const states = new WeakMap<
    object,
    { depth: number; y: number; gap: number }
  >();
  function follow(key: object, body: Body, dt: number) {
    const water = waterAt(body.x, body.z, body.y);
    let state = states.get(key);
    const depth = water ? water.top - body.y : 0;
    if (!state) states.set(key, (state = { depth, y: body.y, gap: 0 }));
    const fall = dt ? Math.max(0, (state.y - body.y) / dt) : 0;
    const before = state.depth;
    state.depth = depth;
    state.y = body.y;
    if (!water || depth <= 0.03) return;
    const { x, z, wide, speed } = body,
      y = water.top;
    if (before <= 0.03 && depth < 4) {
      const force = Math.min(1, (fall * 0.12 + speed * 0.05) * wide);
      spray({ x, y, z, force, wide });
      sound(force, body);
      for (let i = 0; i < 1 + force * 3; i++)
        ring.add({
          x,
          y,
          z,
          from: wide * 0.3,
          to: wide * (1.6 + i * 0.9 + 2 * force),
          life: 1.1 + 0.5 * i,
          alpha: 0.5,
        });
      return;
    }
    // Past this depth nothing reaches the surface.
    if (depth > 2.2) return;
    state.gap -= dt * (0.5 + Math.min(speed, 8));
    if (state.gap > 0) return;
    state.gap = 0.9 * wide;
    ring.add({
      x: x + random(-0.1, 0.1),
      y,
      z: z + random(-0.1, 0.1),
      from: wide * 0.35,
      to: wide * (1.3 + 0.25 * Math.min(speed, 6)),
      life: 1.4,
      alpha: Math.min(0.5, 0.2 + 0.1 * speed),
    });
    if (speed > 2 * wide) {
      const force = Math.min(0.5, speed * 0.03 * wide);
      spray({ x, y, z, force, wide });
      sound(force * 0.4, body);
    }
  }
  const body: Body = { x: 0, y: 0, z: 0, speed: 0, wide: 1 };
  return {
    person(p: { x: number; y: number; z: number; speed: number }, dt: number) {
      body.x = p.x;
      body.y = p.y;
      body.z = p.z;
      body.speed = p.speed;
      body.wide = 0.8;
      follow(p, body, dt);
    },
    car(car: Car, dt: number) {
      body.x = car.x;
      body.y = car.y;
      body.z = car.z;
      body.speed = Math.hypot(car.velocity ?? 0, car.slide ?? 0);
      body.wide = 2.2;
      follow(car, body, dt);
    },
    step: ring.step,
  };
}
