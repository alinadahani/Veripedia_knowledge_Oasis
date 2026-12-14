import { describe, expect, it } from "vitest";
import { getStages, getTotalQuestionCount } from "@/lib/faq";
import { filterStages, questionMatches } from "@/lib/search";
import type { Question } from "@/lib/faq";

const q: Question = {
  id: "x",
  question: "How do LPs assess AI readiness?",
  quick_answer: "Through KPIs.",
  indepth_answer: "They look for EBITDA impact.[12][^3]",
  pros_cons: { pros: ["Pro."], cons: ["Con."] },
  sources: [],
};

describe("questionMatches", () => {
  it("matches any field case-insensitively and trims the keyword", () => {
    expect(questionMatches(q, "  lps ")).toBe(true);
    expect(questionMatches(q, "kpis")).toBe(true);
    expect(questionMatches(q, "ebitda")).toBe(true);
  });

  it("matches on the stage name when given", () => {
    expect(questionMatches(q, "awareness", "Intellectual Awareness")).toBe(true);
    expect(questionMatches(q, "awareness")).toBe(false);
  });

  it("does not match hidden citation markers", () => {
    expect(questionMatches(q, "12")).toBe(false);
    expect(questionMatches(q, "[^3]")).toBe(false);
  });

  it("treats an empty keyword as match-all", () => {
    expect(questionMatches(q, "   ")).toBe(true);
  });
});

describe("filterStages", () => {
  const stages = getStages();
  const count = (s: ReturnType<typeof getStages>) => s.reduce((n, st) => n + st.questions.length, 0);

  it("returns everything for an empty query", () => {
    expect(count(filterStages(stages, ""))).toBe(getTotalQuestionCount());
  });

  it("returns only matching questions and drops empty stages", () => {
    const result = filterStages(stages, "governance");
    expect(count(result)).toBeGreaterThan(0);
    expect(count(result)).toBeLessThan(getTotalQuestionCount());
    for (const st of result) {
      expect(st.questions.length).toBeGreaterThan(0);
      for (const question of st.questions) expect(questionMatches(question, "governance", st.name)).toBe(true);
    }
  });

  it("returns no stages when nothing matches", () => {
    expect(filterStages(stages, "zzz-no-such-term")).toEqual([]);
  });

  it("does not mutate the input stages", () => {
    const before = JSON.stringify(stages);
    filterStages(stages, "governance");
    expect(JSON.stringify(stages)).toBe(before);
  });
});
