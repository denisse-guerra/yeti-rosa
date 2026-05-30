import { ensureAudio } from "@/lib/type-blip";

import { assetUrl } from "@/lib/assets";

const REVEAL_CLIP_SRC = assetUrl("Recording 2026-05-29 145823.mp4");
const DRUMROLL_DURATION_S = 2.2;

let revealAudio: HTMLAudioElement | null = null;

function getRevealAudio() {
  if (!revealAudio) {
    revealAudio = new Audio(REVEAL_CLIP_SRC);
    revealAudio.preload = "auto";
    revealAudio.load();
  }
  return revealAudio;
}

export function preloadRevealClip() {
  getRevealAudio();
}

function playSnareHit(
  ctx: AudioContext,
  time: number,
  volume: number
) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.12));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = "highpass";
  noiseFilter.frequency.value = 900;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume * 0.85, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(90, time + 0.06);

  const toneGain = ctx.createGain();
  toneGain.gain.setValueAtTime(volume * 0.35, time);
  toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  osc.connect(toneGain);
  toneGain.connect(ctx.destination);

  noise.start(time);
  noise.stop(time + 0.12);
  osc.start(time);
  osc.stop(time + 0.1);
}

export function playDrumroll(durationS = DRUMROLL_DURATION_S): Promise<void> {
  return new Promise((resolve) => {
    void ensureAudio().then((ctx) => {
      const start = ctx.currentTime;
      const end = start + durationS;
      let t = start;
      let gap = 0.2;

      while (t < end - 0.35) {
        const progress = (t - start) / durationS;
        playSnareHit(ctx, t, 0.08 + progress * 0.22);
        gap = Math.max(0.045, gap * 0.9);
        t += gap;
      }

      while (t < end) {
        playSnareHit(ctx, t, 0.32);
        t += 0.045;
      }

      window.setTimeout(resolve, durationS * 1000);
    });
  });
}

export async function playRevealClip(): Promise<void> {
  const audio = getRevealAudio();
  audio.currentTime = 0;
  audio.volume = 1;

  try {
    await audio.play();
  } catch {
    /* playback blocked */
  }
}

export async function playGiftRevealSequence(): Promise<void> {
  await playDrumroll();
  await playRevealClip();
}

export function stopRevealClip() {
  if (!revealAudio) return;
  revealAudio.pause();
  revealAudio.currentTime = 0;
}
