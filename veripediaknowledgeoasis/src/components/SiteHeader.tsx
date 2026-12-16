"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrandMark, BrandName } from "@/components/Brand";

const NAV_ITEMS = ["Platform", "Solutions", "Company"];

export function SiteHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center gap-6 px-5 sm:px-10 py-[22px] border-b border-oasis-line2"
    >
      <Link href="/" className="flex items-center gap-2.5">
        <BrandMark />
        <BrandName />
      </Link>
      <nav className="hidden md:flex gap-[22px] ml-[18px]">
        <span className="font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc transition-colors cursor-pointer">
          {NAV_ITEMS[0]}
        </span>
        <span className="font-semibold text-[13.5px] text-oasis-acc cursor-pointer">Veripedia</span>
        <span className="font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc transition-colors cursor-pointer">
          {NAV_ITEMS[1]}
        </span>
        <span className="font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc transition-colors cursor-pointer">
          {NAV_ITEMS[2]}
        </span>
      </nav>
      <div className="ml-auto flex items-center gap-5">
        <Link
          href="/my-questions"
          className="hidden sm:inline font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc transition-colors"
        >
          My questions
        </Link>
        <Link
          href="/experts"
          className="hidden sm:inline font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc transition-colors"
        >
          Expert panel
        </Link>
        <div className="font-medium text-[13.5px] text-oasis-ink cursor-pointer">Sign in</div>
      </div>
    </motion.header>
  );
}
