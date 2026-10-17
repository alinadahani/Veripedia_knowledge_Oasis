"use client";

import { useState } from "react";

export function ConsoleRail({
  questionText,
  stageName,
  sourceCount,
  keyMetric,
}: {
  questionText: string;
  stageName: string;
  sourceCount: number;
  keyMetric: string;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <div className="w-[62px] shrink-0 bg-oasis-surf border-r border-oasis-line flex flex-col">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-11 h-11 mx-auto mt-2.5 mb-1 rounded-[10px] flex items-center justify-center text-oasis-ink2 font-medium text-base border border-oasis-line cursor-pointer"
        >
          »
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Current task"
          className="w-11 h-11 mx-auto my-1 rounded-[10px] flex items-center justify-center text-oasis-ink2 text-[17px] cursor-pointer"
        >
          ◎
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Performance"
          className="w-11 h-11 mx-auto my-1 rounded-[10px] flex items-center justify-center text-oasis-ink2 text-[17px] cursor-pointer"
        >
          ▦
        </button>
      </div>
    );
  }

  return (
    <div className="w-[290px] shrink-0 bg-oasis-surf border-r border-oasis-line flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="font-semibold text-[12px] tracking-[0.1em] text-oasis-ink3 font-mono">
          CONSOLE
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-oasis-ink2 border border-oasis-line cursor-pointer"
        >
          «
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mb-5">
          <div className="font-semibold text-[10.5px] tracking-[0.09em] text-oasis-ink3 font-mono mb-2.5">
            CURRENT TASK
          </div>
          <div className="bg-oasis-surf2 border border-oasis-line rounded-[10px] p-3">
            <div className="font-medium text-[13px] leading-[1.4] text-oasis-ink font-serif">
              {questionText}
            </div>
            <div className="h-[5px] rounded-[3px] bg-oasis-line2 mt-2.5 overflow-hidden">
              <div className="h-full w-full bg-oasis-acc rounded-[3px]" />
            </div>
            <div className="flex justify-between font-medium text-[11px] text-oasis-ink3 mt-1.5">
              <span>Present</span>
              <span>100%</span>
            </div>
          </div>
        </div>
        <div className="mb-5">
          <div className="font-semibold text-[10.5px] tracking-[0.09em] text-oasis-ink3 font-mono mb-2.5">
            PERFORMANCE
          </div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[12.5px] text-oasis-ink2">Sources reviewed</span>
            <span className="font-semibold text-[12.5px] text-oasis-ink">{sourceCount}</span>
          </div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[12.5px] text-oasis-ink2">Stage</span>
            <span className="font-semibold text-[12.5px] text-oasis-ink">{stageName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] text-oasis-ink2">Key metric</span>
            <span className="font-semibold text-[12.5px] text-oasis-ink text-right">{keyMetric}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
