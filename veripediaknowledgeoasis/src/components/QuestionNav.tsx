import Link from "next/link";
import type { AdjacentQuestion } from "@/lib/faq";

function NavLink({
  question,
  direction,
}: {
  question: AdjacentQuestion;
  direction: "prev" | "next";
}) {
  const isPrev = direction === "prev";
  return (
    <Link
      href={`/oasis/${question.id}`}
      className={`flex-1 min-w-0 flex flex-col gap-1 border border-oasis-line rounded-[10px] px-4 py-3 hover:border-oasis-acc-line hover:bg-oasis-surf2 transition-colors ${
        isPrev ? "text-left" : "text-right items-end"
      }`}
    >
      <span className="font-mono text-[10.5px] tracking-[0.08em] text-oasis-ink3">
        {isPrev ? "← PREVIOUS" : "NEXT →"}
      </span>
      <span className="font-serif text-[14px] leading-[1.4] text-oasis-ink truncate w-full">
        {question.question}
      </span>
    </Link>
  );
}

export function QuestionNav({
  prev,
  next,
}: {
  prev: AdjacentQuestion | null;
  next: AdjacentQuestion | null;
}) {
  if (!prev && !next) return null;
  return (
    <div className="max-w-[760px] mx-auto flex gap-3 mb-6">
      {prev ? <NavLink question={prev} direction="prev" /> : <div className="flex-1" />}
      {next ? <NavLink question={next} direction="next" /> : <div className="flex-1" />}
    </div>
  );
}
