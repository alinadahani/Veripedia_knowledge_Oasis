import Link from "next/link";
import { BrandMark } from "@/components/Brand";

export function OasisTopBar({ stagePath }: { stagePath: string }) {
  return (
    <div className="flex items-center gap-4.5 px-5 h-[52px] shrink-0 bg-oasis-surf border-b border-oasis-line">
      <div className="flex items-center gap-2.5">
        <BrandMark size="sm" />
        <div className="font-semibold text-[15px] text-oasis-ink">
          Veripedia <span className="font-normal text-oasis-ink3">· Knowledge Oasis</span>
        </div>
      </div>
      <div className="font-medium text-[12.5px] text-oasis-ink2 px-2.5 py-1 bg-oasis-line2 rounded-[7px]">
        {stagePath}
      </div>
      <Link
        href="/browse"
        className="ml-auto font-medium text-[13px] text-oasis-ink2 hover:text-oasis-acc"
      >
        ← Browse all questions
      </Link>
    </div>
  );
}
