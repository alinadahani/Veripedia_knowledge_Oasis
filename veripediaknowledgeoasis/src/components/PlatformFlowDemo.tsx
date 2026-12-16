"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CurationDot } from "@/components/CurationDot";

const STEP_MS = 3200;

function ChatBubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] px-3 py-2 text-[12.5px] leading-[1.45] rounded-[11px] ${
          isUser
            ? "bg-oasis-acc text-white rounded-tr-[3px]"
            : "bg-oasis-surf2 border border-oasis-line text-oasis-ink rounded-tl-[3px]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

interface Step {
  kicker: string;
  title: string;
  render: () => React.ReactNode;
}

const STEPS: Step[] = [
  {
    kicker: "1 · Ask anything",
    title: "Any question, from anywhere in Veripedia",
    render: () => (
      <ChatBubble role="user">What&apos;s a realistic AI ROI timeline for a portco?</ChatBubble>
    ),
  },
  {
    kicker: "2 · Inside the Oasis",
    title: "Matched to a vetted question — answered straight from sources",
    render: () => (
      <div className="flex flex-col gap-2.5">
        <ChatBubble role="user">What&apos;s a realistic AI ROI timeline for a portco?</ChatBubble>
        <ChatBubble role="assistant">
          Most mid-market portcos see 12–18 months to measurable ROI, starting with...
        </ChatBubble>
        <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-oasis-ink3 pl-1">
          <span className="px-1.5 py-0.5 bg-oasis-acc-soft text-oasis-acc rounded-full">4 sources</span>
          cited, pulled from the Knowledge Oasis
        </div>
      </div>
    ),
  },
  {
    kicker: "3 · Outside the Oasis",
    title: "An off-topic question still gets answered — flagged uncurated",
    render: () => (
      <div className="flex flex-col gap-2">
        <ChatBubble role="user">What&apos;s the team&apos;s favorite coffee order?</ChatBubble>
        <ChatBubble role="assistant">Not something the Oasis tracks — here&apos;s my best guess.</ChatBubble>
        <div className="pl-1">
          <CurationDot status="uncurated" />
        </div>
      </div>
    ),
  },
  {
    kicker: "4 · Expert review",
    title: "Flagged answers go to the expert panel for a check",
    render: () => (
      <div className="bg-oasis-surf2 border border-oasis-line rounded-[10px] px-3.5 py-3">
        <div className="font-semibold text-[12.5px] text-oasis-ink">Expert Review Panel</div>
        <div className="mt-1.5 text-[12px] text-oasis-ink2">
          &quot;What&apos;s the team&apos;s favorite coffee order?&quot;
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <CurationDot status="uncurated" />
          <span className="px-3 py-1 rounded-[7px] bg-oasis-acc text-white font-semibold text-[11px]">
            Mark as curated
          </span>
        </div>
      </div>
    ),
  },
  {
    kicker: "5 · Curated & tracked",
    title: "The dot turns green, a report is generated, and it's all tracked",
    render: () => (
      <div className="flex flex-col gap-2.5">
        <div className="pl-1">
          <CurationDot status="curated" />
        </div>
        <div className="bg-oasis-surf2 border border-oasis-line rounded-[10px] px-3.5 py-3">
          <div className="font-semibold text-[12px] text-oasis-ink">Your questions</div>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12px] text-oasis-ink2">
            <span className="truncate">Favorite coffee order?</span>
            <span className="shrink-0 px-2.5 py-1 rounded-[6px] border border-oasis-line text-[11px] font-medium">
              View report
            </span>
          </div>
        </div>
      </div>
    ),
  },
];

/**
 * An auto-playing, step-through mock of the platform flow on the landing
 * page — in place of a produced video, which nothing here can generate.
 * `restartSignal` lets a parent button (e.g. "Watch the 2-min tour") jump
 * back to the first step; it's ignored on mount so step 0 doesn't replay.
 */
export function PlatformFlowDemo({ restartSignal = 0 }: { restartSignal?: number }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setIndex(0);
    setPlaying(true);
  }, [restartSignal]);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % STEPS.length), STEP_MS);
    return () => clearInterval(id);
  }, [playing]);

  const step = STEPS[index];

  return (
    <div
      className="mt-11 rounded-[14px] border border-oasis-line bg-oasis-surf overflow-hidden"
      onMouseEnter={() => setPlaying(false)}
      onMouseLeave={() => setPlaying(true)}
    >
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-oasis-line bg-oasis-surf2">
        <span className="w-2.5 h-2.5 rounded-full bg-oasis-line" />
        <span className="w-2.5 h-2.5 rounded-full bg-oasis-line" />
        <span className="w-2.5 h-2.5 rounded-full bg-oasis-line" />
        <span className="ml-2.5 font-mono text-[11px] text-oasis-ink3">
          how veripedia handles every question
        </span>
      </div>
      <div className="p-5 sm:p-6 min-h-[220px] sm:min-h-[200px] flex flex-col justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="font-mono font-medium text-[10.5px] tracking-[0.06em] text-oasis-acc uppercase mb-1.5">
              {step.kicker}
            </div>
            <div className="font-semibold text-[14px] text-oasis-ink mb-3.5">{step.title}</div>
            {step.render()}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="px-5 sm:px-6 pb-2">
        <div className="h-[3px] w-full bg-oasis-line2 rounded-full overflow-hidden">
          <motion.div
            key={index}
            className="h-full bg-oasis-acc rounded-full origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: STEP_MS / 1000, ease: "linear" }}
          />
        </div>
      </div>
      <div className="flex items-center gap-2 px-5 sm:px-6 pb-4">
        {STEPS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show step ${i + 1}`}
            className={`h-1.5 rounded-full cursor-pointer transition-all ${
              i === index ? "w-6 bg-oasis-acc" : "w-1.5 bg-oasis-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
