"use client";

import { useState } from "react";
import type { Question, Stage } from "@/lib/faq";
import { stripCitationMarkers } from "@/lib/citations";

function SectionCard({
  title,
  subtitle,
  open,
  onToggle,
  children,
}: {
  title: string;
  subtitle: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-oasis-surf border border-oasis-line rounded-[10px] mb-3 overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-[18px] py-[15px] cursor-pointer text-left"
      >
        <div>
          <div className="font-semibold text-[15px] text-oasis-ink">{title}</div>
          <div className="text-[12.5px] text-oasis-ink3 mt-0.5">{subtitle}</div>
        </div>
        <div className="w-[26px] h-[26px] rounded-lg border border-oasis-line flex items-center justify-center text-[18px] text-oasis-acc shrink-0">
          {open ? "–" : "+"}
        </div>
      </button>
      <div
        className={`px-[18px] transition-[max-height] overflow-hidden ${
          open ? "max-h-[3000px] duration-500 pb-3.5" : "max-h-0 duration-300 pb-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function ProsConsList({
  label,
  items,
  glyph,
  chipClass,
}: {
  label: string;
  items: string[];
  glyph: string;
  chipClass: string;
}) {
  return (
    <div className="flex-1 min-w-0">
      <div className="font-semibold text-[11px] tracking-[0.08em] text-oasis-ink3 font-mono mb-2.5">
        {label}
      </div>
      <div className="flex flex-col gap-3">
        {items.map((item, i) => (
          <div key={i} className="flex gap-3">
            <div
              className={`w-[22px] h-[22px] rounded-md flex items-center justify-center font-semibold text-[12px] shrink-0 ${chipClass}`}
            >
              {glyph}
            </div>
            <p className="m-0 text-[13.5px] leading-[1.5] text-oasis-ink2">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QuestionView({ question, stage }: { question: Question; stage: Stage }) {
  const [fullOpen, setFullOpen] = useState(true);
  const [prosConsOpen, setProsConsOpen] = useState(true);
  const [citeOpen, setCiteOpen] = useState(false);
  const sourceCount = question.sources.length;

  return (
    <div className="max-w-[760px] mx-auto pb-20">
      <div className="font-semibold text-[10.5px] tracking-[0.08em] text-oasis-ink3 font-mono mb-2.5">
        JUST-IN-TIME PAGE · {sourceCount} SOURCE{sourceCount === 1 ? "" : "S"}
      </div>
      <h1 className="font-serif font-semibold text-[26px] sm:text-[33px] leading-[1.18] tracking-[-0.01em] text-oasis-ink m-0 text-balance">
        {question.question}
      </h1>
      <div className="flex flex-wrap gap-2 my-4 mb-[22px]">
        <span className="font-medium text-[11.5px] text-white bg-oasis-acc px-2.5 py-1 rounded-full">
          Stage {stage.id} · {stage.name}
        </span>
        <span className="font-medium text-[11.5px] text-oasis-ink2 bg-oasis-line2 px-2.5 py-1 rounded-full">
          Key metric: {stage.key_metric}
        </span>
      </div>

      <div className="bg-oasis-surf border border-oasis-line border-l-[3px] border-l-oasis-acc rounded-[10px] px-[18px] py-4 mb-3.5">
        <div className="font-semibold text-[10.5px] tracking-[0.1em] text-oasis-acc font-mono mb-2">
          SHORT ANSWER
        </div>
        <p className="m-0 font-serif text-[16.5px] leading-[1.62] text-oasis-ink">
          {question.quick_answer}
        </p>
      </div>

      <SectionCard
        title="Full answer"
        subtitle="The complete picture"
        open={fullOpen}
        onToggle={() => setFullOpen((v) => !v)}
      >
        <p className="m-0 font-serif text-[14.5px] leading-[1.62] text-oasis-ink2">
          {stripCitationMarkers(question.indepth_answer)}
        </p>
      </SectionCard>

      <SectionCard
        title="Pros & cons"
        subtitle="Where this helps, and where to be careful"
        open={prosConsOpen}
        onToggle={() => setProsConsOpen((v) => !v)}
      >
        <div className="flex flex-col sm:flex-row gap-5">
          <ProsConsList
            label="PROS"
            items={question.pros_cons.pros}
            glyph="+"
            chipClass="bg-oasis-acc-soft text-oasis-acc"
          />
          <ProsConsList
            label="CONS"
            items={question.pros_cons.cons}
            glyph="–"
            chipClass="bg-oasis-line2 text-oasis-ink2"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Sources for this answer"
        subtitle="The published sources this answer draws on"
        open={citeOpen}
        onToggle={() => setCiteOpen((v) => !v)}
      >
        {question.sources.map((s, i) => (
          <div key={s.url} className="flex gap-3 mt-3 first:mt-0">
            <div className="w-[22px] h-[22px] rounded-md bg-oasis-acc-soft text-oasis-acc flex items-center justify-center font-semibold text-[11px] shrink-0">
              {i + 1}
            </div>
            <div>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[13.5px] leading-[1.4] text-oasis-ink hover:text-oasis-acc hover:underline"
              >
                {s.title}
              </a>
              <div className="text-[11.5px] text-oasis-ink3 mt-0.5">
                {s.publisher} · {s.date}
              </div>
            </div>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}
