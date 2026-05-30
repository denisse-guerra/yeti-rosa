const BLIP_BASE_HZ = 1110;
const BLIP_PITCH_STEP = 17;

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
  }
  return audioCtx;
}

export async function ensureAudio() {
  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    await ctx.resume();
  }
  return ctx;
}

/** Prime the audio graph so the first typewriter blip has no startup lag. */
export async function warmAudio() {
  try {
    const ctx = await ensureAudio();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.frequency.value = 440;
    osc.connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.01);
  } catch {
    /* audio unavailable */
  }
}

export function playTypeBlip(char: string) {
  try {
    const ctx = getAudioContext();
    const t = ctx.currentTime;
    const code = char.charCodeAt(0);
    const pitch = BLIP_BASE_HZ + (code % 13) * BLIP_PITCH_STEP;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.94, t + 0.028);

    filter.type = "lowpass";
    filter.frequency.value = 3200;
    filter.Q.value = 0.5;

    const vol = char === " " ? 0.035 : 0.1;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.04);
  } catch {
    /* audio unavailable */
  }
}
