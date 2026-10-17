import Link from "next/link";

export function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  const dims = size === "sm" ? "w-[26px] h-[26px] text-[14px]" : "w-[30px] h-[30px] text-[16px]";
  return (
    <div
      className={`${dims} rounded-[8px] bg-oasis-acc text-white flex items-center justify-center font-serif font-semibold shrink-0`}
    >
      C
    </div>
  );
}

export function BrandName() {
  return (
    <Link href="/" className="flex items-baseline gap-1.5 font-semibold text-[17px] tracking-[-0.01em] text-oasis-ink">
      Concitor
      <span className="font-mono font-medium text-[9px] tracking-[0.12em] text-oasis-ink3 border border-oasis-line px-[4px] py-[1px] rounded">
        TCG
      </span>
    </Link>
  );
}
