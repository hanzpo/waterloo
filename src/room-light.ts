async function field(url: string, texelCount: number) {
  const r = await fetch(url);
  if (!r.ok) throw Error("missing volume " + url);
  const data = new Uint8Array(
    await new Response(
      r.body!.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer(),
  );
  if (data.byteLength !== 2 * texelCount) throw Error("invalid lighting data");
  // Each texel of the file holds the root of a quarter of the energy, and how
  // warm it is. The renderer takes the root of a quarter of each colour.
  const [red, green, blue] = [0.37, 0.061, -0.28].map((tint) =>
    Float32Array.from({ length: 256 }, (_, i) =>
      Math.sqrt(1 + tint * (i / 255 - 0.25) * 1.3333),
    ),
  );
  const texels = new Uint8Array(data.length * 2);
  for (let i = 0; i < texelCount; i++) {
    const energy = data[i * 2],
      warmth = data[i * 2 + 1];
    texels[i * 4] = Math.min(255, energy * red[warmth]);
    texels[i * 4 + 1] = Math.min(255, energy * green[warmth]);
    texels[i * 4 + 2] = Math.min(255, energy * blue[warmth]);
    texels[i * 4 + 3] = 255;
  }
  return texels;
}

export type RoomLightJob = { id: number; url: string; texelCount: number };
export type RoomLight = { id: number; texels?: Uint8Array; error?: string };

const port = self as unknown as {
  onmessage: (e: MessageEvent<RoomLightJob>) => void;
  postMessage(message: RoomLight, transfer?: Transferable[]): void;
};
port.onmessage = async ({ data: { id, url, texelCount } }) => {
  try {
    const texels = await field(url, texelCount);
    port.postMessage({ id, texels }, [texels.buffer]);
  } catch (e) {
    port.postMessage({ id, error: String(e) });
  }
};
