"use client";

import Link from "next/link";
import { BrandMark, BrandName } from "@/components/Brand";
import { CurationDot } from "@/components/CurationDot";
import { curateEntry, useCurationQueue } from "@/lib/curation";

export default function ExpertsPage() {
  const entries = useCurationQueue();

  function handleCurate(id: string) {
    curateEntry(id);
  }

  const pending = entries.filter((e) => e.status === "uncurated");
  const reviewed = entries.filter((e) => e.status === "curated");

  return (
    <div className="min-h-screen w-full bg-oasis-bg text-oasis-ink">
      <header className="flex items-center gap-6 px-5 sm:px-10 py-[22px] border-b border-oasis-line2">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <BrandName />
        </Link>
        <div className="ml-auto font-medium text-[13.5px] text-oasis-ink2">
          {pending.length} awaiting review
        </div>
      </header>
      <main className="max-w-[820px] mx-auto px-5 sm:px-10 py-8 sm:py-12">
        <h1 className="font-serif font-semibold text-[28px] sm:text-[33px] leading-[1.18] tracking-[-0.01em] text-oasis-ink mb-2">
          Expert Review Panel
        </h1>
        <p className="text-[15px] text-oasis-ink2 mb-8 max-w-[560px]">
          Questions the concierge couldn&apos;t answer straight from the Knowledge
          Oasis land here, flagged uncurated, until an expert verifies them.
        </p>

        <section className="mb-10">
          <h2 className="font-semibold text-[13px] tracking-[0.06em] text-oasis-ink3 font-mono uppercase mb-3">
            Pending review
          </h2>
          {pending.length === 0 ? (
            <div className="bg-oasis-surf border border-oasis-line rounded-[10px] px-5 py-8 text-center text-[14px] text-oasis-ink3">
              All caught up — nothing waiting on review.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pending.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-oasis-surf border border-oasis-line rounded-[10px] px-5 py-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-[14.5px] text-oasis-ink">
                        {entry.question}
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-[1.5] text-oasis-ink2 whitespace-pre-wrap">
                        {entry.answer}
                      </p>
                      <div className="mt-2.5">
                        <CurationDot status="uncurated" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCurate(entry.id)}
                      className="shrink-0 px-4 py-2 rounded-[8px] bg-oasis-acc text-white font-semibold text-[13px] cursor-pointer"
                    >
                      Mark as curated
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {reviewed.length > 0 && (
          <section>
            <h2 className="font-semibold text-[13px] tracking-[0.06em] text-oasis-ink3 font-mono uppercase mb-3">
              Already reviewed
            </h2>
            <div className="flex flex-col gap-3">
              {reviewed.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-oasis-surf border border-oasis-line rounded-[10px] px-5 py-4 opacity-80"
                >
                  <div className="font-semibold text-[14px] text-oasis-ink">{entry.question}</div>
                  <div className="mt-2">
                    <CurationDot status="curated" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
