"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Stage } from "@/lib/faq";
import { filterStages } from "@/lib/search";
import { Reveal } from "@/components/Reveal";

export function BrowseList({ stages }: { stages: Stage[] }) {
  const [query, setQuery] = useState("");

  const filteredStages = useMemo(() => filterStages(stages, query), [stages, query]);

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
          <Reveal key={stage.id}>
            <section>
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
                {stage.questions.map((q, i) => (
                  <motion.div
                    key={q.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.3, delay: Math.min(i * 0.025, 0.25) }}
                    whileHover={{ y: -2 }}
                  >
                    <Link
                      href={`/oasis/${q.id}`}
                      className="block bg-oasis-surf border border-oasis-line rounded-[10px] px-[18px] py-3.5 hover:border-oasis-acc-line hover:bg-oasis-surf2 hover:shadow-[0_4px_14px_rgba(40,30,20,.07)] transition-all duration-200"
                    >
                      <div className="font-medium text-[14.5px] text-oasis-ink leading-[1.4]">
                        {q.question}
                      </div>
                      <div className="text-[12.5px] text-oasis-ink3 mt-1 line-clamp-1">
                        {q.quick_answer}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
