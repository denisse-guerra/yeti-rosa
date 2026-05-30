import { assetUrl } from "@/lib/assets";
import { preloadRevealClip } from "@/lib/gift-reveal-audio";

const GIFT_IMAGE = "large.png";

const CARD_IMAGES = [
  "wp2213452.jpg",
  "Lower-Emerald-Pools.jpg",
  "1399192.jpg",
] as const;

const BOUNCE_IMAGES = [
  "party_hats_for_everypony_by_andoanimalia_dfhyng4-pre.png",
  "pinkie-pie-celebration-vector-0l21frmrg3khpob4.png",
  "Pinkie-Pie-Party-PNG-Clipart.png",
  "R.png",
] as const;

const CARD_VIDEO = "Recording 2026-05-29 152955.mp4";
const BACKGROUND_VIDEO = "Recording 2026-05-29 135445.mp4";

const imageCache = new Map<string, Promise<void>>();
const videoCache = new Map<string, Promise<void>>();

function preloadImage(path: string): Promise<void> {
  const url = assetUrl(path);
  const existing = imageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const done = () => resolve();
    img.onload = done;
    img.onerror = done;
    img.src = url;
  });

  imageCache.set(url, promise);
  return promise;
}

function preloadVideo(path: string): Promise<void> {
  const url = assetUrl(path);
  const existing = videoCache.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;

    const done = () => {
      video.remove();
      resolve();
    };

    video.addEventListener("loadeddata", done, { once: true });
    video.addEventListener("error", done, { once: true });
    video.src = url;
    video.load();
  });

  videoCache.set(url, promise);
  return promise;
}

function injectLinkPreload(href: string, as: "image" | "video" | "fetch") {
  if (document.querySelector(`link[rel="preload"][href="${href}"]`)) return;

  const link = document.createElement("link");
  link.rel = "preload";
  link.as = as;
  link.href = href;
  if (as === "fetch") link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

/** Hint the browser about the heaviest assets as early as possible. */
export function preloadCriticalHints() {
  injectLinkPreload(assetUrl(GIFT_IMAGE), "image");
  injectLinkPreload(assetUrl(BACKGROUND_VIDEO), "fetch");
}

let giftPreload: Promise<void> | null = null;
let cardsPreload: Promise<void> | null = null;

export function preloadGiftAssets(): Promise<void> {
  if (!giftPreload) {
    giftPreload = Promise.all([
      preloadImage(GIFT_IMAGE),
      preloadVideo(CARD_VIDEO),
    ]).then(() => undefined);
  }
  return giftPreload;
}

export function preloadCardsAssets(): Promise<void> {
  if (!cardsPreload) {
    cardsPreload = Promise.all([
      preloadGiftAssets(),
      ...CARD_IMAGES.map(preloadImage),
      ...BOUNCE_IMAGES.map(preloadImage),
      preloadVideo(CARD_VIDEO),
    ]).then(() => undefined);
  }
  return cardsPreload;
}

export function preloadRevealAudio() {
  preloadRevealClip();
}

/** Run non-blocking preloads when the browser is idle. */
export function scheduleIdlePreload(fn: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(fn, { timeout: 3000 });
  } else {
    setTimeout(fn, 200);
  }
}

export async function ensureCardsReady(timeoutMs = 2500): Promise<void> {
  preloadRevealAudio();

  await Promise.race([
    preloadCardsAssets(),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

export function startBackgroundPreloads() {
  preloadCriticalHints();
  scheduleIdlePreload(() => {
    void preloadGiftAssets();
    void preloadCardsAssets();
    preloadRevealAudio();
  });
}
