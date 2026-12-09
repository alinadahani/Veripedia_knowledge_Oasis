// Pure search helpers with no data import, so the client-side BrowseList can use
// them without bundling faq.json.
import type { Question, Stage } from "./faq";
import { stripCitationMarkers } from "./citations";

/** True if the question (or its stage name) contains the keyword, case-insensitively. */
export function questionMatches(q: Question, keyword: string, stageName = ""): boolean {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return true;
  return [q.question, q.quick_answer, stripCitationMarkers(q.indepth_answer), stageName]
    .join(" ")
    .toLowerCase()
    .includes(kw);
}

/** Stages with only their matching questions; stages with no matches are dropped. */
export function filterStages(stages: Stage[], keyword: string): Stage[] {
  if (!keyword.trim()) return stages;
  return stages
    .map((stage) => ({
      ...stage,
      questions: stage.questions.filter((q) => questionMatches(q, keyword, stage.name)),
    }))
    .filter((stage) => stage.questions.length > 0);
}
