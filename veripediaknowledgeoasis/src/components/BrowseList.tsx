"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Stage } from "@/lib/faq";

export function BrowseList({ stages }: { stages: Stage[] }) {
  const [query, setQuery] = useState("");

  const filteredStages = useMemo(() => {
    const kw = query.trim().toLowerCase();
    if (!kw) return stages;
    return stages
      .map((stage) => ({
        ...stage,
        questions: stage.questions.filter((q) =>
          [q.question, q.quick_answer, q.indepth_answer]
            .join(" ")
            .toLowerCase()
            .includes(kw)
        ),
      }))
      .filter((stage) => stage.questions.length > 0);
  }, [stages, query]);

  const totalShown = filteredStages.reduce((sum, s) => sum + s.questions.length, 0);

  return (
    <div>
      <div className="mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all 50 questions by keyword…"
          className="w-full max-w-[520px] border border-oasis-line bg-oasis-surf2 rounded-[10px] px-4 py-3 text-[14.5px] text-oasis-ink placeholder:text-oasis-ink3 outline-none focus:border-oasis-acc-line"
        />
        <div className="mt-2 font-mono text-[11.5px] tracking-[0.04em] text-oasis-ink3">
          {totalShown} question{totalShown === 1 ? "" : "s"} shown
        </div>
      </div>

      {filteredStages.length === 0 && (
        <p className="text-oasis-ink2 text-[14.5px]">No questions match &ldquo;{query}&rdquo;.</p>
      )}

      <div className="flex flex-col gap-9">
        {filteredStages.map((stage) => (
          <section key={stage.id}>
            <div className="flex items-baseline gap-3 mb-1">
              <h2 className="font-serif font-semibold text-[22px] text-oasis-ink">
                Stage {stage.id} · {stage.name}
              </h2>
              <span className="font-mono text-[11px] text-oasis-ink3 tracking-[0.04em]">
                {stage.questions.length} question{stage.questions.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="text-[12.5px] text-oasis-ink3 mb-4">
              Mindset: {stage.mindset} · Executive role: {stage.executive_role} · Key metric:{" "}
              {stage.key_metric}
            </div>
            <div className="flex flex-col gap-2.5">
              {stage.questions.map((q) => (
                <Link
                  key={q.id}
                  href={`/oasis/${q.id}`}
                  className="block bg-oasis-surf border border-oasis-line rounded-[10px] px-[18px] py-3.5 hover:border-oasis-acc-line hover:bg-oasis-surf2 transition-colors"
                >
                  <div className="font-medium text-[14.5px] text-oasis-ink leading-[1.4]">
                    {q.question}
                  </div>
                  <div className="text-[12.5px] text-oasis-ink3 mt-1 line-clamp-1">
                    {q.quick_answer}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
