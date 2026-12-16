import type { Group } from "three";
import type { Surface } from "./campus-packets.ts";
import { unpackBuilding } from "./campus-packets.ts";

interface Reply {
  id: number;
  surfaces?: Surface[];
  error?: string;
}

export function campusDecoder(fallback: {
  loadAsync: (path: string) => Promise<{ scene: Group }>;
}) {
  let worker: Worker | null,
    serial = 0,
    disabled = false;
  const pending = new Map<
    number,
    { resolve: (surfaces: Surface[]) => void; reject: (reason?: Error) => void }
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
      worker.onmessage = ({
        data: { id, surfaces, error },
      }: MessageEvent<Reply>) => {
        const job = pending.get(id);
        if (!job) return;
        pending.delete(id);
        if (error) job.reject(new Error(error));
        else job.resolve(surfaces!);
      };
    } catch {
      stop();
    }
  }
  return (origin: number[]) => ({
    async loadAsync(path: string) {
      if (!disabled && !worker) start();
      if (!worker) return fallback.loadAsync(path);
      const id = ++serial;
      try {
        const surfaces = await new Promise<Surface[]>((resolve, reject) => {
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
