import { unpackBuilding } from "./campus-packets.ts";

export function campusDecoder(fallback: any) {
  let worker: Worker | null,
    serial = 0,
    disabled = false;
  const pending = new Map<
    number,
    { resolve: (value: any) => void; reject: (reason?: any) => void }
  >();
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
      worker.onmessage = ({ data: { id, surfaces, error } }: { data: any }) => {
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
  return (origin: number[]) => ({
    async loadAsync(path: string | URL) {
      if (!disabled && !worker) start();
      if (!worker) return fallback.loadAsync(path);
      const id = ++serial;
      try {
        const surfaces = await new Promise((resolve, reject) => {
          pending.set(id, { resolve, reject });
          worker!.postMessage({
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
