import Link from "next/link";
import { BrandMark } from "@/components/Brand";

export function OasisTopBar({ stagePath }: { stagePath: string }) {
  return (
    <div className="flex items-center gap-4.5 px-4 sm:px-5 h-[52px] shrink-0 bg-oasis-surf border-b border-oasis-line">
      <Link href="/" className="flex items-center gap-2.5 shrink-0">
        <BrandMark size="sm" />
        <div className="font-semibold text-[15px] text-oasis-ink">
          Veripedia <span className="hidden sm:inline font-normal text-oasis-ink3">· Knowledge Oasis</span>
        </div>
      </Link>
      <span className="text-oasis-ink3 shrink-0">/</span>
      <Link
        href="/browse"
        className="font-medium text-[13px] text-oasis-ink2 hover:text-oasis-acc shrink-0"
      >
        Browse
      </Link>
      <div className="hidden md:flex items-center gap-4.5 min-w-0">
        <span className="text-oasis-ink3 shrink-0">/</span>
        <div className="font-medium text-[12.5px] text-oasis-ink2 px-2.5 py-1 bg-oasis-line2 rounded-[7px] shrink-0">
          {stagePath}
        </div>
      </div>
      <Link
        href="/browse"
        className="ml-auto font-medium text-[13px] text-oasis-ink2 hover:text-oasis-acc shrink-0 whitespace-nowrap"
      >
        ← <span className="hidden sm:inline">Browse all questions</span><span className="sm:hidden">All questions</span>
      </Link>
    </div>
  );
}
