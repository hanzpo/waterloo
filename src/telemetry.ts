const session = Math.random().toString(36).slice(2, 10);
const round = (x) => Math.round(x);

function gpuName(gl) {
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
}

function script(s) {
  return {
    ms: round(s.duration),
    fn: s.sourceFunctionName || "",
    file: (s.sourceURL || "").split("/").pop().split("?")[0],
    at: s.sourceCharPosition,
    by: s.invoker || "",
    kind: s.invokerType || "",
  };
}

export function hitches(renderer, context, { limit = 400, cap = 40 } = {}) {
  const gl = renderer.getContext();
  const gpu = gpuName(gl);
  const frames = [];
  const marks = [];
  let start = 0,
    last = 0,
    previous = 0,
    programs = 0,
    lastSent = 0,
    away = false,
    loaded = false;
  const budget = { error: 12, other: cap };
  const alive = "alive:";
  let worst = 0,
    lastFrame = 0;
  function post(event) {
    const kind = /error|rejection/.test(event.type) ? "error" : "other";
    if (budget[kind] <= 0) return;
    budget[kind]--;
    const body = JSON.stringify({
      session,
      gpu,
      mobile: matchMedia("(any-pointer: coarse)").matches,
      screen: [innerWidth, innerHeight, devicePixelRatio],
      ...event,
    });
    if (!navigator.sendBeacon?.("/telemetry", body))
      fetch("/telemetry", { method: "POST", body, keepalive: true }).catch(
        () => {},
      );
  }
  if (PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame"))
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.duration < limit) continue;
        frames.push({
          start: e.startTime,
          end: e.startTime + e.duration,
          ms: round(e.duration),
          render: round(
            e.renderStart ? e.startTime + e.duration - e.renderStart : 0,
          ),
          style: round(
            e.styleAndLayoutStart
              ? e.startTime + e.duration - e.styleAndLayoutStart
              : 0,
          ),
          blocking: round(e.blockingDuration ?? 0),
          scripts: [...e.scripts]
            .sort((a, b) => b.duration - a.duration)
            .slice(0, 4)
            .map(script),
        });
        if (frames.length > 8) frames.shift();
      }
    }).observe({ type: "long-animation-frame" });
  for (let i = localStorage.length; i--; ) {
    const key = localStorage.key(i);
    if (!key?.startsWith(alive)) continue;
    let note;
    try {
      note = JSON.parse(localStorage.getItem(key));
    } catch {}
    if (note && Date.now() - note.time < 15000 && !note.hidden) continue;
    localStorage.removeItem(key);
    if (note && !note.hidden && Date.now() - note.time < 864e5)
      post({ type: "crash", ago: round((Date.now() - note.time) / 1000), ...note });
  }
  function beat() {
    if (!loaded) return;
    const { memory, render } = renderer.info;
    const now = performance.now();
    try {
      localStorage.setItem(
        alive + session,
        JSON.stringify({
          session,
          gpu,
          screen: [innerWidth, innerHeight, devicePixelRatio],
          time: Date.now(),
          hidden: document.hidden,
          uptime: round(now / 1000),
          idle: lastFrame ? round(now - lastFrame) : 0,
          worst: round(worst),
          geometries: memory.geometries,
          textures: memory.textures,
          programs: renderer.info.programs?.length ?? 0,
          calls: render.calls,
          triangles: render.triangles,
          heap: round((performance.memory?.usedJSHeapSize ?? 0) / 1e6),
          total: round((performance.memory?.totalJSHeapSize ?? 0) / 1e6),
          ...context(),
        }),
      );
    } catch {}
    worst = 0;
  }
  setInterval(beat, 2000);
  document.addEventListener("visibilitychange", beat);
  addEventListener("pagehide", () => localStorage.removeItem(alive + session));
  addEventListener("pageshow", (e) => e.persisted && beat());
  renderer.domElement.addEventListener("webglcontextlost", () =>
    post({ type: "context-lost", ...context() }),
  );
  renderer.domElement.addEventListener("webglcontextrestored", () =>
    post({ type: "context-restored", ...context() }),
  );
  const leave = () => (away = true);
  addEventListener("blur", leave);
  addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", leave);
  const seen = new Map();
  function failure(type, message, error, where = {}) {
    const key = type + message + where.line + ":" + where.column;
    const now = performance.now();
    const known = seen.get(key);
    if (known) {
      known.count++;
      known.last = now;
      return;
    }
    seen.set(key, { count: 1, first: now, last: now, reported: 1 });
    post({
      type,
      message: message.slice(0, 300),
      ...where,
      stack: String(error?.stack ?? "").slice(0, 1500),
      uptime: round(now / 1000),
      ...context(),
    });
  }
  setInterval(() => {
    for (const [key, entry] of seen) {
      if (entry.count === entry.reported) continue;
      post({
        type: "error-repeat",
        key: key.slice(0, 300),
        count: entry.count - entry.reported,
        total: entry.count,
        span: round(entry.last - entry.first),
        uptime: round(performance.now() / 1000),
        ...context(),
      });
      entry.reported = entry.count;
    }
  }, 5000);
  addEventListener("error", (e) =>
    failure("error", String(e.message), e.error, {
      file: String(e.filename).split("/").pop().split("?")[0],
      line: e.lineno,
      column: e.colno,
    }),
  );
  addEventListener("unhandledrejection", (e) =>
    failure("rejection", String(e.reason?.message ?? e.reason), e.reason),
  );
  return {
    pause() {
      last = 0;
      previous = 0;
    },
    begin(now) {
      if (!loaded) {
        loaded = true;
        post({ type: "start", ...context() });
      }
      if (away) {
        away = false;
        last = 0;
        previous = 0;
      }
      const gap = last ? now - last : 0;
      last = now;
      start = performance.now();
      marks.length = 0;
      programs = renderer.info.programs?.length ?? 0;
      return gap;
    },
    lap(name) {
      marks.push([name, performance.now()]);
    },
    end(gap) {
      const done = performance.now();
      const work = done - start;
      lastFrame = done;
      worst = Math.max(worst, work, gap);
      const before = previous;
      previous = work;
      if (work < limit && gap - before < limit) return;
      if (done - lastSent < 3000) return;
      lastSent = done;
      const phases = {};
      let from = start;
      for (const [name, at] of marks) {
        phases[name] = round(at - from);
        from = at;
      }
      const { memory, render } = renderer.info;
      const event = {
        type: work >= limit ? "slow-frame" : "stall",
        frame: round(work),
        gap: round(gap),
        outside: round(gap - before),
        phases,
        programs: renderer.info.programs?.length ?? 0,
        newPrograms: (renderer.info.programs?.length ?? 0) - programs,
        geometries: memory.geometries,
        textures: memory.textures,
        calls: render.calls,
        triangles: render.triangles,
        heap: round((performance.memory?.usedJSHeapSize ?? 0) / 1e6),
        uptime: round(performance.now() / 1000),
        focused: document.hasFocus(),
        ...context(),
      };
      const since = start - gap;
      setTimeout(() => {
        event.frames = frames.filter((f) => f.end >= since && f.start <= done);
        post(event);
      }, 1500);
    },
  };
}
