import { useCallback, useEffect, useRef, useState } from "react";
import { DialogBox } from "@/components/DialogBox";
import { FloatingGift } from "@/components/FloatingGift";
import { GiftCardsReveal } from "@/components/GiftCardsReveal";
import { ensureAudio, playTypeBlip, warmAudio } from "@/lib/type-blip";
import { playDrumroll, playRevealClip, preloadRevealClip } from "@/lib/gift-reveal-audio";
import { assetUrl } from "@/lib/assets";
import {
  ensureCardsReady,
  preloadCardsAssets,
  preloadGiftAssets,
  preloadRevealAudio,
  scheduleIdlePreload,
  startBackgroundPreloads,
} from "@/lib/preload-assets";
import { cn } from "@/lib/utils";

const MESSAGES = [
  "Hola Pengui Amor",
  "Han sido unos meses difíciles para nosotros",
  "Pero a la vez han sido muy felices... de los mejores",
  "No puedo evitarlo, me haces feliz",
  "Con muchas cosas en mi vida que yo no he pedido,",
  "y que tu no haz pedido tampoco",
  "Pero si nuestra vida juntos se refleja en lo que tenemos ahora,",
  "Un equipo pengui",
  "Que sabe ser feliz y apreciar lo bueno del otro",
  "Con la voluntad de cambiar para ser mejores, reconocer cuando nos equivocamos",
  "y apoyarnos mutuamente, en todo",
  "yo sí pido, y es mi decisión apostar por esa vida contigo",
  "Te amo Pengui, y espero que te guste este regalo jeje",

].filter((m) => m.trim());

const TYPE_SPEED_MS = 50;
const INITIAL_DELAY_MS = 2000;

type Phase = "intro" | "gift" | "cards";

export function GiftExperience() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [phase, setPhase] = useState<Phase>("intro");
  const [dialogVisible, setDialogVisible] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);
  const [content, setContent] = useState("");
  const [showCursor, setShowCursor] = useState(false);
  const [canContinue, setCanContinue] = useState(false);
  const [awaitingStart, setAwaitingStart] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [giftArrived, setGiftArrived] = useState(false);
  const [allDialogsDone, setAllDialogsDone] = useState(false);
  const [isOpeningGift, setIsOpeningGift] = useState(false);

  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tryUnmuteVideo = useCallback(() => {
    const video = videoRef.current;
    if (video?.muted) {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
    }
  }, []);

  const startBackgroundVideo = useCallback(async () => {
    setVideoVisible(true);
    const video = videoRef.current;
    if (!video) return;

    try {
      video.muted = false;
      video.volume = 1;
      await video.play();
    } catch {
      video.muted = true;
      try {
        await video.play();
      } catch {
        /* video unavailable */
      }
    }
  }, []);

  const typeMessage = useCallback(
    (text: string, onComplete: () => void) => {
      setIsTyping(true);
      setCanContinue(false);
      setContent("");
      setShowCursor(true);

      let i = 0;

      const tick = () => {
        if (i < text.length) {
          const char = text[i];
          setContent(text.slice(0, i + 1));
          playTypeBlip(char);
          i += 1;
          typewriterRef.current = setTimeout(tick, TYPE_SPEED_MS);
        } else {
          setShowCursor(false);
          setIsTyping(false);
          onComplete();
        }
      };

      tick();
    },
    []
  );

  const onMessageComplete = useCallback(
    (index: number) => {
      if (index < MESSAGES.length - 1) {
        setCanContinue(true);
      } else {
        setCanContinue(true);
        setAllDialogsDone(true);
      }
    },
    []
  );

  const revealGift = useCallback(() => {
    void preloadGiftAssets();
    void preloadCardsAssets();
    preloadRevealAudio();
    setPhase("gift");
    setCanContinue(false);
    setTimeout(() => setGiftArrived(true), 50);
  }, []);

  const advance = useCallback(() => {
    if (phase !== "intro" || isTyping) return;

    void ensureAudio();
    void warmAudio();
    scheduleIdlePreload(() => {
      void preloadCardsAssets();
      preloadRevealAudio();
    });
    tryUnmuteVideo();

    if (awaitingStart) {
      setAwaitingStart(false);
      typeMessage(MESSAGES[0], () => onMessageComplete(0));
      return;
    }

    if (!canContinue) return;

    if (allDialogsDone) {
      revealGift();
      return;
    }

    if (currentIndex >= MESSAGES.length - 1) return;

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    typeMessage(MESSAGES[nextIndex], () => onMessageComplete(nextIndex));
  }, [
    phase,
    isTyping,
    awaitingStart,
    canContinue,
    allDialogsDone,
    currentIndex,
    tryUnmuteVideo,
    typeMessage,
    onMessageComplete,
    revealGift,
  ]);

  const openGift = useCallback(async () => {
    if (isOpeningGift) return;

    setIsOpeningGift(true);
    void preloadCardsAssets();
    preloadRevealClip();

    await Promise.all([
      ensureAudio(),
      warmAudio(),
      playDrumroll(),
      ensureCardsReady(2200),
    ]);

    setPhase("cards");
    void playRevealClip();
  }, [isOpeningGift]);

  useEffect(() => {
    startBackgroundPreloads();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void startBackgroundVideo();
      setDialogVisible(true);
      setTimeout(() => {
        setAwaitingStart(true);
        setCanContinue(true);
      }, 1200);
    }, INITIAL_DELAY_MS);

    return () => clearTimeout(timer);
  }, [startBackgroundVideo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        advance();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [advance]);

  useEffect(() => {
    return () => {
      if (typewriterRef.current) clearTimeout(typewriterRef.current);
    };
  }, []);

  const dialogInteractive =
    phase === "intro" &&
    (awaitingStart || (canContinue && !isTyping));

  return (
    <>
      <video
        ref={videoRef}
        className={cn(
          "fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-[1200ms]",
          videoVisible ? "opacity-100" : "opacity-0"
        )}
        playsInline
        loop
        preload="auto"
      >
        <source src={assetUrl("Recording 2026-05-29 135445.mp4")} type="video/mp4" />
      </video>

      <div
        className={cn(
          "fixed inset-0 z-[1] pointer-events-none transition-all duration-[1200ms]",
          videoVisible
            ? "bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.06),transparent_55%),rgba(26,31,36,0.2)]"
            : "bg-bg-dark"
        )}
      />

      {phase === "gift" && !isOpeningGift && (
        <FloatingGift arrived={giftArrived} onOpen={openGift} />
      )}

      {phase === "cards" && <GiftCardsReveal />}

      <div
        className={cn(
          "fixed inset-0 z-[3] grid place-items-end center px-5 pb-10 pt-8",
          dialogInteractive ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
          phase === "cards" && "opacity-0 pointer-events-none transition-opacity duration-700"
        )}
        onClick={advance}
        role={dialogInteractive ? "button" : undefined}
        tabIndex={dialogInteractive ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            advance();
          }
        }}
      >
        <DialogBox
          visible={dialogVisible}
          content={content}
          showCursor={showCursor}
          canContinue={canContinue && phase === "intro"}
        />
      </div>
    </>
  );
}
