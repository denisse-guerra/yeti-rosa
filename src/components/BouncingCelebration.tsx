import { motion } from "framer-motion";
import { assetUrl } from "@/lib/assets";

interface BouncingSprite {
  src: string;
  alt: string;
  size: number;
  path: { x: string[]; y: string[] };
  duration: number;
  bounceDuration: number;
  delay: number;
  rotate?: number[];
}

const SPRITES: BouncingSprite[] = [
  {
    src: assetUrl("party_hats_for_everypony_by_andoanimalia_dfhyng4-pre.png"),
    alt: "Pinkie Pie con sombreros de fiesta",
    size: 320,
    path: {
      x: ["8vw", "72vw", "45vw", "15vw", "8vw"],
      y: ["12vh", "55vh", "78vh", "28vh", "12vh"],
    },
    duration: 26,
    bounceDuration: 1.15,
    delay: 0,
    rotate: [-8, 6, -4, 8, -8],
  },
  {
    src: assetUrl("pinkie-pie-celebration-vector-0l21frmrg3khpob4.png"),
    alt: "Pinkie Pie celebrando",
    size: 280,
    path: {
      x: ["82vw", "25vw", "60vw", "88vw", "82vw"],
      y: ["18vh", "72vh", "35vh", "8vh", "18vh"],
    },
    duration: 30,
    bounceDuration: 1.35,
    delay: 0.12,
    rotate: [6, -10, 5, -6, 6],
  },
  {
    src: assetUrl("Pinkie-Pie-Party-PNG-Clipart.png"),
    alt: "Pinkie Pie fiesta",
    size: 260,
    path: {
      x: ["18vw", "55vw", "8vw", "38vw", "18vw"],
      y: ["65vh", "22vh", "48vh", "82vh", "65vh"],
    },
    duration: 24,
    bounceDuration: 1.05,
    delay: 0.24,
    rotate: [-5, 8, -7, 4, -5],
  },
  {
    src: assetUrl("R.png"),
    alt: "Pinkie Pie cañón de confeti",
    size: 400,
    path: {
      x: ["75vw", "12vw", "50vw", "78vw", "75vw"],
      y: ["70vh", "38vh", "15vh", "58vh", "70vh"],
    },
    duration: 32,
    bounceDuration: 1.5,
    delay: 0.36,
    rotate: [4, -6, 10, -4, 4],
  },
];

export function BouncingCelebration() {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden
    >
      {SPRITES.map((sprite) => (
        <motion.div
          key={sprite.src}
          className="absolute left-0 top-0 will-change-transform"
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            x: sprite.path.x,
            y: sprite.path.y,
            rotate: sprite.rotate,
            scale: 1,
            opacity: 0.92,
          }}
          transition={{
            scale: {
              type: "spring",
              stiffness: 420,
              damping: 16,
              delay: sprite.delay,
            },
            opacity: { duration: 0.35, delay: sprite.delay },
            x: {
              duration: sprite.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.55 + sprite.delay,
            },
            y: {
              duration: sprite.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.55 + sprite.delay,
            },
            rotate: {
              duration: sprite.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.55 + sprite.delay,
            },
          }}
        >
          <motion.img
            src={sprite.src}
            alt={sprite.alt}
            draggable={false}
          className="select-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
          style={{ width: sprite.size, height: "auto" }}
          loading="eager"
          decoding="async"
            animate={{ y: [0, -22, 0, -14, 0] }}
            transition={{
              duration: sprite.bounceDuration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: sprite.delay,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}
