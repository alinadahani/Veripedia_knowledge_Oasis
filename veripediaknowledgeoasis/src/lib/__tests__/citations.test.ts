import { describe, expect, it } from "vitest";
import { getAllQuestions } from "@/lib/faq";
import type { Question } from "@/lib/faq";
import {
  citationIds,
  findCitationIssues,
  inferBibliography,
  stripCitationMarkers,
} from "@/lib/citations";

const src = (url: string) => ({ title: url, publisher: "P", date: "2026", url });
const mk = (id: string, answer: string, urls: string[]): Question => ({
  id,
  question: "?",
  quick_answer: ".",
  indepth_answer: answer,
  pros_cons: { pros: ["Pro."], cons: ["Con."] },
  sources: urls.map(src),
});

describe("stripCitationMarkers", () => {
  it("removes [n] and [^n] markers and tidies spacing", () => {
    expect(stripCitationMarkers("Claim one [1]. Claim two.[12][^3]")).toBe("Claim one. Claim two.");
  });

  it("leaves non-numeric brackets alone", () => {
    expect(stripCitationMarkers("See [Appendix A] and [x1].")).toBe("See [Appendix A] and [x1].");
  });

  it("leaves no markers in any real answer", () => {
    for (const q of getAllQuestions()) {
      expect(stripCitationMarkers(q.indepth_answer)).not.toMatch(/\[\^?\d+\]/);
    }
  });
});

describe("citationIds", () => {
  it("treats [^n] and [n] as the same id and de-duplicates", () => {
    expect(citationIds("a[1] b[^1] c[22]")).toEqual(["1", "22"]);
  });
});

describe("inferBibliography / findCitationIssues", () => {
  it("resolves ids by intersecting the sources of every question that cites them", () => {
    const qs = [mk("a", "x[1][2]", ["u1", "u2"]), mk("b", "y[1][3]", ["u1", "u3"])];
    const bib = inferBibliography(qs);
    expect(bib.get("1")).toBe("u1");
    expect(bib.get("2")).toBe("u2");
    expect(bib.get("3")).toBe("u3");
    expect(findCitationIssues(qs)).toEqual([]);
  });

  it("flags a marker that contradicts other questions and the source it should have cited", () => {
    const qs = [
      mk("a", "x[1][2]", ["u1", "u2"]),
      mk("b", "y[1][3]", ["u1", "u3"]),
      mk("c", "z[2][9]", ["u3", "u9"]), // [2] is u2 elsewhere, but c doesn't list u2
    ];
    const issues = findCitationIssues(qs);
    expect(issues.map((i) => i.questionId)).toContain("c");
    expect(issues.find((i) => i.questionId === "c")!.unresolvedMarkers).toContain("2");
  });

  // The real data has known inconsistencies, documented in data/CITATION_REVIEW.md.
  // This pins the list so re-generating faq.json can't silently add new ones;
  // shrink it as questions are corrected.
  it("has no citation problems beyond the documented known list", () => {
    const KNOWN = [
      "q1", "q4", "q6", "q9", "q11", "q16", "q21", "q23", "q25",
      "q27", "q29", "q32", "q43", "q45", "q48", "q49",
    ];
    const actual = findCitationIssues(getAllQuestions()).map((i) => i.questionId);
    expect(actual.filter((id) => !KNOWN.includes(id))).toEqual([]);
  });
});
