import { describe, expect, it } from "vitest";
import {
  getAdjacentQuestions,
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

  it("finds the question before/after a given id in stage order", () => {
    const middle = getAdjacentQuestions("q11");
    expect(middle.prev?.id).toBe("q10");
    expect(middle.next?.id).toBe("q12");
  });

  it("has no previous question at the very first id, no next at the very last", () => {
    const first = getAdjacentQuestions(getAllQuestionIds()[0]);
    expect(first.prev).toBeNull();
    expect(first.next).not.toBeNull();

    const last = getAdjacentQuestions(getAllQuestionIds().at(-1)!);
    expect(last.next).toBeNull();
    expect(last.prev).not.toBeNull();
  });

  it("returns no neighbors for an unknown id", () => {
    expect(getAdjacentQuestions("q999")).toEqual({ prev: null, next: null });
  });

  it("gives every question at least one pro and one con", () => {
    for (const q of getAllQuestions()) {
      expect(q.pros_cons.pros.length).toBeGreaterThan(0);
      expect(q.pros_cons.cons.length).toBeGreaterThan(0);
      for (const item of [...q.pros_cons.pros, ...q.pros_cons.cons]) {
        expect(item.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
