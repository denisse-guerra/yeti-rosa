"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CARD_LEGEND = "Pengui Viaje a Zion National Park, Utah";
const CARD_WIDTH = 350;
const CARD_HEIGHT = 400;

const Card = ({
  className,
  image,
  video,
  children,
  onClick,
  keepVideoPlaying,
}: {
  className?: string;
  image?: string;
  video?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  keepVideoPlaying?: boolean;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!video || !el) return;

    const play = () => {
      el.play().catch(() => {});
    };

    play();
    el.addEventListener("ended", play);
    return () => el.removeEventListener("ended", play);
  }, [video, keepVideoPlaying]);

  return (
    <div
      className={cn(
        "w-[350px] h-[400px] overflow-hidden bg-white rounded-2xl shadow-[0_0_10px_rgba(0,0,0,0.02)] border border-gray-200/80",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {(image || video) && (
        <div className="relative h-72 rounded-xl shadow-lg overflow-hidden w-[calc(100%-1rem)] mx-2 mt-2 bg-gray-100">
          {video ? (
            <video
              ref={videoRef}
              src={video}
              className="object-cover w-full h-full"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            />
          ) : (
            <img
              src={image}
              alt={CARD_LEGEND}
              className="object-cover w-full h-full"
              loading="eager"
              decoding="async"
            />
          )}
        </div>
      )}
      {children && (
        <div className="px-4 p-2 flex flex-col gap-y-2">{children}</div>
      )}
    </div>
  );
};

interface CardData {
  image?: string;
  video?: string;
  title: string;
  description: string;
}

interface CardTransform {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  zIndex: number;
}

function getCardTransform(
  index: number,
  isSpread: boolean,
  spreadDistance: number,
  rotationAngle: number
): CardTransform {
  if (!isSpread) {
    return {
      x: index === 0 ? 0 : (index - 1.5) * 4,
      y: index * 6,
      rotate: index === 1 ? -2 : index === 2 ? 2 : index === 3 ? -1 : 0,
      scale: index === 0 ? 1 : 1 - index * 0.02,
      zIndex: 10 - index,
    };
  }

  switch (index) {
    case 0:
      return { x: 0, y: 110, rotate: 0, scale: 0.92, zIndex: 10 };
    case 1:
      return {
        x: -spreadDistance * 3.6,
        y: -55,
        rotate: -rotationAngle * 2.4,
        scale: 1,
        zIndex: 8,
      };
    case 2:
      return {
        x: spreadDistance * 3.6,
        y: -55,
        rotate: rotationAngle * 2.4,
        scale: 1,
        zIndex: 7,
      };
    case 3:
      return {
        x: 0,
        y: -280,
        rotate: 0,
        scale: 1,
        zIndex: 6,
      };
    default:
      return { x: 0, y: 0, rotate: 0, scale: 1, zIndex: 0 };
  }
}

const StackedCardsInteraction = ({
  cards,
  spreadDistance = 64,
  rotationAngle = 6,
  animationDelay = 0.1,
}: {
  cards: CardData[];
  spreadDistance?: number;
  rotationAngle?: number;
  animationDelay?: number;
}) => {
  const [isSpread, setIsSpread] = useState(false);

  const limitedCards = cards.slice(0, 4);

  const handleFrontClick = () => {
    if (!isSpread) setIsSpread(true);
  };

  return (
    <div className="flex items-center justify-center w-full h-full">
      {/* Zero-size anchor pinned to viewport center */}
      <div className="relative w-0 h-0">
        {limitedCards.map((card, index) => {
          const isFirst = index === 0;
          const transform = getCardTransform(
            index,
            isSpread,
            spreadDistance,
            rotationAngle
          );

          return (
            <motion.div
              key={index}
              className="absolute"
              style={{
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                marginLeft: -CARD_WIDTH / 2,
                marginTop: -CARD_HEIGHT / 2,
              }}
              initial={false}
              animate={{
                x: transform.x,
                y: transform.y,
                rotate: transform.rotate,
                scale: transform.scale,
                zIndex: transform.zIndex,
              }}
              transition={{
                type: "spring",
                stiffness: isSpread ? 280 : 400,
                damping: isSpread ? 26 : 30,
                delay: isSpread && index > 0 ? index * animationDelay : 0,
              }}
            >
              <Card
                className={cn(
                  isFirst &&
                    !isSpread &&
                    "shadow-[0_20px_50px_rgba(0,0,0,0.18)]",
                  isSpread &&
                    index > 0 &&
                    "shadow-[0_16px_40px_rgba(0,0,0,0.2)]",
                  isFirst && isSpread && "shadow-[0_20px_50px_rgba(0,0,0,0.22)]"
                )}
                image={card.image}
                video={card.video}
                keepVideoPlaying={isSpread}
                onClick={isFirst && !isSpread ? handleFrontClick : undefined}
              >
                <h2 className="font-bold text-base text-gray-900 leading-snug">
                  {card.title}
                </h2>
                {card.description && (
                  <p className="text-gray-600 text-sm">{card.description}</p>
                )}
                {isFirst && !isSpread && (
                  <p className="text-accent text-xs font-semibold mt-1 animate-pulse">
                    Toca para abrir
                  </p>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export { StackedCardsInteraction, Card };
