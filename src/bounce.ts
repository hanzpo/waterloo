import { asset } from "./asset.ts";
import * as T from "three";
import { volumes } from "./light-zones.ts";

// A local irradiance field covers the architecture and moving characters.
// It is streamed on approach. At most two filtered texture lookups, independent of the
// number of fixtures. Direct light and character shadows are still dynamic.
async function field(name: string, { size }: { size: number[] }) {
  const r = await fetch(asset("/art/" + name + ".volume"));
  if (!r.ok) throw Error("missing volume " + name);
  const data = new Uint8Array(
    await new Response(
      r.body!.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer(),
  );
  if (data.byteLength !== 2 * size[0] * size[1] * size[2])
    throw Error("invalid lighting data");
  const grid = new T.Data3DTexture(data, ...size);
  grid.format = T.RGFormat;
  grid.minFilter = grid.magFilter = T.LinearFilter;
  grid.unpackAlignment = 1;
  grid.needsUpdate = true;
  return grid;
}
// Keep both sides of a crossing resident. Blend at the *fragment* position,
// including the view down the bridge ahead of the player.
const declarations = `
  uniform highp sampler3D roomA, roomB;
  uniform vec3 minA,sizeA,minB,sizeB;
  uniform float weightA,weightB,bounceGain;
  vec4 sampleRoom(highp sampler3D grid, vec3 origin, vec3 extent, float weight, vec3 point, vec3 dir) {
    if(weight<=0.)return vec4(0.);
    vec3 offset=point-origin;
    vec3 border=min(offset,extent-offset);
    float edge=min(min(border.x,border.y),border.z);
    if(edge<=0.)return vec4(0.);
    vec2 probe=texture(grid,(offset+.291*dir)/extent).rg;
    float energy=probe.r*probe.r*4.;
    float warmth=(probe.g-.25)*1.33333;
    return vec4(energy*(vec3(1.)+vec3(.37,.061,-.28)*warmth),weight*smoothstep(0.,1.5,edge));
  }
`;
const shading = `
 #include <lights_fragment_end>
 if(weightA+weightB>0.001){
   vec3 worldPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 dir=(vec4(normal,0.)*viewMatrix).xyz;
   vec4 a=sampleRoom(roomA,minA,sizeA,weightA,worldPoint,dir);
   vec4 b=sampleRoom(roomB,minB,sizeB,weightB,worldPoint,dir);
   vec3 light=(a.rgb*a.a+b.rgb*b.a)/max(a.a+b.a,.00001);
   float blend=1.-(1.-a.a)*(1.-b.a);
   reflectedLight.indirectDiffuse*=mix(vec3(1.),light*bounceGain,blend);
   reflectedLight.indirectSpecular*=mix(1.,min(1.14,light.g)*bounceGain,blend);
 }
`;
export function bounce(scene: T.Scene) {
  const uniforms: Record<string, T.IUniform> = { bounceGain: { value: 1 } };
  const slots = ["A", "B"].map((id) => {
    const grid = { value: null as T.Texture | null },
      lo = { value: new T.Vector3() },
      size = { value: new T.Vector3() },
      weight = { value: 0 };
    uniforms["room" + id] = grid;
    uniforms["min" + id] = lo;
    uniforms["size" + id] = size;
    uniforms["weight" + id] = weight;
    return { grid, lo, size, weight, zone: null as Zone | null, fade: 0 };
  });
  const registered = new WeakSet<T.MeshStandardMaterial>();
  const register = (root: T.Object3D) =>
    root.traverse((o) => {
      const m = o.material;
      if (!m?.isMeshStandardMaterial || registered.has(m) || o.userData.tree)
        return;
      registered.add(m);
      const previous = m.onBeforeCompile;
      const key = m.customProgramCacheKey();
      m.customProgramCacheKey = () => key + "-bounce";
      m.onBeforeCompile = function (shader, renderer) {
        previous.call(this, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader =
          declarations +
          shader.fragmentShader.replace(
            "#include <lights_fragment_end>",
            shading,
          );
      };
    });
  register(scene);
  const zones = Object.entries(volumes).map(([name, bounds]) => ({
    name,
    bounds,
    d: 0,
    retry: 0,
  }));
  type Zone = (typeof zones)[number];
  function load(
    slot: {
      grid: { value: T.Texture | null };
      lo: { value: T.Vector3 };
      size: { value: T.Vector3 };
      weight: { value: number };
      zone: Zone | null;
      fade: number;
    },
    zone: Zone,
  ) {
    slot.zone = zone;
    field(zone.name, zone.bounds)
      .then((grid) => {
        if (slot.zone !== zone) {
          grid.dispose();
          return;
        }
        slot.lo.value.fromArray(zone.bounds.lo);
        slot.size.value.fromArray(zone.bounds.hi).sub(slot.lo.value);
        slot.grid.value = grid;
      })
      .catch((e: number) => {
        if (slot.zone === zone) slot.zone = null;
        zone.retry = performance.now() + 30000;
        console.warn("Using ambient light in " + zone.name, e);
      });
  }
  const update = (
    p: { x: number; y: number; z: number },
    inside: unknown,
    dt: number,
  ) => {
    uniforms.bounceGain.value = 1 / Math.max(0.05, scene.environmentIntensity);
    if (!window.DecompressionStream) return;
    let closest: {
        name: string;
        bounds: { lo: number[]; hi: number[]; size: number[]; datum?: number };
        d: number;
        retry: number;
      } | null = null,
      second: {
        name: string;
        bounds: { lo: number[]; hi: number[]; size: number[]; datum?: number };
        d: number;
        retry: number;
      } | null = null;
    const now = performance.now();
    for (const zone of zones) {
      const { lo, hi } = zone.bounds;
      const d = Math.max(lo[0] - p.x, p.x - hi[0], lo[2] - p.z, p.z - hi[2]);
      if (d > 39 || zone.retry > now) continue;
      // Hysteresis avoids swapping the second slot every time the camera
      // crosses a boundary in a courtyard shared by three buildings.
      zone.d = d - (slots.some((s) => s.zone === zone) ? 2.7 : 0);
      if (!closest || zone.d < closest.d) {
        second = closest;
        closest = zone;
      } else if (!second || zone.d < second.d) second = zone;
    }
    for (const s of slots) {
      const used = s.zone && (s.zone === closest || s.zone === second);
      s.fade =
        used && s.grid.value
          ? Math.min(1, s.fade + dt * 3.3)
          : Math.max(0, s.fade - dt * 3.85);
      s.weight.value = inside ? 0 : s.fade;
      if (!used && s.zone && !s.fade) {
        s.grid.value?.dispose();
        s.grid.value = null;
        s.zone = null;
      }
    }
    for (const zone of [closest, second]) {
      if (!zone || slots.some((s) => s.zone === zone)) continue;
      const empty = slots.find((s) => !s.zone);
      if (empty) load(empty, zone);
    }
  };
  update.register = register;
  return update;
}
