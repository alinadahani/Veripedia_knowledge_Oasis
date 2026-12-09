import { describe, expect, it } from "vitest";
import {
  getAllQuestionIds,
  getAllQuestions,
  getQuestionById,
  getStages,
  getTotalQuestionCount,
} from "@/lib/faq";

describe("faq data access", () => {
  it("loads 5 stages in discovery order", () => {
    expect(getStages().map((s) => s.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it("counts questions consistently across helpers", () => {
    const total = getTotalQuestionCount();
    expect(total).toBe(50);
    expect(getAllQuestions()).toHaveLength(total);
    expect(new Set(getAllQuestionIds()).size).toBe(total);
  });

  it("finds a question together with its owning stage", () => {
    const result = getQuestionById("q11");
    expect(result).not.toBeNull();
    expect(result!.question.id).toBe("q11");
    expect(result!.stage.questions).toContain(result!.question);
  });

  it("returns null for unknown, empty or differently-cased ids", () => {
    expect(getQuestionById("q51")).toBeNull();
    expect(getQuestionById("")).toBeNull();
    expect(getQuestionById("Q1")).toBeNull();
  });
});
