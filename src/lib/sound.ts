/** Every sound is synthesised here, so there is nothing to download. */
let ctx: AudioContext | undefined;
let noise: AudioBuffer;

function burst(seconds: number, gain: number, filter: BiquadFilterType, frequency: number) {
  const source = ctx!.createBufferSource();
  const tone = new BiquadFilterNode(ctx!, { type: filter, frequency });
  const volume = new GainNode(ctx!, { gain });
  source.buffer = noise;
  volume.gain.exponentialRampToValueAtTime(0.001, ctx!.currentTime + seconds);
  source.connect(tone).connect(volume).connect(ctx!.destination);
  source.start(0, Math.random());
  source.stop(ctx!.currentTime + seconds);
}

function ping(frequency: number, seconds: number, gain: number) {
  const source = new OscillatorNode(ctx!, { frequency });
  const volume = new GainNode(ctx!, { gain });
  volume.gain.exponentialRampToValueAtTime(0.001, ctx!.currentTime + seconds);
  source.connect(volume).connect(ctx!.destination);
  source.start();
  source.stop(ctx!.currentTime + seconds);
}

/** Call with true only from a click or key press, or the browser keeps it silent. */
export function setSound(on: boolean) {
  if (!on) return void ctx?.suspend();
  if (!ctx) {
    ctx = new AudioContext();
    noise = new AudioBuffer({ length: ctx.sampleRate * 2, sampleRate: ctx.sampleRate });
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const room = new AudioBufferSourceNode(ctx, { buffer: noise, loop: true });
    room.connect(new BiquadFilterNode(ctx, { type: "lowpass", frequency: 220 })).connect(new GainNode(ctx, { gain: 0.06 })).connect(ctx.destination);
    room.start();
  }
  void ctx.resume();
}

export function play(name: "key" | "lamp" | "cup") {
  if (ctx?.state !== "running") return;
  if (name === "key") burst(0.04, 0.2, "bandpass", 2600);
  if (name === "lamp") {
    burst(0.03, 0.2, "highpass", 1500);
    ping(520, 0.12, 0.08);
  }
  if (name === "cup") {
    ping(2093, 0.5, 0.06);
    ping(3136, 0.3, 0.04);
  }
}
