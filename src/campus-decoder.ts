import { unpackBuilding } from "./campus-packets.ts";

export function campusDecoder(fallback) {
  let worker,
    serial = 0,
    disabled = false;
  const pending = new Map();
  function stop() {
    worker?.terminate();
    worker = null;
    disabled = true;
    for (const { reject } of pending.values())
      reject(new Error("Campus worker unavailable"));
    pending.clear();
  }
  function start() {
    try {
      worker = new Worker(new URL("./campus-worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onerror = worker.onmessageerror = stop;
      worker.onmessage = ({ data: { id, surfaces, error } }) => {
        const job = pending.get(id);
        if (!job) return;
        pending.delete(id);
        if (error) job.reject(new Error(error));
        else job.resolve(surfaces);
      };
    } catch {
      stop();
    }
  }
  return (origin) => ({
    async loadAsync(path) {
      if (!disabled && !worker) start();
      if (!worker) return fallback.loadAsync(path);
      const id = ++serial;
      try {
        const surfaces = await new Promise((resolve, reject) => {
          pending.set(id, { resolve, reject });
          worker.postMessage({
            id,
            url: new URL(path, location.href).href,
            origin,
          });
        });
        return unpackBuilding(surfaces);
      } catch (e) {
        pending.delete(id);
        console.warn("Using local building decoder for " + path, e);
        return fallback.loadAsync(path);
      }
    },
  });
}
