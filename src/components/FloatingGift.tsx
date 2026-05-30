import { motion } from "framer-motion";
import { assetUrl } from "@/lib/assets";
import { useState } from "react";

interface FloatingGiftProps {
  onOpen: () => void;
  arrived: boolean;
}

export function FloatingGift({ onOpen, arrived }: FloatingGiftProps) {
  const [entranceDone, setEntranceDone] = useState(false);

  if (!arrived) return null;

  return (
    <div className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none">
      <motion.button
        type="button"
        onClick={onOpen}
        className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-2xl"
        aria-label="Abrir regalo"
        initial={{ y: "70vh", opacity: 0, scale: 0.88 }}
        animate={
          entranceDone
            ? { y: [0, -16, 0], opacity: 1, scale: 1 }
            : { y: 0, opacity: 1, scale: 1 }
        }
        transition={
          entranceDone
            ? {
                y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.01 },
                scale: { duration: 0.01 },
              }
            : {
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1],
              }
        }
        onAnimationComplete={() => {
          if (!entranceDone) setEntranceDone(true);
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
      >
        <img
          src={assetUrl("large.png")}
          alt="Regalo de Pinkie Pie"
          className="w-[min(320px,70vw)] h-auto drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)] select-none"
          draggable={false}
          loading="eager"
          decoding="async"
        />
      </motion.button>
    </div>
  );
}
