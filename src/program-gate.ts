import type {
  BufferGeometry,
  Camera,
  DirectionalLight,
  Light,
  Material,
  Object3D,
  Scene,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import type { Drawn, Look, Program, Slot, State } from "./program-gate-keys.ts";
import { Group } from "three";
import { layout, pipelineKey, shapeOf, stateOf } from "./program-gate-keys.ts";

// What three.js keeps for a material, outside its public types.
interface Kept {
  programs?: Map<string, Program>;
  currentProgram?: Program;
}
// A draw that waits for its program: material, object, geometry and state.
type Waiting = [Look, Drawn, BufferGeometry, State];
type Queue = Map<WebGLRenderTarget | null, Map<string, Waiting>>;

// Two costs hide behind the first draw of a new look. WebGL must link the
// shader program, and Metal, Vulkan and D3D must then build a pipeline for
// that program, vertex layout, blend state and target. Either can take a
// tenth of a second on a cold driver cache. Worse, any WebGL call that
// returns a value waits for the GPU process to finish all of that work.
//
// So nothing new is drawn on the frame it first appears. Links run on the
// driver's threads after the frame. Status checks and the first uniform
// lookup run only at the start of a frame, and only once a fence shows the
// GPU process has caught up. Then a few new pipelines are allowed per
// frame. Only the game scene is gated. Its shadow passes run inside it.
export function programGate(
  renderer: WebGLRenderer,
  scene: Scene,
  lights: DirectionalLight[] = [],
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const parallel = renderer.extensions.has("KHR_parallel_shader_compile");
  let { properties } = renderer;
  const known = new WeakMap<Material, Set<number>>(),
    strikes = new WeakMap<Object3D, { frame: number; seen: Set<Material> }>(),
    verified = new WeakMap<Material, number>(),
    admitted = new WeakSet<Program>(),
    pending = new Set<Program>(),
    pipelines = new WeakMap<Program, Map<string, Set<number>>>(),
    surfaces = new WeakMap<WebGLRenderTarget, number>(),
    queued: Queue = new Map(),
    shadowQueue: Queue = new Map(),
    stale = new Set<DirectionalLight>(),
    owners = new Map<Camera, DirectionalLight>(
      lights.map((l) => [l.shadow.camera, l]),
    );
  const batch = new Group(),
    bare = new Group();
  let active = false,
    frame = 0,
    held = 0,
    fresh = 0,
    calm = true,
    paused = false,
    budget = 2,
    fence: WebGLSync | null = null,
    lastAdmit = 0,
    surfaceCount = 0,
    compiles: {
      materials: Set<Material>;
      done: (value?: Object3D | PromiseLike<Object3D>) => void;
    }[] = [];
  // Stand in for an object, without its children and whether or not it is shown.
  function enlist(o: Object3D) {
    const proxy: Drawn = Object.create(o);
    proxy.children = [];
    proxy.visible = true;
    batch.children.push(proxy);
    return proxy;
  }
  const raise = () => {
    fence ??= gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  };
  function mark(material: Material, object: Drawn, screen: boolean) {
    let shapes = known.get(material);
    if (!shapes) known.set(material, (shapes = new Set()));
    shapes.add(shapeOf(object, screen, object.geometry, material));
  }
  function hold(camera: Camera) {
    held++;
    const light = owners.get(camera);
    if (light && !light.shadow.autoUpdate) stale.add(light);
    return true;
  }
  // A material rebuilt on every frame would never get a turn. An object
  // normally brings a few: its own, its shadow variants, a detail swap.
  // Past eight new ones within a second, draw it the old way.
  function churning(object: Object3D, material: Material) {
    const s = strikes.get(object);
    if (!s || frame - s.frame > 60) {
      strikes.set(object, { frame, seen: new Set([material]) });
      return false;
    }
    s.seen.add(material);
    return s.seen.size > 8;
  }
  // Sync status is cached between tasks, so this never waits.
  function settle() {
    if (!fence) return true;
    if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED)
      return false;
    gl.deleteSync(fence);
    fence = null;
    return true;
  }
  function ready(material: Material) {
    const programs = (properties.get(material) as Kept).programs;
    if (!programs) return true;
    if (verified.get(material) === programs.size) return true;
    let ok = true;
    for (const program of programs.values())
      if (!admitted.has(program)) {
        pending.add(program);
        ok = false;
      }
    if (ok) verified.set(material, programs.size);
    return ok;
  }
  function admit() {
    lastAdmit = performance.now();
    // Without parallel compilation the first lookup is the whole link.
    let links = parallel ? Infinity : 2;
    for (const program of pending)
      if (links-- > 0 && program.isReady()) {
        program.getUniforms();
        program.getAttributes();
        admitted.add(program);
        pending.delete(program);
      }
    if (compiles.length)
      compiles = compiles.filter(({ materials, done }) => {
        for (const m of materials) if (!ready(m)) return true;
        done();
        return false;
      });
  }
  function surfaceId(surface: WebGLRenderTarget | null) {
    if (surface === null) return 0;
    let id = surfaces.get(surface);
    if (id === undefined) surfaces.set(surface, (id = ++surfaceCount));
    return id;
  }
  let bound: WebGLRenderTarget | null, boundId: number;
  function currentSurface() {
    const surface = renderer.getRenderTarget();
    if (surface !== bound) {
      bound = surface;
      boundId = surfaceId(surface);
    }
    return boundId;
  }
  // The blend states and targets that a program drew this vertex layout with.
  function drawnWith(program: Program, geometry: BufferGeometry, o: Drawn) {
    let byLayout = pipelines.get(program);
    if (!byLayout) pipelines.set(program, (byLayout = new Map()));
    const sig = layout(geometry, o);
    let seen = byLayout.get(sig);
    if (!seen) byLayout.set(sig, (seen = new Set()));
    return seen;
  }
  // The pipeline is new unless this program already drew this vertex
  // layout with this blend state into this target.
  function unseen(
    program: Program,
    geometry: BufferGeometry,
    material: Material,
    object: Drawn,
    surface: WebGLRenderTarget | null,
  ) {
    const seen = drawnWith(program, geometry, object);
    const key = pipelineKey(surfaceId(surface), material);
    if (seen.has(key)) return false;
    if (!calm || fresh >= budget) return true;
    fresh++;
    seen.add(key);
    return false;
  }
  function blocked(
    camera: Camera,
    target: Scene | null,
    geometry: BufferGeometry,
    material: Look,
    object: Drawn,
  ) {
    const surface = renderer.getRenderTarget();
    if (parallel) {
      const shape = shapeOf(object, surface === null, geometry, material);
      if (!known.get(material)?.has(shape)) {
        if (churning(object, material)) return false;
        const pass = target === null ? shadowQueue : queued;
        let list = pass.get(surface);
        if (!list) pass.set(surface, (list = new Map()));
        const key = material.id + "/" + shape;
        if (!list.has(key))
          list.set(key, [material, object, geometry, stateOf(material)]);
        return hold(camera);
      }
    }
    const program = (properties.get(material) as Kept).currentProgram;
    if (!program) {
      if (parallel) return false;
      if (!calm || fresh >= budget) return hold(camera);
      fresh++;
      return false;
    }
    if (!ready(material)) return hold(camera);
    return unseen(program, geometry, material, object, surface) && hold(camera);
  }
  // An object that drew last time with the same state needs no checks. The
  // answer also must not depend on which object used the material before it.
  function cleared(
    slot: Slot,
    surface: number,
    geometry: BufferGeometry,
    material: Look,
    object: Drawn,
  ) {
    const e = object[slot];
    return (
      e !== undefined &&
      e.material === material &&
      e.geometry === geometry &&
      e.surface === surface &&
      e.version === material.version &&
      e.side === material.side &&
      e.map === material.map &&
      e.alphaMap === material.alphaMap &&
      e.alphaTest === material.alphaTest &&
      e.colour === object.instanceColor
    );
  }
  function clear(
    slot: Slot,
    surface: number,
    geometry: BufferGeometry,
    material: Look,
    object: Drawn,
  ) {
    const { currentProgram } = properties.get(material) as Kept;
    if (!currentProgram) return;
    drawnWith(currentProgram, geometry, object).add(
      pipelineKey(surface, material),
    );
    if (!ready(material) && !admitted.has(currentProgram)) return;
    const e = (object[slot] ??= {});
    e.material = material;
    e.geometry = geometry;
    e.surface = surface;
    e.version = material.version;
    e.side = material.side;
    e.map = material.map;
    e.alphaMap = material.alphaMap;
    e.alphaTest = material.alphaTest;
    e.colour = object.instanceColor;
    e.program = currentProgram;
  }
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (
    camera,
    target,
    geometry,
    material,
    object,
    group,
  ) {
    if (!active || object.userData.query)
      return draw.call(this, camera, target, geometry, material, object, group);
    const slot = target === null ? "_shadowDraw" : "_sceneDraw",
      surface = currentSurface(),
      known = cleared(slot, surface, geometry, material, object as Drawn);
    if (!known && blocked(camera, target, geometry, material, object as Drawn))
      return;
    draw.call(this, camera, target, geometry, material, object, group);
    if (!known) clear(slot, surface, geometry, material, object as Drawn);
    else if (
      (object as Drawn)[slot]!.program !==
      (properties.get(material) as Kept).currentProgram
    )
      (object as Drawn)[slot]!.material = null;
  };
  const compile = renderer.compile;
  renderer.compile = function (root, camera, targetScene = null) {
    const materials = compile.call(this, root, camera, targetScene);
    if ((targetScene ?? root) === scene) {
      const screen = renderer.getRenderTarget() === null;
      root.traverse((o) => {
        const m = o.material;
        if (!m) return;
        if (Array.isArray(m)) for (const each of m) mark(each, o, screen);
        else mark(m, o, screen);
      });
    }
    return materials;
  };
  // The stock version polls every 10 ms with calls that wait for the GPU.
  // It also hands the GPU process every new shader at once, and any upload
  // or query then waits behind the whole batch. Take the objects now, while
  // the caller has them shown, and compile a few new programs at a time,
  // each step once the GPU process has caught up.
  renderer.compileAsync = function (root, camera, targetScene = null) {
    const scope = targetScene ?? root,
      surface = renderer.getRenderTarget(),
      screen = surface === null,
      objects: Object3D[] = [],
      materials = new Set<Material>();
    root.traverseVisible((o) => (o as Drawn).material && objects.push(o));
    let next = 0;
    return new Promise((done) => {
      const step = () => {
        if (next >= objects.length) {
          compiles.push({ materials, done } as {
            materials: Set<Material>;
            done: (
              value?: Object3D | PromiseLike<Object3D> | undefined,
            ) => void;
          });
          return;
        }
        if (!settle()) return void setTimeout(step, 20);
        const previous = renderer.getRenderTarget(),
          programs = renderer.info.programs!.length,
          start = performance.now();
        renderer.setRenderTarget(surface);
        while (
          next < objects.length &&
          renderer.info.programs!.length - programs < 8 &&
          performance.now() - start < 6
        ) {
          for (const o of objects.slice(next, (next += 32))) enlist(o);
          for (const m of compile.call(renderer, batch, camera, scope as Scene))
            materials.add(m);
          if (scope === scene)
            for (const o of batch.children)
              for (const m of [(o as Drawn).material].flat())
                mark(m, o as Drawn, screen);
          batch.children.length = 0;
        }
        renderer.setRenderTarget(previous);
        raise();
        setTimeout(step, 20);
      };
      step();
    });
  };
  // A lost context takes its fences and programs with it. Forget them, or the
  // gate waits for them for ever.
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    ({ properties } = renderer);
    fence = null;
    pending.clear();
    for (const { done } of compiles.splice(0)) done();
  });
  // Keep admitting while the game scene is not drawn, as on the start screen.
  setInterval(() => {
    if ((pending.size || compiles.length) && performance.now() - lastAdmit > 60)
      if (settle()) admit();
  }, 50);
  function build(queue: Queue, target: Object3D, camera: Camera) {
    if (!queue.size) return;
    const previous = renderer.getRenderTarget();
    for (const [surface, list] of queue) {
      renderer.setRenderTarget(surface);
      // A material appears once per round, with the state it was drawn in.
      let rest = [...list.values()];
      while (rest.length) {
        const later: Waiting[] = [],
          used = new Set<Material>(),
          restore: [Look, State][] = [];
        for (const entry of rest) {
          const [material, object, geometry, state] = entry;
          if (used.has(material)) {
            later.push(entry);
            continue;
          }
          used.add(material);
          restore.push([material, stateOf(material)]);
          Object.assign(material, state);
          const proxy = enlist(object);
          proxy.material = material;
          proxy.geometry = geometry;
        }
        compile.call(renderer, batch, camera, target as Scene);
        for (const proxy of batch.children)
          mark(
            (proxy as Drawn).material as Material,
            proxy as Drawn,
            surface === null,
          );
        batch.children.length = 0;
        for (const [material, state] of restore) Object.assign(material, state);
        rest = later;
      }
    }
    renderer.setRenderTarget(previous);
    queue.clear();
  }
  function flush(camera: Camera) {
    for (const light of stale) light.shadow.needsUpdate = true;
    stale.clear();
    if (paused) return;
    build(queued, scene, camera);
    // Shadow casters draw without the scene, so without its fog and sky.
    // Compile them in a bare group that holds only the scene's lights.
    if (shadowQueue.size) {
      bare.children.length = 0;
      scene.traverseVisible((o) => {
        if (!(o as Light).isLight) return;
        const light: typeof o = Object.create(o);
        light.children = [];
        bare.children.push(light);
      });
      build(shadowQueue, bare, camera);
    }
    raise();
  }
  const render = renderer.render;
  renderer.render = function (target, camera) {
    if (target !== scene) return render.call(this, target, camera);
    frame++;
    held = fresh = 0;
    calm = settle();
    if (calm && (pending.size || compiles.length)) admit();
    active = true;
    try {
      render.call(this, target, camera);
    } finally {
      active = false;
    }
    flush(camera);
  };
  return {
    // Keep held draws queued without compiling them, so another view's
    // first shaders are not stuck behind the whole campus.
    set paused(value: boolean) {
      paused = value;
    },
    // The hidden first frames can spend more time on new pipelines.
    set warming(value: boolean) {
      budget = value && parallel ? 12 : 2;
    },
    get held() {
      return held;
    },
    // A second target of the same format needs no new pipelines.
    twin(surface: WebGLRenderTarget, other: WebGLRenderTarget) {
      surfaces.set(other, surfaceId(surface));
    },
  };
}
