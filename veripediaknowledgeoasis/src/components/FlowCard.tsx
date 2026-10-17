const STEPS = ["Intake", "Frame", "Evidence", "Synthesize", "Present"];
const ACTIVE_INDEX = 4;

export function FlowCard() {
  return (
    <div className="max-w-[760px] mx-auto mb-[22px] bg-oasis-surf border border-oasis-line rounded-xl px-[18px] py-3.5">
      <div className="font-semibold text-[10.5px] tracking-[0.08em] text-oasis-ink3 font-mono mb-2.5">
        AGENTIC OPERATING PROCEDURE · DAG + LIMITED CYCLES
      </div>
      <div className="flex items-center flex-wrap gap-1">
        {STEPS.map((name, i) => {
          const active = i === ACTIVE_INDEX;
          const done = i < ACTIVE_INDEX;
          return (
            <span key={name} className="flex items-center gap-1">
              <span
                className={`px-2.5 py-[5px] rounded-full font-medium text-[12px] whitespace-nowrap ${
                  active
                    ? "bg-oasis-acc text-white"
                    : done
                    ? "bg-oasis-acc-soft text-oasis-acc"
                    : "bg-oasis-line2 text-oasis-ink3"
                }`}
              >
                {name}
              </span>
              {i < STEPS.length - 1 && (
                <span className="text-oasis-ink3 text-[13px] mx-0.5">→</span>
              )}
            </span>
          );
        })}
      </div>
      <div className="inline-flex items-center gap-1.5 mt-3 font-medium text-[11px] text-oasis-ink3 bg-oasis-line2 px-2.5 py-1 rounded-full">
        ↺ Synthesize → Evidence · revise loop
      </div>
    </div>
  );
}
