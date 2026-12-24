"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandMark, BrandName } from "@/components/Brand";
import { CurationDot } from "@/components/CurationDot";
import { removeEntry, useCurationQueue } from "@/lib/curation";

export default function MyQuestionsPage() {
  const entries = useCurationQueue();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="min-h-screen w-full bg-oasis-bg text-oasis-ink">
      <header className="flex items-center gap-6 px-5 sm:px-10 py-[22px] border-b border-oasis-line2">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <BrandName />
        </Link>
        <div className="ml-auto font-medium text-[13.5px] text-oasis-ink2">
          {entries.length} question{entries.length === 1 ? "" : "s"}
        </div>
      </header>
      <main className="max-w-[820px] mx-auto px-5 sm:px-10 py-8 sm:py-12">
        <h1 className="font-serif font-semibold text-[28px] sm:text-[33px] leading-[1.18] tracking-[-0.01em] text-oasis-ink mb-2">
          Your questions
        </h1>
        <p className="text-[15px] text-oasis-ink2 mb-8 max-w-[560px]">
          Every question you&apos;ve asked the concierge outside the Knowledge
          Oasis, and whether the expert panel has verified it yet.
        </p>

        {entries.length === 0 ? (
          <div className="bg-oasis-surf border border-oasis-line rounded-[10px] px-5 py-10 text-center text-[14px] text-oasis-ink3">
            Nothing here yet — ask the concierge a question outside the
            Knowledge Oasis to see it tracked here.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {entries.map((entry) => {
              const open = openId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="bg-oasis-surf border border-oasis-line rounded-[10px] px-5 py-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-[14.5px] text-oasis-ink">
                        {entry.question}
                      </div>
                      <div className="mt-1.5">
                        <CurationDot status={entry.status} />
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.status === "curated" && (
                        <button
                          type="button"
                          onClick={() => setOpenId(open ? null : entry.id)}
                          className="px-3.5 py-1.5 rounded-[8px] border border-oasis-line text-oasis-ink2 font-medium text-[12.5px] cursor-pointer"
                        >
                          {open ? "Hide report" : "View report"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeEntry(entry.id)}
                        title="Remove this question"
                        className="px-3.5 py-1.5 rounded-[8px] border border-oasis-line text-oasis-ink3 font-medium text-[12.5px] cursor-pointer hover:text-red-600 hover:border-red-200"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  {open && entry.report && (
                    <pre className="mt-3 whitespace-pre-wrap font-sans text-[13px] leading-[1.55] text-oasis-ink2 bg-oasis-surf2 border border-oasis-line2 rounded-[8px] px-4 py-3">
                      {entry.report}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
