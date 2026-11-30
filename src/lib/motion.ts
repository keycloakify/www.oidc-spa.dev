import type { Variants } from "motion/react";

/** Fade and rise, shared by everything that reveals on scroll. */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

/** Put on a parent so its revealing children come in one after the other. */
export const staggerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export const revealViewport = { once: true, amount: 0.15 } as const;
