import Link from "next/link";
import { BrandMark, BrandName } from "@/components/Brand";

const NAV_ITEMS = ["Platform", "Solutions", "Company"];

export function SiteHeader() {
  return (
    <header className="flex items-center gap-6 px-5 sm:px-10 py-[22px] border-b border-oasis-line2">
      <Link href="/" className="flex items-center gap-2.5">
        <BrandMark />
        <BrandName />
      </Link>
      <nav className="hidden md:flex gap-[22px] ml-[18px]">
        <span className="font-medium text-[13.5px] text-oasis-ink2 cursor-pointer">
          {NAV_ITEMS[0]}
        </span>
        <span className="font-semibold text-[13.5px] text-oasis-acc cursor-pointer">Veripedia</span>
        <span className="font-medium text-[13.5px] text-oasis-ink2 cursor-pointer">
          {NAV_ITEMS[1]}
        </span>
        <span className="font-medium text-[13.5px] text-oasis-ink2 cursor-pointer">
          {NAV_ITEMS[2]}
        </span>
      </nav>
      <div className="ml-auto flex items-center gap-5">
        <Link
          href="/my-questions"
          className="hidden sm:inline font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc"
        >
          My questions
        </Link>
        <Link
          href="/experts"
          className="hidden sm:inline font-medium text-[13.5px] text-oasis-ink2 hover:text-oasis-acc"
        >
          Expert panel
        </Link>
        <div className="font-medium text-[13.5px] text-oasis-ink cursor-pointer">Sign in</div>
      </div>
    </header>
  );
}
