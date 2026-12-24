import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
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
      <SiteHeader />
      <main className="max-w-[880px] mx-auto px-5 sm:px-10 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 mb-2">
          <h1 className="font-serif font-semibold text-[28px] sm:text-[33px] leading-[1.18] tracking-[-0.01em] text-oasis-ink">
            Browse the Knowledge Oasis
          </h1>
          <div className="sm:shrink-0 sm:mt-2 font-medium text-[13.5px] text-oasis-ink2">
            {total} questions · 5 stages
          </div>
        </div>
        <p className="text-[15px] text-oasis-ink2 mb-8 max-w-[560px]">
          Every question Veripedia has answered so far, organized by the five
          stages of the AI discovery journey.
        </p>
        <BrowseList stages={stages} />
      </main>
    </div>
  );
}
