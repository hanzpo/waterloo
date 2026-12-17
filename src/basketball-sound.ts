export function basketballSound(audio: AudioContext) {
  const noise = audio.createBuffer(
    1,
    Math.ceil(audio.sampleRate * 0.35),
    audio.sampleRate,
  );
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function play(type: string, speed = 4) {
    const now = audio.currentTime;
    function strike(
      hz: number,
      level: number,
      length: number,
      delay = 0,
      noiseOnly = false,
    ) {
      const begin = now + delay;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.exponentialRampToValueAtTime(level, begin + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, begin + length);
      gain.connect(audio.destination);
      let source: AudioBufferSourceNode | OscillatorNode;
      if (noiseOnly) {
        source = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = hz;
        source.buffer = noise;
        source.connect(filter);
        filter.connect(gain);
      } else {
        source = audio.createOscillator();
        source.frequency.setValueAtTime(hz, begin);
        source.frequency.exponentialRampToValueAtTime(
          hz * 0.79,
          begin + length,
        );
        source.connect(gain);
      }
      source.start(begin);
      source.stop(begin + length);
    }
    if (type === "net") {
      strike(4000, 0.21, 0.28, 0, true);
      strike(2400, 0.12, 0.21, 0.085, true);
    } else if (type === "rim" || type === "glass") {
      strike(265, 0.112, 0.19);
      strike(type === "rim" ? 1352 : 712, 0.045, 0.26);
      strike(770, 0.11, 0.114, 0, true);
    } else if (type === "floor") {
      const impact = Math.max(0.18, Math.min(1.4, speed / 4.6));
      const pitch = 0.85 + 0.15 * impact;
      strike(136 * pitch, 0.215 * impact, 0.108 + 0.072 * impact);
      strike(187 * pitch, 0.045 * impact, 0.21, 0.015);
      strike(820 * pitch, 0.155 * impact ** 2, 0.096, 0, true);
      strike(405, 0.039 * impact, 0.12, 0.067, true);
    } else if (type === "catch") {
      strike(178, 0.105, 0.124);
      strike(917, 0.14, 0.105, 0, true);
    }
  }
  return play;
}
