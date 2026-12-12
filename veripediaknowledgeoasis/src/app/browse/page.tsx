import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark, BrandName } from "@/components/Brand";
import { BrowseList } from "@/components/BrowseList";
import { getStages, getTotalQuestionCount } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Browse the Knowledge Oasis | Veripedia",
  description: "All 50 questions, grouped by the five Veripedia discovery stages.",
};

export default function BrowsePage() {
  const stages = getStages();
  const total = getTotalQuestionCount();

  return (
    <div className="min-h-screen w-full bg-oasis-bg text-oasis-ink">
      <header className="flex items-center gap-6 px-5 sm:px-10 py-[22px] border-b border-oasis-line2">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <BrandName />
        </Link>
        <div className="ml-auto font-medium text-[13.5px] text-oasis-ink2">
          {total} questions · 5 stages
        </div>
      </header>
      <main className="max-w-[880px] mx-auto px-5 sm:px-10 py-8 sm:py-12">
        <h1 className="font-serif font-semibold text-[28px] sm:text-[33px] leading-[1.18] tracking-[-0.01em] text-oasis-ink mb-2">
          Browse the Knowledge Oasis
        </h1>
        <p className="text-[15px] text-oasis-ink2 mb-8 max-w-[560px]">
          Every question Veripedia has answered so far, organized by the five
          stages of the AI discovery journey.
        </p>
        <BrowseList stages={stages} />
      </main>
    </div>
  );
}
