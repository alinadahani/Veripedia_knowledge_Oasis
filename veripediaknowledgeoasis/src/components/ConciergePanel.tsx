"use client";

import { useState } from "react";

const PLACEHOLDER_MESSAGE =
  "Hi — I'm the Concitor Concierge. Live chat launches in Stage 3. For now, browse the Knowledge Oasis to explore all 50 questions.";

function Orb() {
  return (
    <div
      className="w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0"
      style={{
        background: `radial-gradient(circle at 32% 30%, var(--oasis-acc), var(--oasis-orb-end))`,
        boxShadow: "0 0 0 3px var(--oasis-acc-soft)",
      }}
    >
      <div
        className="w-[11px] h-[11px] rounded-full"
        style={{ background: "rgba(255,255,255,.92)", boxShadow: "0 0 10px rgba(255,255,255,.6)" }}
      />
    </div>
  );
}

function AssistantBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-start mb-2.5">
      <div className="max-w-[90%] bg-oasis-surf2 text-oasis-ink border border-oasis-line rounded-tl-[3px] rounded-tr-[13px] rounded-br-[13px] rounded-bl-[13px] px-3.5 py-2.5 font-serif text-[14.5px] leading-[1.55] shadow-[0_1px_2px_rgba(40,30,20,.04)]">
        {text}
      </div>
    </div>
  );
}

export function ConciergePanel({ variant }: { variant: "landing" | "oasis" }) {
  const [collapsed, setCollapsed] = useState(false);
  const isOasis = variant === "oasis";
  const width = isOasis ? "w-[382px]" : "w-[404px]";
  const name = isOasis ? "Concierge" : "Concitor Concierge";
  const status = isOasis ? "Listening · text or voice" : "Online · Veripedia";

  if (isOasis && collapsed) {
    return (
      <div className="w-12 shrink-0 bg-oasis-surf border-l border-oasis-line flex flex-col items-center">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Open concierge"
          className="w-11 h-11 mt-2.5 mb-1 rounded-[10px] flex items-center justify-center text-oasis-ink2 font-medium text-base border border-oasis-line cursor-pointer"
        >
          «
        </button>
        <div className="mt-1.5">
          <Orb />
        </div>
      </div>
    );
  }

  return (
    <aside
      className={`${width} shrink-0 flex flex-col bg-oasis-surf border-l border-oasis-line`}
      style={!isOasis ? { boxShadow: "-12px 0 36px rgba(40,30,20,.06)" } : undefined}
    >
      <div className="flex items-center gap-2.5 px-5 py-4.5 border-b border-oasis-line2">
        <Orb />
        <div>
          <div className="font-semibold text-[14.5px] text-oasis-ink">{name}</div>
          <div className="flex items-center gap-1.5 font-medium text-[11.5px] text-oasis-ink3 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3fae6b] inline-block" />
            {status}
          </div>
        </div>
        {isOasis && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Collapse concierge"
            className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-oasis-ink2 border border-oasis-line ml-auto shrink-0 cursor-pointer"
          >
            »
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <AssistantBubble text={PLACEHOLDER_MESSAGE} />
      </div>

      <div className="flex items-center gap-2 px-4.5 py-3.5 border-t border-oasis-line2">
        <div className="relative w-[38px] h-[38px] rounded-full border border-oasis-line bg-oasis-surf2 flex items-center justify-center shrink-0 opacity-50">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--oasis-ink2)" strokeWidth="1.7" strokeLinecap="round">
            <rect x="9" y="2.5" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <line x1="12" y1="18" x2="12" y2="21.5" />
            <line x1="8.5" y1="21.5" x2="15.5" y2="21.5" />
          </svg>
        </div>
        <input
          disabled
          placeholder="Concierge chat coming in Stage 3"
          className="flex-1 border-none outline-none bg-transparent text-[14px] text-oasis-ink3 placeholder:text-oasis-ink3 cursor-not-allowed"
        />
        <div className="w-9 h-9 rounded-[10px] bg-oasis-acc text-white flex items-center justify-center font-semibold text-[17px] shrink-0 opacity-50 cursor-not-allowed">
          ↑
        </div>
      </div>
    </aside>
  );
}
