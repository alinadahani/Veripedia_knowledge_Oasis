import Link from "next/link";

export function Hero() {
  return (
    <div className="flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-12 max-w-[760px]">
      <div className="inline-flex items-center gap-1.5 font-mono font-medium text-[11.5px] tracking-[0.04em] text-oasis-acc bg-oasis-acc-soft px-[11px] py-[5px] rounded-full">
        ◆ Veripedia · Knowledge Oasis
      </div>
      <h1 className="mt-[22px] font-serif font-semibold text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.06] tracking-[-0.02em] text-oasis-ink text-balance">
        Turn hard questions into knowledge you can act on.
      </h1>
      <p className="mt-5 text-[17px] leading-[1.6] text-oasis-ink2 max-w-[580px]">
        Concitor&apos;s Veripedia pairs a reasoning concierge with a just-in-time
        research studio — short answers first, the full picture when you want
        it, every claim sourced.
      </p>
      <div className="flex flex-wrap gap-3 mt-7">
        <Link
          href="/browse"
          className="px-5 py-[11px] rounded-[10px] bg-oasis-acc text-white font-semibold text-[14px] cursor-pointer"
        >
          Enter the Oasis
        </Link>
        <span className="px-5 py-[11px] rounded-[10px] border border-oasis-line text-oasis-ink font-medium text-[14px] cursor-pointer">
          Watch the 2-min tour
        </span>
      </div>
      <div
        className="mt-11 h-[160px] sm:h-[230px] rounded-[14px] border border-oasis-line flex items-center justify-center"
        style={{
          background:
            "repeating-linear-gradient(135deg, var(--oasis-line2), var(--oasis-line2) 10px, transparent 10px, transparent 20px)",
        }}
      >
        <span className="font-mono font-medium text-[12px] text-oasis-ink3 tracking-[0.04em]">
          product shot · Flow Studio
        </span>
      </div>
    </div>
  );
}
