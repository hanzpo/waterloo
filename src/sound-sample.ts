import { asset } from "./asset.ts";

export async function sample(
  audio: BaseAudioContext,
  name: string,
  play: (buffer: AudioBuffer) => void,
) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(asset("/sounds/" + name));
      if (!response.ok) throw Error(name);
      play(await audio.decodeAudioData(await response.arrayBuffer()));
      return;
    } catch {
      if (attempt) console.warn("Could not load " + name);
      else await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}
