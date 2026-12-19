import { network } from "./gps-route.ts";
import type { Ask, NetworkFile } from "./gps-route.ts";

let net: Promise<ReturnType<typeof network>> | undefined;

self.onmessage = async ({
  data: { id, url, ask },
}: MessageEvent<{ id: number; url: string; ask: Ask }>) => {
  try {
    net ??= fetch(url)
      .then((r): Promise<NetworkFile> => r.json())
      .then(network);
    self.postMessage({ id, route: (await net).find(ask) });
  } catch {
    net = undefined;
    self.postMessage({ id, route: null });
  }
};
