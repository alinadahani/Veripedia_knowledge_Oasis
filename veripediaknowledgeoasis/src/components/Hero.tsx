"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PlatformFlowDemo } from "@/components/PlatformFlowDemo";
import { AmbientBlobs } from "@/components/AmbientBlobs";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export function Hero() {
  const [tourSignal, setTourSignal] = useState(0);

  return (
    <div className="relative overflow-hidden flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-12 max-w-[760px]">
      <AmbientBlobs />
      <motion.div initial="hidden" animate="visible" variants={container}>
        <motion.div
          variants={item}
          className="inline-flex items-center gap-1.5 font-mono font-medium text-[11.5px] tracking-[0.04em] text-oasis-acc bg-oasis-acc-soft px-[11px] py-[5px] rounded-full"
        >
          ◆ Veripedia · Knowledge Oasis
        </motion.div>
        <motion.h1
          variants={item}
          className="mt-[22px] font-serif font-semibold text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.06] tracking-[-0.02em] text-oasis-ink text-balance"
        >
          Turn hard questions into knowledge you can act on.
        </motion.h1>
        <motion.p
          variants={item}
          className="mt-5 text-[17px] leading-[1.6] text-oasis-ink2 max-w-[580px]"
        >
          Concitor&apos;s Veripedia pairs a reasoning concierge with a just-in-time
          research studio — short answers first, the full picture when you want
          it, every claim sourced.
        </motion.p>
        <motion.div variants={item} className="flex flex-wrap gap-3 mt-7">
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/browse"
              className="px-5 py-[11px] rounded-[10px] bg-oasis-acc text-white font-semibold text-[14px] cursor-pointer inline-block"
            >
              Enter the Oasis
            </Link>
          </motion.div>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setTourSignal((s) => s + 1)}
            className="px-5 py-[11px] rounded-[10px] border border-oasis-line text-oasis-ink font-medium text-[14px] cursor-pointer"
          >
            Watch the 2-min tour
          </motion.button>
        </motion.div>
      </motion.div>
      <PlatformFlowDemo restartSignal={tourSignal} />
    </div>
  );
}
