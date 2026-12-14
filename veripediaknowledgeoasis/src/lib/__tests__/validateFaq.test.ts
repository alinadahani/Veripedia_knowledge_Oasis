import { describe, expect, it } from "vitest";
import raw from "@data/faq.json";
import { validateFaqData } from "@/lib/validateFaq";

const source = { title: "T", publisher: "P", date: "2026", url: "https://example.com/a" };
const prosCons = { pros: ["Pro."], cons: ["Con."] };
const question = {
  id: "q1",
  question: "Q?",
  quick_answer: "A.",
  indepth_answer: "Long.",
  pros_cons: prosCons,
  sources: [source],
};
const stage = { id: 1, name: "S", mindset: "M", executive_role: "R", key_metric: "K", questions: [question] };
const withStage = (patch: object) => ({ stages: [{ ...stage, ...patch }] });
const withQuestion = (patch: object) => withStage({ questions: [{ ...question, ...patch }] });
const withSource = (patch: object) => withQuestion({ sources: [{ ...source, ...patch }] });
const withProsCons = (patch: object) => withQuestion({ pros_cons: { ...prosCons, ...patch } });

describe("validateFaqData", () => {
  it("accepts the real data/faq.json", () => {
    expect(() => validateFaqData(raw)).not.toThrow();
  });

  it("accepts a minimal valid document", () => {
    expect(validateFaqData(withStage({})).stages).toHaveLength(1);
  });

  it.each([
    ["null", null],
    ["no stages", {}],
    ["empty stages", { stages: [] }],
  ])("rejects a document with %s", (_label, doc) => {
    expect(() => validateFaqData(doc)).toThrow(/stages/);
  });

  it("rejects an empty answer field and names its location", () => {
    expect(() => validateFaqData(withQuestion({ quick_answer: "  " }))).toThrow(
      "stages[0].questions[0].quick_answer: missing or empty"
    );
  });

  it("rejects a question with no sources", () => {
    expect(() => validateFaqData(withQuestion({ sources: [] }))).toThrow(/at least one source/);
  });

  it("rejects a question missing pros_cons", () => {
    expect(() => validateFaqData(withQuestion({ pros_cons: undefined }))).toThrow(
      "stages[0].questions[0].pros_cons: not an object"
    );
  });

  it.each(["pros", "cons"] as const)("rejects an empty pros_cons.%s list", (key) => {
    expect(() => validateFaqData(withProsCons({ [key]: [] }))).toThrow(
      `stages[0].questions[0].pros_cons.${key}: expected a non-empty array`
    );
  });

  it("rejects a blank entry inside pros_cons.pros", () => {
    expect(() => validateFaqData(withProsCons({ pros: ["  "] }))).toThrow(
      "stages[0].questions[0].pros_cons.pros[0]: missing or empty"
    );
  });

  it.each(["javascript:alert(1)", "http://example.com", "example.com", "https://bad url"])(
    "rejects non-https source url %s",
    (url) => {
      expect(() => validateFaqData(withSource({ url }))).toThrow(/must be an https:\/\/ URL/);
    }
  );

  it("rejects duplicate question ids across stages", () => {
    const doc = { stages: [stage, { ...stage, id: 2 }] };
    expect(() => validateFaqData(doc)).toThrow(/duplicate id "q1"/);
  });

  it("reports every problem at once, not just the first", () => {
    const doc = withQuestion({ question: "", quick_answer: "" });
    expect(() => validateFaqData(doc)).toThrow(/question: missing[\s\S]*quick_answer: missing/);
  });
});
