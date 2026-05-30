import { motion } from "framer-motion";
import { BouncingCelebration } from "@/components/BouncingCelebration";
import { StackedCardsInteraction } from "@/components/ui/stacked-cards-interaction";
import { assetUrl } from "@/lib/assets";

const CARD_LEGEND = "Pengui Viaje a Zion National Park, Utah";

const GIFT_CARDS = [
  {
    video: assetUrl("Recording 2026-05-29 152955.mp4"),
    title: CARD_LEGEND,
    description: "",
  },
  {
    image: assetUrl("wp2213452.jpg"),
    title: CARD_LEGEND,
    description: "",
  },
  {
    image: assetUrl("Lower-Emerald-Pools.jpg"),
    title: CARD_LEGEND,
    description: "",
  },
  {
    image: assetUrl("1399192.jpg"),
    title: CARD_LEGEND,
    description: "",
  },
];

export function GiftCardsReveal() {
  return (
    <motion.div
      className="fixed inset-0 z-[4] pointer-events-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <BouncingCelebration />

      <motion.div
        className="relative z-10 flex items-center justify-center w-full h-full"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      >
        <StackedCardsInteraction cards={GIFT_CARDS} spreadDistance={72} />
      </motion.div>
    </motion.div>
  );
}
