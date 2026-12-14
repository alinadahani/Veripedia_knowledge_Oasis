import raw from "@data/faq.json";
import { validateFaqData } from "./validateFaq";

export interface Source {
  title: string;
  publisher: string;
  date: string;
  url: string;
}

export interface ProsCons {
  pros: string[];
  cons: string[];
}

export interface Question {
  id: string;
  question: string;
  quick_answer: string;
  indepth_answer: string;
  pros_cons: ProsCons;
  sources: Source[];
}

export interface Stage {
  id: number;
  name: string;
  mindset: string;
  executive_role: string;
  key_metric: string;
  questions: Question[];
}

export interface FaqData {
  stages: Stage[];
}

const data: FaqData = validateFaqData(raw);

export function getStages(): Stage[] {
  return data.stages;
}

export function getAllQuestions(): Question[] {
  return data.stages.flatMap((stage) => stage.questions);
}

export function getAllQuestionIds(): string[] {
  return getAllQuestions().map((q) => q.id);
}

export function getQuestionById(
  id: string
): { question: Question; stage: Stage } | null {
  for (const stage of data.stages) {
    const question = stage.questions.find((q) => q.id === id);
    if (question) return { question, stage };
  }
  return null;
}

export function getTotalQuestionCount(): number {
  return data.stages.reduce((sum, s) => sum + s.questions.length, 0);
}

export interface AdjacentQuestion {
  id: string;
  question: string;
  stageId: number;
}

/** The question immediately before/after `id` in stage order (null at either end). */
export function getAdjacentQuestions(id: string): {
  prev: AdjacentQuestion | null;
  next: AdjacentQuestion | null;
} {
  const all = data.stages.flatMap((stage) =>
    stage.questions.map((q) => ({ id: q.id, question: q.question, stageId: stage.id }))
  );
  const index = all.findIndex((q) => q.id === id);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  };
}
