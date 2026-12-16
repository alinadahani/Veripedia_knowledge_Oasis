"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Purely decorative, slow-drifting gradient blobs behind the hero copy — the
 * "graphics" that make the landing page read as a living product instead of
 * a static document. Clipped by the parent's `overflow-hidden`.
 */
export function AmbientBlobs() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <motion.div
        className="absolute w-[420px] h-[420px] rounded-full blur-3xl"
        style={{ background: "var(--oasis-acc-soft)", top: "-140px", left: "-120px" }}
        animate={
          reduceMotion
            ? undefined
            : { x: [0, 30, -10, 0], y: [0, 20, -15, 0] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-[360px] h-[360px] rounded-full blur-3xl opacity-70"
        style={{ background: "var(--oasis-acc-line)", top: "60px", right: "-140px" }}
        animate={
          reduceMotion
            ? undefined
            : { x: [0, -25, 15, 0], y: [0, -20, 10, 0] }
        }
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      <motion.div
        className="absolute w-[300px] h-[300px] rounded-full blur-3xl opacity-30"
        style={{ background: "var(--oasis-orb-end)", bottom: "-120px", left: "180px" }}
        animate={
          reduceMotion
            ? undefined
            : { x: [0, 18, -18, 0], y: [0, -12, 12, 0] }
        }
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
    </div>
  );
}
