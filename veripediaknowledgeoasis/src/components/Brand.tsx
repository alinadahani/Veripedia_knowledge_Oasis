import Image from "next/image";
import Link from "next/link";

// Natural size of /public/concitor-logo.png is 510x174 (ratio ~2.931:1).
const LOGO_RATIO = 510 / 174;

export function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  const height = size === "sm" ? 22 : 30;
  return (
    <Image
      src="/concitor-logo.png"
      alt="Concitor"
      width={Math.round(height * LOGO_RATIO)}
      height={height}
      style={{ height, width: "auto" }}
      className="rounded-[6px] shrink-0"
      priority
    />
  );
}

export function BrandName() {
  return (
    <Link href="/" className="flex items-baseline gap-1.5 font-semibold text-[14px] tracking-[-0.01em] text-oasis-ink3">
      Knowledge Oasis
    </Link>
  );
}
